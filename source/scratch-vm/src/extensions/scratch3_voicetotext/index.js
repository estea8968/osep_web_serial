// 原始程式：estea chen（estea8968/osep_web_serial 的 voicetoTEXT）
// Copyright (c) 2026 Andrew Yang（改寫）
// SPDX-License-Identifier: BSD-3-Clause
const ArgumentType = require("../../extension-support/argument-type");
const BlockType = require("../../extension-support/block-type");
const msg = require("./translation");
const formatMessage = require("format-message");

const menuIconURI =
    "data:image/png;base64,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";
const blockIconURI =
    "data:image/png;base64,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";

// 2026-11-29 Andrew Yang 改寫（原作者 estea chen 的 voicetoTEXT）：
// - 辨識器等到第一次開始才建立，瀏覽器不支援時給錯誤訊息（原本模組一載入就 new webkitSpeechRecognition，Firefox 整個出錯）
// - 自己停下來（一段時間沒聲音、網路斷線）會自動重新開始，直到按暫停
// - 暫停改用 stop()，說到一半的那句不會被丟掉；開始時不再 abort() 後馬上 start()
// - 語系選單存固定的值，換介面語言開舊專案也對得上；改語系會馬上套用
// - 新增：一句話並等待、當辨識到一句話、當聽到、還沒說完的文字、全部語音文字、正在辨識、錯誤訊息
// opcode、原本 5 塊積木的文字都不變。

const core = require('./stt-core');

// new/ 注入時 patch_new.py 會把這個 id 換掉（帽子積木的 opcode 前面是插件 id）
const EXT_ID = 'voicetoTEXT';
const MAX_ALL = 200; // 全部語音文字最多留幾句
const RESTART_DELAY = 250;
const QUICK_END_MS = 1000;

let theLocale = null;

const getRecognitionClass = function () {
    if (typeof window === 'undefined') return null;
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
};

class voicetoTEXT {
    constructor (runtime) {
        theLocale = this._setLocale();
        this.runtime = runtime;

        this._rec = null; // SpeechRecognition，第一次開始才建立
        this._lang = core.DEFAULT_LANG;
        this._active = false; // 已呼叫 start()，還沒收到 end
        this._wanted = false; // 使用者要它繼續聽（還沒按暫停）
        this._once = false; // 「一句話並等待」自己開始的，聽到一句就停
        this._relang = false; // 改了語系，結束後用新語系重新開始
        this._startedAt = 0;
        this._quickEnds = 0;
        this._lastError = '';
        this._restartTimer = null;

        this._text = ''; // 最後一句
        this._all = []; // 這次開始以來的每一句
        this._interim = ''; // 還沒確定的文字
        this._heard = ''; // 給帽子積木比對的句子
        this._error = ''; // 錯誤代碼
        this._waiters = [];

        this.runtime.on('PROJECT_STOP_ALL', this._stopAll.bind(this));
    }

    _setLocale () {
        let nowLocale = '';
        switch (formatMessage.setup().locale) {
        case 'zh-tw':
            nowLocale = 'zh-tw';
            break;
        case 'zh-cn':
            nowLocale = 'zh-cn';
            break;
        default:
            nowLocale = 'en';
            break;
        }
        return nowLocale;
    }

