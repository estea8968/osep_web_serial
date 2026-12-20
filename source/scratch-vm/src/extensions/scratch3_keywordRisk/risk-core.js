// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 關鍵字風險偵測：純計算（不依賴 Scratch，可在 Node 測）
 *
 * - 特徵：{id: 'F1', name, keywords: [...], reminder}
 *   訊息包含任一關鍵字 → 該特徵為 1，否則 0
 * - 訓練資料：[{text, label}]；label 等於「風險標記」（預設「詐騙」）就算有風險
 * - 特徵風險值 ＝ 符合且有風險的則數 ÷ 符合的總則數（沒有任何訊息符合時算 0）
 * - 風險分數 ＝ 新訊息符合的特徵風險值的平均（一個都沒符合時算 0）
 * - 風險分數 ≥ 門檻（預設 0.5）→ 有風險
 * - 計算方式（2026-12-06）：
 *   average 平均（講義）＝ 符合的特徵風險值的平均
 *   noisyOr 累加 ＝ 1 − (1 − 風險值₁) × (1 − 風險值₂) × …（符合越多越可疑；建議門檻 0.9）
 *   bayes 單純貝氏 ＝ 有風險的機率：整體比例 × 每個特徵「有／沒有出現」的機率（拉普拉斯平滑；建議門檻 0.5）
 */
'use strict';

/** 比對用：全形轉半形（NFKC）、英文轉小寫 */
const norm = s => {
    let t = String(s === undefined || s === null ? '' : s);
    if (typeof t.normalize === 'function') t = t.normalize('NFKC');
    return t.toLowerCase();
};

/** 「連結、網址, 點擊」→ ['連結', '網址', '點擊']（頓號、逗號、分號、換行都可分隔；不重複） */
const parseKeywords = s => {
    const out = [];
    String(s === undefined || s === null ? '' : s).split(/[、,，;；\n\r]+/).forEach(k => {
        const w = k.trim();
        if (w && out.indexOf(w) < 0) out.push(w);
    });
    return out;
};

/** 訊息裡找到的關鍵字（依關鍵字順序） */
const foundKeywords = (text, keywords) => {
    const t = norm(text);
    return (keywords || []).filter(k => norm(k) && t.indexOf(norm(k)) >= 0);
};

const containsAny = (text, keywords) => foundKeywords(text, keywords).length > 0;

/** 訊息每個特徵的 0 / 1：{F1: 1, F2: 0, ...} */
const featureVector = (text, features) => {
    const v = {};
    features.forEach(f => {
        v[f.id] = containsAny(text, f.keywords) ? 1 : 0;
    });
    return v;
};

const sameLabel = (a, b) => norm(a).trim() === norm(b).trim();

/**
 * 計算每個特徵的風險值
 * @returns {{[id]: {hit, risky, value}}} hit = 符合則數、risky = 符合且有風險的則數
 */
const train = (features, data, riskLabel) => {
    const stats = {};
    features.forEach(f => {
        stats[f.id] = {hit: 0, risky: 0, value: 0};
    });
    data.forEach(d => {
        const v = featureVector(d.text, features);
        const isRisky = sameLabel(d.label, riskLabel);
        features.forEach(f => {
            if (!v[f.id]) return;
            stats[f.id].hit++;
            if (isRisky) stats[f.id].risky++;
        });
    });
    features.forEach(f => {
        const s = stats[f.id];
        s.value = s.hit ? s.risky / s.hit : 0;
    });
    return stats;
};

const METHODS = ['average', 'noisyOr', 'bayes'];
/** 各計算方式建議的門檻（用 kr-compare-algorithms.js 比較範例資料得出） */
const SUGGESTED_THRESHOLD = {average: 0.5, noisyOr: 0.9, bayes: 0.5};

const toMethod = m => {
    const k = String(m === undefined || m === null ? '' : m).trim();
    return METHODS.indexOf(k) >= 0 ? k : 'average';
};

/** 訓練資料總數與有風險的則數 */
const totals = (data, riskLabel) => {
    let risky = 0;
    data.forEach(d => {
        if (sameLabel(d.label, riskLabel)) risky++;
    });
    return {n: data.length, risky};
};

/**
 * 單純貝氏用：每個特徵出現的機率（拉普拉斯平滑）
 * pRisk = 有風險的訊息中出現的機率、pSafe = 正常訊息中出現的機率
 */
const bayesTable = (features, stats, tot) => {
    const P = tot.risky;
    const N = tot.n - tot.risky;
    const out = {};
    features.forEach(f => {
        const s = stats[f.id] || {hit: 0, risky: 0};
        out[f.id] = {pRisk: (s.risky + 1) / (P + 2), pSafe: (s.hit - s.risky + 1) / (N + 2)};
    });
    return out;
};

