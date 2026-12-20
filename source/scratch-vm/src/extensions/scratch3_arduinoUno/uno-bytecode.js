// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 中間表示（uno-ir.js）→ 直譯韌體的指令碼，以及和韌體合成可燒錄的 Intel HEX
 *
 * 指令碼放在快閃記憶體 PROG_ADDR（0x3800）：
 *   'O' 'S' 'E' 'P'、版本(1)、變數數量(1)、長度(2, LE)、檢查碼(2, LE，所有指令位元組相加)、指令…
 * 指令（和 firmware/osep_uno_fw.c 一致；數字一律是 32 位元 float，堆疊式）：
 *   0x00 HALT、0x01 PUSH f32、0x02 LOAD v、0x03 STORE v、0x04 POP、
 *   0x10 ADD、SUB、MUL、DIV、MOD、NEG、LT、GT、EQ、AND、OR、NOT、RANDOM、ROUND、0x1E MATH k、
 *   0x20 JMP addr16、0x21 JZ addr16（位址從指令開頭算）、
 *   0x30 DELAY、DWRITE、PWM、DREAD、AREAD、BUTTON、SERVO、ULTRA、
 *   0x38 TONE、NOTONE、NEO_SETUP、NEO_PIXEL、NEO_FILL、NEO_CLEAR、NEO_BRIGHT、DHT、
 *   0x40 PNUM、0x41 PSTR n 位元組…、0x42 PNL、
 *   0x43 LCD_INIT、LCD_AT、0x45 LCD_STR n 位元組…、LCD_NUM、LCD_CLEAR、LCD_LIGHT
 */
const fw = require('./fw-hex');

const OP = {
    HALT: 0x00, PUSH: 0x01, LOAD: 0x02, STORE: 0x03, POP: 0x04,
    ADD: 0x10, SUB: 0x11, MUL: 0x12, DIV: 0x13, MOD: 0x14, NEG: 0x15, LT: 0x16, GT: 0x17, EQ: 0x18,
    AND: 0x19, OR: 0x1A, NOT: 0x1B, RANDOM: 0x1C, ROUND: 0x1D, MATH: 0x1E,
    JMP: 0x20, JZ: 0x21,
    DELAY: 0x30, DWRITE: 0x31, PWM: 0x32, DREAD: 0x33, AREAD: 0x34, BUTTON: 0x35, SERVO: 0x36, ULTRA: 0x37,
    TONE: 0x38, NOTONE: 0x39, NEO_SETUP: 0x3A, NEO_PIXEL: 0x3B, NEO_FILL: 0x3C, NEO_CLEAR: 0x3D, NEO_BRIGHT: 0x3E,
    DHT: 0x3F,
    PNUM: 0x40, PSTR: 0x41, PNL: 0x42,
    LCD_INIT: 0x43, LCD_AT: 0x44, LCD_STR: 0x45, LCD_NUM: 0x46, LCD_CLEAR: 0x47, LCD_LIGHT: 0x48
};
const BIN = {'+': OP.ADD, '-': OP.SUB, '*': OP.MUL, '/': OP.DIV, '%': OP.MOD, '<': OP.LT, '>': OP.GT,
    '==': OP.EQ, '&&': OP.AND, '||': OP.OR};

const PROG_ADDR = fw.progAddr;
const HEADER_LEN = 10;
const FLASH_END = 0x7E00; // Optiboot 從這裡開始
const MAX_CODE = FLASH_END - PROG_ADDR - HEADER_LEN;
const MAX_VARS = 100;
const PAGE = 128;

/** 程式太大：丟出 {tooBig: 'code' | 'vars'} */
const TooBig = function (what) {
    this.tooBig = what;
};

/**
 * @param {object} program buildIR 的 program
 * @return {{code: Uint8Array, nvars: number}}
 */