    getInfo () {
        theLocale = this._setLocale();

        return {
            id: 'voicetoTEXT',
            name: msg.name[theLocale],
            color1: '#595a5c',
            color2: '#595a5c',
            menuIconURI: menuIconURI,
            blockIconURI: blockIconURI,
            blocks: [
                {
                    opcode: 'setLang',
                    blockType: BlockType.COMMAND,
                    text: msg.setLang[theLocale],
                    arguments: {
                        LANG: {
                            type: ArgumentType.STRING,
                            defaultValue: core.LANGS[0].value,
                            menu: 'lang'
                        }
                    }
                },
                {
                    opcode: 'beginVoice',
                    blockType: BlockType.COMMAND,
                    text: msg.beginVoice[theLocale]
                },
                {
                    opcode: 'pauseVoice',
                    blockType: BlockType.COMMAND,
                    text: msg.pauseVoice[theLocale]
                },
                {
                    opcode: 'listenAndWait',
                    blockType: BlockType.COMMAND,
                    text: msg.listenAndWait[theLocale]
                },
                '---',
                {
                    opcode: 'whenSentence',
                    blockType: BlockType.HAT,
                    isEdgeActivated: false,
                    text: msg.whenSentence[theLocale]
                },
                {
                    opcode: 'whenHeard',
                    blockType: BlockType.HAT,
                    isEdgeActivated: false,
                    text: msg.whenHeard[theLocale],
                    arguments: {
                        TEXT: {
                            type: ArgumentType.STRING,
                            defaultValue: msg.whenHeardDefault[theLocale]
                        }
                    }
                },
                '---',
                {
                    opcode: 'voicetoTEXT',
                    blockType: BlockType.REPORTER,
                    arguments: {
                        id: {
                            type: ArgumentType.STRING,
                            defaultValue: 'id'
                        }
                    },
                    text: msg.voicetoTEXT[theLocale]
                },
                {
                    opcode: 'interimText',
                    blockType: BlockType.REPORTER,
                    hideFromPalette: true, // 2026-11-29 使用者要求先隱藏（功能保留）
                    text: msg.interimText[theLocale]
                },
                {
                    opcode: 'allText',
                    blockType: BlockType.REPORTER,
                    text: msg.allText[theLocale]
                },
                {
                    opcode: 'nullTEXT',
                    blockType: BlockType.COMMAND,
                    text: msg.nullTEXT[theLocale]
                },
                '---',
                {
                    opcode: 'isListening',
                    blockType: BlockType.BOOLEAN,
                    text: msg.isListening[theLocale]
                },
                {
                    opcode: 'errorText',
                    blockType: BlockType.REPORTER,
                    text: msg.errorText[theLocale]
                }
            ],
            menus: {
                lang: {
                    acceptReporters: true,
                    items: core.LANGS.map((l, i) => ({
                        text: msg.lang_List[theLocale][i],
                        value: l.value
                    }))
                }
            }
        };
    }

    // ---- 辨識器 ----

    _create () {
        if (this._rec) return this._rec;
        const Recognition = getRecognitionClass();
        if (!Recognition) {
            this._error = 'unsupported';
            return null;
        }
        const rec = new Recognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        rec.onstart = () => {
            this._startedAt = Date.now();
        };
        rec.onresult = event => this._onResult(event);
        rec.onerror = event => this._onError(event);
        rec.onend = () => this._onEnd();
        this._rec = rec;
        return rec;
    }

    _startNow () {
        clearTimeout(this._restartTimer);
        this._restartTimer = null;
        if (this._active) return true;
        const rec = this._create();
        if (!rec) return false;
        rec.lang = this._lang;
        this._lastError = '';
        this._startedAt = Date.now();
        try {
            rec.start();
            this._active = true;
            return true;
        } catch (e) {
            // 已經在聽（InvalidStateError）就當作成功
            if (e && e.name === 'InvalidStateError') {
                this._active = true;
                return true;
            }
            console.warn('[voicetoTEXT] start failed', e);
            this._error = 'stopped';
            return false;
        }
    }

    _onResult (event) {
        const r = core.readResults(event.results, event.resultIndex);
        this._interim = r.interim;
        if (!r.finals.length) return;
        this._quickEnds = 0;
        this._error = '';
        for (const t of r.finals) {
            this._text = t;
            this._all.push(t);
            if (this._all.length > MAX_ALL) this._all.shift();
            this._heard = t;
            this.runtime.startHats(EXT_ID + '_whenSentence');
            this.runtime.startHats(EXT_ID + '_whenHeard');
        }
        this._resolveWaiters();
        if (this._once) {
            this._once = false;
            this._wanted = false;
            if (this._rec && this._active) this._rec.stop();
        }
    }

