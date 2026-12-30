// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
// 台語辨識用的錄音處理（不依賴瀏覽器，可在 Node 測試）：降取樣、切句、包成 WAV。

const RATE = 16000; // 辨識模型用的取樣率

/** 把麥克風的取樣率（通常 48000）轉成 16000，可以一段一段接著餵。 */
class Downsampler {
    constructor (inRate) {
        this._ratio = inRate / RATE;
        this._sum = 0;
        this._count = 0;
        this._pos = 0;
    }

    push (input) {
        if (this._ratio <= 1) return Float32Array.from(input);
        const out = [];
        for (let i = 0; i < input.length; i++) {
            this._sum += input[i];
            this._count++;
            this._pos++;
            if (this._pos >= this._ratio) {
                out.push(this._sum / this._count);
                this._sum = 0;
                this._count = 0;
                this._pos -= this._ratio;
            }
        }
        return Float32Array.from(out);
    }
}

const rms = function (samples) {
    if (!samples.length) return 0;
    let sum = 0;
    for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
    return Math.sqrt(sum / samples.length);
};

const concat = function (chunks) {
    const out = new Float32Array(chunks.reduce((n, c) => n + c.length, 0));
    let at = 0;
    chunks.forEach(c => {
        out.set(c, at);
        at += c.length;
    });
    return out;
};

const PRE_ROLL = 0.3 * RATE; // 開口前多留一點，第一個字才不會被切掉
const END_SILENCE = 0.8 * RATE; // 停頓多久算一句說完
const MIN_SPEECH = 0.25 * RATE; // 比這個短的當作雜音
const MAX_LENGTH = 9.5 * RATE; // 伺服器一次最多收 10 秒
const MIN_THRESHOLD = 0.008;
const MAX_THRESHOLD = 0.05;

/** 用音量切句：push() 一小段聲音，一句說完時回傳那句的聲音，否則回傳 null。 */
class Segmenter {
    constructor () {
        this._floor = 0.002; // 環境音量
        this._reset();
        this._pre = [];
        this._preLength = 0;
    }

    _reset () {
        this._chunks = [];
        this._length = 0;
        this._speech = 0;
        this._silence = 0;
        this._quietest = Infinity;
        this._speaking = false;
    }

    push (samples) {
        if (!samples.length) return null;
        const level = rms(samples);
        const threshold = Math.min(MAX_THRESHOLD, Math.max(MIN_THRESHOLD, this._floor * 3));
        if (!this._speaking) {
            if (level < threshold) {
                this._floor = (this._floor * 0.95) + (level * 0.05);
                this._pre.push(samples);
                this._preLength += samples.length;
                while (this._preLength - this._pre[0].length >= PRE_ROLL) {
                    this._preLength -= this._pre.shift().length;
                }
                return null;
            }
            this._speaking = true;
            this._chunks = this._pre;
            this._length = this._preLength;
            this._pre = [];
            this._preLength = 0;
        }
        // 再加這一段會超過上限，就先把前面的送出去，這一段留給下一句
        if (this._length + samples.length > MAX_LENGTH) {
            // 整整 9.5 秒都沒停：可能是環境很吵，把環境音量調高
            this._floor = Math.max(this._floor, this._quietest);
            const out = this.flush();
            this._pre = [samples];
            this._preLength = samples.length;
            return out;
        }
        this._chunks.push(samples);
        this._length += samples.length;
        this._quietest = Math.min(this._quietest, level);
        if (level >= threshold * 0.7) {
            this._speech += samples.length;
            this._silence = 0;
        } else {
            this._silence += samples.length;
        }
        return this._silence >= END_SILENCE ? this.flush() : null;
    }

    /** 把說到一半的那句拿出來；沒有說話或太短回傳 null。 */
    flush () {
        const out = this._speech >= MIN_SPEECH ? concat(this._chunks) : null;
        this._reset();
        return out;
    }
}

/** 16 位元單聲道 WAV（ArrayBuffer） */
const encodeWav = function (samples) {
    const buffer = new ArrayBuffer(44 + (samples.length * 2));
    const view = new DataView(buffer);
    const text = (at, s) => {
        for (let i = 0; i < s.length; i++) view.setUint8(at + i, s.charCodeAt(i));
    };
    text(0, 'RIFF');
    view.setUint32(4, 36 + (samples.length * 2), true);
    text(8, 'WAVEfmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, RATE, true);
    view.setUint32(28, RATE * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    text(36, 'data');
    view.setUint32(40, samples.length * 2, true);
    for (let i = 0; i < samples.length; i++) {
        const s = Math.max(-1, Math.min(1, samples[i]));
        view.setInt16(44 + (i * 2), Math.round(s * 32767), true);
    }
    return buffer;
};

// 比對用：去掉空白、標點，英文不分大小寫
const normalize = function (text) {
    return String(text === undefined || text === null ? '' : text)
        .toLowerCase()
        .replace(/[\s.,!?;:'"`~()[\]{}<>\-_/\\|，。！？；：、「」『』（）《》〈〉…—～·]/g, '');
};

const contains = function (text, phrase) {
    const p = normalize(phrase);
    return Boolean(p) && normalize(text).indexOf(p) >= 0;
};

module.exports = {RATE, Downsampler, Segmenter, encodeWav, contains};
