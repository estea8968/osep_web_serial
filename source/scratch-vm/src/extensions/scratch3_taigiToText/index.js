// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
// 台語語音辨識（Breeze）：錄麥克風，一句一句送到 Breeze ASR 26 的伺服器辨識（taigi-rec.js）。
// 辨識結果是華語漢字，不是台文。
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const formatMessage = require('format-message');
const msg = require('./translation');
const core = require('./taigi-core');
const TaigiRecognition = require('./taigi-rec');

const EXT_ID = 'taigiToText';
const MAX_SENTENCES = 200; // 「全部台語文字」最多留幾句
const COLOR = '#B5446E';

// 白色麥克風加聲波
const blockIconURI = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" ' +
    'stroke="#fff" stroke-width="2.6" stroke-linecap="round">' +
    '<rect x="15" y="5" width="10" height="18" rx="5" fill="#fff" stroke="none"/>' +
    '<path d="M10.5 18a9.5 9.5 0 0 0 19 0M20 27.5V34M14 34.5h12M5.5 12v8M34.5 12v8"/></svg>')}`;
const menuIconURI = blockIconURI.replace(/%23fff/g, encodeURIComponent(COLOR));

class TaigiToText {
    constructor (runtime) {
        this.runtime = runtime;
        this._rec = null; // 第一次開始才建立
        this._reset();
        this.runtime.on('PROJECT_STOP_ALL', this._stopAll.bind(this));
        // 開另一個專案時，不要留著上一個專案的文字
        this.runtime.on('RUNTIME_DISPOSED', this._reset.bind(this));
    }

    _reset () {
        this._stopAll();
        this._sentence = '';
        this._all = [];
        this._error = '';
    }

    _locale () {
        const locale = formatMessage.setup().locale;
        return locale === 'zh-tw' || locale === 'zh-cn' ? locale : 'en';
    }

    getInfo () {
        const l = this._locale();
        const block = (opcode, blockType, more) => Object.assign({opcode, blockType, text: msg[opcode][l]}, more);
        return {
            id: EXT_ID,
            name: msg.name[l],
            color1: COLOR,
            color2: '#93365A',
            menuIconURI,
            blockIconURI,
            blocks: [
                block('startListening', BlockType.COMMAND),
                block('stopListening', BlockType.COMMAND),
                block('listenAndWait', BlockType.COMMAND),
                '---',
                block('whenSentence', BlockType.HAT, {isEdgeActivated: false}),
                block('whenHeard', BlockType.HAT, {
                    isEdgeActivated: false,
                    arguments: {
                        TEXT: {type: ArgumentType.STRING, defaultValue: msg.whenHeardDefault[l]}
                    }
                }),
                '---',
                block('sentence', BlockType.REPORTER),
                block('allText', BlockType.REPORTER),
                block('clearText', BlockType.COMMAND),
                '---',
                block('isListening', BlockType.BOOLEAN),
                block('isRecognizing', BlockType.BOOLEAN),
                block('errorText', BlockType.REPORTER)
            ]
        };
    }

    // ---- 辨識器 ----

    _recognizer () {
        if (!this._rec) {
            this._rec = new TaigiRecognition();
            this._rec.onresult = text => this._onResult(text);
            this._rec.onerror = error => this._onError(error);
            this._rec.onend = () => this._onEnd();
        }
        return this._rec;
    }

    _onResult (text) {
        this._error = '';
        this._sentence = text;
        this._all.push(text);
        if (this._all.length > MAX_SENTENCES) this._all.shift();
        this._once = false;
        this.runtime.startHats(`${EXT_ID}_whenSentence`);
        this.runtime.startHats(`${EXT_ID}_whenHeard`);
        this._resolveWaiters();
    }

    _onError (error) {
        this._error = error;
        if (error === 'busy') return; // 只是最新那句沒收，前面的還在辨識
        // 讓「聽一句台語並等待」繼續，不要一直等，也不要留著上一句
        if (this._waiters.length) this._sentence = '';
        this._once = false;
        this._resolveWaiters();
    }

    _onEnd () {
        // 「聽一句台語並等待」錄到的聲音沒有辨識出文字（例如雜音）：再聽一次
        if (this._once) this._rec.start(false);
        else this._resolveWaiters();
    }

    _resolveWaiters () {
        const list = this._waiters || [];
        this._waiters = [];
        list.forEach(resolve => resolve());
    }

    _stopAll () {
        this._once = false; // 「聽一句台語並等待」自己開的，聽到一句就停
        if (this._rec) this._rec.abort();
        this._resolveWaiters();
    }

    // ---- 積木 ----

    startListening () {
        this._error = '';
        this._once = false;
        this._recognizer().start(true);
    }

    stopListening () {
        this._once = false;
        if (this._rec) this._rec.stop();
    }

    listenAndWait () {
        const rec = this._recognizer();
        return new Promise(resolve => {
            // 已經在聽（或另一段程式也在等一句）就一起等下一句
            if (!rec.listening && !this._once) {
                rec.abort(); // 之前停止後還在辨識的舊句子不算
                this._error = '';
                this._once = true;
                rec.start(false);
            }
            this._waiters.push(resolve);
        });
    }

    whenSentence () {
        return true;
    }

    whenHeard (args) {
        return core.contains(this._sentence, args.TEXT);
    }

    sentence () {
        return this._sentence;
    }

    allText () {
        return this._all.join('，');
    }

    clearText () {
        this._sentence = '';
        this._all = [];
    }

    isListening () {
        return Boolean(this._rec && this._rec.listening);
    }

    isRecognizing () {
        return Boolean(this._rec && this._rec.recognizing);
    }

    errorText () {
        return this._error ? msg.errors[this._error][this._locale()] : '';
    }
}

module.exports = TaigiToText;