    _onError (event) {
        const err = (event && event.error) || '';
        this._lastError = err;
        // 沒聽到聲音、被我們自己 abort 是正常的，不算錯誤
        if (err === 'no-speech' || err === 'aborted') return;
        console.warn('[voicetoTEXT] error', err, event && event.message);
        this._error = err;
        if (core.isFatal(err)) {
            this._wanted = false;
            this._once = false;
        }
    }

    _onEnd () {
        this._active = false;
        this._interim = '';
        if (this._relang) {
            this._relang = false;
            if (this._wanted) {
                this._startNow();
                return;
            }
        }
        const quick = Date.now() - this._startedAt < QUICK_END_MS;
        this._quickEnds = quick ? this._quickEnds + 1 : 0;
        if (core.shouldRestart(this._wanted, this._lastError, this._quickEnds)) {
            clearTimeout(this._restartTimer);
            this._restartTimer = setTimeout(() => {
                this._restartTimer = null;
                if (this._wanted) this._startNow();
            }, RESTART_DELAY);
            return;
        }
        if (this._wanted) {
            // 一直很快就結束（多半是網路斷了）
            this._wanted = false;
            this._once = false;
            if (!this._error) this._error = 'stopped';
        }
        this._resolveWaiters();
    }

    _resolveWaiters () {
        const list = this._waiters;
        this._waiters = [];
        list.forEach(resolve => resolve());
    }

    _stopAll () {
        this._wanted = false;
        this._once = false;
        this._relang = false;
        clearTimeout(this._restartTimer);
        this._restartTimer = null;
        if (this._rec && this._active) this._rec.abort();
        this._interim = '';
        this._resolveWaiters();
    }

    // ---- 積木 ----

    setLang (args) {
        const code = core.matchLang(args.LANG);
        if (!code) {
            this._error = 'bad-lang';
            return;
        }
        if (code === this._lang) return;
        this._lang = code;
        // 正在聽就用新語系重新開始
        if (this._active && this._wanted && this._rec) {
            this._relang = true;
            this._rec.stop();
        }
    }

    beginVoice () {
        this._text = '';
        this._interim = '';
        this._error = '';
        this._wanted = true;
        this._once = false;
        this._quickEnds = 0;
        if (!this._active) this._startNow();
    }

    pauseVoice () {
        this._wanted = false;
        this._once = false;
        this._relang = false;
        clearTimeout(this._restartTimer);
        this._restartTimer = null;
        // stop() 會先送出說到一半的那句再結束
        if (this._rec && this._active) this._rec.stop();
    }

    listenAndWait () {
        if (!getRecognitionClass()) {
            this._error = 'unsupported';
            return;
        }
        return new Promise(resolve => {
            this._waiters.push(resolve);
            if (!this._wanted) {
                this._error = '';
                this._wanted = true;
                this._once = true;
                this._quickEnds = 0;
                if (!this._active && !this._startNow()) {
                    this._wanted = false;
                    this._once = false;
                    this._resolveWaiters();
                }
            }
        });
    }

    whenSentence () {
        return true;
    }

    whenHeard (args) {
        return core.contains(this._heard, args.TEXT);
    }

    nullTEXT () {
        this._text = '';
        this._all = [];
        this._interim = '';
        return '';
    }

    voicetoTEXT () {
        return this._text;
    }

    interimText () {
        return this._interim;
    }

    allText () {
        return core.joinText(this._all, this._lang);
    }

    isListening () {
        return this._wanted;
    }

    errorText () {
        if (!this._error) return '';
        const m = msg.errors[this._error];
        return m ? m[theLocale] : this._error;
    }
}

module.exports = voicetoTEXT;
