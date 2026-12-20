// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * Arduino Uno 燒錄（arduinoUno）
 *
 * 在 Scratch 用積木寫 Arduino 程式（接在「當 Arduino 開機」下面），轉成 Arduino C 程式碼顯示在舞台旁的面板，
 * 按「燒錄」就經 Web Serial 燒進 Arduino Uno，燒完拔掉電腦也能獨立運行。
 *
 * 燒進去的是「直譯韌體＋學生程式的指令碼」（不需要在瀏覽器裡編譯 C）：
 * - uno-ir.js：積木 → 中間表示
 * - uno-cgen.js：中間表示 → Arduino C 程式碼（可以下載 .ino 用 Arduino IDE 燒，行為一樣）
 * - uno-bytecode.js：中間表示 → 指令碼，和 fw-hex.js（firmware/osep_uno_fw.c 編譯的韌體）合成燒錄的頁
 * - uno-flash.js：Web Serial + STK500v1（Optiboot）燒錄
 * - uno-panel.js：舞台旁的程式碼面板與序列埠監看
 *
 * 在瀏覽器裡執行這些硬體積木不會有動作（只有燒錄到 Arduino 後才會動作）。
 * 重要：不可使用 async/await（GUI 沒有 regeneratorRuntime），全部用 Promise。
 */
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const formatMessage = require('format-message');
const msg = require('./translation');
const {buildIR, targetsFromRuntime} = require('./uno-ir');
const {generateC} = require('./uno-cgen');
const bc = require('./uno-bytecode');
const {flash} = require('./uno-flash');
const {UnoPanel} = require('./uno-panel');

// 原創圖示：紫底、藍色電路板、黃色晶片與 { }
const iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">' +
    '<circle cx="20" cy="20" r="19" fill="#6230B8"/>' +
    '<rect x="7" y="10" width="26" height="20" rx="3" fill="#1C8FC9"/>' +
    '<rect x="9" y="12" width="3" height="4" rx="0.8" fill="#E8F6FF"/>' +
    '<rect x="14" y="17" width="12" height="7" rx="1.2" fill="#FFBD00"/>' +
    '<path d="M17.5 18.5 q-1.5 0 -1.5 1.2 v0.3 q0 .5 -.7 .5 q.7 0 .7 .5 v.3 q0 1.2 1.5 1.2" ' +
    'stroke="#6B3A1E" stroke-width="1" fill="none"/>' +
    '<path d="M22.5 18.5 q1.5 0 1.5 1.2 v0.3 q0 .5 .7 .5 q-.7 0 -.7 .5 v.3 q0 1.2 -1.5 1.2" ' +
    'stroke="#6B3A1E" stroke-width="1" fill="none"/>' +
    '<g fill="#E8F6FF"><rect x="15" y="12" width="1.6" height="2.6"/><rect x="18" y="12" width="1.6" height="2.6"/>' +
    '<rect x="21" y="12" width="1.6" height="2.6"/><rect x="24" y="12" width="1.6" height="2.6"/>' +
    '<rect x="27" y="12" width="1.6" height="2.6"/><rect x="15" y="26" width="1.6" height="2.6"/>' +
    '<rect x="18" y="26" width="1.6" height="2.6"/><rect x="21" y="26" width="1.6" height="2.6"/></g>' +
    '</svg>';
