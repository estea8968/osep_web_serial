// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 把 Scratch 程式區的積木轉成文字（類似 scratchblocks 的寫法），給 Claude 看。
 * 不依賴 Scratch 執行環境，可在 Node 測試。
 *
 * 輸入的「角色」是單純的物件（由 index.js 從 VM 的 target 整理出來）：
 *   {name, isStage, blocks: {id: VM 積木}, variables: {id: {name, type, value}}, topIds: [id...]}
 * VM 積木格式：{id, opcode, next, parent, inputs: {NAME: {block, shadow}}, fields: {NAME: {value}},
 *              shadow, topLevel, x, y, mutation}
 */
const CORE = require('./core-blocks');

const MAX_CHARS = 20000;
const MAX_DEPTH = 60;
const INDENT = '    ';

const TEXT = {
    'en': {
        sprite: name => `=== Sprite "${name}" ===`,
        stage: '=== Stage ===',
        vars: 'Variables: ',
        globals: 'Global variables: ',
        lists: 'Lists: ',
        noScripts: '(no scripts)',
        unattached: '// (not under a hat block, will not run by itself)',
        asking: '// <- the question was asked from this script',
        items: n => `… ${n} items`,
        cut: '… (too long, the rest is left out)',
        sep: ', ',
        define: 'define'
    },
    'zh-tw': {
        sprite: name => `=== 角色「${name}」 ===`,
        stage: '=== 舞台 ===',
        vars: '變數：',
        globals: '全域變數：',
        lists: '清單：',
        noScripts: '（沒有程式）',
        unattached: '// （沒有接在事件積木下面，不會自己執行）',
        asking: '// ← 從這段程式發問',
        items: n => `…共 ${n} 項`,
        cut: '…（程式太長，後面省略）',
        sep: '、',
        define: '定義'
    },
    'zh-cn': {
        sprite: name => `=== 角色“${name}” ===`,
        stage: '=== 舞台 ===',
        vars: '变量：',
        globals: '全局变量：',
        lists: '列表：',
        noScripts: '（没有程序）',
        unattached: '// （没有接在事件积木下面，不会自己运行）',
        asking: '// ← 从这段程序提问',
        items: n => `…共 ${n} 项`,
        cut: '…（程序太长，后面省略）',
        sep: '、',
        define: '定义'
    }
};

const HAT_OPCODES = /^(event_when|control_start_as_clone|procedures_definition)/;
const NUMBER_SHADOWS = {
    math_number: 'NUM', math_positive_number: 'NUM', math_whole_number: 'NUM',
    math_integer: 'NUM', math_angle: 'NUM', note: 'NOTE'
};

// 看起來像 API 金鑰的字串一律遮掉（例如「Claude金鑰 [sk-ant-…]」積木），不要送給 Claude
const SECRET_RE = /\b(sk-ant-|sk-proj-|sk-|AIza|ghp_|xox[bp]-)[A-Za-z0-9_-]{6,}/g;
const redact = s => s.replace(SECRET_RE, '$1***');

const short = (v, n) => {
    const s = redact(String(v === null || typeof v === 'undefined' ? '' : v).replace(/\s+/g, ' '));
    return s.length > n ? `${s.slice(0, n)}…` : s;
};

/**
 * 整理擴充功能的積木資訊（從 runtime._blockInfo）：
 * 回傳 {[`${extId}_${opcode}`]: {text, args, type, menus}}，以及選單積木 `${extId}_menu_${menu}`
 */
function indexExtensions (blockInfo) {
    const blocks = {};
    const menus = {};
    (blockInfo || []).forEach(cat => {
        if (!cat || !cat.id) return;
        const menuInfo = cat.menuInfo || {};
        Object.keys(menuInfo).forEach(name => {
            let items = menuInfo[name].items;
            // 動態選單：VM 已把它包成函式（回傳 [[文字, 值], …]）
            if (typeof items === 'function') {
                try {
                    items = items();
                } catch (e) {
                    items = [];
                }
            }
            if (!Array.isArray(items)) items = [];
            const map = {};
            items.forEach(it => {
                if (typeof it === 'string') map[it] = it;
                else if (Array.isArray(it)) map[String(it[1])] = String(it[0]);
                else if (it && typeof it === 'object') map[String(it.value)] = typeof it.text === 'string' ? it.text : String(it.value);
            });
            menus[`${cat.id}_menu_${name}`] = {field: name, map};
        });
        (cat.blocks || []).forEach(b => {
            const info = b && b.info;
            if (!info || !info.opcode || typeof info.text === 'undefined') return;
            const text = Array.isArray(info.text) ? info.text.join(' … ') : String(info.text);
            const args = {};
            Object.keys(info.arguments || {}).forEach(a => {
                const ai = info.arguments[a] || {};
                const m = ai.menu && menuInfo[ai.menu];
                args[a] = {
                    type: ai.type,
                    field: !!(m && !m.acceptReporters),
                    map: m && menus[`${cat.id}_menu_${ai.menu}`] ? menus[`${cat.id}_menu_${ai.menu}`].map : null
                };
            });
            blocks[`${cat.id}_${info.opcode}`] = {text, args, type: String(info.blockType || 'command')};
        });
    });
    return {blocks, menus};
}

