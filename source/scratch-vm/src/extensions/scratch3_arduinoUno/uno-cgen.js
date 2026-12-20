// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 中間表示（uno-ir.js）→ Arduino C 程式碼
 *
 * 產生的程式可以直接貼到 Arduino IDE 燒錄，行為和直譯韌體（firmware/osep_uno_fw.c）一致：
 * 變數都是 float；除法一律是小數除法；四捨五入、餘數、隨機、sin／cos 都照 Scratch 的算法。
 * 最後一塊是「重複無限次」時，前面的積木放進 setup()，重複的內容放進 loop()。
 */
const C_RESERVED = ('auto break case char const continue default do double else enum extern float for goto if int ' +
    'long register return short signed sizeof static struct switch typedef union unsigned void volatile while ' +
    'bool true false class new delete this public private protected template namespace using operator ' +
    'setup loop delay digitalWrite digitalRead analogWrite analogRead pinMode Serial HIGH LOW INPUT OUTPUT ' +
    'INPUT_PULLUP PI min max abs round sq constrain map random randomSeed millis micros tone noTone Servo String ' +
    'byte word boolean radians degrees sin cos tan sqrt pow exp log floor ceil fabs A0 A1 A2 A3 A4 A5 ' +
    'printNumber readUltrasonic servoWrite randomBetween scratchMod scratchSin scratchCos ' +
    'Print Wire DHT DHT11 strip lcd color255 neoPixel neoFill buzzerTone buzzerPlay lcdAt ' +
    'Adafruit_NeoPixel LiquidCrystal_I2C NEO_GRB NEO_KHZ800').split(' ');

const COMMENTS = {
    'en': {
        head: 'Generated from Scratch blocks by the OSEP "Arduino Uno Upload" extension.',
        head2: 'You can paste it into the Arduino IDE (board: Arduino Uno).',
        once: 'The program runs once and then stops here.',
        stop: 'stop all',
        empty: '(no blocks under "when Arduino starts")',
        rgbAnode: 'RGB LED, common anode: LOW is on, so write 255 minus the brightness',
        rgbCathode: 'RGB LED, common cathode'
    },
    'zh-tw': {
        head: '這段程式由 OSEP Scratch「Arduino Uno 燒錄」擴充功能從積木產生。',
        head2: '可以貼到 Arduino IDE 燒錄（開發板選 Arduino Uno）。',
        once: '程式執行一次就停在這裡。',
        stop: '停止全部',
        empty: '（「當 Arduino 開機」下面還沒有積木）',
        rgbAnode: 'RGB 燈（共陽極）：輸出低才亮，所以送出 255 減去亮度',
        rgbCathode: 'RGB 燈（共陰極）'
    }
};

const PREC = {'||': 1, '&&': 2, '==': 3, '<': 4, '>': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6};

const numLit = v => {
    if (!isFinite(v)) return v > 0 ? 'INFINITY' : (v < 0 ? '-INFINITY' : 'NAN');
    if (Number.isInteger(v)) return String(v);
    return String(Math.round(v * 1e6) / 1e6);
};

const quote = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')
    .replace(/\n/g, '\\n').replace(/\r/g, '') + '"';

/**
 * @param {object} program buildIR 的 program
 * @param {string} [lang] 註解語言：'zh-tw' 或 'en'
 * @return {string} Arduino C 程式碼
 */
