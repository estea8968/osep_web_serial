// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 散布圖視窗：產生一頁 HTML（SVG），在新視窗或本頁浮動視窗顯示
 * m = {t(key), f(key, params), hasData, cur: {x, y, points: [{row, x, y}], skipped, total} 或 null,
 *      rows: 原始資料, nameCol: 名字欄（第一個非數字欄，可為 null）,
 *      model: {x, y, fit} 或 null（和目前設定一致時才有）, summary: {formula, r, corr, mae} 或 null,
 *      errorLines: boolean, myLine: {slope, intercept, mae} 或 null, problem: 提示文字}
 */
'use strict';

const core = require('./lr-core');

const esc = s => String(s === undefined || s === null ? '' : s)
    .replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

const COLOR = {
    point: '#7B4FD6',
    line: '#D6336C',
    myLine: '#2B8A3E',
    above: '#F08C00',
    below: '#1C7ED6',
    grid: '#E4DDF5',
    axis: '#4E2C99'
};

const CSS = [
    'body{margin:0;font-family:"Microsoft JhengHei","PingFang TC","Noto Sans TC",Helvetica,Arial,sans-serif;',
    'background:#F4F0FC;color:#241B45;}',
    'header{background:linear-gradient(120deg,#2E1A78,#8A2BE2);color:#fff;padding:14px 20px;font-size:20px;',
    'font-weight:700;}',
    'main{padding:12px 20px 24px;}',
    'h2{font-size:16px;margin:18px 0 6px;color:#4E2C99;}',
    'p.note{margin:6px 0;font-size:14px;color:#4A4270;}',
    'p.warn{margin:6px 0;padding:6px 10px;background:#FFE8E8;color:#B02A30;border-radius:6px;font-size:14px;}',
    '.plot{background:#fff;border-radius:10px;padding:6px;box-shadow:0 1px 4px rgba(60,30,120,.12);}',
    'svg{display:block;width:100%;height:auto;}',
    'svg .pt{cursor:pointer;}svg .pt:hover{stroke:#241B45;stroke-width:2.5;}',
    'table{border-collapse:collapse;width:100%;background:#fff;font-size:14px;}',
    'th,td{border:1px solid #DCD2F2;padding:5px 8px;text-align:left;}',
    'th{background:#ECE5FA;color:#3D2380;white-space:nowrap;}',
    'td.n{text-align:right;white-space:nowrap;}',
    'tr.skip td{color:#9A93B5;}',
    'td.up{color:#C26D00;font-weight:700;}td.down{color:#1864AB;font-weight:700;}',
    '#tip{position:fixed;display:none;pointer-events:none;background:#241B45;color:#fff;font-size:13px;',
    'padding:6px 9px;border-radius:6px;white-space:pre;z-index:9;box-shadow:0 2px 8px rgba(0,0,0,.3);}'
].join('');

// 滑鼠移到點上顯示數值
const SCRIPT = [
    '(function(){var tip=document.getElementById("tip");',
    'document.querySelectorAll(".pt").forEach(function(c){',
    'c.addEventListener("mousemove",function(e){tip.textContent=c.getAttribute("data-tip");',
    'tip.style.display="block";var x=e.clientX+14,y=e.clientY+14;',
    'if(x+tip.offsetWidth>window.innerWidth-4)x=e.clientX-tip.offsetWidth-10;',
    'if(y+tip.offsetHeight>window.innerHeight-4)y=e.clientY-tip.offsetHeight-10;',
    'tip.style.left=x+"px";tip.style.top=y+"px";});',
    'c.addEventListener("mouseleave",function(){tip.style.display="none";});});})();'
].join('');

/** 好看的刻度：約 n 個 */
function niceTicks (lo, hi, n) {
    const span = hi - lo;
    const raw = span / Math.max(1, n);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const steps = [1, 2, 2.5, 5, 10];
    let step = mag * 10;
    for (let i = 0; i < steps.length; i++) {
        if (mag * steps[i] >= raw) {
            step = mag * steps[i];
            break;
        }
    }
    const ticks = [];
    const start = Math.ceil((lo / step) - 1e-9) * step;
    for (let v = start; v <= hi + (step * 1e-9); v += step) ticks.push(Math.round(v / step) * step);
    return {ticks, step};
}

const fmtTick = (v, step) => {
    const d = step >= 1 ? 0 : Math.min(4, Math.ceil(-Math.log10(step) - 1e-9));
    const s = v.toFixed(d);
    return s.indexOf('-') === 0 ? `−${s.slice(1)}` : s;
};

/** 範圍：最小值到最大值，兩邊各留約 10%（值都一樣時 ±1） */
function range (vals) {
    let lo = Math.min.apply(null, vals);
    let hi = Math.max.apply(null, vals);
    if (hi - lo < 1e-12) {
        const d = Math.max(1, Math.abs(lo) * 0.1);
        return [lo - d, hi + d];
    }
    const pad = (hi - lo) * 0.1;
    lo -= pad;
    hi += pad;
    return [lo, hi];
}

