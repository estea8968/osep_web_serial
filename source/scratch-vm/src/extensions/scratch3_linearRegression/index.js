// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 線性迴歸擴充功能（linearRegression，國中版）
 *
 * 用一個自變數（數值）預測一個依變數（數值），畫出散布圖與迴歸線，
 * 並用相關係數與誤差判斷預測準不準。流程：載入資料 → 設定 → 訓練 → 預測 → 檢查。
 * - 計算：lr-core.js（最小平方法、相關係數、平均誤差；純計算，可在 Node 測）
 * - 散布圖：lr-view.js 產生 HTML（SVG），用 window.open 在新視窗顯示；被擋住時改在本頁浮動視窗顯示
 * - 資料：Google 試算表擴充功能的「讀取的 Google 資料」、CSV 文字，或試算表的共用連結（要連網）
 * - 範例：samples.js；「開啟範例資料」在新分頁開啟內容相同的 Google 試算表
 * - 小數：斜率（含公式）顯示到第 4 位，其他第 2 位；內部計算保留完整精度
 * - 錯誤：回報積木回傳學生看得懂的提示；堆疊積木把提示寫進「模型狀態」
 *
 * 重要：不可使用 async/await（專案 babel 會產生需要 regeneratorRuntime 的程式，GUI 沒有載入它）。
 */
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const formatMessage = require('format-message');
const msg = require('./translation');
const core = require('./lr-core');
const view = require('./lr-view');
const samples = require('./samples');

// 原創圖示：紫底、散布的點和一條斜線
const iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">' +
    '<circle cx="20" cy="20" r="19" fill="#6A3FC8"/>' +
    '<path d="M9 9 V31 H31" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round"/>' +
    '<circle cx="14" cy="26" r="2.2" fill="#FFD43B"/><circle cx="17" cy="21" r="2.2" fill="#FFD43B"/>' +
    '<circle cx="22" cy="22" r="2.2" fill="#FFD43B"/><circle cx="24" cy="16" r="2.2" fill="#FFD43B"/>' +
    '<circle cx="28" cy="13" r="2.2" fill="#FFD43B"/>' +
    '<path d="M11 28.5 L31 11.5" stroke="#FF7AB8" stroke-width="2.2" stroke-linecap="round"/>' +
    '</svg>';
const menuIconURI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg)}`;
const blockIconURI = menuIconURI;

const WINDOW_NAME = 'osepLinearRegression';
const OVERLAY_ID = 'osep-linear-regression-overlay';
const LINK_ID = 'osep-linear-regression-link';

let theLocale = 'en';

/** 試算表連結 → 可以讀 CSV 的網址；不是網址回傳 null */
function sheetCsvUrl (text) {
    const s = String(text).trim();
    if (!/^https?:\/\/\S+$/i.test(s)) return null;
    const gidMatch = s.match(/[#&?]gid=(\d+)/);
    const gid = gidMatch ? gidMatch[1] : '';
    const pub = s.match(/docs\.google\.com\/spreadsheets\/d\/e\/([\w-]+)/);
    if (pub) {
        return `https://docs.google.com/spreadsheets/d/e/${pub[1]}/pub?output=csv${gid ? `&gid=${gid}` : ''}`;
    }
    const m = s.match(/docs\.google\.com\/spreadsheets\/d\/([\w-]+)/);
    if (m) {
        return `https://docs.google.com/spreadsheets/d/${m[1]}/gviz/tq?tqx=out:csv&headers=1` +
            `${gid ? `&gid=${gid}` : ''}`;
    }
    return s;
}

