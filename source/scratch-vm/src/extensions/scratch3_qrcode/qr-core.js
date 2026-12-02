// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
//
// QR Code 擴充功能（原作者 Sugiura Lab，切換鏡頭積木 estea chen）的輔助函式。
// 不依賴 Scratch，可以在 Node 測試。

/**
 * 選單的值是存檔時的語言文字（例如「相機」「camera」「カメラ」），
 * 所以要和每個語言的文字比對，換語言開啟舊專案才不會失效。
 * @param {*} value 選單的值
 * @param {object} texts {語言: 文字} 或 {語言: [文字, ...]}
 * @param {number} [index] texts 是陣列時要比對第幾個
 * @return {boolean} 是否符合
 */
function matchText (value, texts, index) {
    const v = String(value).trim()
        .toLowerCase();
    return Object.keys(texts).some(lang => {
        const t = typeof index === 'number' ? texts[lang][index] : texts[lang];
        return typeof t === 'string' && t.toLowerCase() === v;
    });
}

/** 去掉 NULL（0）之後的資料（原作者的做法：有些 QR Code 會在結尾補 0） */
function cutAtNull (bytes) {
    const list = Array.from(bytes || []);
    const i = list.indexOf(0);
    return i === -1 ? list : list.slice(0, i);
}

/**
 * encoding-japanese 的 detect() 結果 → TextDecoder 的編碼名稱
 * @param {string|boolean} detected detect() 的結果
 * @param {Array<number>} bytes 資料
 * @return {?string} 編碼名稱；無法解碼（BINARY、UTF32 等）時是 null
 */
function decoderLabel (detected, bytes) {
    switch (detected) {
    case 'UTF8':
    case 'ASCII':
        return 'utf-8';
    case 'SJIS':
        return 'shift_jis';
    case 'EUCJP':
        return 'euc-jp';
    case 'JIS':
        return 'iso-2022-jp';
    case 'UTF16BE':
        return 'utf-16be';
    case 'UTF16LE':
        return 'utf-16le';
    case 'UTF16':
        // 有 FF FE（BOM）是 little endian，其他依 UTF-16 預設的 big endian
        return bytes.length >= 2 && bytes[0] === 0xFF && bytes[1] === 0xFE ? 'utf-16le' : 'utf-16be';
    default:
        return null;
    }
}

/**
 * 把 QR Code 的位元組轉成文字
 * @param {Array<number>} bytes 已去掉 NULL 的資料
 * @param {string|boolean} detected encoding-japanese 判斷的編碼
 * @param {string} fallback 無法依編碼解碼時用的文字（jsQR 自己解出的 code.data）
 * @param {Function} Decoder TextDecoder
 * @return {string} 文字
 */
function decodeText (bytes, detected, fallback, Decoder) {
    const label = decoderLabel(detected, bytes);
    if (label && Decoder) {
        try {
            return new Decoder(label, {fatal: true}).decode(Uint8Array.from(bytes));
        } catch (e) {
            // 編碼判斷錯了或瀏覽器不支援這個編碼 → 用 jsQR 的結果
        }
    }
    if (typeof fallback !== 'string') return '';
    const i = fallback.indexOf('\u0000');
    return i === -1 ? fallback : fallback.slice(0, i);
}

/**
 * 「切換鏡頭」：從攝影機清單找出目前這顆的下一顆（最後一顆的下一顆是第一顆）
 * @param {Array<{deviceId: string, label: string}>} cameras 攝影機清單（kind 為 videoinput）
 * @param {string} currentId 目前的 deviceId（可能是空的）
 * @param {string} currentLabel 目前的名稱（可能是空的）
 * @return {?object} 下一顆攝影機；清單是空的時是 null
 */
function nextCamera (cameras, currentId, currentLabel) {
    const list = (cameras || []).filter(c => c && c.deviceId);
    if (list.length === 0) return null;
    let i = -1;
    if (currentId) i = list.findIndex(c => c.deviceId === currentId);
    if (i === -1 && currentLabel) i = list.findIndex(c => c.label === currentLabel);
    // 不知道目前用哪一顆時，瀏覽器預設的通常是第一顆
    if (i === -1) i = 0;
    return list[(i + 1) % list.length];
}

/**
 * 一次讀到好幾個條碼時的順序：由上到下、同一列由左到右（電子發票左邊的 QR Code 是第 1 個）。
 * 中心點高度差不到較小那個條碼高度的一半，就算同一列。
 * @param {Array<{corners: Array<{x: number, y: number}>}>} codes 每個條碼的四個角
 * @return {Array} 排好的新陣列
 */
function orderCodes (codes) {
    const info = (codes || []).map(c => {
        const xs = c.corners.map(p => p.x);
        const ys = c.corners.map(p => p.y);
        return {
            code: c,
            cx: (Math.min(...xs) + Math.max(...xs)) / 2,
            cy: (Math.min(...ys) + Math.max(...ys)) / 2,
            h: Math.max(...ys) - Math.min(...ys)
        };
    });
    info.sort((a, b) => {
        if (Math.abs(a.cy - b.cy) < Math.min(a.h, b.h) / 2) return a.cx - b.cx;
        return a.cy - b.cy;
    });
    return info.map(i => i.code);
}

module.exports = {matchText, cutAtNull, decoderLabel, decodeText, nextCamera, orderCodes};
