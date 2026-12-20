// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 舞台旁的「Arduino 程式碼」面板
 *
 * 新版 new/ 沒有 GUI 原始碼，所以由擴充功能自己在舞台上方的按鈕列加一個切換按鈕，
 * 打開時把面板蓋在舞台的位置（跟著舞台大小移動）。面板裡有：燒錄、下載 .ino、複製、序列埠監看、
 * 程式碼（簡單的語法上色）、積木錯誤（點了讓積木發光）。
 *
 * host（index.js 提供）：
 *   getResult() → {code, errors: [{text, blockId}], size, max}
 *   upload()、glow(blockId)、monitorConnect()、monitorDisconnect()、t(key)、fmt(key, params)
 */
const PANEL_ID = 'osep-arduino-panel';
const TOGGLE_ID = 'osep-arduino-toggle';
const STYLE_ID = 'osep-arduino-style';

const CSS = `
#${PANEL_ID}{position:fixed;z-index:480;display:none;flex-direction:column;background:#fff;
 border:2px solid #6230B8;border-radius:8px;box-shadow:0 6px 24px rgba(40,10,90,.25);overflow:hidden;
 font-family:"Helvetica Neue",Helvetica,Arial,"Microsoft JhengHei",sans-serif;color:#2b2140;box-sizing:border-box}
#${PANEL_ID} *{box-sizing:border-box}
#${PANEL_ID} .oa-head{display:flex;align-items:center;gap:6px;padding:6px 8px;
 background:linear-gradient(135deg,#2E1A78,#8A2BE2);color:#fff;flex-wrap:wrap}
#${PANEL_ID} .oa-title{font-weight:bold;font-size:14px;margin-right:auto}
#${PANEL_ID} button{font:inherit;font-size:12px;border:0;border-radius:5px;padding:5px 9px;cursor:pointer;
 background:rgba(255,255,255,.18);color:#fff}
#${PANEL_ID} button:hover{background:rgba(255,255,255,.32)}
#${PANEL_ID} button.oa-primary{background:#FFBD00;color:#3a2400;font-weight:bold}
#${PANEL_ID} button.oa-primary:hover{background:#ffcd3a}
#${PANEL_ID} button:disabled{opacity:.5;cursor:default}
#${PANEL_ID} .oa-status{font-size:12px;padding:4px 10px;background:#f3eeff;border-bottom:1px solid #e2d8fb;
 display:flex;align-items:center;gap:8px;min-height:24px}
#${PANEL_ID} .oa-status.oa-bad{background:#ffecec;color:#b00020}
#${PANEL_ID} .oa-status.oa-good{background:#e8f8ee;color:#126b35}
#${PANEL_ID} .oa-bar{flex:0 0 90px;height:6px;background:#ddd;border-radius:3px;overflow:hidden;display:none}
#${PANEL_ID} .oa-bar i{display:block;height:100%;width:0;background:#6230B8}
#${PANEL_ID} .oa-size{margin-left:auto;color:#7a6a99;white-space:nowrap}
#${PANEL_ID} .oa-body{flex:1;overflow:auto;background:#fbfaff}
#${PANEL_ID} .oa-errors{display:none;padding:6px 10px;background:#fff4f4;border-bottom:1px solid #f3caca;
 color:#b00020;font-size:12px}
#${PANEL_ID} .oa-errors div{cursor:pointer;padding:1px 0}
#${PANEL_ID} .oa-errors div:hover{text-decoration:underline}
#${PANEL_ID} pre{margin:0;padding:6px 0;font:12px/1.5 Consolas,"Courier New",monospace;counter-reset:ln}
#${PANEL_ID} pre span.oa-l{display:block;min-height:1.5em;padding:0 10px 0 44px;position:relative;white-space:pre}
#${PANEL_ID} pre span.oa-l:before{counter-increment:ln;content:counter(ln);position:absolute;left:0;width:34px;
 text-align:right;color:#b7abd3}
#${PANEL_ID} .k{color:#7b2fd0;font-weight:bold}#${PANEL_ID} .n{color:#c45a00}#${PANEL_ID} .s{color:#1a7f37}
#${PANEL_ID} .c{color:#8a8a9a;font-style:italic}#${PANEL_ID} .f{color:#0b5cad}
#${PANEL_ID} .oa-mon{display:none;flex-direction:column;height:38%;min-height:90px;border-top:2px solid #e2d8fb}
#${PANEL_ID} .oa-mon .oa-mbar{display:flex;align-items:center;gap:6px;padding:4px 8px;background:#2b2140;color:#fff;
 font-size:11px}
#${PANEL_ID} .oa-mon .oa-mbar span{margin-right:auto;opacity:.85}
#${PANEL_ID} .oa-mon pre{flex:1;overflow:auto;background:#1d1630;color:#e8e0ff;padding:6px 10px;white-space:pre-wrap}
#${TOGGLE_ID}{display:flex;align-items:center;gap:4px;height:2rem;padding:0 .6rem;margin-right:.4rem;border-radius:.25rem;
 border:1px solid hsla(0,0%,0%,.15);background:#fff;color:#6230B8;font-weight:bold;font-size:.75rem;cursor:pointer;
 font-family:inherit;white-space:nowrap}
#${TOGGLE_ID}.oa-on{background:#6230B8;color:#fff;border-color:#6230B8}
`;

