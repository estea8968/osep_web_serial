// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
export const name = {
    'en': 'Claude',
    'zh-tw': 'Claude AI',
    'zh-cn': 'Claude AI'
};

export const set_api_key = {
    'en': 'Claude API key [KEY]',
    'zh-tw': 'Claude金鑰 [KEY]',
    'zh-cn': 'Claude 密钥 [KEY]'
};
export const set_access_code = {
    'en': 'set class access code [CODE]',
    'zh-tw': '設定使用密碼 [CODE]',
    'zh-cn': '设置使用密码 [CODE]'
};
export const set_proxy_url = {
    'en': 'set relay (GAS) URL [URL]',
    'zh-tw': '設定中繼(GAS)網址 [URL]',
    'zh-cn': '设置中继(GAS)网址 [URL]'
};
export const set_model = {
    'en': 'configure modle of[MODEL]',
    'zh-tw': '設定AI模型為[MODEL]',
    'zh-cn': '设置 AI 模型为[MODEL]'
};
export const set_system = {
    'en': 'configure system of[SYSTEM]',
    'zh-tw': '設定AI身份為[SYSTEM]',
    'zh-cn': '设置 AI 身份为[SYSTEM]'
};
export const set_max_tokens = {
    'en': 'configure max token of[TOKENS]',
    'zh-tw': '設定最大代幣[TOKENS]',
    'zh-cn': '设置最大 token 数[TOKENS]'
};
export const set_temperature = {
    'en': 'configure temperature of[TEMP]',
    'zh-tw': '輸出溫度(0真實與1創意)[TEMP]',
    'zh-cn': '输出温度(0 严谨，1 创意)[TEMP]'
};
export const set_memory = {
    'en': 'turn conversation memory [ONOFF]',
    'zh-tw': '對話記憶 [ONOFF]',
    'zh-cn': '对话记忆 [ONOFF]'
};
export const clear_history = {
    'en': 'clear conversation history',
    'zh-tw': '清除對話紀錄',
    'zh-cn': '清除对话记录'
};
export const ask = {
    'en': 'talk text of [QUESTION]',
    'zh-tw': '聊天內容[QUESTION]',
    'zh-cn': '聊天内容[QUESTION]'
};
export const ask_stage = {
    'en': 'show stage to Claude and ask [QUESTION] and wait',
    'zh-tw': '讓 Claude 看舞台並問 [QUESTION] 並等待',
    'zh-cn': '让 Claude 看舞台并问 [QUESTION] 并等待'
};
export const ask_code = {
    'en': 'show code of [TARGET] to Claude and ask [QUESTION] and wait',
    'zh-tw': '讓 Claude 看 [TARGET] 的程式並問 [QUESTION] 並等待',
    'zh-cn': '让 Claude 看 [TARGET] 的程序并问 [QUESTION] 并等待'
};
export const get_code = {
    'en': 'code of [TARGET]',
    'zh-tw': '[TARGET] 的程式',
    'zh-cn': '[TARGET] 的程序'
};
export const target_menu = {
    'en': ['this sprite', 'Stage', 'all sprites'],
    'zh-tw': ['這個角色', '舞台', '全部角色'],
    'zh-cn': ['这个角色', '舞台', '全部角色']
};
// 送給 Claude 的問題：{CODE} 換成程式文字，{QUESTION} 換成學生的問題
export const code_prompt = {
    'en': 'Below is the code of a Scratch 3.0 project, written as text (scratchblocks style: ' +
        '(round) is a number or reporter, [square] is text or a dropdown, <hexagon> is a condition, ' +
        'indented lines are inside the block above, "end" closes a C block, lines starting with // are notes).\n\n' +
        '```\n{CODE}\n```\n\nQuestion: {QUESTION}',
    'zh-tw': '以下是一個 Scratch 3.0 專案的程式，已轉成文字（scratchblocks 寫法：(圓框) 是數字或報告積木、' +
        '[方框] 是文字或下拉選單、<六角形> 是條件、縮排的積木包在上一塊積木裡面、end 是 C 型積木的結尾、// 開頭是說明）。\n\n' +
        '```\n{CODE}\n```\n\n問題：{QUESTION}',
    'zh-cn': '以下是一个 Scratch 3.0 项目的程序，已转成文字（scratchblocks 写法：(圆框) 是数字或报告积木、' +
        '[方框] 是文字或下拉菜单、<六边形> 是条件、缩进的积木包在上一块积木里面、end 是 C 形积木的结尾、// 开头是说明）。\n\n' +
        '```\n{CODE}\n```\n\n问题：{QUESTION}'
};
export const ask_reporter = {
    'en': 'answer from Claude to [QUESTION]',
    'zh-tw': 'Claude 對 [QUESTION] 的回答',
    'zh-cn': 'Claude 对 [QUESTION] 的回答'
};
export const answer = {
    'en': 'Claude answer',
    'zh-tw': 'Claude 回應訊息',
    'zh-cn': 'Claude 回复内容'
};
export const status = {
    'en': 'Claude status',
    'zh-tw': 'Claude 狀態',
    'zh-cn': 'Claude 状态'
};
export const is_busy = {
    'en': 'Claude is thinking?',
    'zh-tw': 'Claude 思考中?',
    'zh-cn': 'Claude 思考中?'
};
export const copy_text = {
    'en': 'copy [TEXT] to clipboard',
    'zh-tw': '複製 [TEXT] 到剪貼簿',
    'zh-cn': '复制 [TEXT] 到剪贴板'
};