const compileBytecode = program => {
    const bytes = [];
    let nvars = program.vars.length;
    const f32 = new DataView(new ArrayBuffer(4));
    const emit = (...b) => b.forEach(x => bytes.push(x & 0xFF));
    const push = v => {
        f32.setFloat32(0, v, true);
        emit(OP.PUSH, f32.getUint8(0), f32.getUint8(1), f32.getUint8(2), f32.getUint8(3));
    };
    const jump = op => {
        emit(op, 0, 0);
        return bytes.length - 2; // 之後補位址
    };
    const patch = (at, addr) => {
        bytes[at] = addr & 0xFF;
        bytes[at + 1] = (addr >> 8) & 0xFF;
    };
    const tmpVar = () => {
        const v = nvars++;
        if (nvars > MAX_VARS) throw new TooBig('vars');
        return v;
    };

    const ex = e => {
        switch (e.t) {
        case 'num': push(e.v); break;
        case 'var': emit(OP.LOAD, e.v); break;
        case 'bin': ex(e.a); ex(e.b); emit(BIN[e.op]); break;
        case 'not': ex(e.a); emit(OP.NOT); break;
        case 'random': ex(e.a); ex(e.b); emit(OP.RANDOM); break;
        case 'round': ex(e.a); emit(OP.ROUND); break;
        case 'math': ex(e.a); emit(OP.MATH, e.k); break;
        case 'dread': ex(e.pin); emit(OP.DREAD); break;
        case 'aread': ex(e.ch); emit(OP.AREAD); break;
        case 'button': ex(e.pin); push(e.mode); emit(OP.BUTTON); break;
        case 'ultra': ex(e.trig); ex(e.echo); emit(OP.ULTRA); break;
        case 'dht': push(e.pin); push(e.kind); emit(OP.DHT); break;
        default: push(0);
        }
    };

    const utf8 = s => Array.from(unescape(encodeURIComponent(s))).map(c => c.charCodeAt(0));

    const st = list => list.forEach(s => {
        switch (s.t) {
        case 'dwrite': ex(s.pin); ex(s.val); emit(OP.DWRITE); break;
        case 'pwm': ex(s.pin); ex(s.val); emit(OP.PWM); break;
        case 'rgb':
            s.pins.forEach((p, i) => {
                ex(p);
                if (s.anode) {
                    push(255);
                    ex(s.vals[i]);
                    emit(OP.SUB);
                } else {
                    ex(s.vals[i]);
                }
                emit(OP.PWM);
            });
            break;
        case 'servo': ex(s.pin); ex(s.angle); emit(OP.SERVO); break;
        case 'delay': ex(s.ms); emit(OP.DELAY); break;
        case 'print':
            s.parts.forEach(p => {
                if ('s' in p) {
                    const b = utf8(p.s);
                    for (let i = 0; i < b.length; i += 255) {
                        const chunk = b.slice(i, i + 255);
                        emit(OP.PSTR, chunk.length, ...chunk);
                    }
                } else {
                    ex(p.e);
                    emit(OP.PNUM);
                }
            });
            emit(OP.PNL);
            break;
        case 'set': ex(s.e); emit(OP.STORE, s.v); break;
        case 'tone': {
            // 發聲 → 等待 → 停止；腳位不是固定數字時先存起來，只算一次
            let pinAgain;
            if (s.pin.t === 'num') {
                pinAgain = () => ex(s.pin);
            } else {
                const v = tmpVar();
                ex(s.pin);
                emit(OP.STORE, v);
                pinAgain = () => emit(OP.LOAD, v);
            }
            pinAgain();
            ex(s.hz);
            emit(OP.TONE);
            ex(s.ms);
            emit(OP.DELAY);
            pinAgain();
            emit(OP.NOTONE);
            break;
        }
        case 'toneOn': ex(s.pin); ex(s.hz); emit(OP.TONE); break;
        case 'toneOff': ex(s.pin); emit(OP.NOTONE); break;
        case 'neoPixel': ex(s.n); ex(s.r); ex(s.g); ex(s.b); emit(OP.NEO_PIXEL); break;
        case 'neoFill': ex(s.r); ex(s.g); ex(s.b); emit(OP.NEO_FILL); break;
        case 'neoClear': emit(OP.NEO_CLEAR); break;
        case 'neoBright': ex(s.v); emit(OP.NEO_BRIGHT); break;
        case 'lcdPrint':
            ex(s.row);
            ex(s.col);
            emit(OP.LCD_AT);
            s.parts.forEach(p => {
                if ('s' in p) {
                    const b = utf8(p.s);
                    for (let i = 0; i < b.length; i += 255) {
                        const chunk = b.slice(i, i + 255);
                        emit(OP.LCD_STR, chunk.length, ...chunk);
                    }
                } else {
                    ex(p.e);
                    emit(OP.LCD_NUM);
                }
            });
            break;
        case 'lcdClear': emit(OP.LCD_CLEAR); break;
        case 'lcdLight': push(s.on); emit(OP.LCD_LIGHT); break;
        case 'if': {
            ex(s.c);
            const jz = jump(OP.JZ);
            st(s.then);
            if (s.els) {
                const jend = jump(OP.JMP);
                patch(jz, bytes.length);
                st(s.els);
                patch(jend, bytes.length);
            } else {
                patch(jz, bytes.length);
            }
            break;
        }
        case 'repeat': {
            const c = tmpVar();
            ex(s.n);
            emit(OP.ROUND, OP.STORE, c);
            const top = bytes.length;
            emit(OP.LOAD, c);
            push(0);
            emit(OP.GT);
            const jz = jump(OP.JZ);
            st(s.body);
            emit(OP.LOAD, c);
            push(1);
            emit(OP.SUB, OP.STORE, c);
            patch(jump(OP.JMP), top);
            patch(jz, bytes.length);
            break;
        }
        case 'until':
        case 'while': {
            const top = bytes.length;
            ex(s.c);
            if (s.t === 'until') emit(OP.NOT);
            const jz = jump(OP.JZ);
            st(s.body);
            patch(jump(OP.JMP), top);
            patch(jz, bytes.length);
            break;
        }
        case 'waitUntil': {
            const top = bytes.length;
            ex(s.c);
            patch(jump(OP.JZ), top);
            break;
        }
        case 'forever': {
            const top = bytes.length;
            st(s.body);
            patch(jump(OP.JMP), top);
            break;
        }
        case 'stop': emit(OP.HALT); break;
        }
        if (bytes.length > MAX_CODE) throw new TooBig('code');
    });

    // 程式開始前先準備燈條、LCD（和 Arduino 程式的 setup() 開頭一樣）
    const uses = program.uses || {};
    if (uses.neo) {
        push(uses.neo.pin);
        push(uses.neo.count);
        emit(OP.NEO_SETUP);
    }
    if (uses.lcd) {
        push(uses.lcdAddr || 0x27);
        emit(OP.LCD_INIT);
    }
    st(program.body);
    emit(OP.HALT);
    if (bytes.length > MAX_CODE) throw new TooBig('code');
    return {code: Uint8Array.from(bytes), nvars};
};