const menuIconURI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg)}`;
const blockIconURI = menuIconURI;

const EXT_ID = 'arduinoUno';

let theLocale = 'en';

/** 腳位選單：2～13、A0～A5 */
const DIGITAL_PINS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'];

/** 音符的頻率（Hz），名稱在 translation.js 的 noteNames */
const NOTE_HZ = [196, 220, 247, 262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698, 784, 880, 988];

class Scratch3ArduinoUno {
    /**
     * @param {Runtime} runtime
     * @param {object} [deps] 測試用：{win, doc, serial}
     */
    constructor (runtime, deps = {}) {
        this.runtime = runtime;
        this._deps = deps;
        theLocale = this._setLocale();
        this._status = {key: 'st_ready'};
        this._busy = false;
        this._port = null;
        this._mon = null; // 序列埠監看：{port, reader}
        this._cache = null;
        this._hinted = false;
        const win = deps.win || (typeof window === 'undefined' ? null : window);
        this._win = win;
        this.panel = new UnoPanel({
            t: k => this._t(k),
            fmt: (k, p) => this._fmt(k, p),
            getResult: () => this._compile(),
            upload: () => this.upload(),
            glow: id => this._glow(id),
            monitorConnect: () => this._monitorConnect(),
            monitorDisconnect: () => this._monitorDisconnect()
        }, deps);
        if (runtime && runtime.on) {
            runtime.on('PROJECT_CHANGED', () => this._changed());
            runtime.on('PROJECT_LOADED', () => this._changed());
        }
        if (win && win.setTimeout) win.setTimeout(() => this.panel.installToggle(), 0);
    }

    _setLocale () {
        const locale = formatMessage.setup().locale;
        return (locale === 'zh-tw' || locale === 'zh-cn') ? locale : 'en';
    }

    _t (key) {
        const m = msg[key];
        return m ? (m[theLocale] || m.en) : key;
    }

    _fmt (key, params) {
        let s = this._t(key);
        Object.keys(params || {}).forEach(k => {
            s = s.split('{' + k + '}').join(String(params[k]));
        });
        return s;
    }

    _changed () {
        this._cache = null;
        if (!this.panel.open || !this._win) return;
        if (this._refreshTimer) this._win.clearTimeout(this._refreshTimer);
        this._refreshTimer = this._win.setTimeout(() => this.panel.refresh(), 250);
    }

    /** 轉換目前的專案：{code, errors: [{text, blockId}], size, max, pages} */
    _compile () {
        if (this._cache) return this._cache;
        const lang = theLocale === 'en' ? 'en' : 'zh-tw';
        const ir = buildIR(targetsFromRuntime(this.runtime));
        const errors = ir.errors.map(e => ({text: this._fmt(e.key, {info: e.info}), blockId: e.blockId}));
        const program = ir.program || {vars: [], body: [], uses: {servo: {}}};
        const result = {code: generateC(program, lang), errors, size: -1, max: bc.MAX_CODE, program: null};
        if (ir.program && !errors.length) {
            try {
                const out = bc.compileBytecode(ir.program);
                result.size = out.code.length;
                result.bytecode = out;
                result.program = ir.program;
            } catch (e) {
                if (!e || !e.tooBig) throw e;
                errors.push({text: this._t(e.tooBig === 'vars' ? 'errTooManyVars' : 'errTooBig'), blockId: null});
            }
        }
        this._cache = result;
        return result;
    }

    _glow (blockId) {
        const rt = this.runtime;
        if (!rt || !rt.glowBlock) return;
        rt.glowBlock(blockId, true);
        if (this._win) this._win.setTimeout(() => rt.glowBlock(blockId, false), 1500);
    }

    _setStatus (key, params, kind, progress) {
        this._status = {key, params};
        this.panel.setStatus(this._fmt(key, params), kind, progress);
    }

    _serial () {
        if (this._deps.serial) return this._deps.serial;
        const nav = this._win && this._win.navigator;
        return nav && nav.serial;
    }

    /** 取得連接埠：用過的就沿用，否則請使用者選 */
    _getPort () {
        const serial = this._serial();
        if (this._port) {
            return serial.getPorts().then(ports => {
                if (ports.indexOf(this._port) >= 0) return this._port;
                this._port = null;
                return this._getPort();
            });
        }
        this._setStatus('st_choose');
        return serial.requestPort({}).then(p => {
            this._port = p;
            return p;
        }, () => {
            const e = new Error('cancelled');
            e.flashCode = 'cancelled';
            throw e;
        });
    }

    // ---------- 積木 ----------

    getInfo () {
        theLocale = this._setLocale();
        const t = k => this._t(k);
        return {
            id: EXT_ID,
            name: t('title'),
            color1: '#1C8FC9',
            color2: '#1673A3',
            color3: '#0F5A80',
            menuIconURI,
            blockIconURI,
            blocks: [
                {opcode: 'whenStart', blockType: BlockType.HAT, isEdgeActivated: false, text: t('whenStart')},
                '---',
                {opcode: 'digitalWrite', blockType: BlockType.COMMAND, text: t('digitalWrite'), arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: '13'},
                    LEVEL: {type: ArgumentType.STRING, menu: 'levels', defaultValue: 'HIGH'}
                }},
                {opcode: 'pwmWrite', blockType: BlockType.COMMAND, text: t('pwmWrite'), arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pwmPins', defaultValue: '9'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: 128}
                }},
                {opcode: 'rgbLed', blockType: BlockType.COMMAND, text: t('rgbLed'), arguments: {
                    RPIN: {type: ArgumentType.STRING, menu: 'pwmPins', defaultValue: '3'},
                    GPIN: {type: ArgumentType.STRING, menu: 'pwmPins', defaultValue: '5'},
                    BPIN: {type: ArgumentType.STRING, menu: 'pwmPins', defaultValue: '6'},
                    R: {type: ArgumentType.NUMBER, defaultValue: 255},
                    G: {type: ArgumentType.NUMBER, defaultValue: 0},
                    B: {type: ArgumentType.NUMBER, defaultValue: 0},
                    TYPE: {type: ArgumentType.STRING, menu: 'rgbTypes', defaultValue: 'anode'}
                }},
                {opcode: 'waitMs', blockType: BlockType.COMMAND, text: t('waitMs'), arguments: {
                    MS: {type: ArgumentType.NUMBER, defaultValue: 500}
                }},
                '---',
                {opcode: 'buttonPressed', blockType: BlockType.BOOLEAN, text: t('buttonPressed'), arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: '2'},
                    MODE: {type: ArgumentType.STRING, menu: 'buttonModes', defaultValue: 'pullup'}
                }},
                {opcode: 'digitalRead', blockType: BlockType.REPORTER, text: t('digitalRead'), arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: '2'}
                }},
                {opcode: 'analogRead', blockType: BlockType.REPORTER, text: t('analogRead'), arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'analogPins', defaultValue: 'A0'}
                }},
                '---',
                {opcode: 'servoWrite', blockType: BlockType.COMMAND, text: t('servoWrite'), arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'fixedPins', defaultValue: '9'},
                    ANGLE: {type: ArgumentType.ANGLE, defaultValue: 90}
                }},
                {opcode: 'ultrasonic', blockType: BlockType.REPORTER, text: t('ultrasonic'), arguments: {
                    TRIG: {type: ArgumentType.STRING, menu: 'pins', defaultValue: '12'},
                    ECHO: {type: ArgumentType.STRING, menu: 'pins', defaultValue: '11'}
                }},
                '---',
                {opcode: 'buzzerPlay', blockType: BlockType.COMMAND, text: t('buzzerPlay'), arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: '8'},
                    FREQ: {type: ArgumentType.NUMBER, defaultValue: 262},
                    MS: {type: ArgumentType.NUMBER, defaultValue: 500}
                }},
                {opcode: 'buzzerStart', blockType: BlockType.COMMAND, text: t('buzzerStart'), arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: '8'},
                    FREQ: {type: ArgumentType.NUMBER, defaultValue: 440}
                }},
                {opcode: 'buzzerStop', blockType: BlockType.COMMAND, text: t('buzzerStop'), arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'pins', defaultValue: '8'}
                }},
                {opcode: 'note', blockType: BlockType.REPORTER, text: t('note'), arguments: {
                    NOTE: {type: ArgumentType.STRING, menu: 'notes', defaultValue: '262'}
                }},
                '---',
                {opcode: 'neoSetup', blockType: BlockType.COMMAND, text: t('neoSetup'), arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'fixedPins', defaultValue: '7'},
                    COUNT: {type: ArgumentType.NUMBER, defaultValue: 8}
                }},
                {opcode: 'neoPixel', blockType: BlockType.COMMAND, text: t('neoPixel'), arguments: {
                    N: {type: ArgumentType.NUMBER, defaultValue: 1},
                    R: {type: ArgumentType.NUMBER, defaultValue: 255},
                    G: {type: ArgumentType.NUMBER, defaultValue: 0},
                    B: {type: ArgumentType.NUMBER, defaultValue: 0}
                }},
                {opcode: 'neoFill', blockType: BlockType.COMMAND, text: t('neoFill'), arguments: {
                    R: {type: ArgumentType.NUMBER, defaultValue: 0},
                    G: {type: ArgumentType.NUMBER, defaultValue: 0},
                    B: {type: ArgumentType.NUMBER, defaultValue: 255}
                }},
                {opcode: 'neoClear', blockType: BlockType.COMMAND, text: t('neoClear')},
                {opcode: 'neoBrightness', blockType: BlockType.COMMAND, text: t('neoBrightness'), arguments: {
                    B: {type: ArgumentType.NUMBER, defaultValue: 50}
                }},
                '---',
                {opcode: 'dhtTemp', blockType: BlockType.REPORTER, text: t('dhtTemp'), arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'fixedPins', defaultValue: '4'}
                }},
                {opcode: 'dhtHum', blockType: BlockType.REPORTER, text: t('dhtHum'), arguments: {
                    PIN: {type: ArgumentType.STRING, menu: 'fixedPins', defaultValue: '4'}
                }},
                '---',
                {opcode: 'lcdSetup', blockType: BlockType.COMMAND, text: t('lcdSetup'), arguments: {
                    ADDR: {type: ArgumentType.STRING, menu: 'lcdAddrs', defaultValue: '0x27'}
                }},
                {opcode: 'lcdPrint', blockType: BlockType.COMMAND, text: t('lcdPrint'), arguments: {
                    ROW: {type: ArgumentType.NUMBER, defaultValue: 1},
                    COL: {type: ArgumentType.NUMBER, defaultValue: 1},
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'Hello'}
                }},
                {opcode: 'lcdClear', blockType: BlockType.COMMAND, text: t('lcdClear')},
                {opcode: 'lcdBacklight', blockType: BlockType.COMMAND, text: t('lcdBacklight'), arguments: {
                    ONOFF: {type: ArgumentType.STRING, menu: 'onOff', defaultValue: 'on'}
                }},
                '---',
                {opcode: 'serialPrint', blockType: BlockType.COMMAND, text: t('serialPrint'), arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: t('defText')}
                }},
                '---',
                {opcode: 'upload', blockType: BlockType.COMMAND, text: t('upload')},
                {opcode: 'showCode', blockType: BlockType.COMMAND, text: t('showCode')},
                {opcode: 'uploadStatus', blockType: BlockType.REPORTER, text: t('uploadStatus')}
            ],
            menus: {
                levels: {acceptReporters: true, items: [
                    {text: t('high'), value: 'HIGH'}, {text: t('low'), value: 'LOW'}]},
                pwmPins: {acceptReporters: true, items: ['3', '5', '6', '9', '10', '11']},
                // 數位腳位：2～13、A0～A5（= 14～19）；可以放變數
                pins: {acceptReporters: true, items: DIGITAL_PINS},
                // 伺服馬達、燈條、DHT11 的腳位要固定（程式一開始就要知道）；外形和其他腳位一樣是橢圓，
                // 放變數時產生程式會顯示錯誤（errServoPin、errNeoPin、errDhtPin）
                fixedPins: {acceptReporters: true, items: DIGITAL_PINS},
                analogPins: {acceptReporters: true, items: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5']},
                rgbTypes: {acceptReporters: false, items: [
                    {text: t('anode'), value: 'anode'}, {text: t('cathode'), value: 'cathode'}]},
                notes: {acceptReporters: false, items: t('noteNames').split(',')
                    .map((name, i) => ({text: name + ' (' + NOTE_HZ[i] + ')', value: String(NOTE_HZ[i])}))
                    .concat([{text: t('rest') + ' (0)', value: '0'}])},
                lcdAddrs: {acceptReporters: false, items: ['0x27', '0x3F']},
                onOff: {acceptReporters: false, items: [{text: t('on'), value: 'on'}, {text: t('off'), value: 'off'}]},
                buttonModes: {acceptReporters: false, items: [
                    {text: t('pullup'), value: 'pullup'}, {text: t('module'), value: 'module'}]}
            }
        };
    }

    whenStart () {
        return false;
    }

    /** 硬體積木在瀏覽器裡沒有動作，第一次點的時候提示一下 */
    _hwOnly () {
        if (!this._hinted) {
            this._hinted = true;
            this._setStatus('st_hwOnly');
        }
    }

    digitalWrite () {
        this._hwOnly();
    }

    pwmWrite () {
        this._hwOnly();
    }

    rgbLed () {
        this._hwOnly();
    }

    waitMs () {
        this._hwOnly();
    }

    servoWrite () {
        this._hwOnly();
    }

    serialPrint () {
        this._hwOnly();
    }

    buttonPressed () {
        this._hwOnly();
        return false;
    }

    digitalRead () {
        this._hwOnly();
        return 0;
    }

    analogRead () {
        this._hwOnly();
        return 0;
    }

    ultrasonic () {
        this._hwOnly();
        return 0;
    }

    buzzerPlay () {
        this._hwOnly();
    }

    buzzerStart () {
        this._hwOnly();
    }

    buzzerStop () {
        this._hwOnly();
    }

    /** 音符的頻率：在瀏覽器也能用（是固定的數字） */
    note (args) {
        const hz = Number(args.NOTE);
        return isNaN(hz) ? 0 : hz;
    }

    neoSetup () {
        this._hwOnly();
    }

    neoPixel () {
        this._hwOnly();
    }

    neoFill () {
        this._hwOnly();
    }

    neoClear () {
        this._hwOnly();
    }

    neoBrightness () {
        this._hwOnly();
    }

    dhtTemp () {
        this._hwOnly();
        return 0;
    }

    dhtHum () {
        this._hwOnly();
        return 0;
    }

    lcdSetup () {
        this._hwOnly();
    }

    lcdPrint () {
        this._hwOnly();
    }

    lcdClear () {
        this._hwOnly();
    }

    lcdBacklight () {
        this._hwOnly();
    }

    showCode () {
        this.panel.show();
    }

    uploadStatus () {
        return this._fmt(this._status.key, this._status.params);
    }

    /** 燒錄（回傳 Promise，Scratch 會等燒完） */
    upload () {
        if (this._busy) return Promise.resolve();
        this._cache = null;
        this.panel.show();
        const result = this._compile();
        this.panel.refresh();
        if (result.errors.length || !result.bytecode) {
            this._setStatus('fl_compile', null, 'bad');
            return Promise.resolve();
        }
        if (!this._serial()) {
            this._setStatus('fl_noSerial', null, 'bad');
            return Promise.resolve();
        }
        const pages = bc.buildPages(result.bytecode.code, result.bytecode.nvars);
        this._busy = true;
        this.panel.setBusy(true);
        const onProgress = (phase, p) => {
            if (phase === 'connect') this._setStatus('st_connect', null, '', 0);
            else this._setStatus(phase === 'write' ? 'st_write' : 'st_verify', {p: Math.round(p * 100)}, '', p);
        };
        return this._monitorDisconnect()
            .then(() => this._getPort())
            .then(port => flash(port, pages, onProgress))
            .then(() => {
                this._setStatus('st_done', null, 'good');
            }, e => {
                const code = e && e.flashCode;
                if (code && msg['fl_' + code]) this._setStatus('fl_' + code, {info: e.info || ''}, 'bad');
                else this._setStatus('fl_other', {info: (e && e.message) || String(e)}, 'bad');
            })
            .then(() => {
                this._busy = false;
                this.panel.setBusy(false);
            });
    }

    // ---------- 序列埠監看 ----------

    _monitorConnect () {
        if (this._mon || this._busy) return Promise.resolve();
        if (!this._serial()) {
            this._setStatus('fl_noSerial', null, 'bad');
            return Promise.resolve();
        }
        return this._getPort().then(port => port.open({baudRate: 9600}).then(() => {
            const reader = port.readable.getReader();
            const mon = {port, reader};
            this._mon = mon;
            this.panel.setMonitorState(true);
            const dec = new TextDecoder();
            const pump = () => reader.read().then(({value, done}) => {
                if (done) return;
                if (value) this.panel.appendMonitor(dec.decode(value, {stream: true}).replace(/\r\n/g, '\n'));
                pump();
            }, () => {
                if (this._mon === mon) this._monitorDisconnect();
            });
            pump();
        })).catch(e => {
            const code = e && e.flashCode;
            this._setStatus(code === 'cancelled' ? 'fl_cancelled' : 'fl_busy', null, 'bad');
        });
    }

    _monitorDisconnect () {
        const mon = this._mon;
        if (!mon) return Promise.resolve();
        this._mon = null;
        this.panel.setMonitorState(false);
        return mon.reader.cancel().catch(() => {}).then(() => {
            try {
                mon.reader.releaseLock();
            } catch (e) { /* 已釋放 */ }
            return mon.port.close();
        }).catch(() => {});
    }
}

module.exports = Scratch3ArduinoUno;
