// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * Scratch 積木 → 中間表示（IR）
 *
 * 輸入是 Scratch 的積木物件（target.blocks._blocks：{id: {opcode, inputs, fields, next, topLevel, shadow}}），
 * 從「當 Arduino 開機」帽子積木往下讀，轉成和 Scratch 無關的語法樹，再交給
 * uno-cgen.js（Arduino C 程式碼）和 uno-bytecode.js（直譯韌體的指令碼）。兩者用同一棵樹，行為才會一致。
 *
 * 純 JavaScript，不依賴 Scratch，可在 Node 測試。
 */
const EXT = 'arduinoUno';
const HAT = EXT + '_whenStart';

const NEO_MAX = 100; // 和韌體的 NEO_MAX 一樣

const MATHOPS = ['abs', 'floor', 'ceiling', 'sqrt', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'ln', 'log',
    'e ^', '10 ^'];

/** Scratch 的 Cast.toNumber：不是數字的文字當 0 */
const toNumber = v => {
    if (typeof v === 'number') return isNaN(v) ? 0 : v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    const s = String(v).trim();
    if (s === '') return 0;
    const n = Number(s);
    return isNaN(n) ? 0 : n;
};

const isNumericText = v => {
    const s = String(v).trim();
    return s === '' || !isNaN(Number(s));
};

class CompileError {
    constructor (key, blockId, info) {
        this.key = key; // translation.js 的鍵
        this.blockId = blockId || null;
        this.info = info || '';
    }
}

/**
 * @param {Array<{name: string, blocks: object, variables: object}>} targets 每個角色／舞台的積木與變數
 * @return {{program: ?object, errors: CompileError[]}}
 *   program = {vars: [{id, name}], body: [陳述], uses: {...}}
 */