class CodeToText {
    /**
     * @param {object} opts
     * @param {string} opts.lang 'en' | 'zh-tw' | 'zh-cn'
     * @param {Array} [opts.blockInfo] runtime._blockInfo（擴充功能積木的文字）
     * @param {Function} [opts.isHat] (opcode) => boolean
     */
    constructor (opts) {
        const o = opts || {};
        this.lang = TEXT[o.lang] ? o.lang : 'en';
        this.t = TEXT[this.lang];
        this.msg = CORE.MSG[this.lang] || CORE.MSG.en;
        this.ext = indexExtensions(o.blockInfo);
        this.isHatFn = typeof o.isHat === 'function' ? o.isHat : null;
        this.maxChars = o.maxChars || MAX_CHARS;
    }

    _msg (m) {
        if (m && typeof m === 'object' && m.k) return this.msg[m.k] || CORE.MSG.en[m.k] || m.k;
        return String(m || '');
    }

    _isHat (opcode) {
        if (this.isHatFn) {
            try {
                if (this.isHatFn(opcode)) return true;
            } catch (e) { /* 忽略 */ }
        }
        if (HAT_OPCODES.test(opcode)) return true;
        const e = this.ext.blocks[opcode];
        return !!(e && (e.type === 'hat' || e.type === 'event'));
    }

    /* ---------- 值（參數格子） ---------- */

    /** 參數格子裡的東西 → 文字，例如 (10)、[你好]、[滑鼠游標 v]、(x 座標) */
    _input (blocks, input, boolean, depth) {
        if (!input) return boolean ? '<>' : '[]';
        const realId = input.block && input.block !== input.shadow ? input.block : null;
        if (realId && blocks[realId]) return this._reporter(blocks, realId, depth + 1);
        const sh = input.shadow && blocks[input.shadow];
        if (!sh) return boolean ? '<>' : '[]';
        return this._shadow(sh);
    }

    _shadow (sh) {
        const f = sh.fields || {};
        const first = () => {
            const k = Object.keys(f)[0];
            return k ? f[k].value : '';
        };
        if (NUMBER_SHADOWS[sh.opcode]) return `(${short(first(), 200)})`;
        if (sh.opcode === 'text') return `[${short(first(), 500)}]`;
        if (sh.opcode === 'colour_picker') return `[${first()}]`;
        if (sh.opcode === 'event_broadcast_menu') return `[${short(first(), 100)} v]`;
        // 擴充功能的選單
        const em = this.ext.menus[sh.opcode];
        if (em) {
            const v = f[em.field] ? f[em.field].value : first();
            const label = Object.prototype.hasOwnProperty.call(em.map, String(v)) ? em.map[String(v)] : v;
            return `[${short(label, 100)} v]`;
        }
        // 內建選單積木（只有一個下拉欄位）
        const core = CORE.BLOCKS[sh.opcode];
        if (core) {
            const k = Object.keys(f)[0];
            return `[${short(this._fieldLabel(core, k, k ? f[k].value : ''), 100)} v]`;
        }
        return `[${short(first(), 100)}]`;
    }

    /** 下拉欄位的值 → 顯示文字（找得到選項就用選項文字） */
    _fieldLabel (core, name, value) {
        for (const line of core.l) {
            for (const a of line[1]) {
                if (a.f === name && Array.isArray(a.o)) {
                    const hit = a.o.find(o => String(o[1]) === String(value));
                    if (hit) return this._msg(hit[0]);
                }
            }
        }
        return value;
    }

    /** 報告／布林積木 → (…) 或 <…> */
    _reporter (blocks, id, depth) {
        const b = blocks[id];
        if (!b) return '()';
        const shape = this._shape(b.opcode);
        const inner = depth > MAX_DEPTH ? '…' : this._line(blocks, b, depth);
        return shape === 'b' ? `<${inner}>` : `(${inner})`;
    }

