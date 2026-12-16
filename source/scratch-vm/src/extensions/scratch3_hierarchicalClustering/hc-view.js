// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 樹狀圖視窗：產生一頁 HTML（SVG），在新視窗或本頁浮動視窗顯示
 * m = {t(key), f(key, params), hasData, n: 資料筆數, problem: 提示文字, settings: 設定文字,
 *      features: 用來計算的欄位 或 null,
 *      model: {labels, tree: {n, merges, order}, cut: {k, groups, of, height} 或 null,
 *              colors: {column, values} 或 null} 或 null}
 * - 線段高度 = 合併時的距離；葉子在下面，由左到右依 tree.order
 * - 切群後：每一群的線用不同顏色，畫紅色切線，名稱下面標「第 N 群」
 * - 名稱上色：依某個欄位（例：課本分類）的值替名稱上色，附圖例
 */
'use strict';

const core = require('./hc-core');

const esc = s => String(s === undefined || s === null ? '' : s)
    .replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

// 群的顏色
const GROUP_COLORS = ['#E8590C', '#1C7ED6', '#2B8A3E', '#AE3EC9', '#F59F00', '#0C8599', '#D6336C',
    '#5C7CFA', '#66A80F', '#9C36B5', '#C92A2A', '#1864AB'];
// 名稱上色用的顏色（和群的顏色錯開）
const NAME_COLORS = ['#C2255C', '#1971C2', '#2F9E44', '#E67700', '#7048E8', '#0B7285', '#A61E4D',
    '#5F3DC4', '#087F5B', '#D9480F', '#364FC7', '#862E9C'];
const GRAY = '#6B5FA0';

const CSS = [
    'body{margin:0;font-family:"Microsoft JhengHei","PingFang TC","Noto Sans TC",Helvetica,Arial,sans-serif;',
    'background:#F4F0FC;color:#241B45;}',
    'header{background:linear-gradient(120deg,#2E1A78,#8A2BE2);color:#fff;padding:14px 20px;font-size:20px;',
    'font-weight:700;}',
    'main{padding:12px 20px 24px;}',
    'h2{font-size:16px;margin:18px 0 6px;color:#4E2C99;}',
    'p.note{margin:6px 0;font-size:14px;color:#4A4270;}',
    'p.set{margin:6px 0;font-size:15px;font-weight:700;color:#3D2380;}',
    'p.warn{margin:6px 0;padding:6px 10px;background:#FFE8E8;color:#B02A30;border-radius:6px;font-size:14px;}',
    '.plot{background:#fff;border-radius:10px;padding:6px;box-shadow:0 1px 4px rgba(60,30,120,.12);overflow-x:auto;}',
    'svg{display:block;}',
    'svg .bar{cursor:help;}svg .bar:hover{stroke-width:5;}',
    '.legend{display:flex;flex-wrap:wrap;gap:6px 14px;margin:8px 4px 0;font-size:14px;}',
    '.legend span.sw{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;',
    'vertical-align:-1px;}',
    'table{border-collapse:collapse;width:100%;background:#fff;font-size:14px;}',
    'th,td{border:1px solid #DCD2F2;padding:5px 8px;text-align:left;vertical-align:top;}',
    'th{background:#ECE5FA;color:#3D2380;white-space:nowrap;}',
    'td.n{text-align:right;white-space:nowrap;}'
].join('');

/** 好看的刻度間隔 */
/** 粗略估計文字寬度（中文字算一個字寬，其他算 0.62） */
function textWidth (s, size) {
    return Array.from(String(s)).reduce((w, ch) => w + (ch.charCodeAt(0) > 0x2E80 ? 1 : 0.62), 0) * size;
}

function niceStep (max, count) {
    const raw = max / count;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const f = raw / p;
    let s = 10;
    if (f <= 1) s = 1;
    else if (f <= 2) s = 2;
    else if (f <= 2.5) s = 2.5;
    else if (f <= 5) s = 5;
    return s * p;
}

/** 一群資料的名稱，太多時只列前幾個 */
function namesOf (labels, members, sep) {
    const shown = members.slice(0, 6).map(i => labels[i]);
    return shown.join(sep) + (members.length > 6 ? `${sep}…（${members.length}）` : '');
}

