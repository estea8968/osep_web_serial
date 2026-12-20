// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 階層式分群核心（不依賴 Scratch，可在 Node 測試）
 *
 * - 距離：曼哈頓距離（每個特徵差距的絕對值相加），固定不開放調整
 * - 標準化：none（不標準化）或 minmax（0～1：(值 − 最小) ÷ (最大 − 最小)；全部一樣時一律 0）
 * - 合併方式：single（最短距離）、complete（最長距離）、average（平均距離）
 * - 由下往上合併（agglomerative）：每次合併距離最近的兩群，保存合併紀錄；畫圖、切群、查詢都讀這份紀錄
 * - 距離一樣時：先找到的那一對先合併（依群建立的順序），結果固定
 * - 資料格式：Google 試算表擴充功能的 JSON [{欄名: 值}]、[[欄名...], [值...]]，或 CSV 文字
 * - 讀資料的部分（toNumber、parseCsv、parseData、numericColumns、findColumn）和 linearRegression 的 lr-core.js 相同
 *
 * 注意：不可使用 async/await（見專案的 regeneratorRuntime 調查）。
 */
'use strict';

/* ---------- 讀資料 ---------- */

function cleanCell (v) {
    if (v === null || typeof v === 'undefined') return '';
    if (typeof v === 'object') return JSON.stringify(v);
    return String(v).trim();
}

/** 文字 → 數字；不是數字（含空白）回傳 null。接受全形數字、千分位逗號、−（減號） */
function toNumber (v) {
    if (typeof v === 'number') return isFinite(v) ? v : null;
    let s = cleanCell(v);
    if (s.normalize) s = s.normalize('NFKC');
    s = s.replace(/[−‒–]/g, '-').replace(/\s+/g, '');
    if (/^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    if (!s || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return null;
    const n = Number(s);
    return isFinite(n) ? n : null;
}

/** 簡單 CSV 解析（支援雙引號）；回傳二維陣列 */
function parseCsv (text) {
    const rows = [];
    let row = [];
    let cell = '';
    let quoted = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c === '"' && text[i + 1] === '"') {
                cell += '"';
                i++;
            } else if (c === '"') {
                quoted = false;
            } else {
                cell += c;
            }
        } else if (c === '"') {
            quoted = true;
        } else if (c === ',') {
            row.push(cell);
            cell = '';
        } else if (c === '\n' || c === '\r') {
            if (c === '\r' && text[i + 1] === '\n') i++;
            row.push(cell);
            rows.push(row);
            row = [];
            cell = '';
        } else {
            cell += c;
        }
    }
    if (cell !== '' || row.length) {
        row.push(cell);
        rows.push(row);
    }
    return rows;
}

/** 二維陣列（第一列是欄名）→ 物件陣列 */
function tableToObjects (table) {
    if (!table.length) return [];
    const headers = table[0].map(h => cleanCell(h).replace(/^﻿/, ''));
    return table.slice(1).map(r => {
        const o = {};
        headers.forEach((h, j) => {
            o[h] = typeof r[j] === 'undefined' ? '' : r[j];
        });
        return o;
    });
}

/**
 * 讀入資料
 * @param {string|Array|object} input JSON 字串、陣列，或 CSV 文字
 * @returns {{rows: object[], columns: string[]} | {error: 'empty'|'format'|'noRows'}}
 */
function parseData (input) {
    let list = input;
    if (typeof input === 'number') input = String(input);
    if (typeof input === 'string') {
        const text = input.replace(/^﻿/, '').trim();
        if (!text) return {error: 'empty'};
        try {
            list = JSON.parse(text);
        } catch (e) {
            list = (text.indexOf(',') >= 0 && /[\r\n]/.test(text)) ? tableToObjects(parseCsv(text)) : null;
        }
    }
    if (list && !Array.isArray(list) && typeof list === 'object') {
        if (Array.isArray(list.data)) list = list.data;
        else if (typeof list.data === 'string') return parseData(list.data);
    }
    if (!Array.isArray(list)) return {error: 'format'};
    if (list.length && Array.isArray(list[0])) list = tableToObjects(list);

    const columns = [];
    const seen = {};
    const rows = [];
    list.forEach(item => {
        if (!item || typeof item !== 'object' || Array.isArray(item)) return;
        const row = {};
        let hasValue = false;
        Object.keys(item).forEach(k => {
            const key = String(k).trim();
            if (!key) return; // CSV 結尾多出的逗號
            const v = cleanCell(item[k]);
            row[key] = v;
            if (v !== '') hasValue = true;
            if (!seen[key]) {
                seen[key] = true;
                columns.push(key);
            }
        });
        if (hasValue) rows.push(row); // 整列空白（CSV 最後一列）不算一筆
    });
    if (!rows.length) return {error: 'noRows'};
    rows.forEach(r => columns.forEach(c => {
        if (typeof r[c] === 'undefined') r[c] = '';
    }));
    return {rows, columns};
}