export const onoff = {
    'en': ['on', 'off'],
    'zh-tw': ['開啟', '關閉'],
    'zh-cn': ['开启', '关闭']
};

export const default_question = {
    'en': 'Hello! Introduce yourself in one sentence.',
    'zh-tw': '你好！用一句話介紹你自己。',
    'zh-cn': '你好！用一句话介绍你自己。'
};
export const default_code_question = {
    'en': 'Explain what this program does',
    'zh-tw': '這段程式在做什麼？',
    'zh-cn': '这段程序在做什么？'
};
export const default_stage_question = {
    'en': 'What do you see on the stage?',
    'zh-tw': '舞台上有什麼？',
    'zh-cn': '舞台上有什么？'
};
export const default_system = {
    'en': 'You are a friendly assistant. Answer briefly.',
    'zh-tw': '你是親切的助教，請用繁體中文簡短回答。',
    'zh-cn': '你是亲切的助教，请用简体中文简短回答。'
};

// 狀態
export const status_idle = {
    'en': 'ready',
    'zh-tw': '待命',
    'zh-cn': '待命'
};
export const status_busy = {
    'en': 'thinking…',
    'zh-tw': '思考中…',
    'zh-cn': '思考中…'
};
export const status_done = {
    'en': 'done',
    'zh-tw': '完成',
    'zh-cn': '完成'
};
export const status_truncated = {
    'en': 'done (reply cut off: increase max length)',
    'zh-tw': '完成（回應被截斷，可調高最大長度）',
    'zh-cn': '完成（回复被截断，可调高最大长度）'
};

