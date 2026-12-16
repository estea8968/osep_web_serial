// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 單純貝氏模型表：產生一頁 HTML（在新視窗或本頁浮動視窗顯示）
 * m = {t(key), f(key, params), model, notice: 還沒訓練的提示或空字串, settings: {split, auto, keywords}, data: [{text, label}],
 *      cv: crossValidate 的結果, last: {text, result, reasons} 或 null}
 */
'use strict';

const core = require('./bayes-core');

const esc = s => String(s === undefined || s === null ? '' : s)
    .replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

const CSS = [
    'body{margin:0;font-family:"Microsoft JhengHei","PingFang TC","Noto Sans TC",Helvetica,Arial,sans-serif;',
    'background:#EEF4FC;color:#1F2A44;}',
    'header{background:linear-gradient(120deg,#2E1A78,#3A7BD5);color:#fff;padding:14px 20px;font-size:20px;',
    'font-weight:700;}',
    'main{padding:12px 20px 24px;}',
    'h2{font-size:16px;margin:18px 0 6px;color:#244F8C;}',
    'p.note{margin:4px 0 8px;font-size:13px;color:#4A5878;}',
    'table{border-collapse:collapse;width:100%;background:#fff;font-size:14px;}',
    'th,td{border:1px solid #CFDCF0;padding:5px 8px;text-align:left;vertical-align:top;}',
    'th{background:#E1ECFA;color:#1F3F73;white-space:nowrap;}',
    'td.n{text-align:center;white-space:nowrap;}',
    'td.best{background:#FFF1C2;font-weight:700;}',
    'tr.bad td{color:#C0262D;}',
    'div.scroll{max-height:420px;overflow:auto;border:1px solid #CFDCF0;}',
    'div.scroll th{position:sticky;top:0;}',
    '.big{font-size:18px;font-weight:700;}'
].join('');

const MAX_WORDS = 2000; // 「所有的詞」最多列幾個，太多時視窗會很慢