const valueOf = (stats, id) => (stats[id] ? stats[id].value : 0);

/** 風險分數（依計算方式） */
const scoreOf = (vector, matched, features, stats, method, tot) => {
    if (method === 'bayes') {
        if (!tot || !tot.n) return 0;
        const P = tot.risky;
        const N = tot.n - tot.risky;
        const b = bayesTable(features, stats, tot);
        let lo = Math.log((P + 1) / (N + 1));
        features.forEach(f => {
            const x = b[f.id];
            lo += vector[f.id] ? Math.log(x.pRisk / x.pSafe) : Math.log((1 - x.pRisk) / (1 - x.pSafe));
        });
        return 1 / (1 + Math.exp(-lo));
    }
    if (!matched.length) return 0;
    if (method === 'noisyOr') {
        return 1 - matched.reduce((p, id) => p * (1 - valueOf(stats, id)), 1);
    }
    return matched.reduce((sum, id) => sum + valueOf(stats, id), 0) / matched.length;
};

/**
 * 判斷一則訊息
 * @param {string} method average（預設）、noisyOr、bayes
 * @param {{n, risky}} tot 訓練資料總數（bayes 用）
 * @returns {{vector, matched: [id], score, risky: boolean, method}}
 */
const judge = (text, features, stats, threshold, method, tot) => {
    const vector = featureVector(text, features);
    const matched = features.filter(f => vector[f.id]).map(f => f.id);
    const m = toMethod(method);
    const score = scoreOf(vector, matched, features, stats, m, tot);
    // 1e-9：避免 (0.3 + 0.7) / 2 這類小數誤差剛好落在門檻下面
    return {vector, matched, score, risky: score + 1e-9 >= threshold, method: m};
};

/**
 * 讀「讀寫 Google 試算表」擴充功能的資料（「讀取的 Google 資料」積木）
 * 接受 JSON：[{欄名: 值}]（該擴充功能的格式），或 [[欄名...], [值...]]（第一列是欄名）
 * 欄名比對忽略全形半形、大小寫、前後空白；欄名空白時訊息用第 1 欄、標記用第 2 欄
 * @returns {{rows: [{text, label}], columns: [欄名]}} 或 {error: 'badData'|'noColumn', name, columns}
 */
const parseSheetData = (raw, textCol, labelCol) => {
    let parsed = raw;
    if (typeof raw === 'string') {
        try {
            parsed = JSON.parse(raw);
        } catch (e) {
            return {error: 'badData'};
        }
    }
    if (!Array.isArray(parsed)) return {error: 'badData'};
    let columns = [];
    let records = [];
    if (parsed.length && Array.isArray(parsed[0])) {
        columns = parsed[0].map(c => String(c === undefined || c === null ? '' : c));
        records = parsed.slice(1).map(r => {
            const o = {};
            columns.forEach((c, i) => {
                o[c] = Array.isArray(r) ? r[i] : undefined;
            });
            return o;
        });
    } else {
        records = parsed.filter(r => r && typeof r === 'object');
        if (records.length !== parsed.length) return {error: 'badData'};
        records.forEach(r => Object.keys(r).forEach(k => {
            if (columns.indexOf(k) < 0) columns.push(k);
        }));
    }
    const key = s => norm(s).trim();
    const pick = (name, fallback) => {
        if (key(name) === '') return columns[fallback];
        return columns.find(c => key(c) === key(name));
    };
    const shown = columns.map(c => String(c).trim()).filter(c => c);
    const tc = pick(textCol, 0);
    if (tc === undefined) return {error: 'noColumn', name: String(textCol).trim(), columns: shown};
    const lc = pick(labelCol, 1);
    if (lc === undefined) return {error: 'noColumn', name: String(labelCol).trim(), columns: shown};
    const str = v => String(v === undefined || v === null ? '' : v);
    const rows = [];
    records.forEach(r => {
        const text = str(r[tc]).trim();
        if (text) rows.push({text, label: str(r[lc]).trim()});
    });
    return {rows, columns: shown};
};

/** 顯示用：最多 4 位小數（0.75、1、0.8、0.7667） */
const round4 = x => Math.round(x * 10000) / 10000;

module.exports = {
    norm, parseKeywords, foundKeywords, containsAny, featureVector, sameLabel, train, judge, parseSheetData, round4,
    METHODS, SUGGESTED_THRESHOLD, toMethod, totals, bayesTable
};
