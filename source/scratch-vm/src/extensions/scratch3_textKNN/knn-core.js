// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 文字分類（KNN）：純計算（不依賴 Scratch，可在 Node 測）
 *
 * 一句話說明：找出和新句子最像的 K 句話，看它們大多是哪一類，就猜是那一類。
 * - 切詞：比對前 NFKC（全形轉半形）並轉小寫；標點、空白、表情符號是分隔；
 *   中日韓文字連成的一段切成「單字」「兩字一組」或兩者；英文、數字整串保留（例：OK、666）
 * - 相似度（Jaccard）：相同的詞數 ÷ 兩句合起來不重複的詞數
 * - 投票：取相似度最高的 K 句（相似度 0 的不算）；平手時看最像的鄰居；
 *   相似度一樣時取資料中比較前面的句子
 * - 交叉驗證：分層 5 份（固定亂數種子），每一輪只用該輪的訓練資料當鄰居
 * 切詞方式與 textBayes（文字分類：單純貝氏）相同，方便比較兩種演算法。
 * 讀資料（JSON／二維陣列／CSV）的程式取自 linearRegression 的 lr-core.js。
 */
'use strict';

const SPLITS = ['char', 'bigram', 'both'];
const DEFAULT_SPLIT = 'both';
const K_CHOICES = [1, 3, 5, 7];
const DEFAULT_K = 3;
const FOLDS = 5;
const SEED = 20261215;

const str = v => String(v === undefined || v === null ? '' : v);

/** 比對用：全形轉半形（NFKC）、英文轉小寫 */
const norm = s => {
    let t = str(s);
    if (typeof t.normalize === 'function') t = t.normalize('NFKC');
    return t.toLowerCase();
};

/** 中日韓文字（漢字、假名、韓文） */
const isCjk = c => /^[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u3040-\u30FF\uAC00-\uD7AF]$/.test(c);
/** 英文、數字（含拉丁字母的變音字母） */
const isWordChar = c => /^[a-z0-9\u00C0-\u024F]$/.test(c);

const toSplit = s => (SPLITS.indexOf(str(s).trim()) >= 0 ? str(s).trim() : DEFAULT_SPLIT);

/** 一段中文切成詞 */
const cjkTokens = (run, split) => {
    if (run.length === 1) return [run];
    const out = [];
    if (split !== 'bigram') for (let i = 0; i < run.length; i++) out.push(run[i]);
    if (split !== 'char') for (let i = 0; i + 1 < run.length; i++) out.push(run.slice(i, i + 2));
    return out;
};

/**
 * 切詞（不重複，依第一次出現的順序）
 * @param {string} text 句子
 * @param {string} split char 單字、bigram 兩字一組、both 兩者
 * @returns {string[]}
 */
const tokenize = (text, split) => {
    const t = norm(text);
    const sp = toSplit(split);
    const out = [];
    const seen = {};
    const add = w => {
        if (!seen[w]) {
            seen[w] = true;
            out.push(w);
        }
    };
    let run = '';
    let kind = '';
    const flush = () => {
        if (run) {
            if (kind === 'cjk') cjkTokens(run, sp).forEach(add);
            else add(run);
        }
        run = '';
        kind = '';
    };
    Array.from(t).forEach(c => {
        const k = isCjk(c) ? 'cjk' : (isWordChar(c) ? 'word' : '');
        if (k !== kind) flush();
        if (k) {
            kind = k;
            run += c;
        }
    });
    flush();
    return out;
};

/**
 * Jaccard 相似度
 * @returns {{same: 相同的詞[], union: 合起來不重複的詞數, sim: 0～1}}
 */
const similarity = (a, b) => {
    const setB = {};
    b.forEach(w => {
        setB[w] = true;
    });
    const same = a.filter(w => setB[w]);
    const union = a.length + b.length - same.length;
    return {same, union, sim: union ? same.length / union : 0};
};

const sameLabel = (a, b) => norm(a).trim() === norm(b).trim();

/** 類別（依第一次出現的順序；寫法不同但比對相同的算同一類，用第一次的寫法） */
const labelsOf = data => {
    const out = [];
    data.forEach(d => {
        const l = str(d.label).trim();
        if (l && !out.some(x => sameLabel(x, l))) out.push(l);
    });
    return out;
};

