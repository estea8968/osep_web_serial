// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 從擴充功能說明網站的資料（plugin-docs/plugins/<id>.js）產生 ../ext-blocks.js：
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
OSEP.P.forEach(p => {
    const color = (p.color && p.color.primary) || '#0FBD8C';
    p.groups.forEach(g => (g.blocks || []).forEach(b => {
        if (!SHAPE[b.type] || !b.text) return;
        const parts = [];
        b.text.split(/(\[[A-Za-z_][A-Za-z0-9_]*\])/).forEach(s => {
            const m = s.match(/^\[([A-Za-z_][A-Za-z0-9_]*)\]$/);
            if (m && b.args && b.args[m[1]]) parts.push(arg(b.args[m[1]]));
            else if (s.trim()) parts.push(s.replace(/\s+/g, ' ').trim());
        });
        const key = JSON.stringify(parts);
        if (seen[key]) return; // 新舊版同名擴充功能的同一塊積木只留一筆
        seen[key] = 1;
        blocks.push({c: color, s: SHAPE[b.type], p: parts});
    }));
});

const out = '// Copyright (c) 2026 Andrew Yang\n// SPDX-License-Identifier: BSD-3-Clause\n' +
    '// 由 tools/make-ext-blocks.js 從 plugin-docs 產生，不要手改\n' +
    'window.OSEP_EXT_BLOCKS = ' + JSON.stringify(blocks) + ';\n';
fs.writeFileSync(OUT, out);
console.log('寫入 ' + blocks.length + ' 塊積木到 ' + OUT);