class Scratch3LinearRegression {
    /**
     * @param {Runtime} runtime
     * @param {object} [deps] 測試用：{win: 取代 window, doc: 取代 document, fetch: 取代 fetch}
     */
    constructor (runtime, deps = {}) {
        this.runtime = runtime;
        this._deps = deps;
        theLocale = this._setLocale();
        this._project = 0; // 每次開專案加 1：上一個專案還在讀的試算表就不理它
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
        this._data = null; // {rows, columns}
        this._x = ''; // 使用者設定的自變數欄名（'' = 預設）
        this._y = '';
        this._model = null; // {x, y, fit, points, skipped, total}
        this._trainError = null; // {key, params}：訓練失敗的原因，查詢時回傳
        this._errorLines = false;
        this._myLine = null; // {slope, intercept}
        this._fromSample = {x: false, y: false}; // 欄位是範例資料設定的（換成自己的資料時不沿用）
        this._status = {key: 'st_none', params: {}};
    }

    _reset () {
        this._project++;
        this._init();
        this.closePlot();
        this._removeLink();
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
        const cols = this._resolve(true);
        const rowN = {type: ArgumentType.NUMBER, defaultValue: 1};
        const sample = {type: ArgumentType.STRING, menu: 'samples', defaultValue: samples.SAMPLES[0]};
        const load = [
            {opcode: 'openSample', blockType: BlockType.COMMAND, text: s('openSample'), arguments: {SAMPLE: sample}},
            {opcode: 'useSample', blockType: BlockType.COMMAND, text: s('useSample'), arguments: {SAMPLE: sample}},
            {
                opcode: 'setData', blockType: BlockType.COMMAND, text: s('setData'),
                arguments: {DATA: {type: ArgumentType.STRING, defaultValue: ' '}}
            },
            {
                opcode: 'setX', blockType: BlockType.COMMAND, text: s('setX'),
                arguments: {COL: {type: ArgumentType.STRING, menu: 'columns', defaultValue: cols.x || ''}}
            },
            {
                opcode: 'setY', blockType: BlockType.COMMAND, text: s('setY'),
                arguments: {COL: {type: ArgumentType.STRING, menu: 'columns', defaultValue: cols.y || ''}}
            },
            {opcode: 'rowCount', blockType: BlockType.REPORTER, text: s('rowCount')}
        ];
        const look = [
            {opcode: 'showPlot', blockType: BlockType.COMMAND, text: s('showPlot')},
            {opcode: 'closePlot', blockType: BlockType.COMMAND, text: s('closePlot')}
        ];
        const train = [
            {opcode: 'train', blockType: BlockType.COMMAND, text: s('train')},
            {
                opcode: 'predict', blockType: BlockType.REPORTER, text: s('predict'),
                arguments: {X: {type: ArgumentType.NUMBER, defaultValue: 170}}
            },
            {opcode: 'formula', blockType: BlockType.REPORTER, text: s('formula')},
            {opcode: 'slope', blockType: BlockType.REPORTER, text: s('slope')},
            {opcode: 'intercept', blockType: BlockType.REPORTER, text: s('intercept')}
        ];
        const corr = [
            {opcode: 'correlation', blockType: BlockType.REPORTER, text: s('correlation')},
            {opcode: 'correlationText', blockType: BlockType.REPORTER, text: s('correlationText')}
        ];
        const errs = [
            {opcode: 'rowPredict', blockType: BlockType.REPORTER, text: s('rowPredict'), arguments: {N: rowN}},
            {opcode: 'rowError', blockType: BlockType.REPORTER, text: s('rowError'), arguments: {N: rowN}},
            {opcode: 'rowAbove', blockType: BlockType.BOOLEAN, text: s('rowAbove'), arguments: {N: rowN}},
            {
                opcode: 'showErrorLines', blockType: BlockType.COMMAND, text: s('showErrorLines'),
                arguments: {ONOFF: {type: ArgumentType.STRING, menu: 'onoff', defaultValue: 'on'}}
            },
            {opcode: 'meanError', blockType: BlockType.REPORTER, text: s('meanError')}
        ];
        const check = [
            {opcode: 'getStatus', blockType: BlockType.REPORTER, text: s('getStatus')}
        ];
        const challenge = [
            {
                opcode: 'setMyLine', blockType: BlockType.COMMAND, text: s('setMyLine'),
                arguments: {
                    A: {type: ArgumentType.NUMBER, defaultValue: -0.1},
                    B: {type: ArgumentType.NUMBER, defaultValue: 25}
                }
            },
            {opcode: 'myLineError', blockType: BlockType.REPORTER, text: s('myLineError')}
        ];
        return {
            id: 'linearRegression',
            name: s('title'),
            color1: '#7B4FD6',
            color2: '#6A3FC8',
            color3: '#4E2C99',
            menuIconURI,
            blockIconURI,
            blocks: load.concat(['---'], look, ['---'], train, ['---'], corr, ['---'], errs, ['---'], check,
                ['---'], challenge),
            menus: {
                samples: {
                    acceptReporters: false,
                    items: samples.SAMPLES.map(v => ({text: s(`sample_${v}`), value: v}))
                },
                columns: {acceptReporters: true, items: 'columnMenu'},
                onoff: {
                    acceptReporters: false,
                    items: [{text: s('on'), value: 'on'}, {text: s('off'), value: 'off'}]
                }
            }
        };
    }

