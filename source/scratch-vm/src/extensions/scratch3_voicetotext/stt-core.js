// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
// 語音轉文字的邏輯（不依賴 Scratch、瀏覽器，可在 Node 測試）。
// 改寫自 estea chen 的 voicetoTEXT（scratch3_voicetotext）。

// 語系：value 是選單存進專案的值（沿用原作者中文介面的文字，舊專案才對得上），code 是 Web Speech API 的語言代碼
const LANGS = [
    {value: '繁中文', code: 'cmn-Hant-TW', alias: ['zh-tw', 'zh-hant-tw', 'zh-hant', 'zh', 'chinese', 'chinese (traditional)', '中文', '繁體中文', '國語']},
    {value: 'English', code: 'en-US', alias: ['en', 'en-us', 'english', '英文', '英語']},
    {value: '日文', code: 'ja-JP', alias: ['ja', 'ja-jp', 'japanese', '日本語', '日語']},
    {value: '한국어', code: 'ko-KR', alias: ['ko', 'ko-kr', 'korean', '韓文', '韓語']},
    {value: '简中文', code: 'cmn-Hans-CN', alias: ['zh-cn', 'zh-hans-cn', 'zh-hans', '簡中文', 'chinese (simplified)', '簡體中文', '简体中文', '普通话']},
    {value: '粵語', code: 'yue-Hant-HK', alias: ['zh-hk', 'yue', 'cantonese', '廣東話', '粤语']}
];
const DEFAULT_LANG = 'cmn-Hant-TW';

/**
 * 選單值、語言代碼或常見名稱 → 語言代碼。
 * 看起來像語言代碼（例如 fr-FR）的值照原樣使用，其他對不到的回傳 null。
 */
const matchLang = function (value) {
    const s = String(value === undefined || value === null ? '' : value).trim();
    if (!s) return null;
    const low = s.toLowerCase();
    for (const l of LANGS) {
        if (s === l.value || low === l.code.toLowerCase() || l.alias.indexOf(low) >= 0) return l.code;
    }
    if (/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(s)) return s;
    return null;
};

// 中文、日文、粵語句子之間不加空白，其他語言（含韓文）用空白分開
const isCJK = function (code) {
    return /^(cmn|zh|ja|yue)/i.test(String(code || ''));
};

const joinText = function (list, code) {
    return list.filter(t => t).join(isCJK(code) ? '' : ' ');
};

// 比對用：去掉空白、標點，英文不分大小寫
const normalize = function (text) {
    return String(text === undefined || text === null ? '' : text)
        .toLowerCase()
        .replace(/[\s　.,!?;:'"`~()[\]{}<>\-_/\\|，。！？；：、「」『』（）《》〈〉…—～·]/g, '');
};

const contains = function (text, phrase) {
    const p = normalize(phrase);
    if (!p) return false;
    return normalize(text).indexOf(p) >= 0;
};

/**
 * 從 SpeechRecognition 的 result 事件取出確定的句子和還沒確定的文字。
 * results 是 SpeechRecognitionResultList（或同樣形狀的陣列），只看 resultIndex 之後的部分。
 */
const readResults = function (results, resultIndex) {
    const finals = [];
    let interim = '';
    for (let i = resultIndex || 0; i < results.length; i++) {
        const r = results[i];
        if (!r || !r.length || !r[0]) continue;
        const t = String(r[0].transcript || '').trim();
        if (!t) continue;
        if (r.isFinal) finals.push(t);
        else interim += t;
    }
    return {finals, interim};
};

// 這些錯誤重新開始也沒用，要停下來讓使用者處理
const FATAL_ERRORS = ['not-allowed', 'service-not-allowed', 'audio-capture', 'language-not-supported',
    'unsupported'];
const isFatal = function (error) {
    return FATAL_ERRORS.indexOf(error) >= 0;
};

/**
 * 辨識自己結束時要不要重新開始：使用者還沒按暫停、不是嚴重錯誤，
 * 而且沒有連續很快就結束（避免網路斷線時一直重開）。
 * quickEnds：連續「開始不到 minRunMs 就結束」的次數（包含這一次）。
 */
const MAX_QUICK_ENDS = 5;
const shouldRestart = function (wanted, lastError, quickEnds) {
    if (!wanted) return false;
    if (isFatal(lastError)) return false;
    return quickEnds < MAX_QUICK_ENDS;
};

module.exports = {
    LANGS,
    DEFAULT_LANG,
    matchLang,
    isCJK,
    joinText,
    normalize,
    contains,
    readResults,
    isFatal,
    shouldRestart,
    MAX_QUICK_ENDS
};
