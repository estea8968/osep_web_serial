// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 產生 ../core-blocks.js：Scratch 內建積木的文字（en / zh-tw / zh-cn）與參數順序，
 * 給「讓 Claude 看程式」把積木轉成文字用（VM 裡沒有內建積木的顯示文字）。
 *
 * 資料來源：scratch-blocks（Apache-2.0）的 blocks_vertical/*.js、msg/messages.js、msg/scratch_msgs.js
 * 用法（在 osep_web_serial 目錄）：
 *   node source/scratch-vm/src/extensions/scratch3_claude/tools/make-core-blocks.js
 * 會寫入 source/ 與 node_modules/ 兩邊的 scratch3_claude/core-blocks.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '../../../../../..'); // osep_web_serial
const SB = path.join(ROOT, 'node_modules/scratch-blocks');
const LANGS = ['en', 'zh-tw', 'zh-cn'];
const FILES = ['control', 'data', 'event', 'looks', 'motion', 'operators', 'procedures', 'sensing', 'sound'];

/* ---------- 假的 Blockly：只為了執行 init() 拿到 jsonInit 的內容 ---------- */
const mock = new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => '' : mock),
    apply: () => mock,
    construct: () => mock
});
const Msg = new Proxy({}, {get: (t, k) => (typeof k === 'string' ? `@@${k}` : undefined)});
const Blocks = {};
const Blockly = new Proxy({Blocks, Msg}, {
    get: (t, k) => (k in t ? t[k] : mock),
    set: (t, k, v) => {
        t[k] = v;
        return true;
    }
});
const goog = {provide: () => {}, require: () => {}};
const ctx = vm.createContext({Blockly, goog});
FILES.forEach(f => vm.runInContext(fs.readFileSync(path.join(SB, 'blocks_vertical', `${f}.js`), 'utf8'), ctx));

/* ---------- 翻譯 ---------- */
const MSG_ALL = {en: {}, 'zh-tw': {}, 'zh-cn': {}};
{
    const text = fs.readFileSync(path.join(SB, 'msg/messages.js'), 'utf8');
    const re = /Blockly\.Msg\.([A-Z0-9_]+)\s*=\s*'((?:[^'\\]|\\.)*)';/g;
    let m;
    while ((m = re.exec(text))) MSG_ALL.en[m[1]] = m[2].replace(/\\'/g, '\'');
    const all = fs.readFileSync(path.join(SB, 'msg/scratch_msgs.js'), 'utf8');
    ['zh-tw', 'zh-cn'].forEach(l => {
        const start = all.indexOf(`Blockly.ScratchMsgs.locales["${l}"] =`);
        const open = all.indexOf('{', start);
        const close = all.indexOf('};', open);
        MSG_ALL[l] = JSON.parse(all.slice(open, close + 1));
    });
}

const used = new Set();
const msgRef = v => {
    if (typeof v === 'string' && v.indexOf('@@') === 0) {
        used.add(v.slice(2));
        return {k: v.slice(2)};
    }
    return v;
};

const ICONS = [['green-flag', '🏁'], ['rotate-right', '↻'], ['rotate-left', '↺']];

function convertArg (a) {
    const t = a.type;
    if (t === 'input_value') return a.check === 'Boolean' ? {i: a.name, b: 1} : {i: a.name};
    if (t === 'input_statement') return {s: a.name};
    if (t === 'field_image') {
        const src = String(a.src || '');
        const hit = ICONS.find(x => src.indexOf(x[0]) >= 0);
        return {img: hit ? hit[1] : ''};
    }
    if (t === 'field_dropdown') {
        const out = {f: a.name};
        if (Array.isArray(a.options)) out.o = a.options.map(o => [msgRef(o[0]), o[1]]);
        return out;
    }
    if (t === 'field_variable' || t === 'field_variable_getter' || t === 'field_input' ||
        t === 'field_textinput' || t === 'field_number' || t === 'field_angle' || t === 'field_colour_slider' ||
        t === 'field_note' || t === 'field_matrix') {
        return {f: a.name};
    }
    return {skip: t};
}

const BLOCKS = {};
Object.keys(Blocks).forEach(opcode => {
    let json = null;
    const self = new Proxy({}, {
        get: (t, k) => (k === 'jsonInit' ? j => {
            json = j;
        } : mock)
    });
    try {
        Blocks[opcode].init.call(self);
    } catch (e) {
        return;
    }
    if (!json) return;
    const lines = [];
    for (let n = 0; typeof json[`message${n}`] !== 'undefined'; n++) {
        const args = (json[`args${n}`] || []).map(convertArg);
        lines.push([msgRef(json[`message${n}`]), args]);
    }
    if (!lines.length) return;
    const ext = Array.isArray(json.extensions) ? json.extensions : [];
    let shape = '';
    if (json.output === 'Boolean' || ext.indexOf('output_boolean') >= 0) shape = 'b';
    else if (Object.prototype.hasOwnProperty.call(json, 'output') || Object.prototype.hasOwnProperty.call(json, 'outputShape') ||
        ext.indexOf('output_number') >= 0 || ext.indexOf('output_string') >= 0) shape = 'r';
    const out = {l: lines};
    if (shape) out.o = shape;
    BLOCKS[opcode] = out;
});

const MSG = {};
LANGS.forEach(l => {
    MSG[l] = {};
    Array.from(used).sort().forEach(k => {
        const v = MSG_ALL[l][k] || MSG_ALL.en[k];
        if (typeof v === 'string') MSG[l][k] = v;
    });
});

const header = `// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
// 自動產生，請勿手改：node source/scratch-vm/src/extensions/scratch3_claude/tools/make-core-blocks.js
// 內建積木的文字與參數取自 scratch-blocks（Apache-2.0，Copyright MIT / Scratch Foundation）。
/* eslint-disable */
`;
const body = `${header}module.exports = ${JSON.stringify({MSG, BLOCKS})};\n`;
['source', 'node_modules'].forEach(base => {
    const out = path.join(ROOT, base, 'scratch-vm/src/extensions/scratch3_claude/core-blocks.js');
    fs.writeFileSync(out, body);
    console.log(`寫入 ${path.relative(ROOT, out)}（${Object.keys(BLOCKS).length} 塊積木、${used.size} 則文字、${body.length} 位元組）`);
});