    /* ---------- 欄位 ---------- */

    /** 目前的資料；還沒載入時用範例資料（給下拉選單用） */
    _menuData () {
        return this._data || samples.get(theLocale);
    }

    columnMenu () {
        const cols = core.numericColumns(this._menuData());
        return cols.length ? cols : [' '];
    }

    /**
     * 算出目前的自變數、依變數欄位
     * @param {boolean} forMenu true：還沒載入資料時用範例資料的欄位（預設值同規格書：身高、跑步時間）
     * @returns {{x, y, error, params}}
     */
    _resolve (forMenu) {
        if (!this._data && !forMenu) return {error: 'err_noData'};
        const data = this._menuData();
        const nums = core.numericColumns(data);
        let x;
        let y;
        if (this._x) {
            x = core.findColumn(nums, this._x);
            if (!x) return {error: 'err_noColumn', params: {name: this._x, cols: nums.join('、')}};
        } else {
            x = (!this._data && data.x) ? data.x : nums[0];
        }
        if (this._y) {
            y = core.findColumn(nums, this._y);
            if (!y) return {x, error: 'err_noColumn', params: {name: this._y, cols: nums.join('、')}};
        } else {
            y = (!this._data && data.y && data.y !== x) ? data.y : nums.filter(c => c !== x)[0];
        }
        if (!x || !y) return {x, y, error: 'err_numCols'};
        if (x === y) return {x, y, error: 'err_sameCol'};
        return {x, y};
    }

    /** 散布圖要畫的點（不需要訓練）；欄位有問題時 null */
    _currentPoints () {
        if (!this._data) return null;
        const c = this._resolve();
        if (c.error) return null;
        const p = core.collectPoints(this._data, c.x, c.y);
        return {x: c.x, y: c.y, points: p.points, skipped: p.skipped, total: p.total};
    }

    /** 查詢前檢查模型；沒問題回傳 null，否則回傳提示文字 */
    _modelError () {
        if (!this._data) return this._t('err_noData');
        if (this._trainError) return this._fmt(this._trainError.key, this._trainError.params);
        if (!this._model) return this._t('err_noModel');
        const c = this._resolve();
        if (c.error || c.x !== this._model.x || c.y !== this._model.y) return this._t('err_changed');
        return null;
    }

    /** 第 N 筆：回傳 {point} 或 {error: 提示文字} */
    _row (n) {
        const err = this._modelError();
        if (err) return {error: err};
        const total = this._model.total;
        const i = Number(n);
        if (!isFinite(i) || Math.floor(i) !== i || i < 1 || i > total) {
            return {error: this._fmt('err_range', {n: total})};
        }
        const point = this._model.points.filter(p => p.row === i)[0];
        if (!point) return {error: this._fmt('err_skipRow', {n: i})};
        return {point};
    }

    /** 資料或設定改變：模型作廢 */
    _changed () {
        this._model = null;
        this._trainError = null;
        this._render();
    }

    _shortX () {
        return core.shortName(this._model.x);
    }

    _shortY () {
        return core.shortName(this._model.y);
    }

