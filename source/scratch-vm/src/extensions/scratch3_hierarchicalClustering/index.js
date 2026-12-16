// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 階層式分群擴充功能（hierarchicalClustering，國小版）
 *
 * 依「階層式分群擴充功能積木一覽表（國小版）」：載入資料 → 設定 → 分群 → 使用結果。
 * - 距離固定用曼哈頓距離；可調的只有標準化方式（0～1／不標準化）、合併方式（最短／最長／平均距離）、切成幾群
 * - 計算：hc-core.js（純計算，可在 Node 測）；樹狀圖：hc-view.js 產生 HTML（SVG），
 *   用 window.open 在新視窗顯示，被擋住時改在本頁浮動視窗顯示
 * - 資料：Google 試算表擴充功能的「讀取的 Google 資料」、CSV 文字，或試算表的共用連結（要連網）
 * - 範例：samples.js；「開啟範例資料」在新分頁開啟內容相同的 Google 試算表
 * - 距離、最像的資料：載入資料後就能查（不用先分群），一律用目前的設定計算
 * - 錯誤：回報積木回傳學生看得懂的提示；堆疊積木的錯誤記下來，在「目前的分群設定」前面用 ⚠ 顯示，
 *   分群失敗的原因也會在查詢積木回傳
 *
 * 重要：不可使用 async/await（專案 babel 會產生需要 regeneratorRuntime 的程式，GUI 沒有載入它）。
 */
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const formatMessage = require('format-message');
const msg = require('./translation');
const core = require('./hc-core');
const view = require('./hc-view');
const samples = require('./samples');

// 原創圖示：紫底、三片葉子往上合併成樹狀圖
const iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">' +
    '<circle cx="20" cy="20" r="19" fill="#6A3FC8"/>' +
    '<path d="M10 29 V21 H17 V29 M13.5 21 V12 H27 V29" stroke="#FFFFFF" stroke-width="2.2" fill="none" ' +
    'stroke-linejoin="round" stroke-linecap="round"/>' +
    '<circle cx="10" cy="30" r="2.6" fill="#FFD43B"/><circle cx="17" cy="30" r="2.6" fill="#FFD43B"/>' +
    '<circle cx="27" cy="30" r="2.6" fill="#FF7AB8"/>' +
    '<path d="M7 17 H33" stroke="#FF7AB8" stroke-width="1.8" stroke-dasharray="3 2"/>' +
    '</svg>';
