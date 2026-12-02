// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 從 CDN 載入 zxing-wasm（ZXing-C++ 的 WebAssembly 版）的讀取器。
 * 比 jsQR 會讀模糊、小又密的 QR Code，也能一次讀出畫面裡的好幾個（例如電子發票左右兩個）。
 * 載入失敗（沒有網路等）時回傳 null，擴充功能改用打包好的 jsQR。
 * 不可使用 async/await。
 */
const ZXING_VERSION = '3.1.7';
const ZXING_BASE = `https://cdn.jsdelivr.net/npm/zxing-wasm@${ZXING_VERSION}/dist`;
const ZXING_URL = `${ZXING_BASE}/es/reader/index.js`;

/** 用動態 import 從 CDN 載入（避開 webpack 打包 ES module 的問題） */
const defaultImport = url => {
    const dynamicImport = new Function('url', 'return import(url)'); // eslint-disable-line no-new-func
    return dynamicImport(url);
};

let loading = null;

/**
 * 載入 zxing-wasm 並下載、初始化 wasm（只做一次）
 * @param {function} [importFn] 測試用
 * @return {Promise<?object>} zxing-wasm 模組；失敗時是 null
 */
const loadZXing = importFn => {
    if (loading) return loading;
    loading = (importFn || defaultImport)(ZXING_URL)
        .then(mod => {
            // wasm 也從同一個 CDN、同一個版本下載
            const ready = mod.prepareZXingModule({
                overrides: {
                    locateFile: (path, prefix) => (/\.wasm$/.test(path) ? `${ZXING_BASE}/reader/${path}` : prefix + path)
                },
                fireImmediately: true
            });
            return Promise.resolve(ready).then(() => mod);
        })
        .catch(err => {
            console.warn('QR Code: zxing-wasm 載入失敗，改用 jsQR', err);
            return null;
        });
    return loading;
};

module.exports = {loadZXing, ZXING_VERSION, ZXING_URL};