    /* ---------- 載入與設定 ---------- */

    _load (input) {
        const r = core.parseData(input);
        if (r.error) {
            this._data = null;
            this._changed();
            this._setStatus({empty: 'err_noData', noRows: 'err_noRows'}[r.error] || 'err_format');
            this._refreshToolbox();
            return;
        }
        this._data = r;
        this._changed();
        const c = this._resolve();
        if (c.error) this._setStatus(c.error, c.params);
        else this._setStatus('st_loaded', {n: r.rows.length});
        this._refreshToolbox();
    }

    /** 在新分頁開啟範例的 Google 試算表（不載入資料、不改設定）；被擋住時在本頁顯示連結 */
    openSample (args) {
        const name = samples.SAMPLES.indexOf(String(args && args.SAMPLE)) >= 0 ? args.SAMPLE : samples.SAMPLES[0];
        const url = samples.sheetUrl(name, theLocale);
        if (!url) {
            this._setStatus('err_noSheet');
            return;
        }
        const win = this._window();
        let w = null;
        try {
            w = win && win.open ? win.open(url, '_blank') : null;
        } catch (e) {
            w = null;
        }
        if (w) this._removeLink();
        else this._showLink(url, this._fmt('link_open', {name: this._t(`sample_${name}`)}));
    }

    _removeLink () {
        const doc = this._document();
        const el = doc ? doc.getElementById(LINK_ID) : null;
        if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    _showLink (url, text) {
        const doc = this._document();
        if (!doc || !doc.body) return;
        this._removeLink();
        const box = doc.createElement('div');
        box.id = LINK_ID;
        box.style.cssText = 'position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:5001;' +
            'max-width:90vw;background:#fff;color:#333;border:2px solid #7B4FD6;border-radius:12px;' +
            'padding:14px 18px;font-size:15px;line-height:1.7;box-shadow:0 6px 24px rgba(0,0,0,.3);';
        const p = doc.createElement('div');
        p.textContent = this._t('link_blocked');
        const a = doc.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = text;
        a.style.cssText = 'color:#6A3FC8;font-weight:bold;text-decoration:underline;margin-right:16px;';
        a.onclick = () => {
            // 等瀏覽器開完連結再移除
            setTimeout(() => this._removeLink(), 0);
        };
        const btn = doc.createElement('button');
        btn.textContent = `✕ ${this._t('close')}`;
        btn.style.cssText = 'border:0;border-radius:14px;padding:4px 12px;cursor:pointer;' +
            'background:#EDE7FB;color:#4E2C99;font-size:13px;';
        btn.onclick = () => this._removeLink();
        box.appendChild(p);
        box.appendChild(a);
        box.appendChild(btn);
        doc.body.appendChild(box);
    }

    /** 載入範例（目前只有一個；舊專案的積木沒有 SAMPLE，一樣載入它） */
    useSample () {
        const s = samples.get(theLocale);
        this._x = s.x;
        this._y = s.y;
        this._fromSample = {x: true, y: true};
        this._load(s.rows);
    }

    setData (args) {
        if (this._fromSample.x) this._x = '';
        if (this._fromSample.y) this._y = '';
        this._fromSample = {x: false, y: false};
        const input = args.DATA;
        const url = typeof input === 'string' ? sheetCsvUrl(input) : null;
        if (!url) {
            this._load(input);
            return;
        }
        const f = this._deps.fetch || (typeof fetch === 'undefined' ? null : fetch);
        if (!f) {
            this._setStatus('err_url');
            return;
        }
        this._setStatus('st_loading');
        const project = this._project;
        return f(url)
            .then(res => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.text();
            })
            .then(text => {
                if (project !== this._project) return;
                // 沒有共用時 Google 會回傳登入網頁
                if (/^\s*</.test(text)) throw new Error('html');
                this._load(text);
            })
            .catch(() => {
                if (project !== this._project) return;
                this._setStatus('err_url');
            });
    }

