export const name = {
    'en': "Speech to Text",
    'zh-tw': "語音轉文字",
    'zh-cn': '语音转文字'
};

// new/ 注入版（id speechToText）的積木分類名稱，和原作者的「語音轉文字」分開
export const nameNew = {
    'en': "Speech Recognition",
    'zh-tw': "語音辨識",
    'zh-cn': '语音识别'
};

export const voicetoTEXT = {
    'en': "transcribed text",
    'zh-tw': "語音文字",
    'zh-cn': '语音文字'
};

export const pauseVoice = {
    'en': "pause speech to text",
    'zh-tw': "暫停語音辨識",
    'zh-cn': '暂停语音识别'
};

export const nullTEXT = {
    'en': "clear transcribed text",
    'zh-tw': "清除語音文字",
    'zh-cn': '清除语音文字'
};

export const beginVoice = {
    'en': "launch speech to text",
    'zh-tw': "語音辨識開始",
    'zh-cn': '语音识别开始'
};

// 選單顯示的文字；存進專案的值固定用 stt-core.js 的 LANGS[].value（原作者中文介面的文字）
export const lang_List = {
    'en': ['Chinese (Traditional)', 'English', 'Japanese', 'Korean', 'Chinese (Simplified)', 'Cantonese'],
    'zh-tw': ['繁中文', 'English', '日文', '한국어', '简中文', '粵語'],
    'zh-cn': ['繁体中文', 'English', '日语', '한국어', '简体中文', '粤语'],
};

export const setLang ={
    'en': "Lang set [LANG]",
    'zh-tw': "語音設為[LANG]",
    'zh-cn': '语音设为[LANG]'
};

export const listenAndWait = {
    'en': "listen and wait for a sentence",
    'zh-tw': "語音辨識一句話並等待",
    'zh-cn': '语音识别一句话并等待'
};

export const whenSentence = {
    'en': "when a sentence is recognized",
    'zh-tw': "當辨識到一句話",
    'zh-cn': '当识别到一句话'
};

export const whenHeard = {
    'en': "when I hear [TEXT]",
    'zh-tw': "當聽到 [TEXT]",
    'zh-cn': '当听到 [TEXT]'
};

export const whenHeardDefault = {
    'en': "hello",
    'zh-tw': "你好",
    'zh-cn': '你好'
};

export const interimText = {
    'en': "text being spoken",
    'zh-tw': "還沒說完的文字",
    'zh-cn': '还没说完的文字'
};

export const allText = {
    'en': "all transcribed text",
    'zh-tw': "全部語音文字",
    'zh-cn': '全部语音文字'
};

export const isListening = {
    'en': "listening?",
    'zh-tw': "正在語音辨識？",
    'zh-cn': '正在语音识别？'
};

export const errorText = {
    'en': "speech recognition error",
    'zh-tw': "語音辨識錯誤訊息",
    'zh-cn': '语音识别错误信息'
};

// 錯誤代碼（SpeechRecognitionErrorEvent.error 與自訂的）→ 給學生看的訊息
export const errors = {
    'unsupported': {
        'en': "This browser does not support speech recognition. Please use Chrome or Edge.",
        'zh-tw': "這個瀏覽器不支援語音辨識，請改用 Chrome 或 Edge",
        'zh-cn': '这个浏览器不支持语音识别，请改用 Chrome 或 Edge'
    },
    'not-allowed': {
        'en': "Microphone permission was denied.",
        'zh-tw': "麥克風權限被拒絕，請在網址列左邊允許使用麥克風",
        'zh-cn': '麦克风权限被拒绝，请在地址栏左侧允许使用麦克风'
    },
    'service-not-allowed': {
        'en': "The speech recognition service is not allowed in this browser.",
        'zh-tw': "瀏覽器不允許使用語音辨識服務",
        'zh-cn': '浏览器不允许使用语音识别服务'
    },
    'audio-capture': {
        'en': "No microphone was found.",
        'zh-tw': "找不到麥克風",
        'zh-cn': '找不到麦克风'
    },
    'network': {
        'en': "Network error. Speech recognition needs an internet connection.",
        'zh-tw': "網路錯誤，語音辨識需要連上網路",
        'zh-cn': '网络错误，语音识别需要联网'
    },
    'language-not-supported': {
        'en': "This language is not supported.",
        'zh-tw': "不支援這個語言",
        'zh-cn': '不支持这个语言'
    },
    'bad-lang': {
        'en': "Unknown language.",
        'zh-tw': "看不懂這個語言設定",
        'zh-cn': '看不懂这个语言设置'
    },
    'stopped': {
        'en': "Speech recognition stopped. Please start it again.",
        'zh-tw': "語音辨識停止了，請重新開始",
        'zh-cn': '语音识别停止了，请重新开始'
    }
};
