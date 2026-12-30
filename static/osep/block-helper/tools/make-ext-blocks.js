// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 從擴充功能說明網站的資料（plugin-docs/plugins/<id>.js）和 ext-blockinfo.json（沒有說明頁的擴充功能）產生 ../ext-blocks.js：
 * 每塊擴充功能積木的文字、形狀、顏色、參數種類與預設值。
 * 積木小幫手畫積木圖時用它把擴充功能的積木畫成原版的顏色和形狀（選單有下拉箭頭、漏寫的參數補預設值）。
 * 擴充功能的積木有改時重跑：
 *   node static/osep/block-helper/tools/make-ext-blocks.js
 */
'use strict';
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..', '..', '..', '..');
const DOCS = path.join(REPO, 'plugin-docs');
const OUT = path.resolve(__dirname, '..', 'ext-blocks.js');
const SHAPE = {command: 'stack', reporter: 'reporter', boolean: 'boolean', hat: 'hat'};

global.window = global;
global.OSEP = {P: [], addPlugin(p) { this.P.push(p); }, addText() {}};
require(path.join(DOCS, 'plugins', 'list.js'));
global.OSEP_PLUGIN_LIST.forEach(id => require(path.join(DOCS, 'plugins', id + '.js')));

/** 參數：k = 輸入框形狀（scratchblocks 的 string／number／dropdown／number-dropdown／boolean），v = 預設值（選單顯示的文字） */
function arg(a) {
    if (!a) return {k: 'string', v: ''};
    if (a.type === 'menu') {
        const i = a.values ? a.values.indexOf(a.value) : -1;
        const v = i >= 0 && a.options ? a.options[i] : a.value;
        return {k: a.acceptReporters ? 'number-dropdown' : 'dropdown', v: v === undefined ? '' : String(v)};
    }
    if (a.type === 'number') return {k: 'number', v: a.value === undefined ? '' : String(a.value)};
    if (a.type === 'boolean') return {k: 'boolean', v: ''};
    return {k: 'string', v: a.value === undefined ? '' : String(a.value)};
}

const blocks = [];
const seen = {};
/** 文字、形狀、顏色、參數都一樣的只留一筆，x 記下有哪些擴充功能（同一段程式用到同一個擴充功能時優先） */
function add(id, color, shape, parts) {
    const key = JSON.stringify([parts, shape, color]);
    if (seen[key]) {
        if (seen[key].x.indexOf(id) < 0) seen[key].x.push(id);
        return;
    }
    seen[key] = {x: [id], c: color, s: shape, p: parts};
    blocks.push(seen[key]);
}
/** 積木文字拆成「文字」和「參數」 */
function split(text, toArg) {
    const parts = [];
    text.split(/(\[[A-Za-z_][A-Za-z0-9_]*\])/).forEach(s => {
        const m = s.match(/^\[([A-Za-z_][A-Za-z0-9_]*)\]$/);
        const a = m && toArg(m[1]);
        if (a) parts.push(a);
        else if (s.trim()) parts.push(s.replace(/\s+/g, ' ').trim());
    });
    return parts;
}
// 沒有說明頁（或說明頁還沒寫好）的擴充功能：從 OSEP 新版的 VM（zh-tw）讀出來的積木定義
const INFO = JSON.parse(fs.readFileSync(path.join(__dirname, 'ext-blockinfo.json'), 'utf8'));
OSEP.P.forEach(p => {
    if (INFO.some(x => x.id === p.id)) return; // 以 ext-blockinfo.json 為準
    const color = (p.color && p.color.primary) || '#0FBD8C';
    p.groups.forEach(g => (g.blocks || []).forEach(b => {
        if (!SHAPE[b.type] || !b.text) return;
        add(p.id, color, SHAPE[b.type], split([].concat(b.text).join(''), k => b.args && b.args[k] && arg(b.args[k])));
    }));
});

const SHAPE2 = {command: 'stack', reporter: 'reporter', Boolean: 'boolean', hat: 'hat'};
function arg2(a) {
    if (!a) return null;
    if (a.menu) {
        const o = (a.opts || []).find(x => String(x[1]) === String(a.def));
        return {k: a.acc ? 'number-dropdown' : 'dropdown', v: String(o ? o[0] : a.def === undefined ? '' : a.def)};
    }
    if (a.type === 'number' || a.type === 'angle' || a.type === 'note') return {k: 'number', v: a.def === undefined ? '' : String(a.def)};
    if (a.type === 'Boolean') return {k: 'boolean', v: ''};
    if (a.type === 'matrix' || a.type === 'color') return {k: 'string', v: ''};
    return {k: 'string', v: a.def === undefined ? '' : String(a.def)};
}
INFO.forEach(x => {
    x.blocks.forEach(b => {
        if (b.sep || b.hide || !SHAPE2[b.t]) return;
        add(x.id, x.color, SHAPE2[b.t], split(b.text, k => arg2(b.args && b.args[k])));
    });
});

const out = '// Copyright (c) 2026 Andrew Yang\n// SPDX-License-Identifier: BSD-3-Clause\n' +
    '// 由 tools/make-ext-blocks.js 從 plugin-docs 和 ext-blockinfo.json 產生，不要手改\n' +
    'window.OSEP_EXT_BLOCKS = ' + JSON.stringify(blocks) + ';\n';
fs.writeFileSync(OUT, out);
console.log('寫入 ' + blocks.length + ' 塊積木到 ' + OUT);
