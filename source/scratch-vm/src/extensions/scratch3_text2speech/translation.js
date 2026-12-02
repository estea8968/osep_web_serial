// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
// 文字轉語音（改寫自 Scratch 官方 text2speech）新增積木的文字。
// 原本 3 塊積木（唸出、語音設為、語言設為）的文字沿用 Scratch 官方翻譯（format-message 的 text2speech.* 訊息）。

// new/ 注入版（id textToSpeech）的積木分類名稱，和官方的「文字轉語音」分開
export const nameNew = {
    'en': 'Read Aloud',
    'zh-tw': '語音朗讀'
};

export const speak = {
    'en': 'start speaking [WORDS]',
    'zh-tw': '開始唸 [WORDS]'
};

export const setBrowserVoice = {
    'en': 'set browser voice to [NAME]',
    'zh-tw': '瀏覽器聲音設為 [NAME]'
};

export const autoVoice = {
    'en': 'auto (by language)',
    'zh-tw': '自動（依語言）'
};

export const noVoice = {
    'en': '(no browser voices)',
    'zh-tw': '（沒有瀏覽器聲音）'
};

export const online = {
    'en': ' (online)',
    'zh-tw': '（線上）'
};

export const setRate = {
    'en': 'set speed to [RATE] %',
    'zh-tw': '語速設為 [RATE] %'
};

export const setPitch = {
    'en': 'set pitch to [PITCH] %',
    'zh-tw': '音高設為 [PITCH] %'
};

export const setVolume = {
    'en': 'set speech volume to [VOLUME] %',
    'zh-tw': '朗讀音量設為 [VOLUME] %'
};

export const stopSpeaking = {
    'en': 'stop speaking',
    'zh-tw': '停止唸'
};

export const isSpeaking = {
    'en': 'speaking?',
    'zh-tw': '正在唸？'
};

export const currentVoice = {
    'en': 'current voice',
    'zh-tw': '目前聲音'
};

export const voiceCount = {
    'en': 'number of browser voices',
    'zh-tw': '瀏覽器聲音數量'
};

export const voiceNameAt = {
    'en': 'browser voice [N]',
    'zh-tw': '第 [N] 個瀏覽器聲音'
};

export const errorText = {
    'en': 'speech error',
    'zh-tw': '朗讀錯誤訊息'
};

export const scratchVoice = {
    'en': 'Scratch voice: ',
    'zh-tw': 'Scratch 語音：'
};

export const errNoBrowser = {
    'en': 'This browser has no built-in voices; using the Scratch voice instead.',
    'zh-tw': '這個瀏覽器沒有內建聲音，改用 Scratch 語音'
};

export const errVoiceNotFound = {
    'en': 'Voice not found: ',
    'zh-tw': '找不到聲音：'
};

export const errService = {
    'en': 'Could not reach the Scratch speech service',
    'zh-tw': '連不上 Scratch 語音服務'
};

export const errBrowser = {
    'en': 'The browser could not speak: ',
    'zh-tw': '瀏覽器唸不出來：'
};