/** 數字欄位：非空白的格子至少一半是數字，且至少有 1 個數字 */
function numericColumns (data) {
    if (!data || !data.rows) return [];
    return data.columns.filter(c => {
        let filled = 0;
        let nums = 0;
        data.rows.forEach(r => {
            if (r[c] === '') return;
            filled++;
            if (toNumber(r[c]) !== null) nums++;
        });
        return nums > 0 && nums * 2 >= filled;
    });
}

/** 找欄位：先完全相同，再不分大小寫、去掉空白比 */
function findColumn (columns, name) {
    const n = cleanCell(name);
    if (columns.indexOf(n) >= 0) return n;
    const norm = s => s.toLowerCase().replace(/\s+/g, '');
    return columns.filter(c => norm(c) === norm(n))[0] || null;
}

/* ---------- 特徵 ---------- */

/**
 * 依設定找出標籤欄、特徵欄
 * @param {object} data {rows, columns}
 * @param {object} cfg {label: 欄名或 ''（第一欄）, ignore: [欄名]}
 * @returns {{label, features: string[], autoIgnored: string[], ignored: string[]} | {error, params}}
 */
function resolveColumns (data, cfg) {
    const label = cfg.label ? findColumn(data.columns, cfg.label) : data.columns[0];
    if (!label) return {error: 'err_noColumn', params: {name: cfg.label}};
    const ignored = [];
    (cfg.ignore || []).forEach(name => {
        const c = findColumn(data.columns, name);
        if (c && c !== label && ignored.indexOf(c) < 0) ignored.push(c);
    });
    const nums = numericColumns(data);
    const features = [];
    const autoIgnored = [];
    data.columns.forEach(c => {
        if (c === label || ignored.indexOf(c) >= 0) return;
        if (nums.indexOf(c) >= 0) features.push(c);
        else autoIgnored.push(c);
    });
    if (!features.length) return {error: 'err_noFeature', params: {}};
    return {label, features, autoIgnored, ignored};
}

/** 每一筆的標籤；空白用「第 N 筆」的號碼代替。重複時回傳 {error} */
function labelsOf (data, label) {
    const labels = data.rows.map((r, i) => (r[label] === '' ? String(i + 1) : r[label]));
    const seen = {};
    for (let i = 0; i < labels.length; i++) {
        if (seen[labels[i]]) return {error: 'err_dupLabel', params: {name: labels[i]}};
        seen[labels[i]] = true;
    }
    return {labels};
}

/** 取出特徵值；有空格或文字回傳 {error}（第 N 筆從 1 開始） */
function featureMatrix (data, features) {
    const X = [];
    for (let i = 0; i < data.rows.length; i++) {
        const v = [];
        for (let j = 0; j < features.length; j++) {
            const n = toNumber(data.rows[i][features[j]]);
            if (n === null) return {error: 'err_notNumber', params: {n: i + 1, col: features[j]}};
            v.push(n);
        }
        X.push(v);
    }
    return {X};
}

/** 0～1 標準化（最小最大）；某特徵全部一樣時一律 0 */
function minMaxScale (X) {
    if (!X.length) return [];
    const m = X[0].length;
    const lo = [];
    const hi = [];
    for (let j = 0; j < m; j++) {
        lo.push(Math.min.apply(null, X.map(r => r[j])));
        hi.push(Math.max.apply(null, X.map(r => r[j])));
    }
    return X.map(r => r.map((v, j) => (hi[j] - lo[j] > 0 ? (v - lo[j]) / (hi[j] - lo[j]) : 0)));
}

/** 曼哈頓距離 */
function manhattan (a, b) {
    let s = 0;
    for (let j = 0; j < a.length; j++) s += Math.abs(a[j] - b[j]);
    return s;
}

function distanceMatrix (X) {
    const n = X.length;
    const D = [];
    for (let i = 0; i < n; i++) {
        D.push([]);
        for (let j = 0; j < n; j++) D[i].push(i === j ? 0 : manhattan(X[i], X[j]));
    }
    return D;
}

/** 兩群之間的距離 */
function linkageDistance (D, A, B, method) {
    let best = method === 'complete' ? -Infinity : Infinity;
    let sum = 0;
    A.forEach(i => B.forEach(j => {
        const d = D[i][j];
        sum += d;
        if (method === 'single' && d < best) best = d;
        if (method === 'complete' && d > best) best = d;
    }));
    return method === 'average' ? sum / (A.length * B.length) : best;
}

/**
 * 階層式分群
 * 節點編號：0～n−1 是每一筆資料（葉子），第 k 次合併產生節點 n+k
 * @returns {{n, merges: [{a, b, node, dist, members}], order: number[]}} order 是樹狀圖由左到右的葉子順序
 */
