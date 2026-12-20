// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 「開啟範例資料」：在新分頁開啟範例的 Google 試算表（textBayes、textKNN 共用）
 *
 * 每一份試算表的內容要和 samples.js 完全相同；修改範例句子時要同步更新試算表。
 * 第一列是欄名（句子、類別），共用設成「知道連結的任何人都能檢視」。
 * 簡體、英文版沒有填網址時用繁體版。
 */
'use strict';

const SHEETS = {
    mood: {
        'zh-tw': 'https://docs.google.com/spreadsheets/d/1nHT-HempOku8KgLnGTjqJYnLnLRgY2YTdHtcDJ-hyfU/edit?usp=sharing',
        'zh-cn': '',
        'en': ''
    },
    scam: {
        'zh-tw': 'https://docs.google.com/spreadsheets/d/1x8ZREfcwcmq_Qj1hJX2fny58XNP0r9QpJiTye1YTe5g/edit?usp=sharing',
        'zh-cn': ''
    }
};

const OVERLAY_ID = 'osep-sample-sheet-overlay';

/** 範例的試算表網址；還沒設定時是空字串 */
const urlOf = (name, locale, sheets) => {
    const s = (sheets || SHEETS)[name] || {};
    return s[locale] || s['zh-tw'] || '';
};

const removeLink = doc => {
    const old = doc.getElementById(OVERLAY_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);
};

/** 新分頁被擋住：在畫面上顯示可以點的連結 */
const showLink = (doc, url, text) => {
    removeLink(doc);
    const box = doc.createElement('div');
    box.id = OVERLAY_ID;
    box.style.cssText = 'position:fixed;left:50%;top:80px;transform:translateX(-50%);z-index:5001;max-width:80vw;' +
        'background:#fff;color:#1F2A44;border-radius:12px;padding:16px 20px;font-size:15px;line-height:1.7;' +
        'box-shadow:0 8px 32px rgba(0,0,0,.35);text-align:center;';
    const note = doc.createElement('div');
    note.textContent = text.blocked;
    const link = doc.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = text.link;
    link.style.cssText = 'display:inline-block;margin:8px 12px 0 0;font-weight:700;color:#1C5FB8;';
    link.onclick = () => {
        setTimeout(() => removeLink(doc), 0);
    };
    const btn = doc.createElement('button');
    btn.textContent = text.close;
    btn.style.cssText = 'border:0;border-radius:14px;padding:4px 12px;cursor:pointer;background:#E6EBF2;color:#1F2A44;';
    btn.onclick = () => removeLink(doc);
    box.appendChild(note);
    box.appendChild(link);
    box.appendChild(btn);
    doc.body.appendChild(box);
};

/**
 * @param {object} o {win, doc, url, text: {blocked, link, close}}
 * @returns {string} opened 已開新分頁、blocked 被擋住（已顯示連結）、none 沒有網址
 */
const open = o => {
    if (!o.url) return 'none';
    let w = null;
    try {
        // 不用 noopener 參數：那樣一律回傳 null，分不出有沒有被擋
        w = o.win && o.win.open ? o.win.open(o.url, '_blank') : null;
    } catch (e) {
        w = null;
    }
    if (w) {
        try {
            w.opener = null;
        } catch (e) { /* 已經換到別的網站，不影響 */ }
        if (o.doc) removeLink(o.doc);
        return 'opened';
    }
    if (o.doc && o.doc.body) showLink(o.doc, o.url, o.text);
    return 'blocked';
};

/** 關掉「新分頁被擋住」的連結 */
const close = doc => {
    if (doc) removeLink(doc);
};

module.exports = {SHEETS, OVERLAY_ID, urlOf, open, close};