const KEYWORDS = /^(void|float|int|long|unsigned|char|bool|if|else|for|while|return|true|false|HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP|#include)$/;

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** 一行 C 程式碼 → 上色的 HTML */
const highlight = line => {
    const re = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|('(?:[^'\\]|\\.)')|(#include\b|\b[A-Za-z_]\w*\b)(\s*\()?|(\b\d+(?:\.\d+)?\b)/g;
    let out = '';
    let last = 0;
    let m;
    while ((m = re.exec(line))) {
        out += esc(line.slice(last, m.index));
        if (m[1]) out += '<span class="c">' + esc(m[1]) + '</span>';
        else if (m[2] || m[3]) out += '<span class="s">' + esc(m[2] || m[3]) + '</span>';
        else if (m[4]) {
            if (KEYWORDS.test(m[4])) out += '<span class="k">' + esc(m[4]) + '</span>' + esc(m[5] || '');
            else if (m[5]) out += '<span class="f">' + esc(m[4]) + '</span>' + esc(m[5]);
            else out += esc(m[4]);
        } else if (m[6]) out += '<span class="n">' + m[6] + '</span>';
        last = re.lastIndex;
    }
    return out + esc(line.slice(last));
};

class UnoPanel {
    constructor (host, deps) {
        this.host = host;
        this.win = (deps && deps.win) || (typeof window === 'undefined' ? null : window);
        this.doc = (deps && deps.doc) || (typeof document === 'undefined' ? null : document);
        this.el = null;
        this.open = false;
        this.code = '';
        this.monOpen = false;
        this._timer = null;
        this._toggleTimer = null;
    }

    /** 在舞台上方放切換按鈕（React 重畫時可能被拿掉，定時檢查） */
    installToggle () {
        if (!this.doc || this._toggleTimer) return;
        const tick = () => {
            if (this.doc.getElementById(TOGGLE_ID)) return;
            const row = this.doc.querySelector('[class*="stage-header_stage-size-row"]');
            if (!row) return;
            this._style();
            const b = this.doc.createElement('button');
            b.id = TOGGLE_ID;
            b.type = 'button';
            b.title = this.host.t('pToggle');
            b.innerHTML = '<span style="font-family:Consolas,monospace">{ }</span> Arduino';
            b.addEventListener('click', () => this.toggle());
            if (this.open) b.classList.add('oa-on');
            row.insertBefore(b, row.firstChild);
        };
        tick();
        this._toggleTimer = this.win.setInterval(tick, 1000);
    }

    _style () {
        if (this.doc.getElementById(STYLE_ID)) return;
        const s = this.doc.createElement('style');
        s.id = STYLE_ID;
        s.textContent = CSS;
        this.doc.head.appendChild(s);
    }

