// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 文字分類（單純貝氏）擴充功能（textBayes）
 *
 * 文字的監督式學習：給已經標好類別的句子（訓練資料），學會把新句子分到最可能的類別。
 * 類別可以有很多個（例：開心／難過／生氣、詐騙／正常）。
 * - 特徵：自動切詞（中文切成單字或兩字一組、英文以單字為單位），也可以另外加關鍵字特徵
 * - 模型：多項式單純貝氏、拉普拉斯平滑（bayes-core.js，純計算，可在 Node 測）
 * - 模型表：bayes-view.js 產生 HTML，用 window.open 在新視窗顯示；被擋住時改在本頁浮動視窗顯示
 * - 訓練資料或設定改變時模型自動重新訓練（「訓練模型」積木只是明確地訓練一次並更新狀態）
 * 由關鍵字風險偵測（keywordRisk）的單純貝氏計算方式延伸而來。
 *
 * 重要：不可使用 async/await（專案 babel 會產生需要 regeneratorRuntime 的程式，GUI 沒有載入它）。
 * 本擴充功能全部是同步運算，不連網路。
 */
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const formatMessage = require('format-message');
const msg = require('./translation');
const core = require('./bayes-core');
const view = require('./bayes-view');
const samples = require('./samples');
const sampleSheet = require('./sample-sheet');

// 原創圖示：藍底、兩個對話框分到兩個盒子
const iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">' +
    '<circle cx="20" cy="20" r="19" fill="#2F66B3"/>' +
    '<path d="M8 8 h15 a2.5 2.5 0 0 1 2.5 2.5 v6 a2.5 2.5 0 0 1 -2.5 2.5 h-9 l-4 3.5 v-3.5 h-2 ' +
    'a2.5 2.5 0 0 1 -2.5 -2.5 v-6 a2.5 2.5 0 0 1 2.5 -2.5 z" fill="#FFFFFF"/>' +
    '<rect x="9.5" y="11.5" width="11" height="2" rx="1" fill="#9CC3F5"/>' +
    '<rect x="9.5" y="15" width="7" height="2" rx="1" fill="#9CC3F5"/>' +
    '<rect x="7" y="25" width="11" height="8" rx="2" fill="#FFBD00"/>' +
    '<rect x="22" y="25" width="11" height="8" rx="2" fill="#5CD18B"/>' +
    '<path d="M20 20 l-6.5 4.5 M20 20 l7.5 4.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>' +
    '</svg>';