const menuIconURI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg)}`;
const blockIconURI = menuIconURI;

const WINDOW_NAME = 'osepHierarchicalClustering';
const OVERLAY_ID = 'osep-hierarchical-clustering-overlay';
const LINK_ID = 'osep-hierarchical-clustering-link';
const NO_COLOR = '__none__';

let theLocale = 'en';

/** 試算表連結 → 可以讀 CSV 的網址；不是網址回傳 null（同 linearRegression） */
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

/** 是不是 1 以上的整數 */
function toIndex (v) {
    const n = core.toNumber(v);
    return n !== null && Math.floor(n) === n ? n : null;
}

class Scratch3HierarchicalClustering {
    /**
     * @param {Runtime} runtime
     * @param {object} [deps] 測試用：{win: 取代 window, doc: 取代 document, fetch: 取代 fetch}
     */
    constructor (runtime, deps = {}) {
        this.runtime = runtime;
        this._deps = deps;
        theLocale = this._setLocale();
        this._ver = 0; // 每次載入資料加 1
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
        this._cfg = {label: '', ignore: [], scaling: 'minmax', linkage: 'average'};
        this._model = null; // {sig, res: core.run 的結果, cut: core.cut 的結果或 null}
        this._runError = null; // {key, params}：分群失敗的原因
        this._cutError = null; // {key, params}：切群失敗的原因
        this._lastError = null; // {key, params}：最近一個堆疊積木的錯誤
        this._dist = null; // {sig, res: core.distances 的結果}：距離查詢用
        this._colorBy = '';
    }

    _reset () {
        this._project++;
        this._ver++;
        this._init();
        this.closeTree();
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

    _msg (e) {
        if (!e) return '';
        return e.text || this._fmt(e.key, e.params);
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
        const md = this._menuData();
        const sample = samples.get(theLocale);
        const labels = this.labelMenu();
        const col = (menu, def) => ({type: ArgumentType.STRING, menu, defaultValue: def});
        const num = def => ({type: ArgumentType.NUMBER, defaultValue: def});
        const nameArg = def => col('labels', labels.indexOf(def) >= 0 ? def : labels[0]);
        const sampleArg = {type: ArgumentType.STRING, menu: 'samples', defaultValue: samples.SAMPLES[0]};
        const lastCol = md.columns[md.columns.length - 1];
        const load = [
            {opcode: 'openSample', blockType: BlockType.COMMAND, text: s('openSample'), arguments: {SAMPLE: sampleArg}},
            {opcode: 'useSample', blockType: BlockType.COMMAND, text: s('useSample'), arguments: {SAMPLE: sampleArg}},
            {
                opcode: 'setData', blockType: BlockType.COMMAND, text: s('setData'),
                arguments: {DATA: {type: ArgumentType.STRING, defaultValue: ' '}}
            },
            {opcode: 'rowCount', blockType: BlockType.REPORTER, text: s('rowCount')},
            {
                opcode: 'cellValue', blockType: BlockType.REPORTER, text: s('cellValue'),
                arguments: {N: num(1), COL: col('columns', md.columns[0])}
            }
        ];
        const settings = [
            {
                opcode: 'setLabel', blockType: BlockType.COMMAND, text: s('setLabel'),
                arguments: {COL: col('columns', md.columns[0])}
            },
            {
                opcode: 'ignoreColumn', blockType: BlockType.COMMAND, text: s('ignoreColumn'),
                arguments: {COL: col('columns', lastCol)}
            },
            {opcode: 'useAllColumns', blockType: BlockType.COMMAND, text: s('useAllColumns')},
            {
                opcode: 'setScaling', blockType: BlockType.COMMAND, text: s('setScaling'),
                arguments: {SCALE: col('scaling', 'minmax')}
            },
            {
                opcode: 'setLinkage', blockType: BlockType.COMMAND, text: s('setLinkage'),
                arguments: {LINK: col('linkage', 'average')}
            },
            {opcode: 'settings', blockType: BlockType.REPORTER, text: s('settings')}
        ];
        const run = [
            {opcode: 'cluster', blockType: BlockType.COMMAND, text: s('cluster')}
        ];
        const tree = [
            {opcode: 'showTree', blockType: BlockType.COMMAND, text: s('showTree')},
            {
                opcode: 'colorBy', blockType: BlockType.COMMAND, text: s('colorBy'),
                arguments: {COL: col('colorColumns', this._data ? NO_COLOR : sample.classCol)}
            },
            {opcode: 'closeTree', blockType: BlockType.COMMAND, text: s('closeTree')}
        ];
        const use = [
            {opcode: 'cutTree', blockType: BlockType.COMMAND, text: s('cutTree'), arguments: {K: num(3)}},
            {opcode: 'clusterMembers', blockType: BlockType.REPORTER, text: s('clusterMembers'), arguments: {N: num(1)}},
            {opcode: 'clusterSize', blockType: BlockType.REPORTER, text: s('clusterSize'), arguments: {N: num(1)}},
            {
                opcode: 'clusterOf', blockType: BlockType.REPORTER, text: s('clusterOf'),
                arguments: {NAME: nameArg(s('defaultA'))}
            }
        ];
        // 和切成幾群無關，另成一區
        const alike = [
            {
                opcode: 'distance', blockType: BlockType.REPORTER, text: s('distance'),
                arguments: {A: nameArg(s('defaultA')), B: nameArg(s('defaultB'))}
            },
            {
                opcode: 'nearest', blockType: BlockType.REPORTER, text: s('nearest'),
                arguments: {NAME: nameArg(s('defaultA'))}
            }
        ];
        return {
            id: 'hierarchicalClustering',
            name: s('title'),
            color1: '#7B4FD6',
            color2: '#6A3FC8',
            color3: '#4E2C99',
            menuIconURI,
            blockIconURI,
            blocks: load.concat(['---'], settings, ['---'], run, ['---'], tree, ['---'], use,
                ['---'], alike),
            menus: {
                samples: {
                    acceptReporters: false,
                    items: samples.SAMPLES.map(v => ({text: s(`sample_${v}`), value: v}))
                },
                columns: {acceptReporters: true, items: 'columnMenu'},
                colorColumns: {acceptReporters: true, items: 'colorColumnMenu'},
                labels: {acceptReporters: true, items: 'labelMenu'},
                scaling: {
                    acceptReporters: false,
                    items: [{text: s('scale_minmax'), value: 'minmax'}, {text: s('scale_none'), value: 'none'}]
                },
                linkage: {
                    acceptReporters: false,
                    items: [
                        {text: s('link_average'), value: 'average'},
                        {text: s('link_single'), value: 'single'},
                        {text: s('link_complete'), value: 'complete'}
                    ]
                }
            }
        };
    }

    /* ---------- 選單 ---------- */

    /** 目前的資料；還沒載入時用範例資料（給下拉選單用） */
    _menuData () {
        return this._data || samples.get(theLocale);
    }

    columnMenu () {
        const cols = this._menuData().columns;
        return cols.length ? cols.slice() : [' '];
    }

    colorColumnMenu () {
        return [{text: this._t('noColor'), value: NO_COLOR}].concat(this.columnMenu());
    }

    labelMenu () {
        const data = this._menuData();
        let label = this._cfg.label ? core.findColumn(data.columns, this._cfg.label) : null;
        if (!label) label = data.columns[0];
        const out = [];
        data.rows.forEach((r, i) => {
            const v = r[label] === '' ? String(i + 1) : r[label];
            if (out.indexOf(v) < 0) out.push(v);
        });
        return out.length ? out : [' '];
    }

    /* ---------- 狀態 ---------- */

    _sig () {
        return JSON.stringify([this._ver, this._cfg.label, this._cfg.ignore.slice().sort(),
            this._cfg.scaling, this._cfg.linkage]);
    }

    /** 查詢前檢查分群結果；沒問題回傳 null，否則回傳提示文字 */
    _modelError () {
        if (!this._data) return this._t('err_noData');
        if (this._runError) return this._msg(this._runError);
        if (!this._model) return this._t('err_noModel');
        if (this._model.sig !== this._sig()) return this._t('err_changed');
        return null;
    }

    _cutErrorText () {
        const err = this._modelError();
        if (err) return err;
        if (this._cutError) return this._msg(this._cutError);
        if (!this._model.cut) return this._t('err_noCut');
        return null;
    }

    /** 目前設定下每兩筆資料的距離（不需要先分群）；回傳 {labels, D} 或 {error: 提示文字} */
    _distances () {
        if (!this._data) return {error: this._t('err_noData')};
        const sig = JSON.stringify([this._ver, this._cfg.label, this._cfg.ignore, this._cfg.scaling]);
        if (!this._dist || this._dist.sig !== sig) {
            this._dist = {sig, res: core.distances(this._data, this._cfg)};
        }
        const res = this._dist.res;
        return res.error ? {error: this._fmt(res.error, res.params)} : res;
    }

    /** 找標籤：先完全相同，再不分大小寫、去掉空白比 */
    _findLabel (labels, name) {
        const n = String(name === undefined || name === null ? '' : name).trim();
        let i = labels.indexOf(n);
        if (i < 0) {
            const norm = s => String(s).toLowerCase().replace(/\s+/g, '');
            i = labels.map(norm).indexOf(norm(n));
        }
        return i;
    }

    _error (key, params) {
        this._lastError = {key, params: params || {}};
    }

    _ok () {
        this._lastError = null;
    }

    /* ---------- 載入資料 ---------- */

    _load (input) {
        this._ver++;
        this._model = null;
        this._runError = null;
        this._cutError = null;
        const r = core.parseData(input);
        if (r.error) {
            this._data = null;
            this._error({empty: 'err_noData', noRows: 'err_noRows'}[r.error] || 'err_format');
        } else {
            this._data = r;
            this._ok();
        }
        this._refreshToolbox();
        this._render();
    }

    /** 在新分頁開啟範例的 Google 試算表（不載入資料、不改設定）；被擋住時在本頁顯示連結 */
    openSample (args) {
        const name = samples.SAMPLES.indexOf(String(args && args.SAMPLE)) >= 0 ? args.SAMPLE : samples.SAMPLES[0];
        const url = samples.sheetUrl(name, theLocale);
        if (!url) {
            this._error('err_noSheet');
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
        this._load(samples.get(theLocale).rows);
    }

    setData (args) {
        const input = args.DATA;
        const url = typeof input === 'string' ? sheetCsvUrl(input) : null;
        if (!url) {
            this._load(input);
            return;
        }
        const f = this._deps.fetch || (typeof fetch === 'undefined' ? null : fetch);
        if (!f) {
            this._error('err_url');
            return;
        }
        this._error('st_loading');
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
                this._ver++;
                this._data = null;
                this._model = null;
                this._runError = null;
                this._cutError = null;
                this._error('err_url');
                this._refreshToolbox();
                this._render();
            });
    }

    rowCount () {
        return this._data ? this._data.rows.length : 0;
    }

    cellValue (args) {
        if (!this._data) return this._t('err_noData');
        const n = this._data.rows.length;
        const i = toIndex(args.N);
        if (i === null || i < 1 || i > n) return this._fmt('err_row', {n});
        const c = core.findColumn(this._data.columns, args.COL);
        if (!c) return this._fmt('err_noColumn', {name: String(args.COL)});
        const v = this._data.rows[i - 1][c];
        const num = core.toNumber(v);
        return num === null ? v : num;
    }

    /* ---------- 分群設定 ---------- */

    /** 設定改變後：檢查欄位是否存在、更新選單與圖 */
    _afterSetting (colName) {
        if (!this._data) this._error('err_noData');
        else if (colName !== undefined && !core.findColumn(this._data.columns, colName)) {
            this._error('err_noColumn', {name: colName});
        } else this._ok();
        this._render();
    }

    _colArg (v) {
        return String(v === undefined || v === null ? '' : v).trim();
    }

    setLabel (args) {
        const name = this._colArg(args.COL);
        this._cfg.label = name;
        this._afterSetting(name);
        this._refreshToolbox(); // 標籤選單跟著換
    }

    ignoreColumn (args) {
        const name = this._colArg(args.COL);
        if (name && this._cfg.ignore.indexOf(name) < 0) this._cfg.ignore.push(name);
        this._afterSetting(name);
    }

    useAllColumns () {
        this._cfg.ignore = [];
        this._afterSetting();
    }

    setScaling (args) {
        const v = this._colArg(args.SCALE);
        if (v === 'none' || v === this._t('scale_none')) this._cfg.scaling = 'none';
        else this._cfg.scaling = 'minmax';
        this._afterSetting();
    }

    setLinkage (args) {
        const v = this._colArg(args.LINK);
        let m = 'average';
        ['single', 'complete', 'average'].forEach(k => {
            if (v === k || v === this._t(`link_${k}`)) m = k;
        });
        this._cfg.linkage = m;
        this._afterSetting();
    }

    /** 設定說明文字（不含錯誤）；資料欄位有問題時回傳 {error} */
    _settingsText () {
        const cols = core.resolveColumns(this._data, this._cfg);
        if (cols.error) return {error: cols};
        const sep = this._t('list_sep');
        const ign = cols.ignored.concat(cols.autoIgnored);
        const text = [
            this._fmt('set_label', {v: cols.label}),
            this._fmt('set_ignore', {v: ign.length ? ign.join(sep) : this._t('set_none')}),
            this._fmt('set_scale', {v: this._t(`scale_${this._cfg.scaling}`)}),
            this._fmt('set_link', {v: this._t(`link_${this._cfg.linkage}`)})
        ].join(this._t('set_sep'));
        return {text, cols};
    }

    settings () {
        if (!this._data) return this._lastError ? this._msg(this._lastError) : this._t('err_noData');
        const st = this._settingsText();
        const body = st.error ? this._msg({key: st.error.error, params: st.error.params}) : st.text;
        if (this._lastError && (!st.error || this._lastError.key !== st.error.error)) {
            return `${this._fmt('warn', {v: this._msg(this._lastError)})}${this._t('set_sep')}${body}`;
        }
        return body;
    }

    /* ---------- 執行分群 ---------- */

    cluster () {
        const oldK = this._model && this._model.cut ? this._model.cut.k : null;
        this._model = null;
        this._runError = null;
        this._cutError = null;
        if (!this._data) {
            this._error('err_noData');
            this._render();
            return;
        }
        const res = core.run(this._data, this._cfg);
        if (res.error) {
            this._runError = {key: res.error, params: res.params || {}};
            this._lastError = this._runError;
            this._render();
            return;
        }
        this._model = {sig: this._sig(), res, cut: null};
        // 之前切過群：用同樣的群數再切一次，方便前後比較
        if (oldK && oldK <= res.labels.length) this._model.cut = core.cut(res.tree, oldK);
        this._ok();
        this._render();
    }

    /* ---------- 使用分群結果 ---------- */

    cutTree (args) {
        const err = this._modelError();
        if (err) {
            this._lastError = {text: err};
            this._render();
            return;
        }
        const n = this._model.res.labels.length;
        const k = toIndex(args.K);
        if (k === null || k < 1 || k > n) {
            this._model.cut = null;
            this._cutError = {key: 'err_k', params: {n}};
            this._lastError = this._cutError;
        } else {
            this._model.cut = core.cut(this._model.res.tree, k);
            this._cutError = null;
            this._ok();
        }
        this._render();
    }

    _group (v) {
        const err = this._cutErrorText();
        if (err) return {error: err};
        const k = this._model.cut.k;
        const i = toIndex(v);
        if (i === null || i < 1 || i > k) return {error: this._fmt('err_group', {k})};
        return {members: this._model.cut.groups[i - 1]};
    }

    clusterMembers (args) {
        const g = this._group(args.N);
        if (g.error) return g.error;
        return g.members.map(i => this._model.res.labels[i]).join(this._t('list_sep'));
    }

    clusterSize (args) {
        const g = this._group(args.N);
        return g.error || g.members.length;
    }

    clusterOf (args) {
        const err = this._cutErrorText();
        if (err) return err;
        const i = this._findLabel(this._model.res.labels, args.NAME);
        if (i < 0) return this._fmt('err_noLabel', {name: String(args.NAME).trim()});
        return this._model.cut.of[i];
    }

    distance (args) {
        const r = this._distances();
        if (r.error) return r.error;
        const a = this._findLabel(r.labels, args.A);
        if (a < 0) return this._fmt('err_noLabel', {name: String(args.A).trim()});
        const b = this._findLabel(r.labels, args.B);
        if (b < 0) return this._fmt('err_noLabel', {name: String(args.B).trim()});
        return core.round2(r.D[a][b]);
    }

    nearest (args) {
        const r = this._distances();
        if (r.error) return r.error;
        const a = this._findLabel(r.labels, args.NAME);
        if (a < 0) return this._fmt('err_noLabel', {name: String(args.NAME).trim()});
        let best = Infinity;
        let who = [];
        r.D[a].forEach((d, j) => {
            if (j === a) return;
            if (d < best - 1e-9) {
                best = d;
                who = [j];
            } else if (Math.abs(d - best) <= 1e-9) {
                who.push(j);
            }
        });
        return who.map(j => r.labels[j]).join(this._t('list_sep'));
    }

    /* ---------- 樹狀圖 ---------- */

    colorBy (args) {
        const v = this._colArg(args.COL);
        if (!v || v === NO_COLOR || v === this._t('noColor')) {
            this._colorBy = '';
            this._ok();
        } else {
            this._colorBy = v;
            if (this._data && !core.findColumn(this._data.columns, v)) this._error('err_noColumn', {name: v});
            else this._ok();
        }
        this._render();
    }

    _html () {
        const m = {
            t: k => this._t(k),
            f: (k, p) => this._fmt(k, p),
            hasData: !!this._data,
            n: this._data ? this._data.rows.length : 0,
            problem: '',
            settings: '',
            features: null,
            model: null
        };
        if (this._data) {
            const st = this._settingsText();
            if (st.text) {
                m.settings = st.text;
                m.features = st.cols.features;
            }
            const err = this._modelError();
            if (this._model) {
                const res = this._model.res;
                let colors = null;
                const cc = this._colorBy ? core.findColumn(this._data.columns, this._colorBy) : null;
                if (cc) colors = {column: cc, values: this._data.rows.map(r => r[cc])};
                m.model = {labels: res.labels, tree: res.tree, cut: this._model.cut, colors};
            }
            if (err) m.problem = err;
            else if (this._cutError) m.problem = this._msg(this._cutError);
            else if (this._lastError) m.problem = this._msg(this._lastError);
        } else if (this._lastError) {
            m.problem = this._msg(this._lastError);
        }
        return view.html(m);
    }

    _overlay () {
        const doc = this._document();
        return doc ? doc.getElementById(OVERLAY_ID) : null;
    }

    showTree () {
        const win = this._window();
        let w = this._win && !this._win.closed ? this._win : null;
        if (!w && win && win.open) {
            const sw = (win.screen && win.screen.availWidth) || 1280;
            const sh = (win.screen && win.screen.availHeight) || 800;
            const width = Math.round(Math.min(1000, sw * 0.7));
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
    }

    _writeWindow (w) {
        w.document.open();
        w.document.write(this._html());
        w.document.close();
    }

    /** 樹狀圖開著時重畫 */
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
            panel.style.cssText = 'width:82vw;height:88vh;background:#fff;border-radius:12px;overflow:hidden;' +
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

    closeTree () {
        if (this._win && !this._win.closed) this._win.close();
        this._win = null;
        this._removeOverlay();
    }
}

Scratch3HierarchicalClustering.sheetCsvUrl = sheetCsvUrl;

module.exports = Scratch3HierarchicalClustering;
