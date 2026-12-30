// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * OSEP 積木小幫手：OSEP Scratch 頁面上的漂浮對話視窗（不是擴充功能）。
 * 右下角一個小圓鈕，點開是可拖曳、可縮放的對話框，學生可以隨時問 Scratch 3 積木的用法。
 * 問題送到 GAS 中繼（scratch-kb/gas/Code.gs），由中繼呼叫 Vertex AI Search，回傳「回答＋出處＋對話編號」。
 * 網頁上沒有任何金鑰；中繼網址不是金鑰。
 * 刻意不用 async/await、箭頭函式等新語法，舊瀏覽器也能跑。
 */
(function () {
    'use strict';
    if (window.__osepBlockHelper) return;
    window.__osepBlockHelper = true;

    var RELAY_URL = window.OSEP_BLOCK_HELPER_URL ||
        'https://script.google.com/macros/s/AKfycbxHTco1o17HtznqxdrWHNAklM5XHgg7npVGt2pulLg3ALxY8jncVegbGQWZdgR_juh6Zw/exec';
    // 積木圖用 scratchblocks（MIT，放在 vendor/），第一次需要時才載入
    var SELF_SRC = (document.currentScript && document.currentScript.src) || '';
    var VENDOR = SELF_SRC ? SELF_SRC.replace(/[^/]*$/, '') + 'vendor/' : '';
    var MAX_CHARS = 200;
    var STORE_KEY = 'osepBlockHelper.v1';
    var EXAMPLES = ['怎麼讓角色跟著滑鼠走？', '重複無限次和重複直到有什麼不同？', '分身是什麼？', 'Arduino 怎麼讓 LED 閃爍？'];

    var CSS = [
        '.obh-root,.obh-root *{box-sizing:border-box;font-family:"Helvetica Neue",Helvetica,Arial,"Noto Sans TC","Microsoft JhengHei",sans-serif}',
        '.obh-launcher{position:fixed;z-index:1000;width:52px;height:52px;border-radius:50%;border:none;cursor:grab;',
        'background:linear-gradient(135deg,#855cd6,#4c97ff);color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.28);',
        'display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;padding:0}',
        '.obh-launcher:hover{filter:brightness(1.08)}',
        '.obh-launcher:active{cursor:grabbing}',
        '.obh-launcher svg{width:28px;height:28px;pointer-events:none}',
        '.obh-launcher .obh-tip{position:absolute;right:58px;white-space:nowrap;background:#575e75;color:#fff;font-size:12px;',
        'padding:4px 8px;border-radius:6px;opacity:0;pointer-events:none;transition:opacity .15s}',
        '.obh-launcher:hover .obh-tip{opacity:1}',
        '.obh-panel{position:fixed;z-index:1001;width:360px;height:500px;min-width:280px;min-height:300px;max-width:96vw;max-height:92vh;',
        'background:#fff;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.3);display:flex;flex-direction:column;overflow:hidden;',
        'resize:both;border:1px solid #d9e3f2;font-size:14px;color:#575e75}',
        '.obh-panel.obh-dim{opacity:.55}',
        '.obh-panel.obh-dim:hover{opacity:1}',
        '.obh-head{display:flex;align-items:center;gap:6px;padding:8px 8px 8px 12px;background:linear-gradient(135deg,#855cd6,#4c97ff);',
        'color:#fff;cursor:move;user-select:none;touch-action:none;flex:none}',
        '.obh-title{font-weight:bold;font-size:15px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.obh-hbtn{background:rgba(255,255,255,.18);border:none;color:#fff;border-radius:6px;height:26px;min-width:26px;padding:0 7px;',
        'cursor:pointer;font-size:13px;line-height:26px}',
        '.obh-hbtn:hover{background:rgba(255,255,255,.32)}',
        '.obh-body{flex:1;overflow-y:auto;padding:12px;background:#f9f9fb}',
        '.obh-msg{margin:0 0 10px;display:flex}',
        '.obh-msg.obh-user{justify-content:flex-end}',
        '.obh-bubble{max-width:88%;padding:8px 11px;border-radius:12px;line-height:1.6;word-break:break-word;white-space:normal}',
        '.obh-user .obh-bubble{background:#4c97ff;color:#fff;border-bottom-right-radius:4px;white-space:pre-wrap}',
        '.obh-bot .obh-bubble{background:#fff;border:1px solid #e3e8f2;border-bottom-left-radius:4px}',
        '.obh-bot .obh-bubble.obh-err{background:#fff4e5;border-color:#ffcf99}',
        '.obh-bubble pre{background:#f3eefc;border-left:4px solid #855cd6;border-radius:6px;padding:7px 9px;margin:6px 0;',
        'white-space:pre-wrap;font-family:inherit;font-size:13px;color:#3d3d5c}',
        '.obh-blocks{margin:6px 0;padding:8px;background:#f9f9fb;border:1px solid #e3e8f2;border-radius:8px;overflow-x:auto}',
        '.obh-blocks svg{display:block;max-width:none}',
        '.obh-blocks .sb3-custom-arg{fill:#ff6680;stroke:#ff3355}', // 函式積木的參數；scratchblocks 的 scratch3 樣式漏了，會變黑色
        '.obh-bubble code{background:#f0f0f5;border-radius:4px;padding:0 3px;font-family:inherit}',
        '.obh-bubble .obh-h{font-weight:bold;margin:6px 0 2px;color:#855cd6}',
        '.obh-bubble .obh-li{padding-left:1.1em;text-indent:-1.1em}',
        '.obh-src{margin-top:7px;padding-top:6px;border-top:1px dashed #d9e3f2;font-size:12px}',
        '.obh-src a{color:#4c97ff;text-decoration:none;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.obh-src a:hover{text-decoration:underline}',
        '.obh-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
        '.obh-chip{border:1px solid #c9b6f2;background:#fff;color:#855cd6;border-radius:14px;padding:3px 10px;font-size:12px;cursor:pointer}',
        '.obh-chip:hover{background:#f3eefc}',
        '.obh-typing{color:#8a8fa3;font-style:italic}',
        '.obh-foot{flex:none;border-top:1px solid #e3e8f2;padding:8px;background:#fff}',
        '.obh-row{display:flex;gap:6px;align-items:flex-end}',
        '.obh-input{flex:1;resize:none;border:1px solid #d9e3f2;border-radius:8px;padding:7px 9px;font-size:14px;height:40px;max-height:90px;',
        'outline:none;color:#3d3d5c}',
        '.obh-input:focus{border-color:#4c97ff;box-shadow:0 0 0 2px rgba(76,151,255,.2)}',
        '.obh-send{background:#4c97ff;color:#fff;border:none;border-radius:8px;height:40px;padding:0 14px;font-size:14px;cursor:pointer}',
        '.obh-send:disabled{background:#b8c9e6;cursor:default}',
        '.obh-note{display:flex;justify-content:space-between;font-size:11px;color:#9aa0b4;margin-top:4px}',
        '.obh-note a{color:#9aa0b4}'
    ].join('');

    var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
        'stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" fill="rgba(255,255,255,.15)"/>' +
        '<path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.4v.4"/><circle cx="12" cy="16.3" r=".6" fill="currentColor"/></svg>';

    // ---------- 狀態（位置、大小、是否打開；只存在這台電腦的瀏覽器） ----------
    var state = load();
    var session = '';
    var busy = false;

    function load() {
        try {
            return JSON.parse(window.localStorage.getItem(STORE_KEY)) || {};
        } catch (e) {
            return {};
        }
    }
    function save() {
        try {
            window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
        } catch (e) { /* 私密視窗等情況存不了，沒關係 */ }
    }

    // ---------- 小工具 ----------
    function el(tag, cls, html) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (html !== undefined) e.innerHTML = html;
        return e;
    }
    function esc(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function clamp(v, lo, hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    /** 把回答的 Markdown 轉成簡單的 HTML（先跳脫，再處理程式碼區塊、標題、清單、粗體） */
    function renderMarkdown(md) {
        var parts = String(md || '').split(/```[^\n]*\n?/);
        var out = '';
        for (var i = 0; i < parts.length; i++) {
            if (i % 2 === 1) {
                // 先放文字，renderBlocks() 再換成積木圖（載入失敗就留著文字）
                out += '<pre class="obh-code">' + esc(parts[i].replace(/\n+$/, '')) + '</pre>';
                continue;
            }
            var lines = parts[i].split('\n');
            for (var j = 0; j < lines.length; j++) {
                var line = lines[j];
                if (!line.trim()) continue;
                if (/^\s*(---+|\*\*\*+)\s*$/.test(line)) continue;
                var h = line.match(/^\s*#{1,6}\s+(.*)$/);
                var li = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
                if (h) {
                    out += '<div class="obh-h">' + inline(h[1]) + '</div>';
                } else if (li) {
                    var mark = /^\s*\d/.test(line) ? line.match(/^\s*(\d+)/)[1] + '. ' : '• ';
                    out += '<div class="obh-li">' + mark + inline(li[1]) + '</div>';
                } else {
                    out += '<div>' + inline(line) + '</div>';
                }
            }
        }
        return out;
    }
    function inline(s) {
        return esc(s)
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    }

    // ---------- 積木圖 ----------
    /**
     * 把縮排寫法（知識庫範例、回答裡的程式碼區塊）轉成 scratchblocks 語法：
     * 下一行縮排較深 → 這行是 C 形積木的開頭；縮排退回時補「end」；和「如果」同層的「否則」不結束。
     */
    /** 積木文字裡本來就有的 ( ) < >（「輸出溫度(0真實與1創意)」「當距離 <」）和文字格裡的 JSON，加反斜線才不會被當成輸入格 */
    function escapeText(t) {
        (window.OSEP_EXT_BLOCKS || []).forEach(function (b) {
            b.p.forEach(function (p) {
                if (typeof p !== 'string' || !/\([^()]+\)|[<>]$/.test(p) || t.indexOf(p) < 0) return;
                t = t.replace(p, p.replace(/[()<>]/g, '\\$&'));
            });
        });
        return t
            .replace(/([(\[])(<=|>=|<|>) v([)\]])/g, '$1\\$2 v$3')
            .replace(/\[(\[\{.*?\}\])\]/g, function (m, j) {
                return '[' + j.replace(/[[\]]/g, '\\$&') + ']';
            });
    }
    function toScratchblocks(code) {
        var lines = [];
        String(code).split('\n').forEach(function (raw) {
            var line = raw.replace(/\t/g, '    ').replace(/\s+$/, '');
            var m = line.match(/^(\s*)(?:[-*•]|\d+[.)])\s+(.*)$/); // 模型偶爾加項目符號
            if (m) line = m[1] + m[2];
            if (!line.trim()) return;
            var text = escapeText(line.trim())
                .replace(/^當\s*(綠旗|@greenFlag|🚩|🏁)\s*被點擊時?$/, '當 @greenFlag 被點擊')
                .replace(/^右轉\s*[↻⟳]?\s*/, '右轉 @turnRight ')
                .replace(/^左轉\s*[↺⟲]?\s*/, '左轉 @turnLeft ');
            lines.push({d: line.match(/^\s*/)[0].length, t: text});
        });
        var out = [];
        var stack = [];
        var minD = lines.reduce(function (m, l) {
            return Math.min(m, l.d);
        }, Infinity);
        for (var i = 0; i < lines.length; i++) {
            var cur = lines[i];
            var isElse = /^否則$/.test(cur.t);
            while (stack.length && stack[stack.length - 1] >= cur.d) {
                if (isElse && stack[stack.length - 1] === cur.d) break;
                stack.pop();
                out.push('end');
            }
            // 最外層「當…」開頭的是帽子積木；擴充功能的帽子積木（當 Arduino 開機）scratchblocks 不認得，要標出形狀
            out.push(cur.d === minD && /^當/.test(cur.t) && !/::/.test(cur.t) ? cur.t + ' :: hat' : cur.t);
            var next = lines[i + 1];
            if (!isElse && next && next.d > cur.d) stack.push(cur.d);
        }
        while (stack.length) {
            stack.pop();
            out.push('end');
        }
        return out.join('\n');
    }

    var sbPromise = null;
    function loadScript(src) {
        return new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = src;
            s.onload = resolve;
            s.onerror = reject;
            document.head.appendChild(s);
        });
    }
    function loadScratchblocks() {
        if (!sbPromise) {
            sbPromise = (window.scratchblocks ? Promise.resolve() : loadScript(VENDOR + 'scratchblocks.min.js'))
                .then(function () {
                    return loadScript(VENDOR + 'scratchblocks-zh-tw.js');
                })
                .then(function () {
                    // 擴充功能的積木表（顏色、形狀、選單）；載不到就退回一律畫綠色
                    return window.OSEP_EXT_BLOCKS ? null : loadScript(VENDOR + '../ext-blocks.js').catch(function () {});
                });
            sbPromise.catch(function () {
                sbPromise = null; // 下次再試
            });
        }
        return sbPromise;
    }

    /**
     * scratchblocks 不認得的積木（OSEP 擴充功能的積木）預設畫成紅色「過時積木」。
     * 對照 ext-blocks.js 的積木表：找到就換成原版的顏色、形狀，選單畫成下拉，漏寫的參數補預設值；
     * 找不到就畫成擴充功能的綠色，學生才不會以為寫錯了
     */
    var extTable = null;
    var SB = {};
    var OFFICIAL = /^(music|pen|video|tts|translate|microbit|gdxfor|wedo|ev3|boost|makeymakey)$/; // scratchblocks 內建的官方擴充功能
    var ctx = null; // 這個回答用到的擴充功能 {ids: {擴充功能 id: 1}, vars: {自己建立的變數: 1}}
    function escRe(t) {
        return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    function buildExtTable(sb) {
        if (extTable) return extTable;
        var d = sb.parse('say [a v]').scripts[0].blocks[0];
        SB.Block = d.constructor;
        SB.Label = d.children[0].constructor;
        SB.Input = d.children[1].constructor;
        SB.varInfo = sb.parse('say (zzz)').scripts[0].blocks[0].children[1].info;
        extTable = (window.OSEP_EXT_BLOCKS || []).map(function (b) {
            var lit = 0;
            var re = b.p.map(function (part) {
                if (typeof part === 'string') {
                    var t = part.replace(/[\s()]+/g, ''); // 括號在 scratchblocks 裡是輸入格，比對時不看
                    lit += t.length;
                    return escRe(t);
                }
                return '(\u0001\\d+\u0002|[^\u0001\u0002]*?)';
            }).join('');
            return {b: b, re: new RegExp('^' + re + '$'), lit: lit};
        }).sort(function (x, y) {
            return y.lit - x.lit; // 文字多的先比，避免短的積木搶走
        });
        return extTable;
    }
    function matchExt(node) {
        var kids = [];
        var flat = node.children.map(function (c) {
            if (c.isLabel) return String(c.value).replace(/[\s()]+/g, '');
            if (c.isIcon) return '';
            kids.push(c);
            return '\u0001' + (kids.length - 1) + '\u0002';
        }).join('');
        var plain = kids.length === 0;
        var best = null;
        for (var i = 0; i < extTable.length; i++) {
            if (best && extTable[i].lit < best.lit) break;
            var m = flat.match(extTable[i].re);
            if (!m) continue;
            // 參數格子裡塞的純文字比積木本身的字還多，多半是不相干的積木剛好對上（例如「[欄位] 為 [值]」）
            var loose = m.slice(1).join('').replace(/\u0001\d+\u0002/g, '').length;
            if (loose > extTable[i].lit) continue;
            // 好幾個擴充功能都有文字一樣的積木（連線、距離、腳位…）：選這個回答用到的擴充功能的
            var used = (extTable[i].b.x || []).some(function (id) {
                return ctx && ctx.ids[id];
            });
            if (used) return {e: extTable[i].b, m: m, kids: kids, used: true, plain: plain};
            if (!best) best = {e: extTable[i].b, m: m, kids: kids, plain: plain, lit: extTable[i].lit};
        }
        return best;
    }
    /** (距離)、(溫度) 這種沒有參數的短名稱也可能是學生自己的變數：要確定用到那個擴充功能才當成積木 */
    function isExtVariable(node) {
        var name = node.children.filter(function (c) {
            return c.isLabel;
        }).map(function (c) {
            return c.value;
        }).join('');
        if (ctx && ctx.vars[name]) return false;
        var hit = matchExt(node);
        return !!hit && (hit.used || name.length > 4);
    }
    /** 看整個回答用到哪些擴充功能：出處的文件 ID，加上只有一個擴充功能有的積木 */
    function buildCtx(docs, sources) {
        ctx = {ids: {}, vars: {}};
        (sources || []).forEach(function (s) {
            (window.OSEP_EXT_BLOCKS || []).forEach(function (b) {
                (b.x || []).forEach(function (id) {
                    if (s.id === 'ext_' + id || String(s.id).indexOf('ext_' + id + '_') === 0) ctx.ids[id] = 1;
                });
            });
        });
        function walk(node) {
            if (!node) return;
            if (node.isScript) {
                node.blocks.forEach(walk);
                return;
            }
            if (!node.isBlock) return;
            (node.children || []).forEach(walk);
            if (/^DATA_(SETVARIABLETO|CHANGEVARIABLEBY)$/.test(node.info.id || '')) {
                var v = node.children.filter(function (c) {
                    return c.isInput;
                })[0];
                if (v) ctx.vars[v.value] = 1;
            }
            if (node.info.category === 'obsolete') {
                var hit = matchExt(node);
                if (hit && (hit.e.x || []).length === 1 && hit.lit > 4) ctx.ids[hit.e.x[0]] = 1;
            }
        }
        docs.forEach(function (d) {
            d.scripts.forEach(walk);
        });
    }
    function makeInput(kind, value) {
        if (kind === 'boolean') return new SB.Input('boolean');
        return new SB.Input(kind, value);
    }
    function extBlock(node) {
        var hit = matchExt(node);
        if (!hit) {
            node.info.category = 'extension';
            return node;
        }
        var g = 1;
        var children = [];
        hit.e.p.forEach(function (part) {
            if (typeof part === 'string') {
                children.push(new SB.Label(part));
                return;
            }
            var got = hit.m[g++] || '';
            var ph = got.match(/^\u0001(\d+)\u0002$/);
            if (!ph) {
                children.push(makeInput(part.k, got || part.v)); // 寫成純文字或漏寫：補成輸入框
                return;
            }
            var c = hit.kids[+ph[1]];
            // (臺北市) 這種寫法 scratchblocks 會當成變數；放在選單的位置、或就是預設值時，當成選項文字
            var loneVar = c.isBlock && c.isReporter && c.info.categoryIsDefault &&
                c.children.length === 1 && c.children[0].isLabel;
            if (loneVar && (/dropdown/.test(part.k) || c.children[0].value === part.v)) {
                children.push(makeInput(part.k, c.children[0].value));
            } else if (c.isInput && !c.isInset) children.push(makeInput(part.k, c.value === '' ? part.v : c.value));
            else children.push(fixBlocks(c)); // 放了報告積木、布林積木
        });
        var info = {};
        for (var k in node.info) info[k] = node.info[k];
        info.shape = hit.e.s;
        info.color = hit.e.c;
        info.category = '';
        info.categoryIsDefault = false;
        return new SB.Block(info, children, node.comment);
    }
    function fixBlocks(node) {
        if (!node) return node;
        if (node.isScript) {
            node.blocks = node.blocks.map(fixBlocks);
            return node;
        }
        if (!node.isBlock) return node;
        node.children = (node.children || []).map(fixBlocks);
        if (!node.info || !node.info.categoryIsDefault) return node;
        // scratchblocks 把 (距離)(亮度)(力量) 一律認成樂高等官方擴充功能；沒用到那個擴充功能時是學生的變數，或別的擴充功能的積木
        if (OFFICIAL.test(node.info.category) && node.isReporter && node.children.every(function (c) {
            return c.isLabel || c.isIcon;
        })) {
            var name = node.children.filter(function (c) {
                return c.isLabel;
            }).map(function (c) {
                return c.value;
            }).join(' ');
            if (isExtVariable(node)) return extBlock(node);
            var v = {};
            for (var k in SB.varInfo) v[k] = SB.varInfo[k];
            return new SB.Block(v, [new SB.Label(name)], node.comment);
        }
        if (node.info.category === 'obsolete') return extBlock(node);
        // 沒有參數的擴充功能報告積木（所有偵測到的物件）scratchblocks 會當成變數，對得上積木表才換
        if (node.info.category === 'variables' && isExtVariable(node)) return extBlock(node);
        return node;
    }

    /** 把泡泡裡的程式碼區塊換成積木圖；畫不出來就保留文字 */
    function renderBlocks(container, sources) {
        var pres = container.querySelectorAll('pre.obh-code');
        if (!pres.length || !VENDOR) return;
        loadScratchblocks().then(function () {
            var sb = window.scratchblocks;
            buildExtTable(sb);
            var docs = Array.prototype.map.call(pres, function (pre) {
                try {
                    return sb.parse(toScratchblocks(pre.textContent), {languages: ['zh_tw', 'en']});
                } catch (e) {
                    return null;
                }
            });
            buildCtx(docs.filter(Boolean), sources);
            Array.prototype.forEach.call(pres, function (pre, n) {
                try {
                    var doc = docs[n];
                    doc.scripts.forEach(fixBlocks);
                    var svg = sb.render(doc, {style: 'scratch3', scale: 0.65});
                    var box = el('div', 'obh-blocks');
                    box.appendChild(svg);
                    box.title = pre.textContent; // 滑鼠移上去看得到原文
                    pre.parentNode.replaceChild(box, pre);
                } catch (e) { /* 保留文字 */ }
            });
            scroll();
        }, function () { /* 載入失敗，保留文字 */ });
    }

    // ---------- 畫面 ----------
    var root, launcher, panel, body, input, sendBtn, counter;

    function build() {
        var style = el('style');
        style.textContent = CSS;
        document.head.appendChild(style);

        root = el('div', 'obh-root');
        launcher = el('button', 'obh-launcher', ICON + '<span class="obh-tip">積木小幫手：有問題問我！</span>');
        launcher.type = 'button';
        launcher.setAttribute('aria-label', '開啟積木小幫手');

        panel = el('div', 'obh-panel');
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', '積木小幫手');
        var head = el('div', 'obh-head');
        head.appendChild(el('div', 'obh-title', '積木小幫手'));
        var newBtn = el('button', 'obh-hbtn', '新對話');
        newBtn.title = '清掉對話，重新開始';
        var dimBtn = el('button', 'obh-hbtn', '◐');
        dimBtn.title = '半透明（滑鼠移上去時恢復），比較不會擋到畫面';
        var minBtn = el('button', 'obh-hbtn', '—');
        minBtn.title = '縮小成小圓鈕';
        [newBtn, dimBtn, minBtn].forEach(function (b) {
            b.type = 'button';
            head.appendChild(b);
        });

        body = el('div', 'obh-body');
        var foot = el('div', 'obh-foot');
        var row = el('div', 'obh-row');
        input = el('textarea', 'obh-input');
        input.placeholder = '輸入 Scratch 積木的問題，按 Enter 送出';
        input.maxLength = MAX_CHARS;
        input.rows = 1;
        sendBtn = el('button', 'obh-send', '送出');
        sendBtn.type = 'button';
        row.appendChild(input);
        row.appendChild(sendBtn);
        var note = el('div', 'obh-note');
        note.appendChild(el('span', '', '資料：<a href="https://en.scratch-wiki.info/" target="_blank" rel="noopener">Scratch Wiki</a>（CC BY-SA 4.0）、' +
            '<a href="https://andrewyang92.github.io/osep_web_serial/plugin-docs/" target="_blank" rel="noopener">擴充功能說明</a>・' +
            '<a href="https://andrewyang92.github.io/osep_web_serial/plugin-docs/privacy.html" target="_blank" rel="noopener">隱私權</a>'));
        counter = el('span', '', '0/' + MAX_CHARS);
        note.appendChild(counter);
        foot.appendChild(row);
        foot.appendChild(note);

        panel.appendChild(head);
        panel.appendChild(body);
        panel.appendChild(foot);
        root.appendChild(launcher);
        root.appendChild(panel);
        document.body.appendChild(root);

        welcome();

        // 位置與大小
        var vw = window.innerWidth;
        var vh = window.innerHeight;
        var lp = state.launcher || {x: vw - 52 - 20, y: vh - 52 - 90};
        place(launcher, lp.x, lp.y);
        if (state.size) {
            panel.style.width = state.size.w + 'px';
            panel.style.height = state.size.h + 'px';
        }
        var pp = state.panel || {x: vw - 360 - 20, y: Math.max(10, vh - 500 - 90)};
        place(panel, pp.x, pp.y);
        if (state.dim) panel.classList.add('obh-dim');
        show(!!state.open);

        // 圓鈕：拖曳移動，沒拖動就是點擊
        draggable(launcher, launcher, function (moved) {
            if (moved) {
                state.launcher = pos(launcher); // 先記位置（打開後圓鈕會隱藏，就量不到了）
                save();
            } else {
                show(true);
            }
        });
        // 對話框：拖標題列移動
        draggable(head, panel, function () {
            state.panel = pos(panel);
            save();
        });

        minBtn.onclick = function () {
            show(false);
        };
        dimBtn.onclick = function () {
            state.dim = !state.dim;
            panel.classList.toggle('obh-dim', state.dim);
            save();
        };
        newBtn.onclick = function () {
            if (busy) return;
            session = '';
            body.innerHTML = '';
            welcome();
            input.focus();
        };
        sendBtn.onclick = function () {
            send(input.value);
        };
        input.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
                e.preventDefault();
                send(input.value);
            }
        });
        input.addEventListener('input', function () {
            counter.textContent = input.value.length + '/' + MAX_CHARS;
        });
        // 記住使用者拉的大小
        if (window.ResizeObserver) {
            new window.ResizeObserver(function () {
                if (panel.style.display === 'none') return;
                state.size = {w: panel.offsetWidth, h: panel.offsetHeight};
                keepInside(panel);
                save();
            }).observe(panel);
        }
        window.addEventListener('resize', function () {
            keepInside(launcher);
            keepInside(panel);
        });
    }

    function show(open) {
        state.open = open;
        save();
        panel.style.display = open ? 'flex' : 'none';
        launcher.style.display = open ? 'none' : 'flex';
        if (open) {
            keepInside(panel);
            setTimeout(function () {
                input.focus();
            }, 0);
        } else {
            keepInside(launcher);
        }
    }

    function place(node, x, y) {
        node.style.left = x + 'px';
        node.style.top = y + 'px';
        keepInside(node);
    }
    function pos(node) {
        return {x: node.offsetLeft, y: node.offsetTop};
    }
    function keepInside(node) {
        if (node.style.display === 'none' || !node.offsetWidth) return; // 隱藏時量不到大小，不要動它的位置
        var w = node.offsetWidth;
        var h = node.offsetHeight || 52;
        var x = clamp(node.offsetLeft, 0, Math.max(0, window.innerWidth - w));
        var y = clamp(node.offsetTop, 0, Math.max(0, window.innerHeight - h));
        node.style.left = x + 'px';
        node.style.top = y + 'px';
    }

    /** 用 handle 拖動 target；放開時呼叫 done(有沒有真的拖動) */
    function draggable(handle, target, done) {
        handle.addEventListener('pointerdown', function (e) {
            if (e.button !== 0) return;
            if (handle !== target && e.target.closest && e.target.closest('button')) return; // 標題列上的按鈕照常點
            var sx = e.clientX;
            var sy = e.clientY;
            var ox = target.offsetLeft;
            var oy = target.offsetTop;
            var moved = false;
            handle.setPointerCapture(e.pointerId);
            function move(ev) {
                var dx = ev.clientX - sx;
                var dy = ev.clientY - sy;
                if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return;
                moved = true;
                target.style.left = clamp(ox + dx, 0, window.innerWidth - target.offsetWidth) + 'px';
                target.style.top = clamp(oy + dy, 0, window.innerHeight - target.offsetHeight) + 'px';
            }
            function up() {
                handle.removeEventListener('pointermove', move);
                handle.removeEventListener('pointerup', up);
                handle.removeEventListener('pointercancel', up);
                done(moved);
            }
            handle.addEventListener('pointermove', move);
            handle.addEventListener('pointerup', up);
            handle.addEventListener('pointercancel', up);
            e.preventDefault();
        });
    }

    // ---------- 對話 ----------
    function welcome() {
        var b = addBot('嗨！我是<strong>積木小幫手</strong>，可以問我 Scratch 3 積木和 OSEP 擴充功能（Arduino、物件辨識…）怎麼用，例如：', true);
        var chips = el('div', 'obh-chips');
        EXAMPLES.forEach(function (q) {
            var c = el('button', 'obh-chip', esc(q));
            c.type = 'button';
            c.onclick = function () {
                send(q);
            };
            chips.appendChild(c);
        });
        b.appendChild(chips);
    }

    function addUser(text) {
        var m = el('div', 'obh-msg obh-user');
        var b = el('div', 'obh-bubble');
        b.textContent = text;
        m.appendChild(b);
        body.appendChild(m);
        scroll();
    }
    function addBot(html, isHtml, isErr) {
        var m = el('div', 'obh-msg obh-bot');
        var b = el('div', 'obh-bubble' + (isErr ? ' obh-err' : ''));
        b.innerHTML = isHtml ? html : esc(html);
        m.appendChild(b);
        body.appendChild(m);
        scroll();
        return b;
    }
    function scroll() {
        body.scrollTop = body.scrollHeight;
    }

    function setBusy(v) {
        busy = v;
        sendBtn.disabled = v;
        sendBtn.textContent = v ? '…' : '送出';
    }

    function send(text) {
        var q = String(text || '').replace(/\s+/g, ' ').trim();
        if (!q || busy) return;
        if (q.length > MAX_CHARS) q = q.slice(0, MAX_CHARS);
        input.value = '';
        counter.textContent = '0/' + MAX_CHARS;
        addUser(q);
        var typing = addBot('<span class="obh-typing">想一想…</span>', true);
        setBusy(true);
        ask(q, session, true).then(function (res) {
            typing.parentNode.remove();
            showAnswer(res);
        }, function () {
            typing.parentNode.remove();
            addBot('連不上積木小幫手，請檢查網路後再試一次。', false, true);
        }).then(function () {
            setBusy(false);
            input.focus();
        });
    }

    /** 呼叫中繼；對話過期（bad_session）時自動開新對話重問一次 */
    function ask(q, sess, retry) {
        return window.fetch(RELAY_URL, {
            method: 'POST',
            // text/plain 不會觸發 CORS 預檢（GAS 不支援預檢）
            headers: {'Content-Type': 'text/plain;charset=utf-8'},
            body: JSON.stringify({question: q, session: sess || ''})
        }).then(function (r) {
            return r.json();
        }).then(function (res) {
            if (!res.ok && res.error && res.error.type === 'bad_session' && retry) {
                session = '';
                return ask(q, '', false);
            }
            return res;
        });
    }

    function showAnswer(res) {
        if (!res || !res.ok) {
            var t = res && res.error && res.error.type;
            var msg = {
                daily_limit: '今天大家的提問次數用完了，明天再來問吧！',
                question_too_long: '問題太長了，請縮短到 ' + MAX_CHARS + ' 個字以內。',
                empty_question: '請先輸入問題。'
            }[t] || '小幫手現在有點忙，請稍後再試一次。';
            addBot(msg, false, true);
            return;
        }
        if (res.session) session = res.session;
        else if (res.cached) session = ''; // 快取的回答沒有對話記錄，下一題會開新對話
        if (!res.answer) {
            addBot('這個問題好像跟 Scratch 積木沒有關係，或是我找不到資料。換個方式問問看？' +
                '例如說出積木的名字：「重複直到」「分身」「廣播訊息」。', false, true);
            return;
        }
        var b = addBot(renderMarkdown(res.answer), true);
        renderBlocks(b, res.sources);
        if (res.sources && res.sources.length) {
            var src = el('div', 'obh-src', '出處：');
            res.sources.forEach(function (s) {
                var a = el('a');
                a.href = s.url || '#';
                a.target = '_blank';
                a.rel = 'noopener';
                a.textContent = s.title;
                a.title = s.url || '';
                src.appendChild(a);
            });
            b.appendChild(src);
        }
        scroll();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', build);
    } else {
        build();
    }
})();