    _setColumn (which, value) {
        const name = String(value === undefined || value === null ? '' : value).trim();
        if (which === 'x') this._x = name;
        else this._y = name;
        this._fromSample[which] = false;
        if (!this._data) {
            this._setStatus('err_noData');
            return;
        }
        const before = this._model;
        const c = this._resolve();
        // 設定和訓練時一樣：模型照用；不一樣：查詢時提示「請重新訓練」
        if (!before || c.error || c.x !== before.x || c.y !== before.y) {
            this._trainError = null;
            this._render();
        }
        if (c.error) this._setStatus(c.error, c.params);
        else if (before && (c.x !== before.x || c.y !== before.y)) this._setStatus('err_changed');
        else if (!before) this._setStatus('st_loaded', {n: this._data.rows.length});
    }

    setX (args) {
        this._setColumn('x', args.COL);
    }

    setY (args) {
        this._setColumn('y', args.COL);
    }

    rowCount () {
        return this._data ? this._data.rows.length : 0;
    }

    /* ---------- 訓練與預測 ---------- */

    train () {
        this._model = null;
        this._trainError = null;
        if (!this._data) {
            this._setStatus('err_noData');
            this._render();
            return;
        }
        const c = this._resolve();
        if (c.error) {
            this._trainError = {key: c.error, params: c.params || {}};
            this._setStatus(c.error, c.params);
            this._render();
            return;
        }
        const p = core.collectPoints(this._data, c.x, c.y);
        const fit = core.fit(p.points);
        if (fit.error) {
            this._trainError = {key: `err_${fit.error}`, params: {}};
            this._setStatus(`err_${fit.error}`);
            this._render();
            return;
        }
        this._model = {x: c.x, y: c.y, fit, points: p.points, skipped: p.skipped, total: p.total};
        this._setStatus('st_trained', {n: fit.n, x: core.shortName(c.x), y: core.shortName(c.y)});
        this._render();
    }

    predict (args) {
        const err = this._modelError();
        if (err) return err;
        const x = core.toNumber(args.X);
        if (x === null) return this._t('err_notNumber');
        return core.round2(core.predict(this._model.fit, x));
    }

    formula () {
        const err = this._modelError();
        if (err) return err;
        return core.formula(this._shortY(), this._shortX(), this._model.fit.slope, this._model.fit.intercept);
    }

    slope () {
        const err = this._modelError();
        return err || core.roundSlope(this._model.fit.slope);
    }

    intercept () {
        const err = this._modelError();
        return err || core.round2(this._model.fit.intercept);
    }

    /* ---------- 相關程度 ---------- */

    correlation () {
        const err = this._modelError();
        if (err) return err;
        const r = this._model.fit.r;
        return r === null ? this._t('err_sameY') : core.round2(r);
    }

    correlationText () {
        const err = this._modelError();
        if (err) return err;
        const r = this._model.fit.r;
        if (r === null) return this._t('err_sameY');
        return this._t(this._corrKey(r));
    }

    _corrKey (r) {
        const c = core.correlationLevel(r);
        return c.level === 'none' ? 'corr_none' : `corr_${c.level}_${c.sign}`;
    }

    /* ---------- 誰上線？誰離線？ ---------- */

    rowPredict (args) {
        const r = this._row(args.N);
        if (r.error) return r.error;
        return core.round2(core.predict(this._model.fit, r.point.x));
    }

    rowError (args) {
        const r = this._row(args.N);
        if (r.error) return r.error;
        return core.round2(r.point.y - core.predict(this._model.fit, r.point.x));
    }

    rowAbove (args) {
        const r = this._row(args.N);
        if (r.error) return false;
        return r.point.y - core.predict(this._model.fit, r.point.x) > 1e-9;
    }

    showErrorLines (args) {
        this._errorLines = String(args.ONOFF) !== 'off' && String(args.ONOFF) !== this._t('off');
        this._render();
    }

    meanError () {
        const err = this._modelError();
        return err || core.round2(this._model.fit.mae);
    }

    /* ---------- 檢查模型與進階挑戰 ---------- */