function dendrogram (m) {
    const {t, f} = m;
    const model = m.model;
    const labels = model.labels;
    const tree = model.tree;
    const n = tree.n;
    const cut = model.cut;
    const sep = t('list_sep');

    // 名稱上色
    let nameColor = () => '#241B45';
    let legend = '';
    if (model.colors) {
        const cats = [];
        model.colors.values.forEach(v => {
            if (cats.indexOf(v) < 0) cats.push(v);
        });
        nameColor = i => NAME_COLORS[cats.indexOf(model.colors.values[i]) % NAME_COLORS.length];
        legend = `<div class="legend"><b>${esc(f('view_colorBy', {v: model.colors.column}))}</b>${
            cats.map((c, k) => `<span><span class="sw" style="background:${NAME_COLORS[k % NAME_COLORS.length]}">` +
                `</span>${esc(c === '' ? '（ ）' : c)}</span>`).join('')}</div>`;
    }

    // 版面
    const maxLen = Math.max.apply(null, labels.map(s => String(s).length));
    const spacing = Math.max(34, Math.min(84, Math.floor(880 / Math.max(n, 1))));
    const rotate = maxLen * 14 + 8 > spacing;
    const left = 64;
    const top = 30;
    const plotH = 340;
    const nameH = rotate ? Math.min(150, maxLen * 11 + 20) : 30;
    const bandH = cut ? 30 : 0;
    const cutText = cut ? f('view_cut', {k: cut.k}) : '';
    const right = Math.max(90, Math.ceil(textWidth(cutText, 13)) + 30); // 右邊留給切線的文字
    const W = left + n * spacing + right;
    const lineEnd = W - right + 20;
    const H = top + plotH + 12 + nameH + bandH + 8;
    const root = tree.merges.length ? tree.merges[tree.merges.length - 1].dist : 0;
    let maxH = Math.max(root, cut ? cut.height : 0);
    if (maxH <= 0) maxH = 1;
    const step = niceStep(maxH, 5);
    const top0 = Math.ceil(maxH / step - 1e-9) * step;
    const y = h => top + plotH * (1 - h / top0);
    const base = y(0);

    // 節點位置與顏色
    const pos = {};
    tree.order.forEach((leaf, k) => {
        pos[leaf] = {x: left + (k + 0.5) * spacing, h: 0};
    });
    const kept = cut ? n - cut.k : tree.merges.length;
    const color = {};
    for (let i = 0; i < n; i++) color[i] = cut ? GROUP_COLORS[(cut.of[i] - 1) % GROUP_COLORS.length] : GRAY;
    const parts = [];
    // 刻度
    for (let v = 0; v <= top0 + 1e-9; v += step) {
        const yy = y(v);
        parts.push(`<line x1="${left}" x2="${lineEnd}" y1="${yy}" y2="${yy}" stroke="#ECE5FA"/>`);
        parts.push(`<text x="${left - 8}" y="${yy + 4}" text-anchor="end" font-size="12" fill="#4A4270">` +
            `${core.round2(v)}</text>`);
    }
    parts.push(`<line x1="${left}" x2="${left}" y1="${top - 6}" y2="${base}" stroke="#4E2C99" stroke-width="1.5"/>`);
    parts.push(`<text x="${18}" y="${top + plotH / 2}" font-size="13" fill="#4E2C99" text-anchor="middle" ` +
        `transform="rotate(-90 18 ${top + plotH / 2})">${esc(t('view_axis'))}</text>`);

    tree.merges.forEach((mg, idx) => {
        const a = pos[mg.a];
        const b = pos[mg.b];
        const x = (a.x + b.x) / 2;
        pos[mg.node] = {x, h: mg.dist};
        const c = cut && idx < kept ? color[mg.members[0]] : GRAY;
        color[mg.node] = c;
        const yy = y(mg.dist);
        parts.push(`<line x1="${a.x}" x2="${a.x}" y1="${y(a.h)}" y2="${yy}" stroke="${color[mg.a]}" stroke-width="3"/>`);
        parts.push(`<line x1="${b.x}" x2="${b.x}" y1="${y(b.h)}" y2="${yy}" stroke="${color[mg.b]}" stroke-width="3"/>`);
        const ma = mg.a < n ? [mg.a] : tree.merges[mg.a - n].members;
        const mb = mg.b < n ? [mg.b] : tree.merges[mg.b - n].members;
        const tip = `${idx + 1}. ${namesOf(labels, ma, sep)} ＋ ${namesOf(labels, mb, sep)}\n` +
            `${t('view_dist')} ${core.round2(mg.dist)}`;
        parts.push(`<line class="bar" x1="${a.x}" x2="${b.x}" y1="${yy}" y2="${yy}" stroke="${c}" ` +
            `stroke-width="3" stroke-linecap="square"><title>${esc(tip)}</title></line>`);
    });

    // 葉子
    tree.order.forEach(leaf => {
        const x = pos[leaf].x;
        parts.push(`<circle cx="${x}" cy="${base}" r="3.5" fill="${color[leaf]}"/>`);
        const ty = base + 18;
        const attr = rotate ?
            `text-anchor="end" transform="rotate(-50 ${x + 4} ${ty - 6})" x="${x + 4}" y="${ty - 2}"` :
            `text-anchor="middle" x="${x}" y="${ty}"`;
        parts.push(`<text ${attr} font-size="14" font-weight="700" fill="${nameColor(leaf)}">` +
            `${esc(labels[leaf])}</text>`);
    });

    // 切線與群的標示
    if (cut) {
        const cy = y(cut.height);
        parts.push(`<line x1="${left}" x2="${lineEnd}" y1="${cy}" y2="${cy}" stroke="#E03131" stroke-width="2" ` +
            `stroke-dasharray="8 5"/>`);
        parts.push(`<text x="${lineEnd + 4}" y="${cy + 5}" font-size="13" font-weight="700" fill="#E03131">` +
            `${esc(cutText)}</text>`);
        const by = base + 12 + nameH;
        let k = 0;
        cut.groups.forEach((g, gi) => {
            const x0 = left + k * spacing + 2;
            const w = g.length * spacing - 4;
            const c = GROUP_COLORS[gi % GROUP_COLORS.length];
            parts.push(`<rect x="${x0}" y="${by}" width="${w}" height="22" rx="6" fill="${c}" opacity=".9"/>`);
            const label = w >= 46 ? f('view_group', {i: gi + 1}) : String(gi + 1);
            parts.push(`<text x="${x0 + w / 2}" y="${by + 15.5}" text-anchor="middle" font-size="12.5" ` +
                `font-weight="700" fill="#fff">${esc(label)}</text>`);
            k += g.length;
        });
    }
    return `<div class="plot"><svg style="width:100%;height:auto;min-width:${Math.min(W, 20 * n + 160)}px" ` +
        `viewBox="0 0 ${W} ${H}">${parts.join('')}</svg>` +
        `${legend}</div>`;
}

