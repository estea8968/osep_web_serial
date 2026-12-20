// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 用 Web Serial 經 Uno 的 Optiboot（STK500v1 協定）燒錄快閃記憶體
 *
 * 流程：開連接埠（115200，失敗再試 57600 給舊的 bootloader）→ DTR 拉低再拉高讓板子重開進 bootloader
 *   → 同步（0x30 0x20）→ 讀晶片代號確認是 ATmega328P → 進入燒錄模式 → 每頁 128 位元組寫入
 *   → 讀回比對 → 離開燒錄模式（板子開始跑新程式）
 *
 * 不可使用 async/await（GUI 沒有 regeneratorRuntime），全部用 Promise。
 * port 只要有 Web Serial 的 open / setSignals / readable / writable / close，測試時可以換成假的。
 */
const STK = {
    OK: 0x10, INSYNC: 0x14, EOP: 0x20,
    GET_SYNC: 0x30, ENTER_PROG: 0x50, LEAVE_PROG: 0x51, LOAD_ADDR: 0x55, PROG_PAGE: 0x64, READ_PAGE: 0x74,
    READ_SIGN: 0x75
};
const SIGNATURES = ['1e950f', '1e9514']; // ATmega328P、ATmega328

const wait = ms => new Promise(r => setTimeout(r, ms));

/** 錯誤：code 對應 translation.js 的 fl_<code> */
const flashError = (code, info) => {
    const e = new Error(code + (info ? ': ' + info : ''));
    e.flashCode = code;
    e.info = info || '';
    return e;
};

class Link {
    constructor (port) {
        this.port = port;
        this.buf = [];
        this.waiter = null;
        this.reader = null;
        this.closed = false;
    }

    open (baud) {
        return this.port.open({baudRate: baud}).then(() => {
            this.reader = this.port.readable.getReader();
            this._pump();
        });
    }

    _pump () {
        if (this.closed) return;
        this.reader.read().then(({value, done}) => {
            if (done) return;
            if (value) {
                for (let i = 0; i < value.length; i++) this.buf.push(value[i]);
                if (this.waiter) this.waiter();
            }
            this._pump();
        }, () => {});
    }

    write (bytes) {
        const w = this.port.writable.getWriter();
        return w.write(Uint8Array.from(bytes)).then(() => w.releaseLock(), e => {
            w.releaseLock();
            throw e;
        });
    }

    drain () {
        this.buf.length = 0;
    }

    /** 收 n 個位元組，逾時就失敗 */
    recv (n, timeout) {
        return new Promise((resolve, reject) => {
            const check = () => {
                if (this.buf.length >= n) {
                    clearTimeout(timer);
                    this.waiter = null;
                    resolve(this.buf.splice(0, n));
                }
            };
            const timer = setTimeout(() => {
                this.waiter = null;
                reject(flashError('timeout'));
            }, timeout);
            this.waiter = check;
            check();
        });
    }

    /** 送一個 STK500 指令，回傳 INSYNC 和 OK 之間的資料 */
    cmd (bytes, nResp, timeout) {
        return this.write(bytes.concat([STK.EOP]))
            .then(() => this.recv(nResp + 2, timeout || 1000))
            .then(r => {
                if (r[0] !== STK.INSYNC || r[r.length - 1] !== STK.OK) throw flashError('protocol');
                return r.slice(1, r.length - 1);
            });
    }

    reset () {
        if (!this.port.setSignals) return wait(50);
        return this.port.setSignals({dataTerminalReady: false, requestToSend: false})
            .then(() => wait(250))
            .then(() => this.port.setSignals({dataTerminalReady: true, requestToSend: true}))
            .then(() => wait(50));
    }

    sync (tries) {
        let n = 0;
        const attempt = () => {
            this.drain();
            return this.write([STK.GET_SYNC, STK.EOP])
                .then(() => this.recv(2, 250))
                .then(r => {
                    if (r[0] !== STK.INSYNC || r[1] !== STK.OK) throw flashError('protocol');
                }).catch(() => {
                    n++;
                    if (n >= tries) throw flashError('noSync');
                    return wait(50).then(attempt);
                });
        };
        return attempt();
    }

    close () {
        this.closed = true;
        const r = this.reader;
        const p = r ? r.cancel().catch(() => {}).then(() => {
            try {
                r.releaseLock();
            } catch (e) { /* 已釋放 */ }
        }) : Promise.resolve();
        return p.then(() => this.port.close()).catch(() => {});
    }
}

/**
 * 燒錄
 * @param {SerialPort} port Web Serial 連接埠（還沒開）
 * @param {Array<{addr: number, data: Uint8Array}>} pages 128 位元組一頁
 * @param {function(string, number)} [onProgress] ('connect' | 'write' | 'verify', 0～1)
 * @param {object} [opts] {bauds: [115200, 57600], syncTries: 10}
 * @return {Promise}
 */
const flash = (port, pages, onProgress, opts) => {
    opts = opts || {};
    const bauds = opts.bauds || [115200, 57600];
    const progress = onProgress || (() => {});
    let link = null;

    const connect = i => {
        link = new Link(port);
        progress('connect', 0);
        return link.open(bauds[i])
            .catch(e => {
                throw flashError('busy', e && e.message);
            })
            .then(() => link.reset())
            .then(() => link.sync(opts.syncTries || 10))
            .catch(e => {
                const l = link;
                return l.close().then(() => {
                    if (e.flashCode === 'noSync' && i + 1 < bauds.length) return connect(i + 1);
                    throw e;
                });
            });
    };

    const program = () => link.cmd([STK.READ_SIGN], 3)
        .then(sig => {
            const s = sig.map(b => b.toString(16).padStart(2, '0')).join('');
            if (SIGNATURES.indexOf(s) < 0) throw flashError('notUno', s);
            return link.cmd([STK.ENTER_PROG], 0);
        })
        .then(() => pages.reduce((p, pg, i) => p.then(() => {
            const w = pg.addr >> 1;
            return link.cmd([STK.LOAD_ADDR, w & 0xFF, (w >> 8) & 0xFF], 0)
                .then(() => link.cmd([STK.PROG_PAGE, 0, pg.data.length, 0x46].concat(Array.from(pg.data)), 0))
                .then(() => progress('write', (i + 1) / pages.length));
        }), Promise.resolve()))
        .then(() => pages.reduce((p, pg, i) => p.then(() => {
            const w = pg.addr >> 1;
            return link.cmd([STK.LOAD_ADDR, w & 0xFF, (w >> 8) & 0xFF], 0)
                .then(() => link.cmd([STK.READ_PAGE, 0, pg.data.length, 0x46], pg.data.length))
                .then(r => {
                    for (let k = 0; k < pg.data.length; k++) {
                        if (r[k] !== pg.data[k]) throw flashError('verify', '0x' + (pg.addr + k).toString(16));
                    }
                    progress('verify', (i + 1) / pages.length);
                });
        }), Promise.resolve()))
        .then(() => link.cmd([STK.LEAVE_PROG], 0));

    return connect(0)
        .then(() => program().then(() => link.close(), e => link.close().then(() => {
            throw e;
        })));
};

module.exports = {flash, flashError, Link, STK};
