// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 文字分類（單純貝氏）：純計算（不依賴 Scratch，可在 Node 測）
 *
 * - 切詞：比對前 NFKC（全形轉半形）並轉小寫。
 *   中日韓文字連在一起的一段，依設定切成「單字」「兩字一組」或兩者都要；英文、數字以單字為單位；標點、空白是分隔
 * - 關鍵字特徵（可選）：句子包含任一關鍵字，就多一個特徵詞「#名稱」
 * - 模型：多項式單純貝氏（multinomial naive Bayes），拉普拉斯平滑（每個詞的次數加 1）
 *   P(類別) ＝ 該類別的句子數 ÷ 全部句子數
 *   P(詞 | 類別) ＝ (詞在該類別出現的次數 + 1) ÷ (該類別的總詞數 + 詞彙數)
 *   分數 ＝ log P(類別) + Σ log P(詞 | 類別)（訓練資料沒出現過的詞略過），再換成各類別的機率（加起來是 1）
 * - 交叉驗證：留一法（每次拿掉一句，用其他句子訓練後猜這一句）
 */
'use strict';

const SPLITS = ['char', 'bigram', 'both'];
const DEFAULT_SPLIT = 'both';

/** 比對用：全形轉半形（NFKC）、英文轉小寫 */
const norm = s => {
    let t = String(s === undefined || s === null ? '' : s);
    if (typeof t.normalize === 'function') t = t.normalize('NFKC');
    return t.toLowerCase();
};

const str = v => String(v === undefined || v === null ? '' : v);

/** 中日韓文字（漢字、假名、韓文） */
const isCjk = c => /[㐀-䶿一-鿿豈-﫿぀-ヿ가-힯]/.test(c);
/** 英文、數字（含拉丁字母的變音字母） */
const isWordChar = c => /[a-z0-9À-ɏ]/.test(c);

const toSplit = s => (SPLITS.indexOf(str(s).trim()) >= 0 ? str(s).trim() : DEFAULT_SPLIT);

/** 一段中文切成詞 */
const cjkTokens = (run, split) => {
    const out = [];
    if (run.length === 1) return [run];
    if (split !== 'bigram') for (let i = 0; i < run.length; i++) out.push(run[i]);
    if (split !== 'char') for (let i = 0; i + 1 < run.length; i++) out.push(run.slice(i, i + 2));
    return out;
};

/**
 * 自動切詞（會重複：同一個詞出現兩次就有兩個）
 * @param {string} text 句子
 * @param {string} split char 單字、bigram 兩字一組、both 兩者
 */