function tables (m) {
    const {t, f} = m;
    const model = m.model;
    const labels = model.labels;
    const sep = t('list_sep');
    let out = '';
    if (model.cut) {
        out += `<h2>${esc(t('view_groups'))}</h2><table>`;
        model.cut.groups.forEach((g, gi) => {
            const c = GROUP_COLORS[gi % GROUP_COLORS.length];
            out += `<tr><th style="color:${c}">${esc(f('view_group', {i: gi + 1}))}</th>` +
                `<td class="n">${esc(f('view_count', {n: g.length}))}</td>` +
                `<td>${esc(g.map(i => labels[i]).join(sep))}</td></tr>`;
        });
        out += '</table>';
    }
    const tree = model.tree;
    const n = tree.n;
    out += `<h2>${esc(t('view_steps'))}</h2><table><tr><th>${esc(t('view_step'))}</th>` +
        `<th>${esc(t('view_merge'))}</th><th>${esc(t('view_dist'))}</th></tr>`;
    tree.merges.forEach((mg, idx) => {
        const ma = mg.a < n ? [mg.a] : tree.merges[mg.a - n].members;
        const mb = mg.b < n ? [mg.b] : tree.merges[mg.b - n].members;
        out += `<tr><td class="n">${idx + 1}</td><td>【${esc(namesOf(labels, ma, sep))}】 ＋ ` +
            `【${esc(namesOf(labels, mb, sep))}】</td><td class="n">${core.round2(mg.dist)}</td></tr>`;
    });
    return `${out}</table>`;
}

function html (m) {
    const {t, f} = m;
    let body = '';
    if (!m.hasData) {
        body += `<p class="note">${esc(t('view_noData'))}</p>`;
        if (m.problem) body += `<p class="warn">${esc(m.problem)}</p>`;
    } else {
        if (m.settings) body += `<p class="set">${esc(m.settings)}</p>`;
        if (m.features) {
            body += `<p class="note">${esc(f('view_features', {k: m.features.length,
                v: m.features.join(t('list_sep'))}))}</p>`;
        }
        if (m.problem) body += `<p class="warn">${esc(m.problem)}</p>`;
        if (m.n > 30) body += `<p class="note">${esc(f('view_crowded', {n: m.n}))}</p>`;
        if (m.model) {
            body += dendrogram(m);
            body += `<p class="note">${esc(t('view_note'))}</p>`;
            body += tables(m);
        }
    }
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(t('view_title'))}</title>` +
        `<style>${CSS}</style></head><body><header>${esc(t('view_title'))}</header><main>${body}</main>` +
        '</body></html>';
}

module.exports = {html, niceStep};