function svgPlot (m) {
    const t = m.t;
    const f = m.f;
    const cur = m.cur;
    const pts = cur.points;
    const W = 680;
    const H = 460;
    const L = 78;
    const R = 20;
    const T = 36;
    const B = 62;
    const [x0, x1] = range(pts.map(p => p.x));
    const [y0, y1] = range(pts.map(p => p.y));
    const px = x => L + ((x - x0) / (x1 - x0) * (W - L - R));
    const py = y => H - B - ((y - y0) / (y1 - y0) * (H - T - B));
    const r2 = v => Math.round(v * 10) / 10;
    const out = [];
    out.push(`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-size="13">`,
        `<defs><clipPath id="area"><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"/></clipPath></defs>`,
        `<rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="#FCFAFF"/>`);
    // 格線與刻度
    const xt = niceTicks(x0, x1, 7);
    xt.ticks.forEach(v => {
        const X = r2(px(v));
        out.push(`<line x1="${X}" y1="${T}" x2="${X}" y2="${H - B}" stroke="${COLOR.grid}"/>`,
            `<text x="${X}" y="${H - B + 18}" text-anchor="middle" fill="#4A4270">${esc(fmtTick(v, xt.step))}</text>`);
    });
    const yt = niceTicks(y0, y1, 6);
    yt.ticks.forEach(v => {
        const Y = r2(py(v));
        out.push(`<line x1="${L}" y1="${Y}" x2="${W - R}" y2="${Y}" stroke="${COLOR.grid}"/>`,
            `<text x="${L - 8}" y="${Y + 4}" text-anchor="end" fill="#4A4270">${esc(fmtTick(v, yt.step))}</text>`);
    });
    out.push(`<path d="M${L} ${T} V${H - B} H${W - R}" stroke="${COLOR.axis}" stroke-width="1.6" fill="none"/>`,
        `<text x="${(L + W - R) / 2}" y="${H - 18}" text-anchor="middle" font-size="15" font-weight="700" ` +
        `fill="${COLOR.axis}">${esc(cur.x)}</text>`,
        `<text transform="translate(20 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle" font-size="15" ` +
        `font-weight="700" fill="${COLOR.axis}">${esc(cur.y)}</text>`);
    out.push('<g clip-path="url(#area)">');
    const model = m.model;
    const fit = model ? model.fit : null;
    const xmin = Math.min.apply(null, pts.map(p => p.x));
    const xmax = Math.max.apply(null, pts.map(p => p.x));
    // 誤差線
    if (fit && m.errorLines) {
        pts.forEach(p => {
            const e = p.y - core.predict(fit, p.x);
            const c = e > 1e-9 ? COLOR.above : (e < -1e-9 ? COLOR.below : '#999');
            out.push(`<line x1="${r2(px(p.x))}" y1="${r2(py(p.y))}" x2="${r2(px(p.x))}" ` +
                `y2="${r2(py(core.predict(fit, p.x)))}" stroke="${c}" stroke-width="2" stroke-dasharray="4 3"/>`);
        });
    }
    // 我的直線（畫滿整個圖）
    if (m.myLine) {
        const ml = m.myLine;
        out.push(`<line x1="${r2(px(x0))}" y1="${r2(py(core.predict(ml, x0)))}" x2="${r2(px(x1))}" ` +
            `y2="${r2(py(core.predict(ml, x1)))}" stroke="${COLOR.myLine}" stroke-width="2.5" stroke-dasharray="8 5"/>`);
    }
    // 迴歸線（自變數最小值到最大值）
    if (fit) {
        out.push(`<line x1="${r2(px(xmin))}" y1="${r2(py(core.predict(fit, xmin)))}" x2="${r2(px(xmax))}" ` +
            `y2="${r2(py(core.predict(fit, xmax)))}" stroke="${COLOR.line}" stroke-width="3" stroke-linecap="round"/>`);
    }
    out.push('</g>');
    // 點
    pts.forEach(p => {
        let c = COLOR.point;
        const lines = [];
        const name = m.nameCol && m.rows[p.row - 1] ? m.rows[p.row - 1][m.nameCol] : '';
        lines.push(f('plot_row', {n: p.row}) + (name ? `  ${name}` : ''));
        lines.push(`${cur.x}: ${p.x}`);
        lines.push(`${cur.y}: ${p.y}`);
        if (fit) {
            const pred = core.predict(fit, p.x);
            const e = p.y - pred;
            lines.push(`${t('plot_pred')}: ${core.fmtNum(pred)}`);
            lines.push(`${t('plot_err')}: ${core.fmtNum(e)}`);
            if (m.errorLines) c = e > 1e-9 ? COLOR.above : (e < -1e-9 ? COLOR.below : '#999');
        }
        out.push(`<circle class="pt" cx="${r2(px(p.x))}" cy="${r2(py(p.y))}" r="6" fill="${c}" ` +
            `stroke="#fff" stroke-width="1.5" data-tip="${esc(lines.join('\n'))}"/>`);
    });
    // 圖例
    const legend = [[COLOR.point, t('plot_points'), 'dot']];
    if (fit && m.errorLines) {
        legend[0] = [COLOR.above, t('plot_above'), 'dot'];
        legend.push([COLOR.below, t('plot_below'), 'dot']);
    }
    if (fit) legend.push([COLOR.line, t('plot_line'), 'line']);
    if (m.myLine) legend.push([COLOR.myLine, t('plot_myLine'), 'dash']);
    // 圖例放在圖的上方一列（不蓋住資料點）
    const textW = str => str.split('').reduce((w, ch) => w + (ch.charCodeAt(0) > 255 ? 13 : 7.5), 0);
    let lx = L;
    legend.forEach(g => {
        const y = 16;
        if (g[2] === 'dot') out.push(`<circle cx="${lx + 8}" cy="${y}" r="5.5" fill="${g[0]}"/>`);
        else {
            out.push(`<line x1="${lx}" y1="${y}" x2="${lx + 20}" y2="${y}" stroke="${g[0]}" stroke-width="3"` +
                `${g[2] === 'dash' ? ' stroke-dasharray="6 3"' : ''}/>`);
        }
        out.push(`<text x="${lx + 26}" y="${y + 4}" fill="#241B45">${esc(g[1])}</text>`);
        lx += 26 + textW(g[1]) + 22;
    });
    out.push('</svg>');
    return out.join('');
}