function agglomerate (D, method) {
    const n = D.length;
    let clusters = [];
    for (let i = 0; i < n; i++) clusters.push({node: i, members: [i]});
    const merges = [];
    while (clusters.length > 1) {
        let bi = 0;
        let bj = 1;
        let bd = Infinity;
        for (let i = 0; i < clusters.length; i++) {
            for (let j = i + 1; j < clusters.length; j++) {
                const d = linkageDistance(D, clusters[i].members, clusters[j].members, method);
                if (d < bd - 1e-12) {
                    bd = d;
                    bi = i;
                    bj = j;
                }
            }
        }
        const A = clusters[bi];
        const B = clusters[bj];
        // 左邊放含較前面資料的那一群，樹狀圖比較接近原本順序
        const left = Math.min.apply(null, A.members) <= Math.min.apply(null, B.members) ? A : B;
        const right = left === A ? B : A;
        const node = n + merges.length;
        const members = left.members.concat(right.members);
        merges.push({a: left.node, b: right.node, node, dist: bd, members});
        clusters = clusters.filter((c, k) => k !== bi && k !== bj);
        clusters.push({node, members});
    }
    return {n, merges, order: leafOrder(n, merges)};
}

/** 樹狀圖由左到右的葉子順序 */
function leafOrder (n, merges) {
    if (!merges.length) return n ? [0] : [];
    const out = [];
    const walk = node => {
        if (node < n) {
            out.push(node);
            return;
        }
        const m = merges[node - n];
        walk(m.a);
        walk(m.b);
    };
    walk(merges[merges.length - 1].node);
    return out;
}

/**
 * 切成 k 群：拿掉最後 k−1 次合併
 * @returns {{k, groups: number[][], of: number[], height: number}} groups 依樹狀圖由左到右編號；
 *   of[i] = 第 i 筆屬於第幾群（從 1 開始）；height = 切線高度（畫圖用）
 */
function cut (tree, k) {
    const n = tree.n;
    const merges = tree.merges;
    const kept = n - k; // 保留前 kept 次合併
    const parent = [];
    for (let i = 0; i < n + merges.length; i++) parent.push(i);
    const find = x => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    for (let t = 0; t < kept; t++) {
        const m = merges[t];
        parent[find(m.a)] = m.node;
        parent[find(m.b)] = m.node;
    }
    const groupId = {};
    const groups = [];
    const of = new Array(n);
    tree.order.forEach(i => {
        const r = find(i);
        if (!(r in groupId)) {
            groupId[r] = groups.length;
            groups.push([]);
        }
        groups[groupId[r]].push(i);
        of[i] = groupId[r] + 1;
    });
    let height;
    const below = kept > 0 ? merges[kept - 1].dist : 0;
    if (k <= 1) height = merges.length ? merges[merges.length - 1].dist * 1.04 : 0;
    else {
        const above = merges[kept].dist;
        height = (below + above) / 2;
    }
    return {k, groups, of, height};
}

/** 四捨五入到小數 2 位 */
function round2 (x) {
    const r = Math.round(x * 100) / 100;
    return Object.is(r, -0) ? 0 : r;
}

/**
 * 分群的第一步：資料＋設定 → 每兩筆資料的距離（不需要先分群；和合併方式無關）
 * @param {object} cfg {label, ignore, scaling: 'none'|'minmax'}
 * @returns {{label, features, autoIgnored, ignored, labels, X, D} | {error, params}}
 */
function distances (data, cfg) {
    const cols = resolveColumns(data, cfg);
    if (cols.error) return cols;
    const lb = labelsOf(data, cols.label);
    if (lb.error) return lb;
    const fm = featureMatrix(data, cols.features);
    if (fm.error) return fm;
    if (data.rows.length < 2) return {error: 'err_tooFew', params: {}};
    const X = cfg.scaling === 'none' ? fm.X : minMaxScale(fm.X);
    return Object.assign({}, cols, {labels: lb.labels, X, D: distanceMatrix(X)});
}

/**
 * 完整流程：資料＋設定 → 分群結果
 * @param {object} cfg {label, ignore, scaling: 'none'|'minmax', linkage}
 * @returns {{label, features, autoIgnored, ignored, labels, X, D, tree} | {error, params}}
 */
function run (data, cfg) {
    const d = distances(data, cfg);
    if (d.error) return d;
    return Object.assign({}, d, {tree: agglomerate(d.D, cfg.linkage || 'average')});
}

module.exports = {
    toNumber,
    parseCsv,
    parseData,
    numericColumns,
    findColumn,
    resolveColumns,
    labelsOf,
    featureMatrix,
    minMaxScale,
    manhattan,
    distanceMatrix,
    linkageDistance,
    agglomerate,
    leafOrder,
    cut,
    round2,
    distances,
    run
};
