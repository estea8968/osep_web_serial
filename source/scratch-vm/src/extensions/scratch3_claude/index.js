// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * Claude AI 插件（Anthropic Messages API）
 *
 * 重要：不可使用 async/await（專案 babel 會產生需要 regeneratorRuntime 的程式，
 * GUI 沒有載入它，插件會在載入時就壞掉）。全部用 Promise。
 * 也因此不需要像舊 openai 插件那樣 require('ml5')。
 */
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const formatMessage = require('format-message');
const msg = require('./translation');
const {ClaudeClient, MODELS, DEFAULT_MODEL, DEFAULT_MAX_TOKENS, KEY_PLACEHOLDER} = require('./claude-core');
const config = require('./claude-config');
const {CodeToText} = require('./code-to-text');

// 簡單的對話泡泡 + 星芒圖示（原創，非官方商標）
const iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">' +
    '<rect x="2" y="4" width="36" height="26" rx="8" fill="#D97757"/>' +
    '<path d="M12 30 L10 37 L19 30 Z" fill="#D97757"/>' +
    '<path d="M20 9 L22.2 14.8 L28 17 L22.2 19.2 L20 25 L17.8 19.2 L12 17 L17.8 14.8 Z" fill="#FFFFFF"/>' +
    '</svg>';
const menuIconURI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg)}`;
const blockIconURI = menuIconURI;

const SNAPSHOT_TIMEOUT_MS = 3000;

class Scratch3Claude {
    constructor (runtime) {
        this.runtime = runtime;
        this.client = new ClaudeClient();
        this.client.setProxyUrl(config.PROXY_URL);
        this.answerText = '';
        this.statusText = '';
        this.locale = this._setLocale();
        this.statusText = msg.status_idle[this.locale];
    }

    _setLocale () {
        let locale = 'en';
        try {
            const l = String(formatMessage.setup().locale || '').toLowerCase();
            if (l === 'zh-tw' || l === 'zh-hant' || l === 'zh-hk') locale = 'zh-tw';
            else if (l === 'zh-cn' || l === 'zh-hans' || l === 'zh') locale = 'zh-cn';
        } catch (e) {
            locale = 'en';
        }
        return locale;
    }

    getInfo () {
        this.locale = this._setLocale();
        const L = this.locale;
        return {
            id: 'claude',
            name: msg.name[L],
            color1: '#D97757',
            color2: '#C2603F',
            color3: '#A84E31',
            menuIconURI: menuIconURI,
            blockIconURI: blockIconURI,
            blocks: [
                {
                    opcode: 'setAccessCode',
                    blockType: BlockType.COMMAND,
                    hideFromPalette: true, // 中繼暫停使用（2026-11-21）；舊專案裡的積木仍可執行
                    text: msg.set_access_code[L],
                    arguments: {
                        CODE: {type: ArgumentType.STRING, defaultValue: ' '}
                    }
                },
                {
                    opcode: 'setApiKey',
                    blockType: BlockType.COMMAND,
                    text: msg.set_api_key[L],
                    arguments: {
                        KEY: {type: ArgumentType.STRING, defaultValue: KEY_PLACEHOLDER}
                    }
                },
                {
                    opcode: 'setProxyUrl',
                    blockType: BlockType.COMMAND,
                    hideFromPalette: true, // 中繼暫停使用（2026-11-21）；舊專案裡的積木仍可執行
                    text: msg.set_proxy_url[L],
                    arguments: {
                        URL: {type: ArgumentType.STRING, defaultValue: 'https://script.google.com/macros/s/.../exec'}
                    }
                },
                '---',
                {
                    opcode: 'setSystem',
                    blockType: BlockType.COMMAND,
                    text: msg.set_system[L],
                    arguments: {
                        SYSTEM: {type: ArgumentType.STRING, defaultValue: msg.default_system[L]}
                    }
                },
                {
                    opcode: 'setModel',
                    blockType: BlockType.COMMAND,
                    text: msg.set_model[L],
                    arguments: {
                        MODEL: {type: ArgumentType.STRING, menu: 'modelMenu', defaultValue: DEFAULT_MODEL}
                    }
                },
                {
                    opcode: 'setMemory',
                    blockType: BlockType.COMMAND,
                    text: msg.set_memory[L],
                    arguments: {
                        ONOFF: {type: ArgumentType.STRING, menu: 'onoffMenu', defaultValue: 'on'}
                    }
                },
                '---',
                {
                    opcode: 'setTemperature',
                    blockType: BlockType.COMMAND,
                    text: msg.set_temperature[L],
                    arguments: {
                        TEMP: {type: ArgumentType.NUMBER, defaultValue: 0.7}
                    }
                },
                {
                    opcode: 'setMaxTokens',
                    blockType: BlockType.COMMAND,
                    text: msg.set_max_tokens[L],
                    arguments: {
                        TOKENS: {type: ArgumentType.NUMBER, defaultValue: DEFAULT_MAX_TOKENS}
                    }
                },
                '---',
                {
                    opcode: 'ask',
                    blockType: BlockType.COMMAND,
                    text: msg.ask[L],
                    arguments: {
                        QUESTION: {type: ArgumentType.STRING, defaultValue: msg.default_question[L]}
                    }
                },
                {
                    opcode: 'askReporter',
                    blockType: BlockType.REPORTER,
                    text: msg.ask_reporter[L],
                    disableMonitor: true,
                    arguments: {
                        QUESTION: {type: ArgumentType.STRING, defaultValue: msg.default_question[L]}
                    }
                },
                {
                    opcode: 'askStage',
                    blockType: BlockType.COMMAND,
                    text: msg.ask_stage[L],
                    arguments: {
                        QUESTION: {type: ArgumentType.STRING, defaultValue: msg.default_stage_question[L]}
                    }
                },
                {
                    opcode: 'askCode',
                    blockType: BlockType.COMMAND,
                    text: msg.ask_code[L],
                    arguments: {
                        TARGET: {type: ArgumentType.STRING, menu: 'targetMenu', defaultValue: '_myself_'},
                        QUESTION: {type: ArgumentType.STRING, defaultValue: msg.default_code_question[L]}
                    }
                },
                {
                    opcode: 'getCode',
                    blockType: BlockType.REPORTER,
                    text: msg.get_code[L],
                    disableMonitor: true,
                    arguments: {
                        TARGET: {type: ArgumentType.STRING, menu: 'targetMenu', defaultValue: '_myself_'}
                    }
                },
                '---',
                {
                    opcode: 'getAnswer',
                    blockType: BlockType.REPORTER,
                    text: msg.answer[L]
                },
                {
                    opcode: 'isBusy',
                    blockType: BlockType.BOOLEAN,
                    text: msg.is_busy[L]
                },
                {
                    opcode: 'getStatus',
                    blockType: BlockType.REPORTER,
                    text: msg.status[L]
                },
                {
                    opcode: 'copyText',
                    blockType: BlockType.COMMAND,
                    text: msg.copy_text[L],
                    arguments: {
                        TEXT: {type: ArgumentType.STRING, defaultValue: ' '}
                    }
                },
                {
                    opcode: 'clearHistory',
                    blockType: BlockType.COMMAND,
                    text: msg.clear_history[L]
                }
            ],
            menus: {
                targetMenu: {
                    acceptReporters: true,
                    items: '_targetMenu'
                },
                modelMenu: {
                    acceptReporters: true,
                    items: MODELS.slice()
                },
                onoffMenu: {
                    acceptReporters: true,
                    items: [
                        {text: msg.onoff[L][0], value: 'on'},
                        {text: msg.onoff[L][1], value: 'off'}
                    ]
                }
            }
        };
    }

    /* ---------- 設定 ---------- */

    setApiKey (args) {
        this.client.setApiKey(args.KEY);
        // 不要把金鑰印到 console
    }

    setAccessCode (args) {
        this.client.setAccessCode(args.CODE);
    }

    setProxyUrl (args) {
        const url = String(args.URL || '').trim();
        // 沒改預設文字就點下去 → 不要蓋掉 claude-config.js 的網址
        if (url.indexOf('/s/.../') >= 0) return;
        this.client.setProxyUrl(url || config.PROXY_URL);
    }

    setModel (args) {
        this.client.setModel(args.MODEL);
    }

    setSystem (args) {
        this.client.setSystem(args.SYSTEM);
    }

    setMaxTokens (args) {
        this.client.setMaxTokens(args.TOKENS);
    }

    setTemperature (args) {
        this.client.setTemperature(args.TEMP);
    }

    setMemory (args) {
        const v = String(args.ONOFF).trim().toLowerCase();
        const on = v === 'on' || v === 'true' || v === '1' || v === msg.onoff['zh-tw'][0] || v === msg.onoff['zh-cn'][0];
        this.client.setMemory(on);
    }

    clearHistory () {
        this.client.clearHistory();
    }

    /* ---------- 發問 ---------- */

    /** 共用：發問並更新回應/狀態。永遠 resolve（錯誤轉成文字），讓積木不會卡住 */
    _ask (question, imageDataUrl) {
        const L = this.locale;
        this.statusText = msg.status_busy[L];
        return this.client.ask(question, imageDataUrl).then(answer => {
            this.answerText = answer;
            this.statusText = this.client.lastStopReason === 'max_tokens' ?
                msg.status_truncated[L] : msg.status_done[L];
            return answer;
        }, err => {
            const text = this._errorText(err);
            this.answerText = text;
            this.statusText = text;
            if (typeof console !== 'undefined') console.warn('[claude]', err && err.code, err && err.detail); // eslint-disable-line no-console
            return text;
        });
    }

    _errorText (err) {
        const L = this.locale;
        const code = err && err.code;
        const entry = msg.errors[code] || msg.errors.HTTP;
        let text = msg.error_prefix[L] + entry[L];
        // 400 與未知錯誤附上 API 的原始訊息，方便老師除錯
        if ((code === 'BAD_REQUEST' || code === 'HTTP' || code === 'BAD_MODEL' || code === 'PROXY_SETUP') && err.detail) {
            text += ` (${err.detail})`;
        }
        return text;
    }

    ask (args) {
        return this._ask(args.QUESTION).then(() => {});
    }

    askReporter (args) {
        return this._ask(args.QUESTION);
    }

    askStage (args) {
        return this._snapshot().then(url => this._ask(args.QUESTION, url || ''))
            .then(() => {});
    }

    /* ---------- 看程式 ---------- */

    /** 角色選單：這個角色、舞台、全部角色、各角色名稱 */
    _targetMenu () {
        const L = this.locale;
        const names = msg.target_menu[L] || msg.target_menu.en;
        const items = [
            {text: names[0], value: '_myself_'},
            {text: names[1], value: '_stage_'},
            {text: names[2], value: '_all_'}
        ];
        const targets = (this.runtime && this.runtime.targets) || [];
        targets.forEach(t => {
            if (t && t.isOriginal && !t.isStage) {
                const name = t.getName();
                items.push({text: name, value: name});
            }
        });
        return items;
    }

    /** 依選單值找出要看的角色（clone 用自己的程式，和原角色相同） */
    _codeTargets (which, util) {
        const rt = this.runtime;
        const targets = (rt && rt.targets) || [];
        const stage = targets.find(t => t && t.isStage);
        const v = String(which === null || typeof which === 'undefined' ? '' : which).trim();
        const L = this.locale;
        const names = msg.target_menu[L] || msg.target_menu.en;
        if (v === '_myself_' || v === '' || v === names[0]) return util && util.target ? [util.target] : [];
        if (v === '_stage_' || v === names[1]) return stage ? [stage] : [];
        if (v === '_all_' || v === names[2]) {
            return (stage ? [stage] : []).concat(targets.filter(t => t && t.isOriginal && !t.isStage));
        }
        const hit = targets.find(t => t && t.isOriginal && !t.isStage && t.getName() === v);
        return hit ? [hit] : [];
    }

    /** 程式轉文字；找不到角色時回傳 null */
    _codeText (which, util) {
        const list = this._codeTargets(which, util);
        if (!list.length) return null;
        const rt = this.runtime;
        const stage = (rt.targets || []).find(t => t && t.isStage);
        const single = list.length === 1 && !list[0].isStage;
        const data = list.map(t => ({
            name: t.getName(),
            isStage: !!t.isStage,
            blocks: (t.blocks && t.blocks._blocks) || {},
            topIds: t.blocks && typeof t.blocks.getScripts === 'function' ? t.blocks.getScripts() : null,
            variables: t.variables || {},
            // 只看一個角色時，也附上全域變數（存在舞台上）
            globalVariables: single && stage ? stage.variables : null
        }));
        const conv = new CodeToText({
            lang: this.locale,
            blockInfo: rt._blockInfo,
            isHat: op => (typeof rt.getIsHat === 'function' ? rt.getIsHat(op) : false)
        });
        const askingTop = util && util.thread ? util.thread.topBlock : null;
        return conv.toText(data, askingTop);
    }

    askCode (args, util) {
        const L = this.locale;
        const question = String(args.QUESTION === null || typeof args.QUESTION === 'undefined' ? '' : args.QUESTION).trim();
        if (!question) return this._ask('').then(() => {});
        const code = this._codeText(args.TARGET, util);
        if (code === null) {
            const text = this._errorText({code: 'NO_TARGET'});
            this.answerText = text;
            this.statusText = text;
            return Promise.resolve();
        }
        const prompt = (msg.code_prompt[L] || msg.code_prompt.en)
            .replace('{CODE}', () => code)
            .replace('{QUESTION}', () => question);
        return this._ask(prompt).then(() => {});
    }

    getCode (args, util) {
        const code = this._codeText(args.TARGET, util);
        return code === null ? '' : code;
    }

    /** 取得舞台截圖（data URL）；失敗回傳 '' */
    _snapshot () {
        const renderer = this.runtime && this.runtime.renderer;
        if (!renderer || typeof renderer.requestSnapshot !== 'function') return Promise.resolve('');
        return new Promise(resolve => {
            let finished = false;
            const timer = setTimeout(() => {
                if (!finished) {
                    finished = true;
                    resolve('');
                }
            }, SNAPSHOT_TIMEOUT_MS);
            renderer.requestSnapshot(url => {
                if (finished) return;
                finished = true;
                clearTimeout(timer);
                resolve(url || '');
            });
            // 專案停止時也確保會畫一次
            if (typeof renderer.draw === 'function') renderer.draw();
        });
    }

    /* ---------- 讀取 ---------- */

    getAnswer () {
        return this.answerText;
    }

    getStatus () {
        return this.statusText;
    }

    isBusy () {
        return this.client.pending > 0;
    }

    copyText (args) {
        const text = String(args.TEXT);
        if (typeof navigator === 'undefined' || !navigator.clipboard) return;
        return navigator.clipboard.writeText(text).catch(err => {
            console.warn('[claude] copy failed', err); // eslint-disable-line no-console
        });
    }
}

module.exports = Scratch3Claude;
