// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 文字分類（KNN）擴充功能（textKNN）
 *
 * 依「KNN文字分類擴充功能積木一覽表（國小版）」（2026-12-11）製作。
 * 找出和新句子最像的 K 句話，看它們大多是哪一類，就猜是那一類。
 * 流程與決策樹、單純貝氏一致：載入資料 → 設定 → 訓練 → 預測。
 * - 2026-12-17 依「單純貝氏與 KNN 擴充功能積木統一修改清單」和 textBayes 統一積木文字與順序
 * - 資料：內建範例、「讀取的 Google 資料」、CSV 文字或試算表共用連結（連結要連網讀 CSV）
 * - 計算：knn-core.js（純計算，可在 Node 測）；鄰居表：knn-view.js（新視窗，被擋住時本頁浮動視窗）
 * - 錯誤時回報積木回傳提示文字；堆疊積木把提示寫進「分類器狀態」
 *
 * 重要：不可使用 async/await（專案 babel 會產生需要 regeneratorRuntime 的程式，GUI 沒有載入它）。一律用 Promise。
 */
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const formatMessage = require('format-message');
const msg = require('./translation');
const core = require('./knn-core');
const view = require('./knn-view');
// 範例句子和範例試算表與 textBayes 共用，兩個擴充功能才能比較
const samples = require('../scratch3_textBayes/samples');
const sampleSheet = require('../scratch3_textBayes/sample-sheet');

// 原創圖示：綠底、中間一個新點，連到附近的三個點
const iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">' +
    '<circle cx="20" cy="20" r="19" fill="#178A74"/>' +
    '<circle cx="20" cy="20" r="12.5" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-dasharray="2.5 2"/>' +
    '<path d="M20 20 L11 13 M20 20 L29 15 M20 20 L17 30" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>' +
    '<circle cx="11" cy="13" r="3.6" fill="#FFBD00"/>' +
    '<circle cx="29" cy="15" r="3.6" fill="#FFBD00"/>' +
    '<circle cx="17" cy="30" r="3.6" fill="#7FD1F5"/>' +
    '<circle cx="34" cy="31" r="2.6" fill="#7FD1F5"/>' +
    '<circle cx="6" cy="27" r="2.6" fill="#7FD1F5"/>' +
    '<circle cx="20" cy="20" r="4.2" fill="#FFFFFF"/>' +
    '</svg>';
