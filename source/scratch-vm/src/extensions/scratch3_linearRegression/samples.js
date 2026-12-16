// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 範例資料：10 位學生的身高、體重、1600 公尺跑步時間（自編，不是真實資料）
 * 身高 → 跑步時間：斜率 −0.07、r −0.64（中度負相關）
 * 身高 → 體重：斜率 0.53、r 0.62（中度正相關）
 */
'use strict';

const HEIGHT = [150, 155, 158, 160, 163, 165, 168, 170, 174, 178];
const WEIGHT = [42, 53, 45, 58, 47, 62, 50, 49, 63, 60];
const RUN = [9.6, 7.9, 8.4, 9.3, 7.2, 8.9, 7.0, 8.6, 7.5, 6.9];

const NAMES = {
    'en': ['Amy', 'Ben', 'Cindy', 'David', 'Emma', 'Frank', 'Grace', 'Henry', 'Ivy', 'Jack'],
    'zh-tw': ['小安', '小博', '小晴', '小德', '小恩', '小方', '小瑜', '小翰', '小宜', '小傑'],
    'zh-cn': ['小安', '小博', '小晴', '小德', '小恩', '小方', '小瑜', '小翰', '小宜', '小杰']
};

const COLS = {
    'en': ['Name', 'Height (cm)', 'Weight (kg)', '1600 m run time (min)'],
    'zh-tw': ['姓名', '身高(公分)', '體重(公斤)', '1600公尺跑步時間(分)'],
    'zh-cn': ['姓名', '身高(厘米)', '体重(千克)', '1600米跑步时间(分)']
};

/** @returns {{rows: object[], columns: string[], x: string, y: string}} */
function get (locale) {
    const cols = COLS[locale] || COLS.en;
    const names = NAMES[locale] || NAMES.en;
    const rows = HEIGHT.map((h, i) => ({
        [cols[0]]: names[i],
        [cols[1]]: String(h),
        [cols[2]]: String(WEIGHT[i]),
        [cols[3]]: String(RUN[i])
    }));
    return {rows, columns: cols.slice(), x: cols[1], y: cols[3]};
}

/** 範例清單（下拉選單的值；要加範例時在這裡加，並在 translation.js 加 sample_<值>） */
const SAMPLES = ['run'];

/**
 * 範例對應的 Google 試算表（知道連結的任何人都能檢視）
 * 內容和上面的範例完全相同；改範例時要一起改試算表
 */
const SHEETS = {
    run: {'zh-tw': 'https://docs.google.com/spreadsheets/d/1TbgXWfonTP6TDh3sQW-RCwvXab9Vznnj6fkV_XNAOu0/edit?usp=sharing'}
};

/** 範例試算表的網址；沒有該語言的就用繁體中文版，都沒有回傳 '' */
function sheetUrl (name, locale) {
    const s = SHEETS[name] || {};
    return s[locale] || s['zh-tw'] || '';
}

module.exports = {get, COLS, SAMPLES, SHEETS, sheetUrl};