const html = m => {
    const t = m.t;
    const f = m.f;
    const r4 = core.round4;
    const md = m.model;
    const labels = md.labels;
    const out = [];
    out.push(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(t('tbl_title'))}</title>`,
        `<style>${CSS}</style></head><body><header>${esc(t('tbl_title'))}</header><main>`);

    // 設定
    const kw = m.settings.keywords.length ? m.settings.keywords.map(k => k.name).join('、') : t('tbl_none');
    out.push(`<p class="note">${esc(f('tbl_settings', {split: m.settings.split, auto: m.settings.auto,
        kw, v: md.vocab.length}))}</p>`);

    if (m.notice) out.push(`<p class="big">${esc(m.notice)}</p>`);

    // 類別
    out.push(`<h2>${esc(t('tbl_labels'))}</h2><table><tr><th>${esc(t('tbl_label'))}</th>`,
        `<th>${esc(t('tbl_docs'))}</th><th>${esc(t('tbl_prior'))}</th><th>${esc(t('tbl_words'))}</th>`,
        `<th>${esc(t('tbl_top'))}</th></tr>`);
    labels.forEach(l => {
        const top = core.topWords(md, l, 8).map(x => `${x.word}(${x.count})`).join('、');
        out.push(`<tr><td>${esc(l)}</td><td class="n">${md.docs[l]}</td>`,
            `<td class="n">${md.docs[l]} ÷ ${md.n} = ${r4(md.docs[l] / md.n)}</td>`,
            `<td class="n">${md.totals[l]}</td><td>${esc(top)}</td></tr>`);
    });
    if (!labels.length) out.push(`<tr><td colspan="5">${esc(t('tbl_none'))}</td></tr>`);
    out.push('</table>', `<p class="note">${esc(t('tbl_formula'))}</p>`);

    // 最後分類的句子
    if (m.last && labels.length) {
        const L = m.last;
        const R = L.result;
        const seen = {};
        const words = [];
        R.tokens.forEach(w => {
            if (seen[w]) {
                seen[w].n++;
            } else {
                seen[w] = {w, n: 1};
                words.push(seen[w]);
            }
        });
        out.push(`<h2>${esc(t('tbl_last'))}</h2><p class="big">${esc(L.text)}</p>`,
            `<table><tr><th>${esc(t('tbl_word'))}</th>`,
            labels.map(l => `<th>${esc(f('tbl_times', {label: l}))}</th>`).join(''), '</tr>');
        words.forEach(x => {
            const counts = labels.map(l => md.counts[l][x.w] || 0);
            const max = Math.max.apply(null, counts);
            out.push(`<tr><td>${esc(x.w)}${x.n > 1 ? ` ×${x.n}` : ''}</td>`,
                counts.map(c => `<td class="n${c === max && c > 0 ? ' best' : ''}">${c}</td>`).join(''), '</tr>');
        });
        out.push(`<tr><th>${esc(t('tbl_prob'))}</th>`,
            labels.map(l => `<td class="n${l === R.label ? ' best' : ''}"><b>${r4(R.probs[l])}</b></td>`).join(''),
            '</tr></table>');
        if (R.unknown.length) {
            out.push(`<p class="note">${esc(f('tbl_unknown', {w: R.unknown.join('、')}))}</p>`);
        }
        out.push(`<p class="big">${esc(f('tbl_result', {label: R.label}))}</p>`);
    }

    // 交叉驗證
    const cv = m.cv;
    if (cv && cv.n) {
        out.push(`<h2>${esc(f('tbl_cv', {c: cv.correct, n: cv.n, a: r4(cv.accuracy)}))}</h2>`,
            `<p class="note">${esc(t('tbl_cvNote'))}</p>`);
        // 混淆矩陣：列＝實際類別、欄＝猜的類別
        out.push(`<table><tr><th>${esc(t('tbl_label'))} \\ ${esc(t('tbl_guess'))}</th>`,
            labels.map(l => `<th>${esc(l)}</th>`).join(''), '</tr>');
        labels.forEach(a => {
            out.push(`<tr><th>${esc(a)}</th>`, labels.map(g => {
                const c = cv.rows.filter(r => core.sameLabel(r.label, a) && core.sameLabel(r.guess, g)).length;
                return `<td class="n${a === g ? ' best' : ''}">${c}</td>`;
            }).join(''), '</tr>');
        });
        out.push('</table>');
    }

    // 訓練句子
    out.push(`<h2>${esc(t('tbl_data'))}</h2><table><tr><th>${esc(t('tbl_no'))}</th><th>${esc(t('tbl_text'))}</th>`,
        `<th>${esc(t('tbl_label'))}</th>`, cv && cv.n ? `<th>${esc(t('tbl_guess'))}</th>` : '', '</tr>');
    const rows = cv && cv.n ? cv.rows : m.data.map(d => ({text: d.text, label: d.label, ok: true}));
    rows.forEach((d, i) => {
        out.push(`<tr${d.ok ? '' : ' class="bad"'}><td class="n">${i + 1}</td><td>${esc(d.text)}</td>`,
            `<td class="n">${esc(d.label)}</td>`,
            cv && cv.n ? `<td class="n">${esc(d.guess)}${d.ok ? '' : ' ✗'}</td>` : '', '</tr>');
    });
    if (!rows.length) out.push(`<tr><td colspan="4">${esc(t('tbl_none'))}</td></tr>`);
    out.push('</table>');

    // 所有的詞：每個詞在各類別出現幾次，次數最多的類別標色（每類一樣多時不標）
    if (labels.length && md.vocab.length) {
        const words = core.allWords(md);
        out.push(`<h2>${esc(f('tbl_allWords', {v: words.length}))}</h2>`,
            `<p class="note">${esc(t('tbl_allWordsNote'))}</p>`);
        if (words.length > MAX_WORDS) out.push(`<p class="note">${esc(f('tbl_allWordsMax', {n: MAX_WORDS}))}</p>`);
        const known = {};
        words.forEach(x => {
            known[`w:${x.word}`] = true;
        });
        const unused = m.settings.keywords.filter(k => !known[`w:#${k.name}`]).map(k => `#${k.name}`);
        if (unused.length) out.push(`<p class="note">${esc(f('tbl_unusedKw', {w: unused.join('、')}))}</p>`);
        out.push(`<div class="scroll"><table><tr><th>${esc(t('tbl_word'))}</th>`,
            labels.map(l => `<th>${esc(f('tbl_times', {label: l}))}</th>`).join(''), `<th>${esc(t('tbl_total'))}</th></tr>`);
        words.slice(0, MAX_WORDS).forEach(x => {
            const max = Math.max.apply(null, x.counts);
            const same = Math.min.apply(null, x.counts) === max;
            out.push(`<tr><td>${esc(x.word)}</td>`,
                x.counts.map(c => `<td class="n${c === max && !same ? ' best' : ''}">${c}</td>`).join(''),
                `<td class="n">${x.total}</td></tr>`);
        });
        out.push('</table></div>');
    }
    out.push('</main></body></html>');
    return out.join('');
};

module.exports = {html, esc};