// 錯誤（key = ClaudeClient 的錯誤 code）
export const errors = {
    NO_TARGET: {
        'en': 'Cannot find that sprite',
        'zh-tw': '找不到這個角色',
        'zh-cn': '找不到这个角色'
    },
    NO_KEY: {
        'en': 'Please set your Claude API key first (Claude API key block)',
        'zh-tw': '請先用「Claude金鑰」積木設定你的 Claude API 金鑰',
        'zh-cn': '请先用“Claude 密钥”积木设置你的 Claude API 密钥'
    },
    DAILY_LIMIT: {
        'en': 'Daily usage limit reached, try again tomorrow',
        'zh-tw': '今天的使用次數已達上限，明天再試',
        'zh-cn': '今天的使用次数已达上限，明天再试'
    },
    ACCESS_DENIED: {
        'en': 'Wrong access code',
        'zh-tw': '使用密碼錯誤',
        'zh-cn': '使用密码错误'
    },
    MODEL_NOT_ALLOWED: {
        'en': 'This model is not allowed by the relay',
        'zh-tw': '中繼不允許使用這個模型',
        'zh-cn': '中继不允许使用这个模型'
    },
    PROXY_SETUP: {
        'en': 'Relay is not set up correctly',
        'zh-tw': '中繼設定有誤',
        'zh-cn': '中继设置有误'
    },
    PROXY_NETWORK: {
        'en': 'Cannot reach the relay (check URL and that access is "Anyone")',
        'zh-tw': '連不到中繼（檢查網址，以及部署的存取權是否為「任何人」）',
        'zh-cn': '连不上中继（检查网址，以及部署的访问权限是否为“任何人”）'
    },
    EMPTY_QUESTION: {
        'en': 'The question is empty',
        'zh-tw': '問題不能是空的',
        'zh-cn': '问题不能为空'
    },
    NO_IMAGE: {
        'en': 'Could not capture the stage',
        'zh-tw': '無法擷取舞台畫面',
        'zh-cn': '无法截取舞台画面'
    },
    BAD_KEY: {
        'en': 'Invalid API key',
        'zh-tw': 'API 金鑰錯誤或已失效',
        'zh-cn': 'API 密钥错误或已失效'
    },
    FORBIDDEN: {
        'en': 'This key has no permission for this request',
        'zh-tw': '此金鑰沒有權限',
        'zh-cn': '此密钥没有权限'
    },
    BAD_MODEL: {
        'en': 'Model not found, check the model name',
        'zh-tw': '找不到這個模型，請檢查模型名稱',
        'zh-cn': '找不到这个模型，请检查模型名称'
    },
    BAD_REQUEST: {
        'en': 'Request rejected',
        'zh-tw': '請求內容有誤',
        'zh-cn': '请求内容有误'
    },
    TOO_LARGE: {
        'en': 'Request too large',
        'zh-tw': '送出的內容太大',
        'zh-cn': '发送的内容太大'
    },
    RATE_LIMIT: {
        'en': 'Too many requests or out of credit, wait and try again',
        'zh-tw': '請求太頻繁或額度不足，請稍後再試',
        'zh-cn': '请求太频繁或额度不足，请稍后再试'
    },
    OVERLOADED: {
        'en': 'Claude is busy right now, try again later',
        'zh-tw': 'Claude 伺服器忙碌中，請稍後再試',
        'zh-cn': 'Claude 服务器繁忙，请稍后再试'
    },
    SERVER: {
        'en': 'Server error, try again later',
        'zh-tw': '伺服器錯誤，請稍後再試',
        'zh-cn': '服务器错误，请稍后再试'
    },
    TIMEOUT: {
        'en': 'Timed out',
        'zh-tw': '等待逾時',
        'zh-cn': '等待超时'
    },
    NETWORK: {
        'en': 'Network error',
        'zh-tw': '網路連線錯誤',
        'zh-cn': '网络连接错误'
    },
    REFUSAL: {
        'en': 'Claude declined to answer this',
        'zh-tw': 'Claude 無法回答這個問題',
        'zh-cn': 'Claude 无法回答这个问题'
    },
    BAD_RESPONSE: {
        'en': 'Unexpected response',
        'zh-tw': '回應格式異常',
        'zh-cn': '回复格式异常'
    },
    HTTP: {
        'en': 'Request failed',
        'zh-tw': '請求失敗',
        'zh-cn': '请求失败'
    }
};
export const error_prefix = {
    'en': 'Error: ',
    'zh-tw': '錯誤：',
    'zh-cn': '错误：'
};
