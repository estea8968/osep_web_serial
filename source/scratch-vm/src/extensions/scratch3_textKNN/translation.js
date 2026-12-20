// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/* 中英文字（CommonJS，可直接在 Node 測試） */
const t = (en, zh, cn) => ({'en': en, 'zh-tw': zh, 'zh-cn': cn});

module.exports = {
    title: t('Text Classifier (KNN)', '文字分類（KNN）', '文本分类（KNN）'),

    // 積木：載入資料
    openSample: t('open sample data [SAMPLE]', '開啟範例資料 [SAMPLE]', '打开示例数据 [SAMPLE]'),
    loadSample: t('load sample [SAMPLE]', '載入範例 [SAMPLE]', '加载示例 [SAMPLE]'),
    clearData: t('clear training data', '清除訓練資料', '清除训练数据'),
    addExample: t('add training sentence [TEXT] label [LABEL]', '加入訓練句子 [TEXT] 類別 [LABEL]',
        '加入训练句子 [TEXT] 类别 [LABEL]'),
    loadFromSheet: t('load training data from Google data [DATA] sentence column [TEXTCOL] label column [LABELCOL]',
        '從 Google 資料 [DATA] 讀入訓練資料，句子欄 [TEXTCOL] 類別欄 [LABELCOL]',
        '从 Google 数据 [DATA] 读入训练数据，句子列 [TEXTCOL] 类别列 [LABELCOL]'),
    // 隱藏的舊積木
    setData: t('set data to [DATA]', '設定資料為 [DATA]', '设置数据为 [DATA]'),
    dataCount: t('number of training sentences', '訓練句子數量', '训练句子数量'),
    labelList: t('all labels', '所有類別', '所有类别'),
    labelCount: t('number of sentences labelled [LABEL]', '類別 [LABEL] 的句子數量', '类别 [LABEL] 的句子数量'),

    // 積木：文字處理
    setSplit: t('split Chinese text into [SPLIT]', '中文切詞方式設為 [SPLIT]', '中文切词方式设为 [SPLIT]'),
    wordsOf: t('words of [TEXT]', '[TEXT] 的詞', '[TEXT] 的词'),

    // 積木：訓練與預測
    train: t('train model', '訓練模型', '训练模型'),
    setK: t('set K to [K]', '設定 K 為 [K]', '设置 K 为 [K]'),
    classify: t('label of [TEXT]', '[TEXT] 的類別', '[TEXT] 的类别'),
    isLabel: t('[TEXT] is [LABEL]?', '[TEXT] 是 [LABEL]？', '[TEXT] 是 [LABEL]？'),
    confidence: t('confidence for [TEXT]', '[TEXT] 的信心', '[TEXT] 的置信度'),
    reasons: t('nearest sentences to [TEXT]', '[TEXT] 的判斷依據', '[TEXT] 的判断依据'),
    showTable: t('show neighbor table', '顯示鄰居表', '显示邻居表'),
    closeTable: t('close neighbor table', '關閉鄰居表', '关闭邻居表'),

    // 積木：檢查模型
    status: t('classifier status', '分類器狀態', '分类器状态'),
    accuracy: t('cross-validation accuracy', '交叉驗證正確率', '交叉验证准确率'),

    // 預設值、選單
    defText: t('I am so happy today', '今天好開心', '今天好开心'),
    defLabels: t('happy, sad', '開心、難過', '开心、难过'),
    colText: t('sentence', '句子', '句子'),
    colLabel: t('label', '類別', '类别'),
    sample_mood: t('mood (happy / sad / angry)', '心情（開心／難過／生氣）', '心情（开心/难过/生气）'),
    sample_scam: t('scam messages (scam / normal)', '防詐簡訊（詐騙／正常）', '防诈骗短信（诈骗/正常）'),
    split_char: t('single characters', '單字', '单字'),
    split_bigram: t('pairs of characters', '兩字一組', '两字一组'),
    split_both: t('single characters and pairs', '單字與兩字一組', '单字与两字一组'),

    // 格式
    listSep: t(', ', '、', '、'),
    reasonItem: t('{text} ({label})', '{text}（{label}）', '{text}（{label}）'),

    // 狀態
    st_noData: t('No data loaded yet', '尚未載入資料', '尚未加载数据'),
    st_loaded: t('Loaded {n} sentences, not trained yet', '已載入 {n} 句，尚未訓練', '已加载 {n} 句，尚未训练'),
    st_trained: t('Trained: {n} sentences, {c} classes, K = {k}', '已訓練：{n} 句、{c} 類、K = {k}',
        '已训练：{n} 句、{c} 类、K = {k}'),
    st_loading: t('Loading the spreadsheet…', '正在讀取試算表…', '正在读取电子表格…'),
    st_sheetBlocked: t('new tab blocked: click the link on the page, or allow pop-ups for this site',
        '新分頁被擋住了：請點畫面上的連結，或允許此網站開啟彈出視窗', '新标签页被拦截：请点击画面上的链接，或允许此网站打开弹出窗口'),
    st_sheetNone: t('the sample spreadsheet is not available yet', '範例試算表的連結還沒設定', '示例表格的链接还没有设置'),
    sheetLink: t('Open the sample spreadsheet', '開啟範例試算表', '打开示例表格'),
    st_skipped: t(' ({s} rows with a blank sentence or class were skipped)', '（略過 {s} 列句子或類別空白的資料）',
        '（略过 {s} 行句子或类别空白的数据）'),
    st_big: t(' (more than 500 sentences: predicting may be slow)', '（超過 500 句，預測可能會變慢）',
        '（超过 500 句，预测可能会变慢）'),

    // 錯誤提示（規格書第七節）
    err_noData: t('Please load or add training data first', '請先載入或加入訓練資料', '请先加载或加入训练数据'),
    err_noModel: t('Please train the model first', '請先訓練模型', '请先训练模型'),
    err_changed: t('The word split has changed, please train the model again', '切詞方式已改變，請重新訓練模型',
        '切词方式已改变，请重新训练模型'),
    err_dataChanged: t('The training data has changed, please train the model again', '訓練資料已改變，請重新訓練模型',
        '训练数据已改变，请重新训练模型'),
    err_k: t('K must be between 1 and {n}', 'K 要在 1 到 {n} 之間', 'K 要在 1 到 {n} 之间'),
    err_empty: t('Please type a sentence to predict', '請輸入要預測的句子', '请输入要预测的句子'),
    err_noSimilar: t('No similar sentences found, please add more training data', '找不到相似的句子，請多加一些訓練資料',
        '找不到相似的句子，请多加一些训练数据'),
    err_fewK: t('"{label}" has only {n} sentences; at least 10 per class is recommended',
        '「{label}」只有 {n} 筆資料，建議每類至少 10 句', '“{label}”只有 {n} 条数据，建议每类至少 10 句'),
    err_fewCv: t('"{label}" has too few sentences to compute cross-validation accuracy',
        '「{label}」資料太少，無法計算交叉驗證正確率', '“{label}”数据太少，无法计算交叉验证准确率'),
    err_noPredict: t('Please make a prediction first', '請先進行一次預測', '请先进行一次预测'),
    err_format: t('Cannot read the data: use Google data, CSV text or a spreadsheet share link',
        '讀不懂資料：請放 Google 資料、CSV 文字或試算表共用連結',
        '读不懂数据：请放 Google 数据、CSV 文字或电子表格共享链接'),
    err_oneColumn: t('The data needs two columns: sentence and class', '資料要有兩欄：句子、類別',
        '数据要有两列：句子、类别'),
    err_noColumn: t('The data has no column "{name}" (columns: {cols})', '資料裡沒有「{name}」欄（有：{cols}）',
        '数据里没有“{name}”列（有：{cols}）'),
    err_noRows: t('The data has no sentences with a class', '資料裡沒有句子和類別都有填的列',
        '数据里没有句子和类别都有填的行'),
    err_url: t('Cannot read the spreadsheet: set sharing to "Anyone with the link can view"',
        '讀不到試算表，請把共用設定改成「知道連結的任何人都能檢視」',
        '读不到电子表格，请把共享设置改成“知道链接的任何人都能查看”'),
    err_popup: t('The browser blocked the new window, so the table is shown on this page',
        '瀏覽器擋住了新視窗，鄰居表改在本頁顯示', '浏览器挡住了新窗口，邻居表改在本页显示'),

    // 鄰居表
    close: t('Close', '關閉', '关闭'),
    tbl_title: t('Neighbor Table (KNN)', '鄰居表（KNN）', '邻居表（KNN）'),
    tbl_idea: t('KNN finds the K training sentences most similar to the new sentence; the class most of them belong to is the guess.',
        'KNN 找出和新句子最像的 K 句話，看它們大多是哪一類，就猜是那一類。',
        'KNN 找出和新句子最像的 K 句话，看它们大多是哪一类，就猜是那一类。'),
    tbl_settings: t('Word split: {split}; K = {k}; {n} training sentences',
        '切詞方式：{split}；K = {k}；訓練資料 {n} 句', '切词方式：{split}；K = {k}；训练数据 {n} 句'),
    tbl_sentence: t('Sentence', '句子', '句子'),
    tbl_words: t('Words', '切詞結果', '切词结果'),
    tbl_result: t('Result', '預測結果', '预测结果'),
    tbl_votes: t('Votes', '投票', '投票'),
    tbl_conf: t('Confidence = {v} ÷ {k} = {c}', '信心 = {v} ÷ {k} = {c}', '置信度 = {v} ÷ {k} = {c}'),
    tbl_neighbors: t('The {k} most similar sentences', '最像的 {k} 句話', '最像的 {k} 句话'),
    tbl_fewer: t('Only {m} sentences share any word with it, so only {m} neighbors vote.',
        '只有 {m} 句和它有相同的字詞，所以只有 {m} 個鄰居投票。',
        '只有 {m} 句和它有相同的字词，所以只有 {m} 个邻居投票。'),
    tbl_rank: t('#', '名次', '名次'),
    tbl_label: t('Class', '類別', '类别'),
    tbl_sim: t('Similarity', '相似度', '相似度'),
    tbl_simText: t('{s} same ÷ {u} in total', '相同 {s} ÷ 全部 {u}', '相同 {s} ÷ 全部 {u}'),
    tbl_formula: t('Similarity = number of words in both sentences ÷ number of different words in the two sentences together. Highlighted words are the same as in the new sentence.',
        '相似度 = 兩句相同的字詞數 ÷ 兩句合起來不重複的字詞數。標色的字詞是和新句子相同的。',
        '相似度 = 两句相同的字词数 ÷ 两句合起来不重复的字词数。标色的字词是和新句子相同的。'),
    tbl_tie: t('Tie: the class of the most similar neighbor wins.', '平手：由最像的鄰居決定。', '平手：由最像的邻居决定。')
};