const menuIconURI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg)}`;
const blockIconURI = menuIconURI;

const WINDOW_NAME = 'osepTextBayes';
const OVERLAY_ID = 'osep-text-bayes-overlay';

let theLocale = 'en';

class Scratch3TextBayes {
    /**
     * @param {Runtime} runtime
     * @param {object} [deps] 測試用：{win: 取代 window, doc: 取代 document, sheets: 取代 SHEETS}
     */
    constructor (runtime, deps = {}) {
        this.runtime = runtime;
        this._deps = deps;
        theLocale = this._setLocale();
        this._win = null;
        this._init();
        if (runtime && typeof runtime.on === 'function') {
            // 開另一個專案時：清掉資料與設定，不然新專案會沿用上一個專案的
            runtime.on('RUNTIME_DISPOSED', () => this._reset());
            runtime.on('PROJECT_LOADED', () => this._refreshToolbox());
        }
    }

    /** 資料與設定的初始值 */
    _init () {
        this._data = [];
        this._split = core.DEFAULT_SPLIT;
        this._auto = true;
        this._keywords = []; // [{name, keywords: []}]
        this._model = null; // 「訓練模型」訓練出來的模型；null = 還沒訓練或要重新訓練
        this._stale = false; // 訓練過，之後資料或設定又改了
        this._cv = null; // 交叉驗證快取
        this._last = null; // 最後分類的句子
        this._status = {key: 'st_ready'};
    }

    _reset () {
        this._init();
        this.closeTable();
        sampleSheet.close(this._document());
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
            s = s.split(`{${k}}`).join(params[k]);
        });
        return s;
    }

    _setStatus (key, params) {
        this._status = {key, params: params || {}};
    }

    _window () {
        return this._deps.win || (typeof window === 'undefined' ? null : window);
    }

    _document () {
        return this._deps.doc || (typeof document === 'undefined' ? null : document);
    }

    _refreshToolbox () {
        if (this.runtime && typeof this.runtime.requestToolboxExtensionsUpdate === 'function') {
            this.runtime.requestToolboxExtensionsUpdate();
        }
    }

    getInfo () {
        theLocale = this._setLocale();
        const s = k => this._t(k);
        const text = {type: ArgumentType.STRING, defaultValue: s('defText')};
        const label = {type: ArgumentType.STRING, menu: 'labels', defaultValue: this._firstLabel()};
        const data = [
            {
                opcode: 'openSample', blockType: BlockType.COMMAND, text: s('openSample'),
                arguments: {SAMPLE: {type: ArgumentType.STRING, menu: 'samples', defaultValue: 'mood'}}
            },
            {
                opcode: 'loadSample', blockType: BlockType.COMMAND, text: s('loadSample'),
                arguments: {SAMPLE: {type: ArgumentType.STRING, menu: 'samples', defaultValue: 'mood'}}
            },
            {opcode: 'train', blockType: BlockType.COMMAND, text: s('train')},
            {opcode: 'clearData', blockType: BlockType.COMMAND, text: s('clearData')},
            {
                opcode: 'addExample', blockType: BlockType.COMMAND, text: s('addExample'),
                arguments: {TEXT: text, LABEL: label}
            },
            {
                opcode: 'loadFromSheet', blockType: BlockType.COMMAND, text: s('loadFromSheet'),
                arguments: {
                    DATA: {type: ArgumentType.STRING, defaultValue: ' '},
                    TEXTCOL: {type: ArgumentType.STRING, defaultValue: s('colText')},
                    LABELCOL: {type: ArgumentType.STRING, defaultValue: s('colLabel')}
                }
            },
            {opcode: 'dataCount', blockType: BlockType.REPORTER, text: s('dataCount')},
            {
                opcode: 'dataProp', blockType: BlockType.REPORTER, text: s('dataProp'),
                arguments: {
                    N: {type: ArgumentType.NUMBER, defaultValue: 1},
                    PROP: {type: ArgumentType.STRING, menu: 'dataProps', defaultValue: 'text'}
                }
            },
            {opcode: 'labelList', blockType: BlockType.REPORTER, text: s('labelList')},
            {opcode: 'labelCount', blockType: BlockType.REPORTER, text: s('labelCount'), arguments: {LABEL: label}}
        ];
        const features = [
            {
                opcode: 'setSplit', blockType: BlockType.COMMAND, text: s('setSplit'),
                arguments: {SPLIT: {type: ArgumentType.STRING, menu: 'splits', defaultValue: core.DEFAULT_SPLIT}}
            },
            {
                opcode: 'setAuto', blockType: BlockType.COMMAND, text: s('setAuto'),
                arguments: {ONOFF: {type: ArgumentType.STRING, menu: 'onoff', defaultValue: 'on'}}
            },
            {
                opcode: 'addKeyword', blockType: BlockType.COMMAND, text: s('addKeyword'),
                arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: s('defName')},
                    KEYWORDS: {type: ArgumentType.STRING, defaultValue: s('defKeywords')}
                }
            },
            {opcode: 'clearKeywords', blockType: BlockType.COMMAND, text: s('clearKeywords')},
            {opcode: 'wordsOf', blockType: BlockType.REPORTER, text: s('wordsOf'), arguments: {TEXT: text}}
        ];
        const classify = [
            {opcode: 'classify', blockType: BlockType.REPORTER, text: s('classify'), arguments: {TEXT: text}},
            {
                opcode: 'probability', blockType: BlockType.REPORTER, text: s('probability'),
                arguments: {TEXT: text, LABEL: label}
            },
            {opcode: 'confidence', blockType: BlockType.REPORTER, text: s('confidence'), arguments: {TEXT: text}},
            {
                opcode: 'isLabel', blockType: BlockType.BOOLEAN, text: s('isLabel'),
                arguments: {TEXT: text, LABEL: label}
            },
            {opcode: 'reasons', blockType: BlockType.REPORTER, text: s('reasons'), arguments: {TEXT: text}},
            {
                opcode: 'topWords', blockType: BlockType.REPORTER, text: s('topWords'),
                arguments: {LABEL: label, N: {type: ArgumentType.NUMBER, defaultValue: 5}}
            },
            {opcode: 'showTable', blockType: BlockType.COMMAND, text: s('showTable')},
            {opcode: 'closeTable', blockType: BlockType.COMMAND, text: s('closeTable')}
        ];
        const check = [
            {opcode: 'getStatus', blockType: BlockType.REPORTER, text: s('status')},
            {opcode: 'accuracy', blockType: BlockType.REPORTER, text: s('accuracy')}
        ];
        return {
            id: 'textBayes',
            name: s('title'),
            color1: '#3A7BD5',
            color2: '#2F66B3',
            color3: '#244F8C',
            menuIconURI,
            blockIconURI,
            blocks: data.concat(['---'], features, ['---'], classify, ['---'], check),
            menus: {
                samples: {
                    acceptReporters: false,
                    items: samples.SAMPLES.map(v => ({text: s(`sample_${v}`), value: v}))
                },
                labels: {acceptReporters: true, items: 'labelMenu'},
                dataProps: {
                    acceptReporters: true,
                    items: [{text: s('prop_text'), value: 'text'}, {text: s('prop_label'), value: 'label'}]
                },
                splits: {
                    acceptReporters: false,
                    items: core.SPLITS.map(v => ({text: s(`split_${v}`), value: v}))
                },
                onoff: {
                    acceptReporters: false,
                    items: [{text: s('on'), value: 'on'}, {text: s('off'), value: 'off'}]
                }
            }
        };
    }

    /* ---------- 選單 ---------- */

    _labels () {
        return core.labelsOf(this._data);
    }

    _firstLabel () {
        const l = this._labels();
        return l.length ? l[0] : core.parseKeywords(this._t('defLabels'))[0];
    }

    labelMenu () {
        const l = this._labels();
        return l.length ? l : core.parseKeywords(this._t('defLabels'));
    }

    /* ---------- 內部 ---------- */

    _opt () {
        return {split: this._split, auto: this._auto, keywords: this._keywords};
    }

    /**
     * 訓練資料或設定改變：要再執行「訓練模型」才能分類（和文字分類 KNN 相同，不會自動訓練）
     * @param {boolean} [replaced] 整份資料換掉（載入、清除）
     */
    _changed (replaced) {
        if (replaced) {
            this._stale = false;
        } else if (this._model) {
            this._stale = true;
            this._setStatus('err_changed');
        }
        this._model = null;
        this._cv = null;
        this._last = null;
        this._render();
    }

    /** 模型能不能用；不能用回傳錯誤訊息的 key */
    _modelError () {
        if (!this._data.length) return 'err_noData';
        if (!this._model) return this._stale ? 'err_changed' : 'err_noModel';
        return '';
    }

    /** 模型不能用時更新狀態並回傳錯誤文字；可以用時回傳空字串 */
    _checkModel () {
        const err = this._modelError();
        if (!err) return '';
        this._setStatus(err);
        return this._t(err);
    }

    _getCv () {
        if (!this._cv) this._cv = core.crossValidate(this._data, this._opt());
        return this._cv;
    }

    /** 分類一句話；記成最後分類的句子並更新狀態。要先用 _checkModel 確認模型可以用 */
    _classify (text) {
        const t = String(text === undefined || text === null ? '' : text);
        const model = this._model;
        const r = core.classify(model, t, this._opt());
        const same = this._last && this._last.text === t;
        this._last = {text: t, result: r};
        const p = core.round4(r.prob);
        if (model.labels.length < 2) this._setStatus('st_oneLabel', {label: model.labels[0]});
        else if (!r.tokens.length) this._setStatus('st_noWords', {label: r.label, p});
        else this._setStatus('st_classified', {label: r.label, p});
        if (!same) this._render();
        return r;
    }

    _findLabel (label) {
        const l = String(label === undefined || label === null ? '' : label).trim();
        return this._labels().filter(x => core.sameLabel(x, l))[0];
    }

    /* ---------- 訓練資料 ---------- */

    /** 在新分頁開啟範例的 Google 試算表；不改變訓練資料 */
    openSample (args) {
        const name = samples.SAMPLES.indexOf(String(args.SAMPLE)) >= 0 ? String(args.SAMPLE) : 'mood';
        const r = sampleSheet.open({
            win: this._window(),
            doc: this._document(),
            url: sampleSheet.urlOf(name, theLocale, this._deps.sheets),
            text: {blocked: this._t('st_sheetBlocked'), link: this._t('sheetLink'), close: this._t('close')}
        });
        this._setStatus({opened: 'st_sheetOpened', blocked: 'st_sheetBlocked', none: 'st_sheetNone'}[r]);
    }

    loadSample (args) {
        const name = samples.SAMPLES.indexOf(String(args.SAMPLE)) >= 0 ? String(args.SAMPLE) : 'mood';
        const s = samples.get(name, theLocale);
        this._data = s.data;
        this._changed(true);
        this._setStatus('st_sample', {n: s.data.length, k: s.labels.length});
        this._refreshToolbox();
    }

    clearData () {
        this._data = [];
        this._changed(true);
        this._setStatus('st_noData');
        this._refreshToolbox();
    }

    addExample (args) {
        const text = String(args.TEXT === undefined ? '' : args.TEXT);
        const label = String(args.LABEL === undefined ? '' : args.LABEL).trim();
        if (!text.trim() || !label) return;
        const isNew = !this._findLabel(label);
        this._data.push({text, label});
        this._changed();
        if (!this._stale) this._setStatus('st_added', {n: this._data.length});
        if (isNew) this._refreshToolbox();
    }

    loadFromSheet (args) {
        const r = core.parseSheetData(args.DATA === undefined ? '' : args.DATA, args.TEXTCOL || '', args.LABELCOL || '');
        if (r.error === 'noColumn') {
            this._setStatus('st_noColumn', {name: r.name, cols: r.columns.join('、')});
            return;
        }
        if (r.error) {
            this._setStatus('st_badData');
            return;
        }
        this._data = r.rows.filter(d => d.label);
        this._changed(true);
        this._setStatus('st_sheet', {n: this._data.length});
        this._refreshToolbox();
    }

    dataCount () {
        return this._data.length;
    }

    dataProp (args) {
        const d = this._data[Math.floor(Number(args.N)) - 1];
        if (!d) return '';
        return String(args.PROP) === 'label' ? d.label : d.text;
    }

    labelList () {
        return this._labels().join('、');
    }

    labelCount (args) {
        const l = this._findLabel(args.LABEL);
        if (l === undefined) return 0;
        return this._data.filter(d => core.sameLabel(d.label, l)).length;
    }

    /* ---------- 特徵 ---------- */

    setSplit (args) {
        const v = String(args.SPLIT === undefined ? '' : args.SPLIT).trim();
        // 也接受選單上的文字
        // 「單字和兩字一組」是 2026-12-17 以前的文字
        const old = v === '單字和兩字一組' || v === '单字和两字一组';
        const m = old ? 'both' : core.SPLITS.filter(x => x === v || this._t(`split_${x}`) === v)[0];
        if (!m || m === this._split) return;
        this._split = m;
        this._changed();
    }

    setAuto (args) {
        const v = String(args.ONOFF === undefined ? '' : args.ONOFF).trim();
        const auto = !(v === 'off' || v === this._t('off'));
        if (auto === this._auto) return;
        this._auto = auto;
        this._changed();
    }

    addKeyword (args) {
        const name = String(args.NAME === undefined ? '' : args.NAME).trim();
        const keywords = core.parseKeywords(args.KEYWORDS);
        if (!name || !keywords.length) return;
        const f = this._keywords.filter(k => core.sameLabel(k.name, name))[0];
        if (f) f.keywords = keywords;
        else this._keywords.push({name, keywords});
        this._changed();
    }

    clearKeywords () {
        if (!this._keywords.length) return;
        this._keywords = [];
        this._changed();
    }

    wordsOf (args) {
        return core.tokenize(args.TEXT, this._opt()).join('、');
    }

    /* ---------- 訓練與分類 ---------- */

    train () {
        if (!this._data.length) {
            this._setStatus('err_noData');
            return;
        }
        this._model = core.train(this._data, this._opt());
        this._stale = false;
        this._cv = null;
        this._last = null;
        const model = this._model;
        if (model.labels.length < 2) this._setStatus('st_oneLabel', {label: model.labels[0]});
        else this._setStatus('st_trained', {n: model.n, k: model.labels.length, v: model.vocab.length});
        this._render();
    }

    classify (args) {
        return this._checkModel() || this._classify(args.TEXT).label;
    }

    probability (args) {
        const err = this._checkModel();
        if (err) return err;
        const r = this._classify(args.TEXT);
        const l = this._findLabel(args.LABEL);
        if (l === undefined) return 0;
        return core.round4(r.probs[l] || 0);
    }

    confidence (args) {
        return this._checkModel() || core.round4(this._classify(args.TEXT).prob);
    }

    isLabel (args) {
        return !this._checkModel() && core.sameLabel(this._classify(args.TEXT).label, args.LABEL);
    }

    reasons (args) {
        const err = this._checkModel();
        if (err) return err;
        const r = this._classify(args.TEXT);
        return core.reasons(this._model, r.tokens, r.label, 3).map(x => x.word).join('、');
    }

    topWords (args) {
        const err = this._checkModel();
        if (err) return err;
        const l = this._findLabel(args.LABEL);
        if (l === undefined) return '';
        const n = Math.max(1, Math.min(50, Math.floor(Number(args.N)) || 5));
        return core.topWords(this._model, l, n).map(x => x.word).join('、');
    }

    accuracy () {
        const err = this._checkModel();
        if (err) return err;
        const cv = this._getCv();
        if (!cv.n) {
            this._setStatus('st_oneLabel', {label: this._model.labels[0]});
            return '';
        }
        this._setStatus('st_accuracy', {c: cv.correct, n: cv.n});
        this._render();
        return core.round4(cv.accuracy);
    }

    getStatus () {
        return this._fmt(this._status.key, this._status.params);
    }

    /* ---------- 模型表 ---------- */

    _html () {
        const err = this._modelError();
        const model = this._model || core.train([], this._opt()); // 還沒訓練：空的模型
        // 句子太多時交叉驗證很慢：超過 300 則只在算過正確率（有快取）時才顯示
        const cv = err ? null : this._cv || (this._data.length <= 300 ? this._getCv() : null);
        return view.html({
            t: k => this._t(k),
            f: (k, p) => this._fmt(k, p),
            model,
            notice: err ? this._t(err) : '',
            settings: {
                split: this._t(`split_${this._split}`),
                auto: this._t(this._auto ? 'on' : 'off'),
                keywords: this._keywords
            },
            data: this._data,
            cv,
            last: this._last
        });
    }

    _overlay () {
        const doc = this._document();
        return doc ? doc.getElementById(OVERLAY_ID) : null;
    }

    showTable () {
        const win = this._window();
        let w = this._win && !this._win.closed ? this._win : null;
        if (!w && win && win.open) {
            const sw = (win.screen && win.screen.availWidth) || 1280;
            const sh = (win.screen && win.screen.availHeight) || 800;
            const width = Math.round(Math.min(1100, sw * 0.7));
            const height = Math.round(Math.min(860, sh * 0.8));
            try {
                w = win.open('', WINDOW_NAME, `width=${width},height=${height},resizable=yes,scrollbars=yes`);
            } catch (e) {
                w = null;
            }
        }
        if (w && w.document) {
            this._win = w;
            this._removeOverlay();
            this._writeWindow(w);
            if (w.focus) w.focus();
            return;
        }
        this._win = null;
        this._showOverlay();
        this._setStatus('st_popup');
    }

    _writeWindow (w) {
        w.document.open();
        w.document.write(this._html());
        w.document.close();
    }

    /** 視窗開著時重畫（資料、設定改變或分類新句子後） */
    _render () {
        if (this._win && !this._win.closed) {
            this._writeWindow(this._win);
        } else if (this._overlay()) {
            this._showOverlay();
        }
    }

    _showOverlay () {
        const doc = this._document();
        if (!doc || !doc.body) return;
        let ov = this._overlay();
        if (!ov) {
            ov = doc.createElement('div');
            ov.id = OVERLAY_ID;
            ov.style.cssText = 'position:fixed;inset:0;z-index:5000;background:rgba(20,30,70,.45);' +
                'display:flex;align-items:center;justify-content:center;';
            const panel = doc.createElement('div');
            panel.style.cssText = 'width:88vw;height:84vh;background:#fff;border-radius:12px;overflow:hidden;' +
                'display:flex;flex-direction:column;box-shadow:0 10px 40px rgba(0,0,0,.35);';
            const bar = doc.createElement('div');
            bar.style.cssText = 'display:flex;justify-content:flex-end;padding:4px 8px;background:#244F8C;';
            const btn = doc.createElement('button');
            btn.textContent = `✕ ${this._t('close')}`;
            btn.style.cssText = 'border:0;border-radius:14px;padding:4px 12px;cursor:pointer;' +
                'background:rgba(255,255,255,.2);color:#fff;font-size:13px;';
            btn.onclick = () => this._removeOverlay();
            bar.appendChild(btn);
            const frame = doc.createElement('iframe');
            frame.style.cssText = 'flex:1;border:0;width:100%;';
            panel.appendChild(bar);
            panel.appendChild(frame);
            ov.appendChild(panel);
            ov.onclick = e => {
                if (e.target === ov) this._removeOverlay();
            };
            doc.body.appendChild(ov);
        }
        ov.querySelector('iframe').srcdoc = this._html();
    }

    _removeOverlay () {
        const ov = this._overlay();
        if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    }

    closeTable () {
        if (this._win && !this._win.closed) this._win.close();
        this._win = null;
        this._removeOverlay();
    }
}

module.exports = Scratch3TextBayes;