const buildIR = targets => {
    const errors = [];
    const hats = [];
    targets.forEach(t => {
        Object.keys(t.blocks).forEach(id => {
            const b = t.blocks[id];
            if (b && b.opcode === HAT && b.topLevel) hats.push({target: t, id});
        });
    });
    if (hats.length === 0) return {program: null, errors: [new CompileError('errNoStart')]};
    if (hats.length > 1) {
        return {program: null, errors: hats.slice(1).map(h => new CompileError('errMultiStart', h.id))};
    }
    const {target, id: hatId} = hats[0];
    const blocks = target.blocks;
    const vars = [];
    const varIndex = {};
    const uses = {servo: {}, print: false, random: false, ultra: false, mod: false, sin: false, cos: false,
        neo: null, dht: {}, lcd: false, lcdAddr: 0x27};
    const neoUses = [];
    let lcdAddrSet = false;

    const err = (key, blockId, info) => {
        errors.push(new CompileError(key, blockId, info));
        return {t: 'num', v: 0};
    };

    const varRef = (field, blockId) => {
        if (!field) return err('errVar', blockId);
        const vid = field.id || field.value;
        if (!(vid in varIndex)) {
            varIndex[vid] = vars.length;
            vars.push({id: vid, name: String(field.value)});
        }
        return varIndex[vid];
    };

    /** 讀一個輸入格：回傳 {lit: 文字} 或 {block: id} 或 null（空的） */
    const inputOf = (block, name) => {
        const inp = block.inputs && block.inputs[name];
        // 不接受積木的選單（acceptReporters: false）在編輯器裡是積木本身的欄位，不是選單積木
        const field = block.fields && block.fields[name];
        if ((!inp || !inp.block) && field) return {lit: field.value, id: block.id};
        if (!inp || !inp.block) return null;
        const b = blocks[inp.block];
        if (!b) return null;
        if (b.shadow) {
            const f = b.fields || {};
            const key = Object.keys(f)[0];
            return {lit: key ? f[key].value : '', id: inp.block};
        }
        return {block: inp.block};
    };

    /** 數字運算式 */
    const num = (block, name) => {
        const i = inputOf(block, name);
        if (!i) return {t: 'num', v: 0};
        if ('lit' in i) {
            if (!isNumericText(i.lit)) return err('errText', block.id, String(i.lit));
            return {t: 'num', v: toNumber(i.lit)};
        }
        return expr(i.block);
    };

    /** 條件格（六角形）：空的當作不成立 */
    const cond = (block, name) => {
        const i = inputOf(block, name);
        if (!i) return {t: 'num', v: 0};
        if ('lit' in i) return {t: 'num', v: toNumber(i.lit) ? 1 : 0};
        return expr(i.block);
    };

    /** 選單格：選單值 → 數字（可以放數字積木） */
    const menuNum = (block, name, map) => {
        const i = inputOf(block, name);
        if (!i) return {t: 'num', v: 0};
        if ('lit' in i) {
            const s = String(i.lit).trim();
            if (map && s.toUpperCase() in map) return {t: 'num', v: map[s.toUpperCase()]};
            if (!isNumericText(s)) return err('errText', block.id, s);
            return {t: 'num', v: toNumber(s)};
        }
        return expr(i.block);
    };

    const LEVELS = {HIGH: 1, LOW: 0, ON: 1, OFF: 0};
    const ANALOG = {A0: 0, A1: 1, A2: 2, A3: 3, A4: 4, A5: 5};
    // 數位腳位選單的 A0～A5 = 14～19
    const PINS = {A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19};
    const pin = (block, name) => menuNum(block, name, PINS);

    const expr = id => {
        const b = blocks[id];
        if (!b) return {t: 'num', v: 0};
        const op = b.opcode;
        switch (op) {
        case 'operator_add': return {t: 'bin', op: '+', a: num(b, 'NUM1'), b: num(b, 'NUM2')};
        case 'operator_subtract': return {t: 'bin', op: '-', a: num(b, 'NUM1'), b: num(b, 'NUM2')};
        case 'operator_multiply': return {t: 'bin', op: '*', a: num(b, 'NUM1'), b: num(b, 'NUM2')};
        case 'operator_divide': return {t: 'bin', op: '/', a: num(b, 'NUM1'), b: num(b, 'NUM2')};
        case 'operator_mod': uses.mod = true; return {t: 'bin', op: '%', a: num(b, 'NUM1'), b: num(b, 'NUM2')};
        case 'operator_lt': return {t: 'bin', op: '<', a: num(b, 'OPERAND1'), b: num(b, 'OPERAND2')};
        case 'operator_gt': return {t: 'bin', op: '>', a: num(b, 'OPERAND1'), b: num(b, 'OPERAND2')};
        case 'operator_equals': return {t: 'bin', op: '==', a: num(b, 'OPERAND1'), b: num(b, 'OPERAND2')};
        case 'operator_and': return {t: 'bin', op: '&&', a: cond(b, 'OPERAND1'), b: cond(b, 'OPERAND2')};
        case 'operator_or': return {t: 'bin', op: '||', a: cond(b, 'OPERAND1'), b: cond(b, 'OPERAND2')};
        case 'operator_not': return {t: 'not', a: cond(b, 'OPERAND')};
        case 'operator_random': uses.random = true; return {t: 'random', a: num(b, 'FROM'), b: num(b, 'TO')};
        case 'operator_round': return {t: 'round', a: num(b, 'NUM')};
        case 'operator_mathop': {
            const name = String((b.fields.OPERATOR || {}).value || '').toLowerCase();
            const k = MATHOPS.indexOf(name);
            if (k < 0) return err('errBlock', id, op);
            if (name === 'sin') uses.sin = true;
            if (name === 'cos') uses.cos = true;
            return {t: 'math', k, name, a: num(b, 'NUM')};
        }
        case 'data_variable': return {t: 'var', v: varRef(b.fields.VARIABLE, id)};
        case EXT + '_digitalRead': return {t: 'dread', pin: pin(b, 'PIN')};
        case EXT + '_analogRead': return {t: 'aread', ch: menuNum(b, 'PIN', ANALOG)};
        case EXT + '_buttonPressed': {
            const m = inputOf(b, 'MODE');
            const mode = (m && 'lit' in m && String(m.lit) === 'module') ? 1 : 0;
            return {t: 'button', pin: pin(b, 'PIN'), mode};
        }
        case EXT + '_ultrasonic': uses.ultra = true; return {t: 'ultra', trig: pin(b, 'TRIG'), echo: pin(b, 'ECHO')};
        case EXT + '_dhtTemp':
        case EXT + '_dhtHum': {
            const pin = menuNum(b, 'PIN', PINS);
            if (pin.t !== 'num') return err('errDhtPin', id);
            const p = Math.round(pin.v);
            if (p < 2 || p > 19) return err('errPin', id, String(p));
            uses.dht[p] = true;
            return {t: 'dht', pin: p, kind: op === EXT + '_dhtHum' ? 1 : 0};
        }
        case EXT + '_note': {
            const m = inputOf(b, 'NOTE');
            return {t: 'num', v: m && 'lit' in m ? toNumber(m.lit) : 0};
        }
        default:
            return err('errBlock', id, op);
        }
    };

    /** 序列埠輸出的內容：文字片段與數字 */
    const printParts = (block, name, parts) => {
        const i = inputOf(block, name);
        if (!i) return parts;
        if ('lit' in i) {
            const s = String(i.lit);
            if (s !== '') parts.push({s});
            return parts;
        }
        const b = blocks[i.block];
        if (b && b.opcode === 'operator_join') {
            printParts(b, 'STRING1', parts);
            printParts(b, 'STRING2', parts);
            return parts;
        }
        parts.push({e: expr(i.block)});
        return parts;
    };

    const stmts = (firstId, depth) => {
        const out = [];
        let id = firstId;
        let guard = 0;
        while (id && guard++ < 100000) {
            const b = blocks[id];
            if (!b) break;
            const s = stmt(b, depth);
            if (s) out.push(s);
            id = b.next;
        }
        return out;
    };

    const sub = (b, name, depth) => {
        const inp = b.inputs && b.inputs[name];
        return inp && inp.block ? stmts(inp.block, depth + 1) : [];
    };

    const stmt = (b, depth) => {
        const op = b.opcode;
        const id = b.id;
        switch (op) {
        case 'control_forever': return {t: 'forever', body: sub(b, 'SUBSTACK', depth), id};
        case 'control_repeat': return {t: 'repeat', n: num(b, 'TIMES'), body: sub(b, 'SUBSTACK', depth), depth, id};
        case 'control_repeat_until': return {t: 'until', c: cond(b, 'CONDITION'), body: sub(b, 'SUBSTACK', depth), id};
        case 'control_while': return {t: 'while', c: cond(b, 'CONDITION'), body: sub(b, 'SUBSTACK', depth), id};
        case 'control_if': return {t: 'if', c: cond(b, 'CONDITION'), then: sub(b, 'SUBSTACK', depth), els: null, id};
        case 'control_if_else':
            return {t: 'if', c: cond(b, 'CONDITION'), then: sub(b, 'SUBSTACK', depth), els: sub(b, 'SUBSTACK2', depth),
                id};
        case 'control_wait': return {t: 'delay', ms: {t: 'bin', op: '*', a: num(b, 'DURATION'), b: {t: 'num', v: 1000}},
            sec: true, id};
        case 'control_wait_until': return {t: 'waitUntil', c: cond(b, 'CONDITION'), id};
        case 'control_stop': {
            const opt = String(((b.fields || {}).STOP_OPTION || {}).value || 'all');
            if (opt === 'other scripts in sprite' || opt === 'other scripts in stage') return null;
            return {t: 'stop', id};
        }
        case 'data_setvariableto': {
            const v = varRef(b.fields.VARIABLE, id);
            return {t: 'set', v, e: num(b, 'VALUE'), id};
        }
        case 'data_changevariableby': {
            const v = varRef(b.fields.VARIABLE, id);
            return {t: 'set', v, e: {t: 'bin', op: '+', a: {t: 'var', v}, b: num(b, 'VALUE')}, change: true, id};
        }
        case EXT + '_digitalWrite':
            return {t: 'dwrite', pin: pin(b, 'PIN'), val: menuNum(b, 'LEVEL', LEVELS), id};
        case EXT + '_pwmWrite': return {t: 'pwm', pin: menuNum(b, 'PIN'), val: num(b, 'VALUE'), id};
        case EXT + '_rgbLed': {
            // 共陽極（V 接 5V）：輸出低才亮，所以送 255 減去亮度
            const m = inputOf(b, 'TYPE');
            const anode = !(m && 'lit' in m && String(m.lit) === 'cathode');
            return {t: 'rgb', pins: ['RPIN', 'GPIN', 'BPIN'].map(k => menuNum(b, k)),
                vals: ['R', 'G', 'B'].map(k => num(b, k)), anode, id};
        }
        case EXT + '_waitMs': return {t: 'delay', ms: num(b, 'MS'), id};
        case EXT + '_servoWrite': {
            const pin = menuNum(b, 'PIN', PINS);
            if (pin.t !== 'num') return err('errServoPin', id) && null;
            const p = Math.round(pin.v);
            if (p < 2 || p > 19) return err('errPin', id, String(p)) && null;
            uses.servo[p] = true;
            return {t: 'servo', pin: {t: 'num', v: p}, angle: num(b, 'ANGLE'), id};
        }
        case EXT + '_serialPrint': uses.print = true; return {t: 'print', parts: printParts(b, 'TEXT', []), id};
        case EXT + '_buzzerPlay': return {t: 'tone', pin: pin(b, 'PIN'), hz: num(b, 'FREQ'), ms: num(b, 'MS'), id};
        case EXT + '_buzzerStart': return {t: 'toneOn', pin: pin(b, 'PIN'), hz: num(b, 'FREQ'), id};
        case EXT + '_buzzerStop': return {t: 'toneOff', pin: pin(b, 'PIN'), id};
        case EXT + '_neoSetup': {
            // 燈條是「設定」：程式一開始就準備好（和 Arduino 的全域物件一樣），積木本身不產生動作
            const pin = menuNum(b, 'PIN', PINS);
            const count = num(b, 'COUNT');
            if (pin.t !== 'num' || count.t !== 'num') return err('errNeoPin', id) && null;
            const p = Math.round(pin.v);
            const n = Math.round(count.v);
            if (p < 2 || p > 19) return err('errPin', id, String(p)) && null;
            if (n < 1 || n > NEO_MAX) return err('errNeoCount', id, String(NEO_MAX)) && null;
            if (uses.neo && (uses.neo.pin !== p || uses.neo.count !== n)) return err('errNeoMulti', id) && null;
            uses.neo = {pin: p, count: n};
            return null;
        }
        case EXT + '_neoPixel':
            neoUses.push(id);
            return {t: 'neoPixel', n: num(b, 'N'), r: num(b, 'R'), g: num(b, 'G'), b: num(b, 'B'), id};
        case EXT + '_neoFill':
            neoUses.push(id);
            return {t: 'neoFill', r: num(b, 'R'), g: num(b, 'G'), b: num(b, 'B'), id};
        case EXT + '_neoClear': neoUses.push(id); return {t: 'neoClear', id};
        case EXT + '_neoBrightness': neoUses.push(id); return {t: 'neoBright', v: num(b, 'B'), id};
        case EXT + '_lcdSetup': {
            const m = inputOf(b, 'ADDR');
            const addr = parseInt(m && 'lit' in m ? String(m.lit) : '0x27', 16) || 0x27;
            if (lcdAddrSet && uses.lcdAddr !== addr) return err('errLcdMulti', id) && null;
            lcdAddrSet = true;
            uses.lcdAddr = addr;
            uses.lcd = true;
            return null;
        }
        case EXT + '_lcdPrint': {
            uses.lcd = true;
            const parts = printParts(b, 'TEXT', []);
            parts.forEach(p => {
                if ('s' in p && /[^\x20-\x7E]/.test(p.s)) err('errLcdText', id, p.s);
            });
            return {t: 'lcdPrint', row: num(b, 'ROW'), col: num(b, 'COL'), parts, id};
        }
        case EXT + '_lcdClear': uses.lcd = true; return {t: 'lcdClear', id};
        case EXT + '_lcdBacklight': {
            uses.lcd = true;
            const m = inputOf(b, 'ONOFF');
            return {t: 'lcdLight', on: m && 'lit' in m && String(m.lit) === 'off' ? 0 : 1, id};
        }
        // 這些積木在瀏覽器執行（燒錄、顯示程式碼），不屬於 Arduino 程式
        case EXT + '_upload':
        case EXT + '_showCode':
        case EXT + '_hideCode':
            return null;
        default:
            err('errBlock', id, op);
            return null;
        }
    };

    const hat = blocks[hatId];
    const body = stmts(hat.next, 0);
    if (!uses.neo && neoUses.length) err('errNeoNoSetup', neoUses[0]);
    return {program: {vars, body, uses, targetName: target.name}, errors};
};

/** 從 Scratch runtime 收集所有角色與舞台的積木（給 index.js 用） */
const targetsFromRuntime = runtime => (runtime.targets || [])
    .filter(t => t.isOriginal)
    .map(t => ({name: t.getName ? t.getName() : '', blocks: t.blocks._blocks, variables: t.variables}));

module.exports = {buildIR, targetsFromRuntime, toNumber, CompileError, HAT, EXT, MATHOPS, NEO_MAX};