    _shape (opcode) {
        if (opcode === 'argument_reporter_boolean') return 'b';
        const core = CORE.BLOCKS[opcode];
        if (core) return core.o || '';
        const e = this.ext.blocks[opcode];
        if (e) return e.type === 'Boolean' ? 'b' : (e.type === 'reporter' ? 'r' : '');
        return 'r';
    }

    /* ---------- 單一積木的文字（不含下面接的積木與 C 型裡面的積木） ---------- */

    _line (blocks, b, depth) {
        const f = b.fields || {};
        const inputs = b.inputs || {};
        switch (b.opcode) {
        case 'data_variable': return short(f.VARIABLE && f.VARIABLE.value, 100);
        case 'data_listcontents': return `${short(f.LIST && f.LIST.value, 100)} :: list`;
        case 'argument_reporter_string_number':
        case 'argument_reporter_boolean':
            return short(f.VALUE && f.VALUE.value, 100);
        case 'procedures_call':
            return this._procCall(blocks, b, depth);
        case 'procedures_definition': {
            const proto = inputs.custom_block && blocks[inputs.custom_block.shadow || inputs.custom_block.block];
            return `${this.t.define} ${proto ? this._procProto(proto) : '?'}`;
        }
        }
        const core = CORE.BLOCKS[b.opcode];
        if (core) return this._coreHeader(blocks, b, core, depth);
        const e = this.ext.blocks[b.opcode];
        if (e) {
            return e.text.replace(/\[([^\]]+)\]/g, (all, name) => {
                const a = e.args[name];
                if (!a) return all;
                if (a.type === 'image') return '';
                if (a.field || (f[name] && !inputs[name])) {
                    const v = f[name] ? f[name].value : '';
                    const label = a.map && Object.prototype.hasOwnProperty.call(a.map, String(v)) ? a.map[String(v)] : v;
                    return `[${short(label, 100)} v]`;
                }
                return this._input(blocks, inputs[name], a.type === 'Boolean', depth);
            }).replace(/\s+/g, ' ').trim();
        }
        // 不認得的積木：opcode(參數: 值, …)
        const parts = [];
        Object.keys(inputs).filter(k => k.indexOf('SUBSTACK') !== 0)
            .forEach(k => parts.push(`${k}: ${this._input(blocks, inputs[k], false, depth)}`));
        Object.keys(f).forEach(k => parts.push(`${k}: [${short(f[k].value, 100)}]`));
        return parts.length ? `${b.opcode}(${parts.join(', ')})` : b.opcode;
    }

    /** 內建積木：只組出第一段（C 型積木裡的其他段由 _stack 處理） */
    _coreSegment (blocks, b, seg, depth) {
        const args = seg[1];
        let i = 0;
        const text = this._msg(seg[0]).replace(/%(\d+)/g, () => {
            const a = args[i++];
            if (!a) return '';
            if (a.img !== undefined) return a.img;
            if (a.s) return '';
            if (a.skip) return '';
            if (a.i) return this._input(blocks, (b.inputs || {})[a.i], !!a.b, depth);
            if (a.f) {
                const fv = (b.fields || {})[a.f];
                const v = fv ? fv.value : '';
                if (b.opcode === 'data_variable' || b.opcode === 'data_listcontents') return short(v, 100);
                return `[${short(this._fieldLabel(CORE.BLOCKS[b.opcode], a.f, v), 100)} v]`;
            }
            return '';
        });
        return text.replace(/\s+/g, ' ').trim();
    }

    _coreHeader (blocks, b, core, depth) {
        return this._coreSegment(blocks, b, core.l[0], depth);
    }

    _mutation (b) {
        const m = b.mutation || {};
        const parse = v => {
            if (Array.isArray(v)) return v;
            try {
                return JSON.parse(v || '[]');
            } catch (e) {
                return [];
            }
        };
        return {proccode: String(m.proccode || ''), ids: parse(m.argumentids), names: parse(m.argumentnames)};
    }

    _procProto (proto) {
        const {proccode, names} = this._mutation(proto);
        let i = 0;
        return proccode.replace(/%([snb])/g, (all, t) => {
            const name = names[i++] || '';
            return t === 'b' ? `<${name}>` : `(${name})`;
        }).replace(/\s+/g, ' ').trim();
    }

    _procCall (blocks, b, depth) {
        const {proccode, ids} = this._mutation(b);
        let i = 0;
        return proccode.replace(/%([snb])/g, (all, t) => {
            const id = ids[i++];
            return this._input(blocks, (b.inputs || {})[id], t === 'b', depth);
        }).replace(/\s+/g, ' ').trim();
    }

    /* ---------- 一串積木（含 C 型裡面） ---------- */

    _stack (blocks, startId, indent, out, depth, seen) {
        let id = startId;
        while (id && blocks[id] && !seen[id]) {
            seen[id] = true;
            const b = blocks[id];
            if (depth > MAX_DEPTH) {
                out.push(`${indent}…`);
                return;
            }
            const core = CORE.BLOCKS[b.opcode];
            const e = this.ext.blocks[b.opcode];
            if (core && core.l.some(seg => seg[1].some(a => a.s)) && b.opcode !== 'procedures_definition') {
                // C 型積木：依段落輸出（如果…／否則…）
                core.l.forEach((seg, n) => {
                    const st = seg[1].find(a => a.s);
                    if (st) {
                        const inner = (b.inputs || {})[st.s];
                        if (inner && inner.block) this._stack(blocks, inner.block, indent + INDENT, out, depth + 1, seen);
                    } else if (n === 0 || seg[1].every(a => a.img === undefined)) {
                        const text = this._coreSegment(blocks, b, seg, depth);
                        if (text) out.push(indent + text);
                    }
                });
                out.push(`${indent}end`);
            } else if (e && (e.type === 'conditional' || e.type === 'loop')) {
                out.push(indent + this._line(blocks, b, depth));
                ['SUBSTACK', 'SUBSTACK2', 'SUBSTACK3'].forEach(k => {
                    const inner = (b.inputs || {})[k];
                    if (inner && inner.block) this._stack(blocks, inner.block, indent + INDENT, out, depth + 1, seen);
                });
                out.push(`${indent}end`);
            } else {
                const shape = this._shape(b.opcode);
                const text = this._line(blocks, b, depth);
                out.push(indent + (shape === 'b' ? `<${text}>` : (shape === 'r' && b.topLevel ? `(${text})` : text)));
            }
            id = b.next;
        }
    }

    /* ---------- 角色 ---------- */

    _vars (target) {
        const out = this._varLines(target.variables, this.t.vars, this.t.lists);
        if (target.globalVariables) this._varLines(target.globalVariables, this.t.globals, this.t.globals).forEach(l => out.push(l));
        return out;
    }

    _varLines (all0, varLabel, listLabel) {
        const vars = [];
        const lists = [];
        const all = all0 || {};
        Object.keys(all).forEach(id => {
            const v = all[id];
            if (!v || v.type === 'broadcast_msg') return;
            if (v.type === 'list') {
                const arr = Array.isArray(v.value) ? v.value : [];
                const shown = arr.slice(0, 10).map(x => short(x, 40)).join(', ');
                lists.push(`${v.name} = [${shown}${arr.length > 10 ? ` ${this.t.items(arr.length)}` : ''}]`);
            } else {
                vars.push(`${v.name} = ${short(v.value, 60)}`);
            }
        });
        const out = [];
        if (vars.length) out.push(varLabel + vars.join(this.t.sep));
        if (lists.length) out.push(listLabel + lists.join(this.t.sep));
        return out;
    }

    /**
     * 一個角色的程式文字
     * @param {object} target 見檔案開頭
     * @param {string} [askingTopId] 發問的那段程式最上面的積木 id（加註記）
     */
    targetToLines (target, askingTopId) {
        const blocks = target.blocks || {};
        const out = [target.isStage ? this.t.stage : this.t.sprite(target.name)];
        this._vars(target).forEach(l => out.push(l));
        const tops = (target.topIds || Object.keys(blocks).filter(id => blocks[id] && blocks[id].topLevel))
            .filter(id => blocks[id] && !blocks[id].shadow)
            .sort((a, b) => ((blocks[a].y || 0) - (blocks[b].y || 0)) || ((blocks[a].x || 0) - (blocks[b].x || 0)));
        if (!tops.length) out.push(this.t.noScripts);
        tops.forEach(id => {
            out.push('');
            if (!this._isHat(blocks[id].opcode)) out.push(this.t.unattached);
            if (id === askingTopId) out.push(this.t.asking);
            this._stack(blocks, id, '', out, 0, {});
        });
        return out;
    }

    /** 多個角色 → 一段文字（超過長度上限會截斷） */
    toText (targets, askingTopId) {
        const lines = [];
        (targets || []).forEach((t, i) => {
            if (i) lines.push('');
            this.targetToLines(t, askingTopId).forEach(l => lines.push(l));
        });
        let text = redact(lines.join('\n'));
        if (text.length > this.maxChars) text = `${text.slice(0, this.maxChars)}\n${this.t.cut}`;
        return text;
    }
}

module.exports = {CodeToText, indexExtensions, MAX_CHARS};