    getStatus () {
        let s = this._fmt(this._status.key, this._status.params);
        if (this._status.key === 'st_trained' && this._model && this._model.skipped.length) {
            s += this._fmt('st_skipped', {k: this._model.skipped.length, rows: this._model.skipped.join('、')});
        }
        return s;
    }

    setMyLine (args) {
        const a = core.toNumber(args.A);
        const b = core.toNumber(args.B);
        if (a === null || b === null) {
            this._setStatus('err_notNumber');
            return;
        }
        this._myLine = {slope: a, intercept: b};
        this._render();
    }

    myLineError () {
        if (!this._myLine) return this._t('err_noMyLine');
        if (!this._data) return this._t('err_noData');
        const p = this._currentPoints();
        if (!p) {
            const c = this._resolve();
            return this._fmt(c.error, c.params);
        }
        if (!p.points.length) return this._t('err_tooFew');
        return core.round2(core.meanAbsError(p.points, this._myLine.slope, this._myLine.intercept));
    }

    /* ---------- 散布圖 ---------- */

    _html () {
        const cur = this._currentPoints();
        const model = this._model && cur && cur.x === this._model.x && cur.y === this._model.y ? this._model : null;
        const nameCol = this._data ? this._data.columns.filter(c => core.numericColumns(this._data).indexOf(c) < 0)[0] : null;
        let summary = null;
        if (model) {
            const fit = model.fit;
            summary = {
                formula: core.formula(core.shortName(model.y), core.shortName(model.x), fit.slope, fit.intercept),
                r: fit.r === null ? this._t('err_sameY') : core.round2(fit.r),
                corr: fit.r === null ? '' : this._t(this._corrKey(fit.r)),
                mae: core.round2(fit.mae)
            };
        }
        let myLine = null;
        if (this._myLine && cur && cur.points.length) {
            myLine = {
                slope: this._myLine.slope,
                intercept: this._myLine.intercept,
                mae: core.round2(core.meanAbsError(cur.points, this._myLine.slope, this._myLine.intercept))
            };
        }
        let problem = '';
        if (this._data && !cur) {
            const c = this._resolve();
            problem = this._fmt(c.error, c.params);
        } else if (this._trainError) {
            problem = this._fmt(this._trainError.key, this._trainError.params);
        }
        return view.html({
            t: k => this._t(k),
            f: (k, p) => this._fmt(k, p),
            hasData: !!this._data,
            cur,
            rows: this._data ? this._data.rows : [],
            nameCol,
            model,
            summary,
            errorLines: this._errorLines,
            myLine,
            problem
        });
    }

    _overlay () {
        const doc = this._document();
        return doc ? doc.getElementById(OVERLAY_ID) : null;
    }

    showPlot () {
        const win = this._window();
        let w = this._win && !this._win.closed ? this._win : null;
        if (!w && win && win.open) {
            const sw = (win.screen && win.screen.availWidth) || 1280;
            const sh = (win.screen && win.screen.availHeight) || 800;
            const width = Math.round(Math.min(900, sw * 0.65));
            const height = Math.round(Math.min(860, sh * 0.85));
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

    /** 散布圖開著時重畫 */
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
            ov.style.cssText = 'position:fixed;inset:0;z-index:5000;background:rgba(30,20,70,.45);' +
                'display:flex;align-items:center;justify-content:center;';
            const panel = doc.createElement('div');
            panel.style.cssText = 'width:80vw;height:86vh;background:#fff;border-radius:12px;overflow:hidden;' +
                'display:flex;flex-direction:column;box-shadow:0 10px 40px rgba(0,0,0,.35);';
            const bar = doc.createElement('div');
            bar.style.cssText = 'display:flex;justify-content:flex-end;padding:4px 8px;background:#4E2C99;';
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

    closePlot () {
        if (this._win && !this._win.closed) this._win.close();
        this._win = null;
        this._removeOverlay();
    }
}

Scratch3LinearRegression.sheetCsvUrl = sheetCsvUrl;

module.exports = Scratch3LinearRegression;