const html = m => {
    const t = m.t;
    const f = m.f;
    const out = [];
    out.push(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(t('plot_title'))}</title>`,
        `<style>${CSS}</style></head><body><header>${esc(t('plot_title'))}</header><main>`);
    if (!m.hasData) {
        out.push(`<p class="note">${esc(t('plot_noData'))}</p></main></body></html>`);
        return out.join('');
    }
    if (m.problem) out.push(`<p class="warn">${esc(m.problem)}</p>`);
    const cur = m.cur;
    if (cur && cur.points.length) {
        out.push(`<div class="plot">${svgPlot(m)}</div>`);
        if (!m.model && !m.problem) out.push(`<p class="note">${esc(t('plot_notTrained'))}</p>`);
    }
    // 結果
    if (m.summary || m.myLine) {
        out.push(`<h2>${esc(t('plot_summary'))}</h2><table>`);
        if (m.summary) {
            const s = m.summary;
            out.push(`<tr><th>${esc(t('formula'))}</th><td>${esc(s.formula)}</td></tr>`,
                `<tr><th>${esc(t('correlation'))}</th><td>${esc(typeof s.r === 'number' ? core.fmtNum(s.r) : s.r)}` +
                `${s.corr ? `（${esc(s.corr)}）` : ''}</td></tr>`,
                `<tr><th>${esc(t('meanError'))}</th><td>${esc(core.fmtNum(s.mae))}</td></tr>`);
        }
        if (m.myLine) {
            out.push(`<tr><th>${esc(t('plot_myLine'))}</th><td>${esc(f('plot_myLineSet',
                {a: core.fmtNum(m.myLine.slope, 4), b: core.fmtNum(m.myLine.intercept)}))}</td></tr>`,
            `<tr><th>${esc(t('myLineError'))}</th><td>${esc(core.fmtNum(m.myLine.mae))}</td></tr>`);
        }
        out.push('</table>');
    }
    // 資料表
    if (cur) {
        const fit = m.model ? m.model.fit : null;
        const byRow = {};
        cur.points.forEach(p => {
            byRow[p.row] = p;
        });
        out.push(`<h2>${esc(t('plot_data'))}</h2><table><tr><th>${esc(t('plot_no'))}</th>`);
        if (m.nameCol) out.push(`<th>${esc(m.nameCol)}</th>`);
        out.push(`<th>${esc(cur.x)}</th><th>${esc(cur.y)}</th>`);
        if (fit) out.push(`<th>${esc(t('plot_pred'))}</th><th>${esc(t('plot_err'))}</th>`);
        out.push('</tr>');
        m.rows.forEach((r, i) => {
            const p = byRow[i + 1];
            out.push(`<tr${p ? '' : ' class="skip"'}><td class="n">${i + 1}</td>`);
            if (m.nameCol) out.push(`<td>${esc(r[m.nameCol])}</td>`);
            out.push(`<td class="n">${esc(r[cur.x])}</td><td class="n">${esc(r[cur.y])}</td>`);
            if (fit) {
                if (p) {
                    const pred = core.predict(fit, p.x);
                    const e = p.y - pred;
                    const cls = e > 1e-9 ? 'up' : (e < -1e-9 ? 'down' : 'n');
                    out.push(`<td class="n">${esc(core.fmtNum(pred))}</td>` +
                        `<td class="n ${cls}">${esc(core.fmtNum(e))}</td>`);
                } else {
                    out.push(`<td colspan="2">${esc(t('plot_skippedRow'))}</td>`);
                }
            }
            out.push('</tr>');
        });
        out.push('</table>');
    }
    out.push(`</main><div id="tip"></div><script>${SCRIPT}</script></body></html>`);
    return out.join('');
};

module.exports = {html, niceTicks};
