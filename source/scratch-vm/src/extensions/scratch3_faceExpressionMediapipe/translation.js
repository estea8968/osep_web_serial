// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/* 中英文字（CommonJS，可直接在 Node 測試） */
const t = (en, zh, cn) => ({'en': en, 'zh-tw': zh, 'zh-cn': cn});

module.exports = {
    title: t('Face Expression (MediaPipe)', '臉部表情辨識 (MediaPipe)', '人脸表情识别 (MediaPipe)'),

    // 積木
    videoToggle: t('set video to [VIDEO_STATE]', '視訊設為 [VIDEO_STATE]', '视频设为 [VIDEO_STATE]'),
    start: t('start face expression recognition', '開始臉部表情辨識', '开始人脸表情识别'),
    stop: t('stop face expression recognition', '停止臉部表情辨識', '停止人脸表情识别'),
    whenEmotion: t('when facial emotion becomes [EMOTION]', '當臉部情緒變成 [EMOTION]', '当人脸情绪变成 [EMOTION]'),
    faceDetected: t('face detected?', '偵測到臉部?', '检测到人脸?'),
    isEmotion: t('facial emotion is [EMOTION]?', '臉部情緒是 [EMOTION]?', '人脸情绪是 [EMOTION]?'),
    emotion: t('facial emotion', '臉部情緒', '人脸情绪'),
    confidence: t('facial expression confidence', '臉部表情置信度', '人脸表情置信度'),
    emotionScore: t('score of [EMOTION]', '[EMOTION] 的分數', '[EMOTION] 的分数'),
    action: t('[ACTION] amount', '[ACTION] 的程度', '[ACTION] 的程度'),
    face: t('face [PROP]', '臉部 [PROP]', '人脸 [PROP]'),
    blendshape: t('blendshape [NAME] value', '表情係數 [NAME] 的值', '表情系数 [NAME] 的值'),
    status: t('recognition status', '辨識狀態', '识别状态'),

    // 選單
    off: t('off', '關閉', '关闭'),
    on: t('on', '開啟', '开启'),
    onFlipped: t('on flipped', '翻轉', '镜像'),

    emotion_neutral: t('neutral', '平靜', '平静'),
    emotion_happy: t('happy', '開心', '开心'),
    emotion_sad: t('sad', '難過', '难过'),
    emotion_angry: t('angry', '生氣', '生气'),
    emotion_fearful: t('fearful', '害怕', '害怕'),
    emotion_disgusted: t('disgusted', '厭惡', '厌恶'),
    emotion_surprised: t('surprised', '驚訝', '惊讶'),
    emotion_noFace: t('no face detected', '無法偵測到臉部', '无法检测到人脸'),

    action_smile: t('smile', '微笑', '微笑'),
    action_mouthOpen: t('mouth open', '張嘴', '张嘴'),
    action_leftEyeClosed: t('left eye closed', '閉左眼', '闭左眼'),
    action_rightEyeClosed: t('right eye closed', '閉右眼', '闭右眼'),
    action_browUp: t('eyebrows raised', '挑眉', '挑眉'),
    action_browDown: t('eyebrows lowered', '皺眉', '皱眉'),
    action_pucker: t('pucker lips', '嘟嘴', '嘟嘴'),
    action_cheekPuff: t('cheek puff', '鼓臉頰', '鼓腮帮'),
    action_noseSneer: t('nose wrinkle', '皺鼻子', '皱鼻子'),
    action_mouthFrown: t('mouth corners down', '嘴角下垂', '嘴角下垂'),
    action_eyeWide: t('eyes wide open', '眼睛睜大', '眼睛睁大'),

    prop_x: t('x', 'x 座標', 'x 坐标'),
    prop_y: t('y', 'y 座標', 'y 坐标'),
    prop_width: t('width', '寬度', '宽度'),
    prop_height: t('height', '高度', '高度'),
    prop_yaw: t('turn left/right (°)', '左右轉角度', '左右转头角度'),
    prop_pitch: t('look up/down (°)', '上下抬頭角度', '上下抬头角度'),
    prop_roll: t('tilt (°)', '歪頭角度', '歪头角度'),

    // 狀態
    status_idle: t('Not started', '尚未開始', '尚未开始'),
    status_loading: t('Loading MediaPipe model...', 'MediaPipe 模型載入中…', 'MediaPipe 模型加载中…'),
    status_camera: t('Opening camera...', '開啟攝影機中…', '正在打开摄像头…'),
    status_running: t('Recognizing', '辨識中', '识别中'),
    status_stopped: t('Stopped', '已停止', '已停止'),
    status_videoOff: t('Video is off, set video to On', '視訊已關閉，請把視訊設為開啟', '视频已关闭，请把视频设为开启'),
    status_errCamera: t('Error: cannot open camera, please allow camera access in the browser',
        '錯誤：無法開啟攝影機，請允許瀏覽器使用攝影機',
        '错误：无法打开摄像头，请允许浏览器使用摄像头'),
    status_errLibrary: t('Error: cannot load MediaPipe library (check the internet connection)',
        '錯誤：無法載入 MediaPipe 程式庫（請確認網路連線）',
        '错误：无法加载 MediaPipe 库（请检查网络连接）'),
    status_errWasm: t('Error: cannot load MediaPipe WebAssembly files', '錯誤：無法載入 MediaPipe WebAssembly 檔案',
        '错误：无法加载 MediaPipe WebAssembly 文件'),
    status_errModel: t('Error: cannot load the face model', '錯誤：無法載入臉部模型', '错误：无法加载人脸模型'),
    status_errOther: t('Error', '錯誤', '错误')
};
