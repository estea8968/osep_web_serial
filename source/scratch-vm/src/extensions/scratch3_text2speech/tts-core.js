// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
// 文字轉語音（改寫自 Scratch 官方 text2speech）不依賴 Scratch 的部分：切句、選聲音、數值範圍。
// 可以直接用 node 測試。

// MIT 語音服務一次最多 128 字；瀏覽器的線上聲音（Chrome 的 Google 聲音）念太久會中斷，也一樣切短
const MAX_CHUNK = 120;

// 句子結尾的標點優先切，其次是逗號、頓號，最後才是空白
const STRONG = /[。！？!?；;\n]/;
const WEAK = /[，,、：:]/;

/**
 * 把一段文字切成每段不超過 max 字的幾段，盡量在標點或空白切開。
 * @param {string} text 文字
 * @param {number} [max] 每段最多幾個字
 * @returns {Array<string>} 每段文字（去掉前後空白，不含空字串）
 */
const splitText = function (text, max) {
    max = max || MAX_CHUNK;
    const s = String(text === null || typeof text === 'undefined' ? '' : text).replace(/\s+/g, ' ')
        .trim();
    if (!s) return [];
    const out = [];
    let rest = s;
    while (rest.length > max) {
        let cut = -1;
        const findLast = function (re) {
            for (let i = max - 1; i >= Math.floor(max / 3); i--) {
                if (re.test(rest[i])) return i + 1;
            }
            return -1;
        };
        cut = findLast(STRONG);
        if (cut < 0) cut = findLast(WEAK);
        if (cut < 0) cut = findLast(/ /);
        if (cut < 0) cut = max;
        const piece = rest.slice(0, cut).trim();
        if (piece) out.push(piece);
        rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest);
    return out;
};

/**
 * 把數字限制在範圍內；不是數字就用預設值。
 * @param {*} value 輸入
 * @param {number} min 最小
 * @param {number} max 最大
 * @param {number} def 預設
 * @returns {number} 結果
 */
const clamp = function (value, min, max, def) {
    const n = Number(value);
    if (value === '' || value === null || typeof value === 'undefined' || !isFinite(n)) return def;
    return Math.min(max, Math.max(min, n));
};

const normLang = function (lang) {
    return String(lang || '').replace(/_/g, '-')
        .toLowerCase();
};

/**
 * 依 Scratch 的念出語言決定要找哪些瀏覽器語言的聲音（前面的優先）。
 * 中文：介面是繁體中文就先找台灣（zh-TW），再找香港、大陸；其他介面先找大陸。
 * @param {string} extLang 擴充功能的語言 id（例如 zh-cn、en、ja、es-419）
 * @param {string} synthLocale 這個語言在 MIT 服務的代碼（例如 cmn-CN、en-US、ja-JP）
 * @param {string} editorLocale 介面語言（例如 zh-tw）
 * @returns {Array<string>} BCP 47 語言代碼，小寫
 */
const langPrefs = function (extLang, synthLocale, editorLocale) {
    const ext = normLang(extLang);
    const editor = normLang(editorLocale);
    if (ext === 'zh-cn' || ext === 'zh-tw' || ext === 'zh') {
        if (editor === 'zh-tw' || ext === 'zh-tw') return ['zh-tw', 'zh-hk', 'zh-cn', 'zh'];
        return ['zh-cn', 'zh-tw', 'zh-hk', 'zh'];
    }
    const prefs = [];
    const add = function (l) {
        l = normLang(l);
        if (l && prefs.indexOf(l) < 0) prefs.push(l);
    };
    if (ext === 'es-419') {
        add('es-mx');
        add('es-us');
    }
    if (ext === 'nb' || ext === 'nn') {
        add('nb-no');
        add('no');
    }
    if (ext === 'ar') add('ar-sa');
    add(synthLocale && !/^(arb|cmn)/i.test(synthLocale) ? synthLocale : '');
    add(ext);
    add(ext.split('-')[0]);
    return prefs;
};

const isNatural = function (voice) {
    return /natural|neural|online|google/i.test(voice.name || '');
};

/**
 * 從所有聲音裡挑出符合語言的聲音，依語言優先順序排好。
 * 同一個語言裡，品質較好的聲音（Edge 的 Natural、Chrome 的 Google 聲音）排前面，其餘照瀏覽器的順序。
 * @param {Array<{name: string, lang: string}>} voices speechSynthesis.getVoices() 的結果
 * @param {Array<string>} prefs langPrefs() 的結果
 * @returns {Array<object>} 符合的聲音
 */
const rankVoices = function (voices, prefs) {
    const scored = [];
    (voices || []).forEach((v, i) => {
        const lang = normLang(v.lang);
        let best = -1;
        for (let p = 0; p < prefs.length; p++) {
            const want = prefs[p];
            if (lang === want || (want.indexOf('-') < 0 && lang.split('-')[0] === want)) {
                best = p;
                break;
            }
        }
        if (best >= 0) scored.push({v, score: (best * 2) + (isNatural(v) ? 0 : 1), i});
    });
    scored.sort((a, b) => (a.score - b.score) || (a.i - b.i));
    return scored.map(s => s.v);
};

/**
 * 選單上顯示的短名稱：「Microsoft Yating - Chinese (Traditional, Taiwan)」→「Yating」，
 * 「Microsoft HsiaoChen Online (Natural) - Chinese (Taiwan)」→「HsiaoChen（線上）」，
 * 「Google 國語（臺灣）」維持原樣。
 * @param {string} name 聲音名稱
 * @param {string} [onlineLabel] 線上聲音的標記
 * @returns {string} 短名稱
 */
const shortName = function (name, onlineLabel) {
    let s = String(name || '');
    let online = false;
    s = s.replace(/\s+-\s+.*$/, '');
    s = s.replace(/^Microsoft\s+/i, '');
    if (/\s+Online\s*\(Natural\)/i.test(s)) {
        online = true;
        s = s.replace(/\s+Online\s*\(Natural\)/i, '');
    }
    s = s.trim() || String(name || '');
    return online && onlineLabel ? s + onlineLabel : s;
};

/**
 * 找聲音：先比完整名稱，再比短名稱（不分大小寫），最後比名稱有包含。
 * @param {Array<object>} voices 聲音
 * @param {string} wanted 名稱
 * @returns {?object} 找到的聲音
 */
const findVoice = function (voices, wanted) {
    const w = String(wanted || '').trim();
    if (!w) return null;
    const lw = w.toLowerCase();
    let found = null;
    (voices || []).some(v => {
        if (v.name === w) {
            found = v;
            return true;
        }
        return false;
    });
    if (found) return found;
    (voices || []).some(v => {
        if (shortName(v.name).toLowerCase() === lw) {
            found = v;
            return true;
        }
        return false;
    });
    if (found) return found;
    (voices || []).some(v => {
        if (String(v.name).toLowerCase()
            .indexOf(lw) >= 0) {
            found = v;
            return true;
        }
        return false;
    });
    return found;
};

/**
 * 估計念完一段文字最多要多久（瀏覽器有時不會通知念完，用來當保險）。
 * @param {string} text 文字
 * @param {number} rate 語速倍數（1 是正常）
 * @returns {number} 毫秒
 */
const estimateMs = function (text, rate) {
    const n = String(text || '').length;
    const r = rate > 0 ? rate : 1;
    return Math.round(((n * 450) / r) + 8000);
};

module.exports = {
    MAX_CHUNK,
    splitText,
    clamp,
    langPrefs,
    rankVoices,
    shortName,
    findVoice,
    estimateMs
};