const generateC = (program, lang) => {
    const L = COMMENTS[lang] || COMMENTS['zh-tw'];
    const uses = program.uses;
    const varNames = [];
    const taken = {};
    program.vars.forEach((v, i) => {
        let n = v.name;
        if (!/^[A-Za-z_][A-Za-z0-9_]{0,30}$/.test(n) || C_RESERVED.indexOf(n) >= 0 || taken[n] ||
            /^(v|servo|dht)\d+$/.test(n)) {
            n = 'v' + (i + 1);
        }
        taken[n] = true;
        varNames.push(n);
    });

    // 腳位模式：固定腳位只用一種模式時寫在 setup()，否則每次使用前設定
    const pinModes = {};
    const notePin = (pinExpr, mode) => {
        if (pinExpr.t !== 'num') return;
        const p = Math.round(pinExpr.v);
        pinModes[p] = pinModes[p] || {};
        pinModes[p][mode] = true;
    };
    const walkE = e => {
        if (!e) return;
        if (e.t === 'dread') notePin(e.pin, 'INPUT');
        if (e.t === 'button') notePin(e.pin, e.mode ? 'INPUT' : 'INPUT_PULLUP');
        if (e.t === 'ultra') { notePin(e.trig, 'ULTRA'); notePin(e.echo, 'ULTRA'); }
        ['a', 'b', 'pin', 'ch', 'trig', 'echo'].forEach(k => {
            if (e[k] && typeof e[k] === 'object') walkE(e[k]);
        });
    };
    const walkS = list => list.forEach(s => {
        if (s.t === 'dwrite') notePin(s.pin, 'OUTPUT');
        if (s.t === 'pwm') notePin(s.pin, 'OUTPUT');
        if (s.t === 'rgb') {
            s.pins.forEach(p => notePin(p, 'OUTPUT'));
            s.pins.concat(s.vals).forEach(walkE);
        }
        ['pin', 'val', 'ms', 'e', 'c', 'n', 'angle', 'hz', 'r', 'g', 'b', 'v', 'row', 'col'].forEach(k => {
            if (s[k] && typeof s[k] === 'object') walkE(s[k]);
        });
        if (s.parts) s.parts.forEach(p => p.e && walkE(p.e));
        ['body', 'then', 'els'].forEach(k => s[k] && walkS(s[k]));
    });
    walkS(program.body);
    const setupMode = {};
    Object.keys(pinModes).forEach(p => {
        const modes = Object.keys(pinModes[p]);
        if (modes.length === 1 && modes[0] !== 'ULTRA') setupMode[p] = modes[0];
    });
    const fixedPin = (pinExpr, mode) => pinExpr.t === 'num' && setupMode[Math.round(pinExpr.v)] === mode;

    const pinText = e => (e.t === 'num' ? String(Math.round(e.v)) : '(int)(' + ex(e, 0) + ')');

    // 運算式；ctx = 外層運算子的優先順序（需要時加括號）
    const ex = (e, ctx) => {
        switch (e.t) {
        case 'num': return numLit(e.v);
        case 'var': return varNames[e.v];
        case 'bin': {
            const p = PREC[e.op];
            let s;
            if (e.op === '%') return 'scratchMod(' + ex(e.a, 0) + ', ' + ex(e.b, 0) + ')';
            if (e.op === '/') {
                s = ex(e.a, p) + ' / ' + (e.b.t === 'num' && Number.isInteger(e.b.v) ? numLit(e.b.v) + '.0' :
                    ex(e.b, p + 1));
                if (e.a.t === 'num' && Number.isInteger(e.a.v) && e.b.t !== 'num') {
                    s = numLit(e.a.v) + '.0 / ' + ex(e.b, p + 1);
                }
            } else {
                s = ex(e.a, p) + ' ' + e.op + ' ' + ex(e.b, p + 1);
            }
            return p < ctx ? '(' + s + ')' : s;
        }
        case 'not': return '!' + ex(e.a, 99);
        case 'random': return 'randomBetween(' + ex(e.a, 0) + ', ' + ex(e.b, 0) + ')';
        case 'round': return 'floor(' + ex(e.a, 5) + ' + 0.5)';
        case 'math': {
            const a = ex(e.a, 0);
            switch (e.name) {
            case 'abs': return 'fabs(' + a + ')';
            case 'floor': return 'floor(' + a + ')';
            case 'ceiling': return 'ceil(' + a + ')';
            case 'sqrt': return 'sqrt(' + a + ')';
            case 'sin': return 'scratchSin(' + a + ')';
            case 'cos': return 'scratchCos(' + a + ')';
            case 'tan': return 'tan(radians(' + a + '))';
            case 'asin': return 'degrees(asin(' + a + '))';
            case 'acos': return 'degrees(acos(' + a + '))';
            case 'atan': return 'degrees(atan(' + a + '))';
            case 'ln': return 'log(' + a + ')';
            case 'log': return 'log10(' + a + ')';
            case 'e ^': return 'exp(' + a + ')';
            case '10 ^': return 'pow(10, ' + a + ')';
            }
            return '0';
        }
        case 'dread': {
            const r = 'digitalRead(' + pinText(e.pin) + ')';
            return fixedPin(e.pin, 'INPUT') ? r : '(pinMode(' + pinText(e.pin) + ', INPUT), ' + r + ')';
        }
        case 'aread': return 'analogRead(' + (e.ch.t === 'num' ? 'A' + Math.round(e.ch.v) : pinText(e.ch)) + ')';
        case 'button': {
            const mode = e.mode ? 'INPUT' : 'INPUT_PULLUP';
            const r = 'digitalRead(' + pinText(e.pin) + ') == ' + (e.mode ? 'HIGH' : 'LOW');
            const s = fixedPin(e.pin, mode) ? r : '(pinMode(' + pinText(e.pin) + ', ' + mode + '), ' + r + ')';
            return ctx > 3 ? '(' + s + ')' : s;
        }
        case 'ultra': return 'readUltrasonic(' + pinText(e.trig) + ', ' + pinText(e.echo) + ')';
        case 'dht': return 'dht' + e.pin + (e.kind ? '.readHumidity()' : '.readTemperature()');
        }
        return '0';
    };

    let loopVar = 0;
    const LOOP_VARS = 'ijklmnpqrs';
    const st = (list, ind) => {
        const out = [];
        list.forEach(s => {
            const pad = '  '.repeat(ind);
            switch (s.t) {
            case 'dwrite': {
                const val = s.val.t === 'num' ? (s.val.v !== 0 ? 'HIGH' : 'LOW') : '(' + ex(s.val, 0) + ') != 0 ? HIGH : LOW';
                if (!fixedPin(s.pin, 'OUTPUT')) out.push(pad + 'pinMode(' + pinText(s.pin) + ', OUTPUT);');
                out.push(pad + 'digitalWrite(' + pinText(s.pin) + ', ' + val + ');');
                break;
            }
            case 'pwm': {
                const v = s.val.t === 'num' ? String(Math.max(0, Math.min(255, Math.trunc(s.val.v)))) :
                    'constrain((int)(' + ex(s.val, 0) + '), 0, 255)';
                out.push(pad + 'analogWrite(' + pinText(s.pin) + ', ' + v + ');');
                break;
            }
            case 'rgb': {
                out.push(pad + '// ' + (s.anode ? L.rgbAnode : L.rgbCathode));
                s.pins.forEach((p, i) => {
                    const e = s.vals[i];
                    let v;
                    if (e.t === 'num') v = String(Math.max(0, Math.min(255, Math.trunc(s.anode ? 255 - e.v : e.v))));
                    else if (s.anode) v = 'constrain((int)(255 - ' + ex(e, 6) + '), 0, 255)';
                    else v = 'constrain((int)(' + ex(e, 0) + '), 0, 255)';
                    out.push(pad + 'analogWrite(' + pinText(p) + ', ' + v + ');');
                });
                break;
            }
            case 'servo': {
                const p = Math.round(s.pin.v);
                out.push(pad + 'servoWrite(servo' + p + ', ' + p + ', ' + ex(s.angle, 0) + ');');
                break;
            }
            case 'delay': {
                let ms;
                if (s.sec && s.ms.a.t === 'num') ms = numLit(Math.trunc(s.ms.a.v * 1000));
                else if (s.ms.t === 'num') ms = numLit(Math.trunc(s.ms.v));
                else ms = ex(s.ms, 0);
                out.push(pad + 'delay(' + ms + ');');
                break;
            }
            case 'print': {
                const parts = s.parts;
                const lastStr = parts.length && 's' in parts[parts.length - 1];
                parts.forEach((p, i) => {
                    if ('s' in p) {
                        const fn = lastStr && i === parts.length - 1 ? 'println' : 'print';
                        out.push(pad + 'Serial.' + fn + '(' + quote(p.s) + ');');
                    } else {
                        out.push(pad + 'printNumber(Serial, ' + ex(p.e, 0) + ');');
                    }
                });
                if (!lastStr) out.push(pad + 'Serial.println();');
                break;
            }
            case 'tone':
                out.push(pad + 'buzzerPlay(' + pinText(s.pin) + ', ' + ex(s.hz, 0) + ', ' + ex(s.ms, 0) + ');');
                break;
            case 'toneOn':
                out.push(pad + 'buzzerTone(' + pinText(s.pin) + ', ' + ex(s.hz, 0) + ');');
                break;
            case 'toneOff':
                out.push(pad + 'noTone(' + pinText(s.pin) + ');');
                break;
            case 'neoPixel':
                out.push(pad + 'neoPixel(' + [s.n, s.r, s.g, s.b].map(e => ex(e, 0)).join(', ') + ');');
                break;
            case 'neoFill':
                out.push(pad + 'neoFill(' + [s.r, s.g, s.b].map(e => ex(e, 0)).join(', ') + ');');
                break;
            case 'neoClear':
                out.push(pad + 'strip.clear();');
                out.push(pad + 'strip.show();');
                break;
            case 'neoBright':
                out.push(pad + 'strip.setBrightness(color255(' + ex(s.v, 0) + '));');
                out.push(pad + 'strip.show();');
                break;
            case 'lcdPrint':
                out.push(pad + 'lcdAt(' + ex(s.row, 0) + ', ' + ex(s.col, 0) + ');');
                s.parts.forEach(p => {
                    if ('s' in p) out.push(pad + 'lcd.print(' + quote(p.s) + ');');
                    else out.push(pad + 'printNumber(lcd, ' + ex(p.e, 0) + ');');
                });
                break;
            case 'lcdClear':
                out.push(pad + 'lcd.clear();');
                break;
            case 'lcdLight':
                out.push(pad + (s.on ? 'lcd.backlight();' : 'lcd.noBacklight();'));
                break;
            case 'set':
                if (s.change && s.e.b.t === 'num' && s.e.b.v === 1) out.push(pad + varNames[s.v] + ' += 1;');
                else if (s.change) out.push(pad + varNames[s.v] + ' += ' + ex(s.e.b, 0) + ';');
                else out.push(pad + varNames[s.v] + ' = ' + ex(s.e, 0) + ';');
                break;
            case 'if':
                out.push(pad + 'if (' + ex(s.c, 0) + ') {');
                out.push(...st(s.then, ind + 1));
                if (s.els) {
                    out.push(pad + '} else {');
                    out.push(...st(s.els, ind + 1));
                }
                out.push(pad + '}');
                break;
            case 'repeat': {
                const v = LOOP_VARS[loopVar % LOOP_VARS.length] + (loopVar >= LOOP_VARS.length ? loopVar : '');
                loopVar++;
                if (s.n.t === 'num') {
                    out.push(pad + 'for (int ' + v + ' = 0; ' + v + ' < ' + Math.round(s.n.v) + '; ' + v + '++) {');
                } else {
                    out.push(pad + 'for (long ' + v + ' = 0, ' + v + 'End = floor(' + ex(s.n, 5) + ' + 0.5); ' + v +
                        ' < ' + v + 'End; ' + v + '++) {');
                }
                out.push(...st(s.body, ind + 1));
                out.push(pad + '}');
                loopVar--;
                break;
            }
            case 'until':
                out.push(pad + 'while (!' + ex(s.c, 99) + ') {');
                out.push(...st(s.body, ind + 1));
                out.push(pad + '}');
                break;
            case 'while':
                out.push(pad + 'while (' + ex(s.c, 0) + ') {');
                out.push(...st(s.body, ind + 1));
                out.push(pad + '}');
                break;
            case 'waitUntil':
                out.push(pad + 'while (!' + ex(s.c, 99) + ') {');
                out.push(pad + '}');
                break;
            case 'forever':
                out.push(pad + 'while (true) {');
                out.push(...st(s.body, ind + 1));
                out.push(pad + '}');
                break;
            case 'stop':
                out.push(pad + 'while (true) {  // ' + L.stop);
                out.push(pad + '}');
                break;
            }
        });
        return out;
    };

    const body = program.body;
    const last = body[body.length - 1];
    const setupStmts = last && last.t === 'forever' ? body.slice(0, -1) : body;
    const loopStmts = last && last.t === 'forever' ? last.body : null;

    const lines = [];
    lines.push('// ' + L.head);
    lines.push('// ' + L.head2);
    lines.push('');
    const servoPins = Object.keys(uses.servo).map(Number).sort((a, b) => a - b);
    const dhtPins = Object.keys(uses.dht || {}).map(Number).sort((a, b) => a - b);
    const used = {};
    const findUsed = list => list.forEach(x => {
        used[x.t] = true;
        ['body', 'then', 'els'].forEach(k => x[k] && findUsed(x[k]));
    });
    findUsed(program.body);
    const includes = [];
    if (servoPins.length) includes.push('#include <Servo.h>');
    if (uses.neo) includes.push('#include <Adafruit_NeoPixel.h>  // 程式庫管理員搜尋「Adafruit NeoPixel」');
    if (dhtPins.length) includes.push('#include <DHT.h>  // 程式庫管理員搜尋「DHT sensor library」（Adafruit）');
    if (uses.lcd) {
        includes.push('#include <Wire.h>');
        includes.push('#include <LiquidCrystal_I2C.h>  // 程式庫管理員搜尋「LiquidCrystal I2C」');
    }
    if (includes.length) {
        lines.push(...includes);
        lines.push('');
    }
    program.vars.forEach((v, i) => {
        lines.push('float ' + varNames[i] + ' = 0;' + (varNames[i] !== v.name ? '  // ' + v.name : ''));
    });
    servoPins.forEach(p => lines.push('Servo servo' + p + ';'));
    if (uses.neo) lines.push('Adafruit_NeoPixel strip(' + uses.neo.count + ', ' + uses.neo.pin + ', NEO_GRB + NEO_KHZ800);');
    dhtPins.forEach(p => lines.push('DHT dht' + p + '(' + p + ', DHT11);'));
    if (uses.lcd) lines.push('LiquidCrystal_I2C lcd(0x' + (uses.lcdAddr || 0x27).toString(16).toUpperCase() + ', 16, 2);');
    if (program.vars.length || servoPins.length || uses.neo || dhtPins.length || uses.lcd) lines.push('');

    // 輔助函式（只放用到的）
    const helpers = [];
    let printNum = false;
    const findNum = list => list.forEach(x => {
        if ((x.t === 'print' || x.t === 'lcdPrint') && x.parts.some(p => p.e)) printNum = true;
        ['body', 'then', 'els'].forEach(k => x[k] && findNum(x[k]));
    });
    findNum(program.body);
    if (printNum) {
        helpers.push(
            '// 印出數字：整數不帶小數點，其他最多 4 位小數（和 Scratch 一樣）',
            'void printNumber(Print &out, float x) {',
            '  if (isnan(x)) { out.print("NaN"); return; }',
            '  if (x < 0) { out.print("-"); x = -x; }',
            '  if (isinf(x) || x >= 4.0e9) { out.print("Infinity"); return; }',
            '  unsigned long ip = (unsigned long)x;',
            '  unsigned long fr = (unsigned long)((x - (float)ip) * 10000.0 + 0.5);',
            '  if (fr >= 10000) { ip++; fr -= 10000; }',
            '  out.print(ip);',
            '  if (fr == 0) return;',
            '  char d[5];',
            '  for (int i = 3; i >= 0; i--) { d[i] = \'0\' + fr % 10; fr /= 10; }',
            '  int n = 4;',
            '  while (n > 0 && d[n - 1] == \'0\') n--;',
            '  d[n] = 0;',
            '  out.print(".");',
            '  out.print(d);',
            '}',
            '');
    }
    if (servoPins.length) {
        helpers.push(
            'void servoWrite(Servo &s, int pin, float angle) {',
            '  if (!s.attached()) s.attach(pin);',
            '  s.write(constrain((int)angle, 0, 180));',
            '}',
            '');
    }
    if (used.tone || used.toneOn) {
        helpers.push(
            '// 蜂鳴器：頻率小於 31 Hz 當作休止（停止發聲）',
            'void buzzerTone(int pin, float hz) {',
            '  if (!(hz >= 31)) noTone(pin);',
            '  else tone(pin, hz > 65535 ? 65535 : (unsigned int)hz);',
            '}',
            '');
    }
    if (used.tone) {
        helpers.push(
            'void buzzerPlay(int pin, float hz, float ms) {',
            '  buzzerTone(pin, hz);',
            '  if (ms > 0) delay((unsigned long)ms);',
            '  noTone(pin);',
            '}',
            '');
    }
    if (uses.neo) {
        helpers.push(
            '// 顏色限制在 0～255',
            'uint8_t color255(float v) {',
            '  return v <= 0 ? 0 : (v >= 255 ? 255 : (uint8_t)v);',
            '}',
            '');
        if (used.neoPixel) {
            helpers.push(
                '// 燈條第 n 顆（從 1 開始）設定顏色並顯示',
                'void neoPixel(float n, float r, float g, float b) {',
                '  strip.setPixelColor((long)n - 1, color255(r), color255(g), color255(b));',
                '  strip.show();',
                '}',
                '');
        }
        if (used.neoFill) {
            helpers.push(
                'void neoFill(float r, float g, float b) {',
                '  strip.fill(strip.Color(color255(r), color255(g), color255(b)));',
                '  strip.show();',
                '}',
                '');
        }
    }
    if (used.lcdPrint) {
        helpers.push(
            '// LCD 游標移到第 row 列（1～2）、第 col 格（1～16）',
            'void lcdAt(float row, float col) {',
            '  lcd.setCursor(constrain((int)col, 1, 16) - 1, constrain((int)row, 1, 2) - 1);',
            '}',
            '');
    }
    if (uses.ultra) {
        helpers.push(
            '// 超音波（HC-SR04）的距離，單位公分；超過約 5 公尺或沒接好時是 0',
            'float readUltrasonic(int trig, int echo) {',
            '  pinMode(trig, OUTPUT);',
            '  pinMode(echo, INPUT);',
            '  digitalWrite(trig, LOW);',
            '  delayMicroseconds(2);',
            '  digitalWrite(trig, HIGH);',
            '  delayMicroseconds(10);',
            '  digitalWrite(trig, LOW);',
            '  return pulseIn(echo, HIGH, 30000) / 58.0;',
            '}',
            '');
    }
    if (uses.random) {
        helpers.push(
            '// 和 Scratch 的「隨機取數」一樣：兩個都是整數時取整數（含兩端）',
            'float randomBetween(float a, float b) {',
            '  if (a > b) { float t = a; a = b; b = t; }',
            '  if (floor(a) == a && floor(b) == b) return a + random((long)(b - a) + 1);',
            '  return a + (b - a) * (random(16777216) / 16777216.0);',
            '}',
            '');
    }
    if (uses.mod) {
        helpers.push(
            '// Scratch 的餘數：結果的正負號和除數一樣',
            'float scratchMod(float a, float b) {',
            '  float r = fmod(a, b);',
            '  if (r != 0 && ((r < 0) != (b < 0))) r += b;',
            '  return r;',
            '}',
            '');
    }
    if (uses.sin) {
        helpers.push('float scratchSin(float x) {',
            '  return floor(sin(radians(x)) * 1000000.0 + 0.5) / 1000000.0;', '}', '');
    }
    if (uses.cos) {
        helpers.push('float scratchCos(float x) {',
            '  return floor(cos(radians(x)) * 1000000.0 + 0.5) / 1000000.0;', '}', '');
    }
    lines.push(...helpers);

    lines.push('void setup() {');
    if (uses.print) lines.push('  Serial.begin(9600);');
    if (uses.random) lines.push('  randomSeed(analogRead(A5));');
    if (uses.neo) lines.push('  strip.begin();', '  strip.show();');
    dhtPins.forEach(p => lines.push('  dht' + p + '.begin();'));
    if (uses.lcd) lines.push('  lcd.init();', '  lcd.backlight();');
    Object.keys(setupMode).map(Number).sort((a, b) => a - b).forEach(p => {
        lines.push('  pinMode(' + p + ', ' + setupMode[p] + ');');
    });
    const sl = st(setupStmts, 1);
    lines.push(...sl);
    if (!body.length) lines.push('  // ' + L.empty);
    lines.push('}');
    lines.push('');
    lines.push('void loop() {');
    if (loopStmts) lines.push(...st(loopStmts, 1));
    else lines.push('  // ' + L.once);
    lines.push('}');
    return lines.join('\n') + '\n';
};

module.exports = {generateC};