const autoTokens = (text, split) => {
    const t = norm(text);
    const sp = toSplit(split);
    const out = [];
    let run = '';
    let kind = '';
    const flush = () => {
        if (run) {
            if (kind === 'cjk') cjkTokens(run, sp).forEach(w => out.push(w));
            else out.push(run);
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

/** 「連結、網址, 點擊」→ ['連結', '網址', '點擊']（頓號、逗號、分號、換行都可分隔；不重複） */
const parseKeywords = s => {
    const out = [];
    str(s).split(/[、,，;；\n\r]+/).forEach(k => {
        const w = k.trim();
        if (w && out.indexOf(w) < 0) out.push(w);
    });
    return out;
};

const containsAny = (text, keywords) => {
    const t = norm(text);
    return (keywords || []).some(k => norm(k) && t.indexOf(norm(k)) >= 0);
};

/** 關鍵字特徵詞的寫法 */
const featureToken = name => `#${str(name).trim()}`;

/**
 * 一句話的所有特徵詞
 * @param {object} opt {split, auto: 是否自動切詞, keywords: [{name, keywords: []}]}
 */
const tokenize = (text, opt) => {
    const o = opt || {};
    const out = o.auto === false ? [] : autoTokens(text, o.split);
    (o.keywords || []).forEach(f => {
        if (containsAny(text, f.keywords)) out.push(featureToken(f.name));
    });
    return out;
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

/**
 * 訓練
 * @param {[{text, label}]} data 訓練資料（類別空白的略過）
 * @returns {{labels, docs: {類別: 句子數}, counts: {類別: {詞: 次數}}, totals: {類別: 總詞數}, vocab: [詞], n}}
 */
const train = (data, opt) => {
    const labels = labelsOf(data);
    const docs = {};
    const counts = {};
    const totals = {};
    const vocabSet = {};
    const vocab = [];
    labels.forEach(l => {
        docs[l] = 0;
        counts[l] = {};
        totals[l] = 0;
    });
    let n = 0;
    data.forEach(d => {
        const l = labels.filter(x => sameLabel(x, d.label))[0];
        if (l === undefined) return;
        n++;
        docs[l]++;
        tokenize(d.text, opt).forEach(w => {
            counts[l][w] = (counts[l][w] || 0) + 1;
            totals[l]++;
            if (!vocabSet[w]) {
                vocabSet[w] = true;
                vocab.push(w);
            }
        });
    });
    return {labels, docs, counts, totals, vocab, vocabSet, n};
};

/** log P(詞 | 類別)（拉普拉斯平滑） */
const logLik = (model, label, w) => Math.log(((model.counts[label][w] || 0) + 1) /
    (model.totals[label] + model.vocab.length));

/**
 * 分類一句話
 * @returns {{tokens: 認得的詞, unknown: 沒看過的詞, scores: {類別: log 分數}, probs: {類別: 機率},
 *   label: 最可能的類別, prob: 它的機率}}；沒有訓練資料時 label 是 ''
 */
const classify = (model, text, opt) => {
    const all = tokenize(text, opt);
    const tokens = all.filter(w => model.vocabSet[w]);
    const unknown = all.filter(w => !model.vocabSet[w]);
    const scores = {};
    const probs = {};
    if (!model.n) return {tokens, unknown, scores, probs, label: '', prob: 0};
    let best = '';
    let max = -Infinity;
    model.labels.forEach(l => {
        let s = Math.log(model.docs[l] / model.n);
        tokens.forEach(w => {
            s += logLik(model, l, w);
        });
        scores[l] = s;
        if (s > max) {
            max = s;
            best = l;
        }
    });
    let sum = 0;
    model.labels.forEach(l => {
        probs[l] = Math.exp(scores[l] - max);
        sum += probs[l];
    });
    model.labels.forEach(l => {
        probs[l] /= sum;
    });
    return {tokens, unknown, scores, probs, label: best, prob: probs[best]};
};

/**
 * 判斷的依據：句子裡最支持這個類別的詞（和其他類別的平均比，越偏向這一類越前面）
 * @returns {[{word, weight}]} weight > 0 才列
 */
const reasons = (model, tokens, label, max) => {
    const others = model.labels.filter(l => l !== label);
    if (!others.length) return [];
    const seen = {};
    const out = [];
    tokens.forEach(w => {
        if (seen[w]) return;
        seen[w] = true;
        const mine = logLik(model, label, w);
        const avg = others.reduce((a, l) => a + logLik(model, l, w), 0) / others.length;
        const weight = mine - avg;
        if (weight > 1e-9) out.push({word: w, weight});
    });
    out.sort((a, b) => b.weight - a.weight);
    return out.slice(0, max === undefined ? 3 : max);
};

/**
 * 某個類別最有代表性的詞：在這一類出現、而且比在其他類別更常出現
 * @returns {[{word, count, weight}]}
 */
const topWords = (model, label, max) => {
    if (!model.counts[label]) return [];
    const others = model.labels.filter(l => l !== label);
    const otherTotal = others.reduce((a, l) => a + model.totals[l], 0);
    const V = model.vocab.length;
    const out = Object.keys(model.counts[label]).map(w => {
        const count = model.counts[label][w];
        const p = (count + 1) / (model.totals[label] + V);
        const otherCount = others.reduce((a, l) => a + (model.counts[l][w] || 0), 0);
        const q = (otherCount + 1) / (otherTotal + V);
        return {word: w, count, weight: Math.log(p / q)};
    }).filter(x => x.weight > 1e-9);
    out.sort((a, b) => (b.weight - a.weight) || (b.count - a.count));
    return out.slice(0, max === undefined ? 5 : max);
};

/**
 * 模型裡所有的詞和在各類別出現的次數，依總次數由多到少（同次數照第一次出現的順序）
 * @returns {Array<{word, counts: number[], total: number}>}；counts 的順序同 model.labels
 */
const allWords = model => model.vocab.map((word, i) => {
    const counts = model.labels.map(l => model.counts[l][word] || 0);
    return {word, i, counts, total: counts.reduce((a, c) => a + c, 0)};
}).sort((a, b) => (b.total - a.total) || (a.i - b.i));

/**
 * 留一法交叉驗證
 * @returns {{n, correct, accuracy, rows: [{text, label, guess, prob}]}}；少於 2 句或只有 1 類時 n = 0
 */
const crossValidate = (data, opt) => {
    const usable = data.filter(d => str(d.label).trim());
    if (usable.length < 2 || labelsOf(usable).length < 2) return {n: 0, correct: 0, accuracy: 0, rows: []};
    let correct = 0;
    const rows = usable.map((d, i) => {
        const model = train(usable.filter((_, j) => j !== i), opt);
        const r = classify(model, d.text, opt);
        const ok = sameLabel(r.label, d.label);
        if (ok) correct++;
        return {text: d.text, label: d.label, guess: r.label, prob: r.prob, ok};
    });
    return {n: usable.length, correct, accuracy: correct / usable.length, rows};
};

/** 四捨五入到小數 4 位 */
const round4 = x => Math.round(x * 10000) / 10000;

/**
 * 讀「讀寫 Google 試算表」擴充功能的資料（「讀取的 Google 資料」積木）
 * 接受 JSON：[{欄名: 值}]（該擴充功能的格式），或 [[欄名...], [值...]]（第一列是欄名）
 * 欄名比對忽略全形半形、大小寫、前後空白；欄名空白時句子用第 1 欄、類別用第 2 欄
 * @returns {{rows: [{text, label}], columns}} 或 {error: 'badData'|'noColumn', name, columns}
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
        columns = parsed[0].map(c => str(c));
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
    const shown = columns.map(c => str(c).trim()).filter(c => c);
    const tc = pick(textCol, 0);
    if (tc === undefined) return {error: 'noColumn', name: str(textCol).trim(), columns: shown};
    const lc = pick(labelCol, 1);
    if (lc === undefined) return {error: 'noColumn', name: str(labelCol).trim(), columns: shown};
    const rows = [];
    records.forEach(r => {
        const text = str(r[tc]).trim();
        if (text) rows.push({text, label: str(r[lc]).trim()});
    });
    return {rows, columns: shown};
};

module.exports = {
    SPLITS, DEFAULT_SPLIT, norm, toSplit, autoTokens, parseKeywords, containsAny, featureToken, tokenize,
    sameLabel, labelsOf, train, logLik, classify, reasons, topWords, allWords, crossValidate, round4, parseSheetData
};