    _build () {
        if (this.el) return;
        this._style();
        const t = k => this.host.t(k);
        const el = this.doc.createElement('div');
        el.id = PANEL_ID;
        el.innerHTML =
            '<div class="oa-head"><span class="oa-title"></span>' +
            '<button class="oa-primary" data-a="upload"></button><button data-a="download"></button>' +
            '<button data-a="copy"></button><button data-a="monitor"></button><button data-a="close">✕</button></div>' +
            '<div class="oa-status"><span class="oa-msg"></span><span class="oa-bar"><i></i></span>' +
            '<span class="oa-size"></span></div>' +
            '<div class="oa-body"><div class="oa-errors"></div><pre class="oa-code"></pre></div>' +
            '<div class="oa-mon"><div class="oa-mbar"><span class="oa-mstate"></span>' +
            '<button data-a="mconnect"></button><button data-a="mclear"></button></div><pre class="oa-mout"></pre></div>';
        el.querySelector('.oa-title').textContent = t('pTitle');
        const label = {upload: 'pUpload', download: 'pDownload', copy: 'pCopy', monitor: 'pMonitor',
            mconnect: 'mConnect', mclear: 'mClear'};
        Array.from(el.querySelectorAll('button[data-a]')).forEach(b => {
            const a = b.getAttribute('data-a');
            if (label[a]) b.textContent = t(label[a]);
            if (a === 'close') b.title = t('pClose');
            b.addEventListener('click', () => this._action(a, b));
        });
        el.querySelector('.oa-mbar span').title = t('mHint');
        this.doc.body.appendChild(el);
        this.el = el;
        this.setMonitorState(false);
    }

    _action (a, btn) {
        const t = k => this.host.t(k);
        if (a === 'upload') this.host.upload();
        else if (a === 'close') this.hide();
        else if (a === 'download') this._download();
        else if (a === 'copy') {
            const nav = this.win.navigator;
            const done = () => {
                btn.textContent = t('pCopied');
                this.win.setTimeout(() => { btn.textContent = t('pCopy'); }, 1200);
            };
            if (nav.clipboard && nav.clipboard.writeText) nav.clipboard.writeText(this.code).then(done, () => {});
        } else if (a === 'monitor') {
            this.monOpen = !this.monOpen;
            this.el.querySelector('.oa-mon').style.display = this.monOpen ? 'flex' : 'none';
            if (!this.monOpen) this.host.monitorDisconnect();
        } else if (a === 'mconnect') {
            if (this._monConnected) this.host.monitorDisconnect();
            else this.host.monitorConnect();
        } else if (a === 'mclear') {
            this.el.querySelector('.oa-mout').textContent = '';
        }
    }

    _download () {
        const blob = new this.win.Blob([this.code], {type: 'text/plain'});
        const a = this.doc.createElement('a');
        a.href = this.win.URL.createObjectURL(blob);
        a.download = 'osep_arduino.ino';
        this.doc.body.appendChild(a);
        a.click();
        a.remove();
        this.win.setTimeout(() => this.win.URL.revokeObjectURL(a.href), 2000);
    }

    _place () {
        if (!this.el) return;
        const stage = this.doc.querySelector('[class*="stage-wrapper_stage-canvas-wrapper"]') ||
            this.doc.querySelector('[class*="stage_stage-wrapper"]');
        let r = stage ? stage.getBoundingClientRect() : {left: 20, top: 60, width: 480, height: 360, right: 500};
        if (!r.width) r = {left: this.win.innerWidth - 500, top: 60, width: 480, height: 360};
        const w = Math.max(r.width, 420);
        const h = Math.max(r.height, 340);
        const left = Math.max(4, Math.min(r.left + r.width - w, this.win.innerWidth - w - 4));
        const s = this.el.style;
        s.left = left + 'px';
        s.top = r.top + 'px';
        s.width = w + 'px';
        s.height = Math.min(h, this.win.innerHeight - r.top - 4) + 'px';
    }

