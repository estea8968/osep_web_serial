// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 線性迴歸核心（不依賴 Scratch，可在 Node 測試）
 *
 * - 簡單線性迴歸（一個自變數 x、一個依變數 y），最小平方法
 *   斜率 = Σ(x − x̄)(y − ȳ) ÷ Σ(x − x̄)²；截距 = ȳ − 斜率 × x̄
 * - 相關係數 r = Σ(x − x̄)(y − ȳ) ÷ √[Σ(x − x̄)² × Σ(y − ȳ)²]
 * - 平均誤差 = 每筆 |實際值 − 預測值| 的平均
 * - 資料格式：Google 試算表擴充功能的 JSON [{欄名: 值}]、[[欄名...], [值...]]，或 CSV 文字
 * - 「第幾筆」以資料原本的順序計算（第 1 筆 = 欄名下面的第一列）；不是數字或空白的列略過
 *
 * 注意：不可使用 async/await（見專案的 regeneratorRuntime 調查）。
 */
'use strict';

const EPS = 1e-12;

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

/** 顯示用的短欄名：去掉結尾的單位括號，例：「身高(公分)」→「身高」 */
function shortName (col) {
    const s = cleanCell(col).replace(/\s*[(（][^()（）]*[)）]\s*$/, '');
    return s || cleanCell(col);
}

/**
 * 依欄位取出每一筆的 (x, y)
 * @returns {{points: [{row, x, y}], skipped: number[], total: number}} row 從 1 開始
 */
function collectPoints (data, xCol, yCol) {
    const points = [];
    const skipped = [];
    data.rows.forEach((r, i) => {
        const x = toNumber(r[xCol]);
        const y = toNumber(r[yCol]);
        if (x === null || y === null) skipped.push(i + 1);
        else points.push({row: i + 1, x, y});
    });
    return {points, skipped, total: data.rows.length};
}

/* ---------- 計算 ---------- */

/**
 * 最小平方法
 * @returns {object} {slope, intercept, r (y 都一樣時 null), mae, n, xMean, yMean, sxx, syy, sxy}
 *   或 {error: 'tooFew' | 'sameX'}
 */
function fit (points) {
    const n = points.length;
    if (n < 2) return {error: 'tooFew'};
    let sx = 0;
    let sy = 0;
    points.forEach(p => {
        sx += p.x;
        sy += p.y;
    });
    const xMean = sx / n;
    const yMean = sy / n;
    let sxx = 0;
    let syy = 0;
    let sxy = 0;
    points.forEach(p => {
        const dx = p.x - xMean;
        const dy = p.y - yMean;
        sxx += dx * dx;
        syy += dy * dy;
        sxy += dx * dy;
    });
    const scale = Math.max(1, Math.abs(xMean));
    if (sxx <= EPS * scale * scale * n) return {error: 'sameX'};
    const slope = sxy / sxx;
    const intercept = yMean - (slope * xMean);
    const yScale = Math.max(1, Math.abs(yMean));
    const r = syy <= EPS * yScale * yScale * n ? null : sxy / Math.sqrt(sxx * syy);
    const mae = meanAbsError(points, slope, intercept);
    return {slope, intercept, r, mae, n, xMean, yMean, sxx, syy, sxy};
}

const predict = (line, x) => (line.slope * x) + line.intercept;

function meanAbsError (points, slope, intercept) {
    if (!points.length) return 0;
    let s = 0;
    points.forEach(p => {
        s += Math.abs(p.y - ((slope * p.x) + intercept));
    });
    return s / points.length;
}

/**
 * 相關程度
 * @returns {{level: 'high'|'mid'|'low'|'none', sign: 'pos'|'neg'|''}}
 */
function correlationLevel (r) {
    const a = Math.abs(r);
    let level = 'none';
    if (a >= 0.7) level = 'high';
    else if (a >= 0.3) level = 'mid';
    else if (a >= 0.1) level = 'low';
    return {level, sign: level === 'none' ? '' : (r > 0 ? 'pos' : 'neg')};
}

/** 四捨五入到小數第 digits 位（去掉 -0 和浮點誤差） */
function roundTo (x, digits) {
    const k = Math.pow(10, digits);
    const v = Math.round((x * k) + (x >= 0 ? 1e-9 : -1e-9)) / k;
    return v === 0 ? 0 : v;
}

const round2 = x => roundTo(x, 2);

/** 斜率用小數第 4 位：學生照公式手算時，才會和「預測值」積木一致 */
const roundSlope = x => roundTo(x, 4);

/** 顯示用的數字：負號用「−」（預設小數第 2 位） */
function fmtNum (x, digits) {
    const v = roundTo(x, digits === undefined ? 2 : digits);
    return v < 0 ? `−${-v}` : String(v);
}

/** 公式文字（斜率小數第 4 位、截距第 2 位），例：「跑步時間 = −0.1202 × 身高 + 28.08」 */
function formula (yName, xName, slope, intercept) {
    const b = round2(intercept);
    const tail = b === 0 ? '' : (b < 0 ? ` − ${-b}` : ` + ${b}`);
    return `${yName} = ${fmtNum(slope, 4)} × ${xName}${tail}`;
}

module.exports = {
    toNumber, parseCsv, parseData, numericColumns, findColumn, shortName, collectPoints,
    fit, predict, meanAbsError, correlationLevel, round2, roundSlope, fmtNum, formula
};