const menuIconURI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg)}`;
const blockIconURI = menuIconURI;

const WINDOW_NAME = 'osepTextKNN';
const OVERLAY_ID = 'osep-text-knn-overlay';
const BIG = 500;

let theLocale = 'en';

const str = v => String(v === undefined || v === null ? '' : v);

class Scratch3TextKNN {
    /**
     * @param {Runtime} runtime
     * @param {object} [deps] 測試用：{win: 取代 window, doc: 取代 document, fetch: 取代 fetch, sheets: 取代 SHEETS}
     */
    constructor (runtime, deps = {}) {
        this.runtime = runtime;
        this._deps = deps;
        theLocale = this._setLocale();
        this._loadId = 0; // 讀試算表時又換資料：舊的結果不用
        this._ver = 0; // 模型版本（快取用）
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
        this._data = null; // [{text, label}]
        this._skipped = 0;
        this._split = core.DEFAULT_SPLIT;
        this._k = core.DEFAULT_K;
        this._model = null; // 訓練時的快照
        this._trained = null; // 訓練時用的資料（和 _data 不同就要重新訓練）
        this._cache = null; // 最近一句的預測 {key, out}
        this._cv = null; // 交叉驗證快取 {key, out}
        this._last = null; // 上一次預測 {text, k, result}
        this._msg = null; // 暫時的狀態（錯誤、讀取中）
    }

    _reset () {
        this._loadId++;
        this._ver++;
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
        const label = {type: ArgumentType.STRING, menu: 'labels', defaultValue: this.labelMenu()[0]};
        const sample = {type: ArgumentType.STRING, menu: 'samples', defaultValue: 'mood'};
        const load = [
            {opcode: 'openSample', blockType: BlockType.COMMAND, text: s('openSample'), arguments: {SAMPLE: sample}},
            {opcode: 'loadSample', blockType: BlockType.COMMAND, text: s('loadSample'), arguments: {SAMPLE: sample}},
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
            {
                // 2026-12-17 由 loadFromSheet 取代；留給舊專案用
                opcode: 'setData', blockType: BlockType.COMMAND, text: s('setData'), hideFromPalette: true,
                arguments: {DATA: {type: ArgumentType.STRING, defaultValue: ' '}}
            },
            {opcode: 'dataCount', blockType: BlockType.REPORTER, text: s('dataCount')},
            {opcode: 'labelList', blockType: BlockType.REPORTER, text: s('labelList')},
            {opcode: 'labelCount', blockType: BlockType.REPORTER, text: s('labelCount'), arguments: {LABEL: label}}
        ];
        const words = [
            {
                opcode: 'setSplit', blockType: BlockType.COMMAND, text: s('setSplit'),
                arguments: {SPLIT: {type: ArgumentType.STRING, menu: 'splits', defaultValue: core.DEFAULT_SPLIT}}
            },
            {opcode: 'wordsOf', blockType: BlockType.REPORTER, text: s('wordsOf'), arguments: {TEXT: text}}
        ];
        const predict = [
            {
                opcode: 'setK', blockType: BlockType.COMMAND, text: s('setK'),
                arguments: {K: {type: ArgumentType.STRING, menu: 'ks', defaultValue: String(core.DEFAULT_K)}}
            },
            {opcode: 'classify', blockType: BlockType.REPORTER, text: s('classify'), arguments: {TEXT: text}},
            {
                opcode: 'isLabel', blockType: BlockType.BOOLEAN, text: s('isLabel'),
                arguments: {TEXT: text, LABEL: label}
            },
            {opcode: 'confidence', blockType: BlockType.REPORTER, text: s('confidence'), arguments: {TEXT: text}},
            {opcode: 'reasons', blockType: BlockType.REPORTER, text: s('reasons'), arguments: {TEXT: text}},
            {opcode: 'showTable', blockType: BlockType.COMMAND, text: s('showTable')},
            {opcode: 'closeTable', blockType: BlockType.COMMAND, text: s('closeTable')}
        ];
        const check = [
            {opcode: 'getStatus', blockType: BlockType.REPORTER, text: s('status')},
            {opcode: 'accuracy', blockType: BlockType.REPORTER, text: s('accuracy')}
        ];
        return {
            id: 'textKNN',
            name: s('title'),
            color1: '#1FA38A',
            color2: '#178A74',
            color3: '#0F6B5A',
            menuIconURI,
            blockIconURI,
            blocks: load.concat(['---'], words, ['---'], predict, ['---'], check),
            menus: {
                samples: {
                    acceptReporters: false,
                    items: samples.SAMPLES.map(v => ({text: s(`sample_${v}`), value: v}))
                },
                labels: {acceptReporters: true, items: 'labelMenu'},
                splits: {
                    acceptReporters: false,
                    items: core.SPLITS.map(v => ({text: s(`split_${v}`), value: v}))
                },
                ks: {acceptReporters: true, items: core.K_CHOICES.map(String)}
            }
        };
    }

    /* ---------- 選單 ---------- */

    _labels () {
        return this._data ? core.labelsOf(this._data) : [];
    }

    labelMenu () {
        const l = this._labels();
        return l.length ? l : this._t('defLabels').split(/[、,]\s*/);
    }

    /* ---------- 狀態 ---------- */

    _setMsg (key, params) {
        this._msg = key ? {key, params: params || {}} : null;
    }

    /** K 不對時回傳錯誤文字 */
    _kError () {
        const n = this._model ? this._model.n : (this._data ? this._data.length : 0);
        const k = this._k;
        if (!(k >= 1 && k <= n && Math.floor(k) === k)) return this._fmt('err_k', {n});
        return '';
    }

    /** 某類別少於 K 筆的提示 */
    _fewWarning () {
        if (!this._model) return '';
        const counts = {};
        this._model.docs.forEach(d => {
            counts[d.label] = (counts[d.label] || 0) + 1;
        });
        const l = this._model.labels.filter(x => counts[x] < this._k)[0];
        return l === undefined ? '' : this._fmt('err_fewK', {label: l, n: counts[l]});
    }

    getStatus () {
        if (this._msg) return this._fmt(this._msg.key, this._msg.params);
        if (!this._data) return this._t('st_noData');
        const skipped = this._skipped ? this._fmt('st_skipped', {s: this._skipped}) : '';
        if (!this._model) return this._fmt('st_loaded', {n: this._data.length}) + skipped;
        const changed = this._changedError();
        if (changed) return changed;
        const kErr = this._kError();
        if (kErr) return kErr;
        let s = this._fmt('st_trained', {n: this._model.n, c: this._model.labels.length, k: this._k});
        const few = this._fewWarning();
        if (few) s += theLocale === 'en' ? ` (${few})` : `（${few}）`;
        if (this._model.n > BIG) s += this._t('st_big');
        return s;
    }

    /* ---------- 載入資料 ---------- */

    /** 換掉訓練資料（null = 清除），要重新訓練 */
    _replaceData (rows, skipped) {
        this._loadId++;
        this._data = rows;
        this._skipped = skipped || 0;
        this._model = null;
        this._ver++;
        this._cache = null;
        this._cv = null;
        this._last = null;
        this._setMsg(null);
        this._render();
        this._refreshToolbox();
    }

    _load (input, textCol, labelCol) {
        const r = core.parseData(input, textCol, labelCol);
        if (r.error === 'noColumn') {
            this._setMsg('err_noColumn', {name: r.name, cols: r.columns.join('、')});
            return;
        }
        if (r.error) {
            this._setMsg(r.error === 'oneColumn' || r.error === 'noRows' ? `err_${r.error}` : 'err_format');
            return;
        }
        this._replaceData(r.rows, r.skipped);
    }

    _sampleName (v) {
        return samples.SAMPLES.indexOf(str(v)) >= 0 ? str(v) : 'mood';
    }

    /** 在新分頁開啟範例的 Google 試算表；不改變訓練資料 */
    openSample (args) {
        const r = sampleSheet.open({
            win: this._window(),
            doc: this._document(),
            url: sampleSheet.urlOf(this._sampleName(args.SAMPLE), theLocale, this._deps.sheets),
            text: {blocked: this._t('st_sheetBlocked'), link: this._t('sheetLink'), close: this._t('close')}
        });
        if (r === 'opened') this._setMsg(null);
        else this._setMsg(r === 'blocked' ? 'st_sheetBlocked' : 'st_sheetNone');
    }

    loadSample (args) {
        this._replaceData(samples.get(this._sampleName(args.SAMPLE), theLocale).data);
    }

    clearData () {
        this._replaceData(null);
    }

    /** 加入一句訓練資料；要重新訓練才會用到 */
    addExample (args) {
        const text = str(args.TEXT).trim();
        const label = str(args.LABEL).trim();
        if (!text || !label) return;
        const isNew = core.findLabel(this._labels(), label) === undefined;
        // 換成新陣列：不改到範例的原始資料，也用來判斷訓練後資料有沒有變
        this._data = (this._data || []).concat([{text, label}]);
        if (this._msg && this._msg.key !== 'st_loading') this._setMsg(null);
        if (isNew) this._refreshToolbox();
    }

    loadFromSheet (args) {
        return this._loadFrom(args.DATA, str(args.TEXTCOL), str(args.LABELCOL));
    }

    /** 舊專案的「設定資料為」：句子第一欄、類別第二欄 */
    setData (args) {
        return this._loadFrom(args.DATA, '', '');
    }

    _loadFrom (input, textCol, labelCol) {
        const id = ++this._loadId;
        const url = typeof input === 'string' ? core.sheetCsvUrl(input) : null;
        if (!url) {
            this._load(input, textCol, labelCol);
            return;
        }
        const f = this._deps.fetch || (typeof fetch === 'undefined' ? null : fetch);
        if (!f) {
            this._setMsg('err_url');
            return;
        }
        this._setMsg('st_loading');
        return f(url)
            .then(res => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.text();
            })
            .then(text => {
                // 沒有共用時 Google 會回傳登入網頁
                if (/^\s*</.test(text)) throw new Error('html');
                if (id === this._loadId) this._load(text, textCol, labelCol);
            })
            .catch(() => {
                if (id === this._loadId) this._setMsg('err_url');
            });
    }

    dataCount () {
        return this._data ? this._data.length : 0;
    }

    labelList () {
        return this._labels().join('、');
    }

    labelCount (args) {
        if (!this._data) return 0;
        const l = core.findLabel(this._labels(), str(args.LABEL).trim());
        if (l === undefined) return 0;
        return this._data.filter(d => core.sameLabel(d.label, l)).length;
    }

    /* ---------- 文字處理 ---------- */

    setSplit (args) {
        const v = str(args.SPLIT).trim();
        // 也接受選單上的文字
        const m = core.SPLITS.filter(x => x === v || this._t(`split_${x}`) === v)[0];
        if (!m) return;
        this._split = m;
        if (this._msg && this._msg.key !== 'st_loading') this._setMsg(null);
    }

    wordsOf (args) {
        return core.tokenize(args.TEXT, this._split).join(' / ');
    }

    /* ---------- 訓練 ---------- */

    train () {
        if (!this._data) {
            this._setMsg('err_noData');
            return;
        }
        this._model = core.train(this._data, this._split);
        this._trained = this._data;
        this._ver++;
        this._cache = null;
        this._cv = null;
        this._last = null;
        this._setMsg(null);
        this._render();
    }

    /* ---------- 預測 ---------- */

    setK (args) {
        const k = Number(str(args.K).trim());
        this._k = isFinite(k) ? k : 0;
        this._setMsg(null);
    }

    /** 訓練之後又改了資料或切詞方式時，回傳要重新訓練的文字 */
    _changedError () {
        if (this._trained !== this._data) return this._t('err_dataChanged');
        if (this._model.split !== this._split) return this._t('err_changed');
        return '';
    }

    /** 模型能不能用；不能用回傳錯誤文字 */
    _modelError () {
        if (!this._data) return this._t('err_noData');
        if (!this._model) return this._t('err_noModel');
        return this._changedError() || this._kError();
    }

    /**
     * 預測一句話（同一句、同一個模型與 K 用快取，類別、是…?、信心、判斷依據結果一致）
     * @returns {{error: 錯誤文字} | {result}}
     */
    _predict (text) {
        const err = this._modelError();
        if (err) return {error: err};
        const t = str(text);
        const key = `${this._ver}|${this._k}|${t}`;
        if (!this._cache || this._cache.key !== key) {
            const result = core.predict(this._model, t, this._k);
            this._cache = {key, result};
            this._last = {text: t, k: this._k, result};
            this._render();
        } else if (!this._last || this._last.result !== this._cache.result) {
            this._last = {text: t, k: this._k, result: this._cache.result};
            this._render();
        }
        const r = this._cache.result;
        if (r.error) return {error: this._t(`err_${r.error}`)};
        return {result: r};
    }

    classify (args) {
        const p = this._predict(args.TEXT);
        return p.error || p.result.label;
    }

    isLabel (args) {
        const p = this._predict(args.TEXT);
        return !p.error && core.sameLabel(p.result.label, str(args.LABEL).trim());
    }

    confidence (args) {
        const p = this._predict(args.TEXT);
        return p.error || core.round4(p.result.confidence);
    }

    reasons (args) {
        const p = this._predict(args.TEXT);
        if (p.error) return p.error;
        return p.result.neighbors.map(d => this._fmt('reasonItem', {text: d.text, label: d.label}))
            .join(this._t('listSep'));
    }

    /* ---------- 檢查模型 ---------- */

    accuracy () {
        const err = this._modelError();
        if (err) return err;
        const key = `${this._ver}|${this._k}`;
        if (!this._cv || this._cv.key !== key) this._cv = {key, out: core.crossValidate(this._model, this._k)};
        const cv = this._cv.out;
        if (cv.error) return this._fmt('err_fewCv', {label: cv.label});
        return core.round4(cv.accuracy);
    }

    /* ---------- 鄰居表 ---------- */

    _html () {
        return view.html({
            t: k => this._t(k),
            f: (k, p) => this._fmt(k, p),
            splitName: this._t(`split_${this._model ? this._model.split : this._split}`),
            n: this._model ? this._model.n : 0,
            last: this._last
        });
    }

    _overlay () {
        const doc = this._document();
        return doc ? doc.getElementById(OVERLAY_ID) : null;
    }

    showTable () {
        if (!this._last) {
            this._setMsg('err_noPredict');
            return;
        }
        const win = this._window();
        let w = this._win && !this._win.closed ? this._win : null;
        if (!w && win && win.open) {
            const sw = (win.screen && win.screen.availWidth) || 1280;
            const sh = (win.screen && win.screen.availHeight) || 800;
            const width = Math.round(Math.min(1000, sw * 0.7));
            const height = Math.round(Math.min(760, sh * 0.8));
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
            if (this._msg && this._msg.key === 'err_noPredict') this._setMsg(null);
            return;
        }
        this._win = null;
        this._showOverlay();
        this._setMsg('err_popup');
    }

    _writeWindow (w) {
        w.document.open();
        w.document.write(this._html());
        w.document.close();
    }

    /** 視窗開著時重畫（預測新句子後）；沒有預測時關掉 */
    _render () {
        const open = (this._win && !this._win.closed) || this._overlay();
        if (!open) return;
        if (!this._last) {
            this.closeTable();
            return;
        }
        if (this._win && !this._win.closed) this._writeWindow(this._win);
        else this._showOverlay();
    }

    _showOverlay () {
        const doc = this._document();
        if (!doc || !doc.body) return;
        let ov = this._overlay();
        if (!ov) {
            ov = doc.createElement('div');
            ov.id = OVERLAY_ID;
            ov.style.cssText = 'position:fixed;inset:0;z-index:5000;background:rgba(15,60,50,.45);' +
                'display:flex;align-items:center;justify-content:center;';
            const panel = doc.createElement('div');
            panel.style.cssText = 'width:84vw;height:82vh;background:#fff;border-radius:12px;overflow:hidden;' +
                'display:flex;flex-direction:column;box-shadow:0 10px 40px rgba(0,0,0,.35);';
            const bar = doc.createElement('div');
            bar.style.cssText = 'display:flex;justify-content:flex-end;padding:4px 8px;background:#0F6B5A;';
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

module.exports = Scratch3TextKNN;
