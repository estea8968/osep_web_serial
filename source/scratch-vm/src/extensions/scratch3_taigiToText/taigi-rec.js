// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
// 台語辨識器：錄麥克風 → 切成一句一句 → 送到 Hugging Face Space（Breeze ASR 26）辨識。
// onresult(文字)、onerror(錯誤代碼)、onend()：麥克風關了而且全部辨識完。

const taigi = require('./taigi-core');

const SERVER = 'https://justinahsu-taigi-asr.hf.space';
const MAX_QUEUE = 5; // 伺服器一次只辨識一句，排太多句會等很久
const REQUEST_TIMEOUT = 120 * 1000;
const RETRY_DELAY = 5 * 1000;
const RETRY_LIMIT = 90 * 1000; // 伺服器休眠後要重新啟動，最多等這麼久

class TaigiRecognition {
    constructor () {
        this._continuous = true; // false：錄到一句就關掉麥克風
        this._session = 0; // 每次開、關麥克風都加 1，慢回來的舊權限要求就不算
        this._recording = false;
        this._running = false; // start() 之後、onend 之前
        this._queue = [];
        this._controller = null;
        this._retryTimer = null;
        this._sending = false;
        this._run = 0; // abort() 後加 1，舊的辨識結果就不算
    }

    /** 麥克風開著（或正在等使用者允許） */
    get listening () {
        return this._recording;
    }

    /** 有句子送出去了，還在等文字 */
    get recognizing () {
        return this._sending;
    }

    /** continuous：true 一直聽到 stop()，false 聽到一句就關麥克風。 */
    start (continuous) {
        this._continuous = continuous;
        if (this._recording) return;
        this._recording = true;
        this._running = true;
        const session = ++this._session;
        const devices = typeof navigator !== 'undefined' && navigator.mediaDevices;
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!devices || !devices.getUserMedia || !Context) {
            // 等 start() 結束後再通知
            Promise.resolve().then(() => this._fail(session, 'audio-capture'));
            return;
        }
        // 先叫醒伺服器（一段時間沒人用會休眠），失敗沒關係
        fetch(`${SERVER}/health`).catch(() => {});
        devices.getUserMedia({audio: {channelCount: 1, echoCancellation: true, noiseSuppression: true}})
            .then(stream => {
                if (session !== this._session) {
                    stream.getTracks().forEach(t => t.stop());
                    return;
                }
                this._openMic(stream, Context);
            })
            .catch(e => {
                const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
                this._fail(session, denied ? 'not-allowed' : 'audio-capture');
            });
    }

    /** 關麥克風，說到一半的那句和排隊中的都辨識完才結束。 */
    stop () {
        const rest = this._closeMic();
        if (rest) this._enqueue(rest);
        this._endIfIdle();
    }

    /** 馬上結束，還沒辨識的都不要。 */
    abort () {
        this._closeMic();
        this._run++;
        this._queue = [];
        this._sending = false;
        clearTimeout(this._retryTimer);
        if (this._controller) this._controller.abort();
        this._controller = null;
        this._endIfIdle();
    }

    _fail (session, error) {
        if (session !== this._session) return;
        this._closeMic();
        if (this.onerror) this.onerror(error);
        this._endIfIdle();
    }

    _openMic (stream, Context) {
        const context = new Context();
        this._stream = stream;
        this._context = context;
        this._segmenter = new taigi.Segmenter();
        const down = new taigi.Downsampler(context.sampleRate);
        const node = context.createScriptProcessor(2048, 1, 1);
        node.onaudioprocess = event => {
            if (this._context !== context) return;
            const sentence = this._segmenter.push(down.push(event.inputBuffer.getChannelData(0)));
            if (!sentence) return;
            this._enqueue(sentence);
            if (!this._continuous) this._closeMic();
        };
        // 要留著參考，不然會被回收而停止錄音；輸出沒有寫資料，所以不會從喇叭放出來
        this._source = context.createMediaStreamSource(stream);
        this._node = node;
        this._source.connect(node);
        node.connect(context.destination);
        if (context.state === 'suspended') context.resume();
    }

    /** 關麥克風，回傳說到一半的那句（沒有就 null）。 */
    _closeMic () {
        this._session++;
        this._recording = false;
        if (!this._context) return null;
        const rest = this._segmenter.flush();
        this._node.onaudioprocess = null;
        this._source.disconnect();
        this._node.disconnect();
        this._stream.getTracks().forEach(t => t.stop());
        this._context.close();
        this._context = this._stream = this._source = this._node = this._segmenter = null;
        return rest;
    }

    _endIfIdle () {
        if (!this._running || this._recording || this._sending || this._queue.length) return;
        this._running = false;
        if (this.onend) this.onend();
    }

    _enqueue (samples) {
        if (this._queue.length >= MAX_QUEUE) {
            if (this.onerror) this.onerror('busy');
            return;
        }
        this._queue.push(taigi.encodeWav(samples));
        this._next();
    }

    _next () {
        if (this._sending) return;
        if (!this._queue.length) {
            this._endIfIdle();
            return;
        }
        this._sending = true;
        const run = this._run;
        const wav = this._queue.shift();
        const finish = notify => {
            if (run !== this._run) return;
            notify();
            // notify 裡可能按了停止
            if (run !== this._run) return;
            this._sending = false;
            this._next();
        };
        this._send(wav, run, Date.now()).then(
            text => finish(() => {
                if (text && this.onresult) this.onresult(text);
            }),
            error => finish(() => {
                if (this.onerror) this.onerror((error && error.code) || 'server');
            })
        );
    }

    _send (wav, run, since) {
        const controller = new AbortController();
        this._controller = controller;
        const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
        const form = new FormData();
        form.append('audio', new Blob([wav], {type: 'audio/wav'}), 'speech.wav');
        const failed = code => Promise.reject(Object.assign(new Error(code), {code}));
        return fetch(`${SERVER}/transcribe`, {method: 'POST', body: form, signal: controller.signal})
            .then(response => {
                if (response.ok) return response.json().then(data => String(data.text || '').trim());
                if (response.status === 503) return failed('loading');
                return failed('server');
            })
            .catch(e => {
                if (controller.signal.aborted) return failed('server');
                if (navigator.onLine === false) return failed('network');
                // 啟動中的伺服器回的錯誤頁沒有跨網域許可，瀏覽器只會說連線失敗（沒有 code），一樣再試
                const starting = !e.code || e.code === 'loading';
                if (!starting) throw e;
                if (Date.now() - since > RETRY_LIMIT) return failed('server');
                return new Promise(resolve => {
                    this._retryTimer = setTimeout(resolve, RETRY_DELAY);
                }).then(() => (run === this._run ? this._send(wav, run, since) : ''));
            })
            .finally(() => clearTimeout(timer));
    }
}

module.exports = TaigiRecognition;