/** 指令碼加上檔頭 */
const programImage = (code, nvars) => {
    const img = new Uint8Array(HEADER_LEN + code.length);
    img.set([0x4F, 0x53, 0x45, 0x50, fw.version, nvars & 0xFF, code.length & 0xFF, (code.length >> 8) & 0xFF]);
    let sum = 0;
    for (let i = 0; i < code.length; i++) sum = (sum + code[i]) & 0xFFFF;
    img[8] = sum & 0xFF;
    img[9] = (sum >> 8) & 0xFF;
    img.set(code, HEADER_LEN);
    return img;
};

/** Intel HEX 文字 → {address: byte} 的稀疏陣列 */
const parseHex = text => {
    const mem = new Map();
    let base = 0;
    text.split(/\r?\n/).forEach(line => {
        line = line.trim();
        if (!line.startsWith(':')) return;
        const n = parseInt(line.substr(1, 2), 16);
        const addr = parseInt(line.substr(3, 4), 16);
        const type = parseInt(line.substr(7, 2), 16);
        if (type === 0) {
            for (let i = 0; i < n; i++) mem.set(base + addr + i, parseInt(line.substr(9 + i * 2, 2), 16));
        } else if (type === 2) {
            base = parseInt(line.substr(9, 4), 16) << 4;
        } else if (type === 4) {
            base = parseInt(line.substr(9, 4), 16) << 16;
        }
    });
    return mem;
};

/** 韌體＋指令碼 → 要燒錄的頁（128 位元組一頁，空的頁略過） */
const buildPages = (code, nvars) => {
    const mem = parseHex(fw.hex);
    const img = programImage(code, nvars);
    for (let i = 0; i < img.length; i++) mem.set(PROG_ADDR + i, img[i]);
    const pages = new Map();
    mem.forEach((v, addr) => {
        const p = addr - (addr % PAGE);
        if (!pages.has(p)) pages.set(p, new Uint8Array(PAGE).fill(0xFF));
        pages.get(p)[addr % PAGE] = v;
    });
    return Array.from(pages.keys()).sort((a, b) => a - b).map(addr => ({addr, data: pages.get(addr)}));
};

/** 頁 → Intel HEX 文字（下載、測試用） */
const pagesToHex = pages => {
    const lines = [];
    const hx = (v, n) => v.toString(16).toUpperCase().padStart(n, '0');
    pages.forEach(({addr, data}) => {
        for (let o = 0; o < data.length; o += 16) {
            const chunk = data.slice(o, o + 16);
            const a = addr + o;
            let sum = chunk.length + ((a >> 8) & 0xFF) + (a & 0xFF);
            let s = ':' + hx(chunk.length, 2) + hx(a, 4) + '00';
            chunk.forEach(b => {
                s += hx(b, 2);
                sum += b;
            });
            lines.push(s + hx((-sum) & 0xFF, 2));
        }
    });
    lines.push(':00000001FF');
    return lines.join('\n') + '\n';
};

module.exports = {compileBytecode, programImage, buildPages, pagesToHex, parseHex, OP, TooBig,
    PROG_ADDR, MAX_CODE, MAX_VARS, PAGE};
