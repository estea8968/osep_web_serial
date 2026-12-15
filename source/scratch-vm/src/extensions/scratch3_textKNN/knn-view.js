// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * KNN 鄰居表：產生一頁 HTML（在新視窗或本頁浮動視窗顯示）
 * m = {t(key), f(key, params), splitName, n: 訓練句子數, last: {text, k, result: knn-core predict 的結果}}
 */
'use strict';

const core = require('./knn-core');

const esc = s => String(s === undefined || s === null ? '' : s)
    .replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

const PALETTE = ['#FF8A3D', '#3A9BDC', '#5CB85C', '#C266D9', '#E5B300', '#E0507A', '#2BB3A3', '#8C7AE6'];

const CSS = [
    'body{margin:0;font-family:"Microsoft JhengHei","PingFang TC","Noto Sans TC",Helvetica,Arial,sans-serif;',
    'background:#EEF8F5;color:#1F2A44;}',
    'header{background:linear-gradient(120deg,#2E1A78,#1FA38A);color:#fff;padding:14px 20px;font-size:20px;',
    'font-weight:700;}',
    'main{padding:12px 20px 24px;}',
    'h2{font-size:16px;margin:18px 0 6px;color:#0F6B5A;}',
    'p.note{margin:4px 0 8px;font-size:13px;color:#4A5878;}',
    'table{border-collapse:collapse;width:100%;background:#fff;font-size:15px;}',
    'th,td{border:1px solid #C9E5DD;padding:6px 8px;text-align:left;vertical-align:middle;}',
    'th{background:#DDF2EC;color:#0F5547;white-space:nowrap;}',
    'td.n{text-align:center;white-space:nowrap;}',
    '.w{display:inline-block;margin:1px 2px;padding:1px 6px;border-radius:8px;background:#EEF1F5;font-size:13px;}',
    '.w.same{background:#FFD84D;font-weight:700;}',
    '.lab{display:inline-block;padding:2px 10px;border-radius:10px;color:#fff;font-weight:700;}',
    '.bar{position:relative;height:18px;width:220px;background:#E8EEF2;border-radius:9px;overflow:hidden;}',
    '.bar span{position:absolute;left:0;top:0;bottom:0;background:#1FA38A;}',
    '.sim{font-size:13px;color:#4A5878;}',
    '.big{font-size:20px;font-weight:700;}',
    '.votes span{margin-right:12px;}'
].join('');

const html = m => {
    const t = m.t;
    const f = m.f;
    const last = m.last;
    const res = last.result;
    const out = [];
    out.push(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(t('tbl_title'))}</title>`,
        `<style>${CSS}</style></head><body><header>${esc(t('tbl_title'))}</header><main>`,
        `<p class="note">${esc(t('tbl_idea'))}</p>`,
        `<p class="note">${esc(f('tbl_settings', {split: m.splitName, k: last.k, n: m.n}))}</p>`);

    // 類別顏色（依投票表的順序）
    const labels = Object.keys(res.votes);
    const color = l => PALETTE[Math.max(0, labels.indexOf(l)) % PALETTE.length];
    const lab = l => `<span class="lab" style="background:${color(l)}">${esc(l)}</span>`;
    const sameSet = {};
    res.tokens.forEach(w => {
        sameSet[w] = true;
    });
    const words = (list, mark) => list.map(w => `<span class="w${mark && sameSet[w] ? ' same' : ''}">${esc(w)}</span>`)
        .join('');

    // 新句子
    out.push(`<table><tr><th>${esc(t('tbl_sentence'))}</th><td class="big">${esc(last.text)}</td></tr>`,
        `<tr><th>${esc(t('tbl_words'))}</th><td>${words(res.tokens, false)}</td></tr>`);
    if (res.error) {
        out.push(`<tr><th>${esc(t('tbl_result'))}</th><td>${esc(t(`err_${res.error}`))}</td></tr></table>`);
    } else {
        const max = res.votes[res.label];
        const tie = labels.filter(l => res.votes[l] === max).length > 1;
        out.push(`<tr><th>${esc(t('tbl_result'))}</th><td>${lab(res.label)} &nbsp; `,
            `${esc(f('tbl_conf', {v: max, k: last.k, c: core.round4(res.confidence)}))}`,
            `${tie ? ` &nbsp; <span class="sim">${esc(t('tbl_tie'))}</span>` : ''}</td></tr>`,
            `<tr><th>${esc(t('tbl_votes'))}</th><td class="votes">`,
            labels.filter(l => res.votes[l] > 0).map(l => `<span>${lab(l)} ${res.votes[l]}</span>`).join(''),
            '</td></tr></table>');

        // 鄰居
        out.push(`<h2>${esc(f('tbl_neighbors', {k: last.k}))}</h2>`);
        if (res.neighbors.length < last.k) {
            out.push(`<p class="note">${esc(f('tbl_fewer', {m: res.neighbors.length}))}</p>`);
        }
        out.push(`<table><tr><th>${esc(t('tbl_rank'))}</th><th>${esc(t('tbl_sentence'))}</th>`,
            `<th>${esc(t('tbl_label'))}</th><th>${esc(t('tbl_sim'))}</th><th>${esc(t('tbl_words'))}</th></tr>`);
        res.neighbors.forEach((d, i) => {
            const pct = Math.round(d.sim * 100);
            out.push(`<tr><td class="n">${i + 1}</td><td>${esc(d.text)}</td><td class="n">${lab(d.label)}</td>`,
                `<td><div class="bar"><span style="width:${pct}%"></span></div>`,
                `<div class="sim">${esc(f('tbl_simText', {s: d.same.length, u: d.union}))} = ${pct}%</div></td>`,
                `<td>${words(d.tokens, true)}</td></tr>`);
        });
        out.push('</table>');
    }
    out.push(`<p class="note">${esc(t('tbl_formula'))}</p>`, '</main></body></html>');
    return out.join('');
};

module.exports = {html, esc};
