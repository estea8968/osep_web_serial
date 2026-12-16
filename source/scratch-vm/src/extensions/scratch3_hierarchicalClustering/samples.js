// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/**
 * 範例資料：16 種動物（自編，數值是給國小學生分群用的簡化特徵，不是精確的生物資料）
 * 特徵：腳的數量、體型（1 很小～5 很大）、有毛、有羽毛、有鱗片、會飛、住在水裡（有 = 1、沒有 = 0）
 * 「課本分類」是文字欄位，分群時自動忽略，用來和 AI 的分群對照（例：鯨魚、海豚、蝙蝠是哺乳類，但特徵比較像魚、鳥）
 */
'use strict';

// 腳、體型、毛、羽毛、鱗片、會飛、水裡、課本分類（0 哺乳 1 鳥 2 魚 3 爬蟲 4 兩生）
const ANIMALS = [
    ['dog', [4, 3, 1, 0, 0, 0, 0], 0],
    ['cat', [4, 2, 1, 0, 0, 0, 0], 0],
    ['lion', [4, 4, 1, 0, 0, 0, 0], 0],
    ['elephant', [4, 5, 1, 0, 0, 0, 0], 0],
    ['whale', [0, 5, 0, 0, 0, 0, 1], 0],
    ['dolphin', [0, 4, 0, 0, 0, 0, 1], 0],
    ['bat', [2, 1, 1, 0, 0, 1, 0], 0],
    ['sparrow', [2, 1, 0, 1, 0, 1, 0], 1],
    ['eagle', [2, 2, 0, 1, 0, 1, 0], 1],
    ['penguin', [2, 2, 0, 1, 0, 0, 1], 1],
    ['ostrich', [2, 4, 0, 1, 0, 0, 0], 1],
    ['goldfish', [0, 1, 0, 0, 1, 0, 1], 2],
    ['shark', [0, 4, 0, 0, 1, 0, 1], 2],
    ['turtle', [4, 2, 0, 0, 1, 0, 1], 3],
    ['snake', [0, 2, 0, 0, 1, 0, 0], 3],
    ['frog', [4, 1, 0, 0, 0, 0, 1], 4]
];

const NAMES = {
    'en': {
        dog: 'dog', cat: 'cat', lion: 'lion', elephant: 'elephant', whale: 'whale', dolphin: 'dolphin',
        bat: 'bat', sparrow: 'sparrow', eagle: 'eagle', penguin: 'penguin', ostrich: 'ostrich',
        goldfish: 'goldfish', shark: 'shark', turtle: 'turtle', snake: 'snake', frog: 'frog'
    },
    'zh-tw': {
        dog: '狗', cat: '貓', lion: '獅子', elephant: '大象', whale: '鯨魚', dolphin: '海豚',
        bat: '蝙蝠', sparrow: '麻雀', eagle: '老鷹', penguin: '企鵝', ostrich: '鴕鳥',
        goldfish: '金魚', shark: '鯊魚', turtle: '烏龜', snake: '蛇', frog: '青蛙'
    },
    'zh-cn': {
        dog: '狗', cat: '猫', lion: '狮子', elephant: '大象', whale: '鲸鱼', dolphin: '海豚',
        bat: '蝙蝠', sparrow: '麻雀', eagle: '老鹰', penguin: '企鹅', ostrich: '鸵鸟',
        goldfish: '金鱼', shark: '鲨鱼', turtle: '乌龟', snake: '蛇', frog: '青蛙'
    }
};

const COLS = {
    'en': ['Animal', 'Legs', 'Size (1-5)', 'Fur', 'Feathers', 'Scales', 'Flies', 'Lives in water',
        'Textbook class'],
    'zh-tw': ['動物名稱', '腳的數量', '體型(1～5)', '有毛', '有羽毛', '有鱗片', '會飛', '住在水裡', '課本分類'],
    'zh-cn': ['动物名称', '脚的数量', '体型(1～5)', '有毛', '有羽毛', '有鳞片', '会飞', '住在水里', '课本分类']
};

const CLASSES = {
    'en': ['mammal', 'bird', 'fish', 'reptile', 'amphibian'],
    'zh-tw': ['哺乳類', '鳥類', '魚類', '爬蟲類', '兩生類'],
    'zh-cn': ['哺乳类', '鸟类', '鱼类', '爬行类', '两栖类']
};

/** 範例資料（依語言）：{rows, label: 標籤欄, classCol: 課本分類欄} */
function get (locale) {
    const lang = COLS[locale] ? locale : 'en';
    const cols = COLS[lang];
    const rows = ANIMALS.map(a => {
        const r = {};
        r[cols[0]] = NAMES[lang][a[0]];
        a[1].forEach((v, j) => {
            r[cols[j + 1]] = String(v);
        });
        r[cols[8]] = CLASSES[lang][a[2]];
        return r;
    });
    return {rows, columns: cols.slice(), label: cols[0], classCol: cols[8]};
}

/** 範例清單（下拉選單的值；要加範例時在這裡加，並在 translation.js 加 sample_<值>） */
const SAMPLES = ['animals'];

/**
 * 範例對應的 Google 試算表（知道連結的任何人都能檢視）
 * 內容和上面的範例完全相同；改範例時要一起改試算表
 */
const SHEETS = {
    animals: {
        'zh-tw': 'https://docs.google.com/spreadsheets/d/1t_czYE_u7IZu-5WkesVVlK19jIXtJXCxjQ5gm7AboDk/edit?usp=sharing'
    }
};

/** 範例試算表的網址；沒有該語言的就用繁體中文版，都沒有回傳 '' */
function sheetUrl (name, locale) {
    const s = SHEETS[name] || {};
    return s[locale] || s['zh-tw'] || '';
}

module.exports = {get, SAMPLES, SHEETS, sheetUrl};