    show () {
        if (!this.doc) return;
        this._build();
        this.open = true;
        this.el.style.display = 'flex';
        this._place();
        if (!this._timer) this._timer = this.win.setInterval(() => this._place(), 400);
        const tg = this.doc.getElementById(TOGGLE_ID);
        if (tg) tg.classList.add('oa-on');
        this.refresh();
    }

    hide () {
        this.open = false;
        if (this.el) this.el.style.display = 'none';
        if (this._timer) {
            this.win.clearInterval(this._timer);
            this._timer = null;
        }
        const tg = this.doc && this.doc.getElementById(TOGGLE_ID);
        if (tg) tg.classList.remove('oa-on');
    }

    toggle () {
        if (this.open) this.hide();
        else this.show();
    }

    /** 重新產生程式碼並顯示 */
    refresh () {
        if (!this.open || !this.el) return;
        const r = this.host.getResult();
        this.code = r.code || '';
        this.el.querySelector('.oa-code').innerHTML =
            this.code.replace(/\n$/, '').split('\n').map(l => '<span class="oa-l">' + highlight(l) + '</span>').join('');
        const box = this.el.querySelector('.oa-errors');
        box.innerHTML = '';
        if (r.errors.length) {
            const head = this.doc.createElement('b');
            head.textContent = this.host.t('pErrors') + ' ' + this.host.t('pErrHint');
            box.appendChild(head);
            r.errors.forEach(e => {
                const d = this.doc.createElement('div');
                d.textContent = '• ' + e.text;
                if (e.blockId) d.addEventListener('click', () => this.host.glow(e.blockId));
                box.appendChild(d);
            });
            box.style.display = 'block';
        } else {
            box.style.display = 'none';
        }
        this.el.querySelector('.oa-size').textContent = r.size >= 0 ?
            this.host.fmt('pSize', {n: r.size, max: r.max}) : '';
        this.el.querySelector('button[data-a="upload"]').disabled = !!r.errors.length || this._busy;
    }

    /** 狀態列：kind = '' | 'good' | 'bad'；progress 0～1 或 null */
    setStatus (text, kind, progress) {
        if (!this.el) return;
        const st = this.el.querySelector('.oa-status');
        st.className = 'oa-status' + (kind ? ' oa-' + kind : '');
        st.querySelector('.oa-msg').textContent = text;
        const bar = st.querySelector('.oa-bar');
        bar.style.display = progress === null || progress === undefined ? 'none' : 'block';
        bar.querySelector('i').style.width = Math.round((progress || 0) * 100) + '%';
    }

    setBusy (busy) {
        this._busy = busy;
        if (!this.el) return;
        this.el.querySelector('button[data-a="upload"]').disabled = busy;
        this.el.querySelector('button[data-a="mconnect"]').disabled = busy;
        if (!busy) this.refresh();
    }

    setMonitorState (connected) {
        this._monConnected = connected;
        if (!this.el) return;
        const t = k => this.host.t(k);
        this.el.querySelector('.oa-mstate').textContent = (connected ? t('mConnected') : t('mClosed')) +
            ' · ' + t('mHint');
        this.el.querySelector('button[data-a="mconnect"]').textContent = connected ? t('mDisconnect') : t('mConnect');
    }

    appendMonitor (text) {
        if (!this.el) return;
        const out = this.el.querySelector('.oa-mout');
        let s = out.textContent + text;
        if (s.length > 20000) s = s.slice(-15000);
        out.textContent = s;
        out.scrollTop = out.scrollHeight;
    }

    dispose () {
        this.hide();
        if (this._toggleTimer) this.win.clearInterval(this._toggleTimer);
        this._toggleTimer = null;
        if (this.el) this.el.remove();
        this.el = null;
        const tg = this.doc && this.doc.getElementById(TOGGLE_ID);
        if (tg) tg.remove();
    }
}

module.exports = {UnoPanel, highlight, PANEL_ID, TOGGLE_ID};