const findLabel = (labels, label) => labels.filter(x => sameLabel(x, label))[0];

/**
 * 訓練：把每句話切詞後記住
 * @param {[{text, label}]} data
 * @returns {{split, labels, docs: [{i, text, label, tokens}], n}}
 */
const train = (data, split) => {
    const sp = toSplit(split);
    const labels = labelsOf(data);
    const docs = data.map((d, i) => ({
        i, text: str(d.text), label: findLabel(labels, d.label), tokens: tokenize(d.text, sp)
    })).filter(d => d.label !== undefined);
    return {split: sp, labels, docs, n: docs.length};
};

/**
 * 預測一句話
 * @returns {{tokens, neighbors: [{i, text, label, tokens, same, union, sim}], votes: {類別: 票數},
 *   label, confidence, error}}；error：'empty'（沒有字）、'noSimilar'（全部相似度 0）
 */
const predict = (model, text, k) => {
    const tokens = tokenize(text, model.split);
    const res = {tokens, neighbors: [], votes: {}, label: '', confidence: 0, error: ''};
    if (!tokens.length) {
        res.error = 'empty';
        return res;
    }
    const scored = model.docs.map(d => {
        const s = similarity(d.tokens, tokens);
        return {i: d.i, text: d.text, label: d.label, tokens: d.tokens, same: s.same, union: s.union, sim: s.sim};
    }).filter(d => d.sim > 0);
    // 相似度高的在前；一樣時資料中比較前面的在前（結果固定）
    scored.sort((a, b) => (b.sim - a.sim) || (a.i - b.i));
    res.neighbors = scored.slice(0, k);
    if (!res.neighbors.length) {
        res.error = 'noSimilar';
        return res;
    }
    model.labels.forEach(l => {
        res.votes[l] = 0;
    });
    res.neighbors.forEach(d => {
        res.votes[d.label]++;
    });
    let max = 0;
    model.labels.forEach(l => {
        if (res.votes[l] > max) max = res.votes[l];
    });
    // 平手：最像的鄰居（排在前面）是哪一類就選哪一類
    res.label = res.neighbors.filter(d => res.votes[d.label] === max)[0].label;
    res.confidence = max / k;
    return res;
};

/** 固定種子的亂數（mulberry32） */
const rng = seed => {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

/** 分層分成 folds 份：先打亂，再各類別輪流放進每一份；回傳每句的份號 */
const stratifiedFolds = (labels, docLabels, folds, seed) => {
    const r = rng(seed);
    const idx = docLabels.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        const t = idx[i];
        idx[i] = idx[j];
        idx[j] = t;
    }
    const fold = new Array(docLabels.length);
    let c = 0;
    labels.forEach(l => {
        idx.forEach(i => {
            if (docLabels[i] === l) {
                fold[i] = c % folds;
                c++;
            }
        });
    });
    return fold;
};

/**
 * 交叉驗證（分層 5 份）
 * @returns {{n, correct, accuracy, rows: [{text, label, guess, ok}]}} 或 {error: 'small', label, count}
 */
const crossValidate = (model, k) => {
    const counts = {};
    model.labels.forEach(l => {
        counts[l] = 0;
    });
    model.docs.forEach(d => {
        counts[d.label]++;
    });
    const small = model.labels.filter(l => counts[l] < FOLDS)[0];
    if (small !== undefined) return {error: 'small', label: small, count: counts[small]};
    const fold = stratifiedFolds(model.labels, model.docs.map(d => d.label), FOLDS, SEED);
    let correct = 0;
    const rows = model.docs.map((d, i) => {
        const sub = {split: model.split, labels: model.labels, docs: model.docs.filter((_, j) => fold[j] !== fold[i])};
        const p = predict(sub, d.text, k);
        const ok = !p.error && p.label === d.label;
        if (ok) correct++;
        return {text: d.text, label: d.label, guess: p.error ? '' : p.label, ok, fold: fold[i] + 1};
    });
    return {n: rows.length, correct, accuracy: rows.length ? correct / rows.length : 0, rows};
};

/** 四捨五入到小數 4 位 */
const round4 = x => Math.round(x * 10000) / 10000;

/* ---------- 讀資料（取自 lr-core.js） ---------- */

const cleanCell = v => {
    if (v === null || typeof v === 'undefined') return '';
    if (typeof v === 'object') return JSON.stringify(v);
    return String(v).trim();
};

/** 簡單 CSV 解析（支援雙引號）；回傳二維陣列 */
const parseCsv = text => {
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
};

/**
 * 讀入資料：「讀取的 Google 資料」（JSON：[{欄名: 值}]）、二維陣列（第一列是欄名）或 CSV 文字。
 * 欄名比對忽略全形半形、大小寫、前後空白；欄名空白時句子用第一欄、類別用第二欄；句子或類別空白的列略過。
 * @returns {{rows: [{text, label}], columns, skipped}} 或
 *   {error: 'empty'|'format'|'oneColumn'|'noRows'|'noColumn', name, columns}
 */
const parseData = (input, textCol, labelCol) => {
    let list = input;
    if (typeof input === 'number') list = String(input);
    if (typeof list === 'string') {
        const text = list.replace(/^﻿/, '').trim();
        if (!text) return {error: 'empty'};
        try {
            list = JSON.parse(text);
        } catch (e) {
            list = /[\r\n]/.test(text) ? parseCsv(text) : null;
        }
    }
    if (list && !Array.isArray(list) && typeof list === 'object') {
        if (Array.isArray(list.data)) list = list.data;
        else if (typeof list.data === 'string') return parseData(list.data, textCol, labelCol);
    }
    if (!Array.isArray(list)) return {error: 'format'};
    let columns = [];
    let records = [];
    if (list.length && Array.isArray(list[0])) {
        columns = list[0].map(c => cleanCell(c).replace(/^﻿/, ''));
        records = list.slice(1).map(r => {
            const o = {};
            columns.forEach((c, j) => {
                o[c] = Array.isArray(r) ? r[j] : undefined;
            });
            return o;
        });
    } else {
        records = list.filter(r => r && typeof r === 'object');
        records.forEach(r => Object.keys(r).forEach(key => {
            if (columns.indexOf(key) < 0) columns.push(key);
        }));
    }
    columns = columns.filter(c => String(c).trim() !== '');
    if (!records.length) return {error: 'noRows'};
    if (columns.length < 2) return {error: 'oneColumn'};
    const key = s => norm(s).trim();
    const pick = (name, i) => (key(name) === '' ? columns[i] : columns.filter(c => key(c) === key(name))[0]);
    const shown = columns.map(c => String(c).trim());
    const tc = pick(textCol, 0);
    if (tc === undefined) return {error: 'noColumn', name: str(textCol).trim(), columns: shown};
    const lc = pick(labelCol, 1);
    if (lc === undefined) return {error: 'noColumn', name: str(labelCol).trim(), columns: shown};
    const rows = [];
    let skipped = 0;
    records.forEach(r => {
        const text = cleanCell(r[tc]);
        const label = cleanCell(r[lc]);
        if (text && label) rows.push({text, label});
        else if (text || label) skipped++;
    });
    if (!rows.length) return {error: 'noRows'};
    return {rows, columns, skipped};
};

/** 試算表連結 → 可以讀 CSV 的網址；不是網址回傳 null（同 linearRegression） */
const sheetCsvUrl = text => {
    const s = str(text).trim();
    if (!/^https?:\/\/\S+$/i.test(s)) return null;
    const gidMatch = s.match(/[#&?]gid=(\d+)/);
    const gid = gidMatch ? gidMatch[1] : '';
    const pub = s.match(/docs\.google\.com\/spreadsheets\/d\/e\/([\w-]+)/);
    if (pub) return `https://docs.google.com/spreadsheets/d/e/${pub[1]}/pub?output=csv${gid ? `&gid=${gid}` : ''}`;
    const m = s.match(/docs\.google\.com\/spreadsheets\/d\/([\w-]+)/);
    if (m) {
        return `https://docs.google.com/spreadsheets/d/${m[1]}/gviz/tq?tqx=out:csv&headers=1` +
            `${gid ? `&gid=${gid}` : ''}`;
    }
    return s;
};

module.exports = {
    SPLITS, DEFAULT_SPLIT, K_CHOICES, DEFAULT_K, FOLDS, SEED, norm, toSplit, tokenize, similarity, sameLabel,
    labelsOf, findLabel, train, predict, rng, stratifiedFolds, crossValidate, round4, parseCsv, parseData,
    sheetCsvUrl
};
