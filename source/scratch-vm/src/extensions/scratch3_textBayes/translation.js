// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/* 中英文字（CommonJS，可直接在 Node 測試） */
const t = (en, zh, cn) => ({'en': en, 'zh-tw': zh, 'zh-cn': cn});

module.exports = {
    title: t('Text Classifier (Naive Bayes)', '文字分類（單純貝氏）', '文本分类（朴素贝叶斯）'),

    // 積木：訓練資料
    openSample: t('open sample data [SAMPLE]', '開啟範例資料 [SAMPLE]', '打开示例数据 [SAMPLE]'),
    loadSample: t('load sample [SAMPLE]', '載入範例 [SAMPLE]', '加载示例 [SAMPLE]'),
    clearData: t('clear training data', '清除訓練資料', '清除训练数据'),
    addExample: t('add training sentence [TEXT] label [LABEL]', '加入訓練句子 [TEXT] 類別 [LABEL]',
        '加入训练句子 [TEXT] 类别 [LABEL]'),
    loadFromSheet: t('load training data from Google data [DATA] sentence column [TEXTCOL] label column [LABELCOL]',
        '從 Google 資料 [DATA] 讀入訓練資料，句子欄 [TEXTCOL] 類別欄 [LABELCOL]',
        '从 Google 数据 [DATA] 读入训练数据，句子列 [TEXTCOL] 类别列 [LABELCOL]'),
    dataCount: t('number of training sentences', '訓練句子數量', '训练句子数量'),
    dataProp: t('training sentence [N] [PROP]', '第 [N] 則訓練句子的 [PROP]', '第 [N] 条训练句子的 [PROP]'),
    labelList: t('all labels', '所有類別', '所有类别'),
    labelCount: t('number of sentences labelled [LABEL]', '類別 [LABEL] 的句子數量', '类别 [LABEL] 的句子数量'),

    // 積木：特徵
    setSplit: t('split Chinese text into [SPLIT]', '中文切詞方式設為 [SPLIT]', '中文切词方式设为 [SPLIT]'),
    setAuto: t('find words automatically [ONOFF]', '自動找詞 [ONOFF]', '自动找词 [ONOFF]'),
    addKeyword: t('add keyword feature [NAME] keywords [KEYWORDS]', '加入關鍵字特徵 [NAME] 關鍵字 [KEYWORDS]',
        '加入关键词特征 [NAME] 关键词 [KEYWORDS]'),
    clearKeywords: t('clear keyword features', '清除關鍵字特徵', '清除关键词特征'),
    wordsOf: t('words of [TEXT]', '[TEXT] 的詞', '[TEXT] 的词'),

    // 積木：訓練與分類
    train: t('train model', '訓練模型', '训练模型'),
    classify: t('label of [TEXT]', '[TEXT] 的類別', '[TEXT] 的类别'),
    probability: t('probability that [TEXT] is [LABEL]', '[TEXT] 是 [LABEL] 的機率', '[TEXT] 是 [LABEL] 的概率'),
    confidence: t('confidence for [TEXT]', '[TEXT] 的信心', '[TEXT] 的置信度'),
    isLabel: t('[TEXT] is [LABEL]?', '[TEXT] 是 [LABEL]？', '[TEXT] 是 [LABEL]？'),
    reasons: t('key words for [TEXT]', '[TEXT] 的判斷依據', '[TEXT] 的判断依据'),
    topWords: t('top [N] words of label [LABEL]', '類別 [LABEL] 最有代表性的 [N] 個詞', '类别 [LABEL] 最有代表性的 [N] 个词'),
    accuracy: t('cross-validation accuracy', '交叉驗證正確率', '交叉验证准确率'),

    // 積木：顯示
    showTable: t('show model table', '顯示模型表', '显示模型表'),
    closeTable: t('close model table', '關閉模型表', '关闭模型表'),
    status: t('classifier status', '分類器狀態', '分类器状态'),

    // 預設值
    defText: t('I am so happy today', '今天好開心', '今天好开心'),
    defLabel: t('happy', '開心', '开心'),
    defLabels: t('happy、sad', '開心、難過', '开心、难过'),
    defName: t('link', '連結', '链接'),
    defKeywords: t('link、url、click', '連結、網址、點擊', '链接、网址、点击'),
    colText: t('sentence', '句子', '句子'),
    colLabel: t('label', '類別', '类别'),

    // 選單
    sample_scam: t('scam messages (scam / normal)', '防詐簡訊（詐騙／正常）', '防诈骗短信（诈骗/正常）'),
    sample_mood: t('mood (happy / sad / angry)', '心情（開心／難過／生氣）', '心情（开心/难过/生气）'),
    prop_text: t('sentence', '句子', '句子'),
    prop_label: t('label', '類別', '类别'),
    split_char: t('single characters', '單字', '单字'),
    split_bigram: t('pairs of characters', '兩字一組', '两字一组'),
    split_both: t('single characters and pairs', '單字與兩字一組', '单字与两字一组'),
    on: t('on', '開啟', '开启'),
    off: t('off', '關閉', '关闭'),

    // 狀態
    st_ready: t('ready: add training sentences', '準備好了：請加入訓練句子', '准备好了：请加入训练句子'),
    st_sample: t('sample loaded: {n} sentences, {k} labels, not trained yet', '已載入範例：{n} 則句子、{k} 個類別，尚未訓練',
        '已加载示例：{n} 条句子、{k} 个类别，尚未训练'),
    st_trained: t('trained on {n} sentences: {k} labels, {v} words', '已用 {n} 則句子訓練：{k} 個類別、{v} 個詞',
        '已用 {n} 条句子训练：{k} 个类别、{v} 个词'),
    st_added: t('{n} training sentences, not trained yet', '有 {n} 則訓練句子，尚未訓練', '有 {n} 条训练句子，尚未训练'),
    err_noData: t('Please load or add training data first', '請先載入或加入訓練資料', '请先加载或加入训练数据'),
    err_noModel: t('Please train the model first', '請先訓練模型', '请先训练模型'),
    err_changed: t('The training data or settings have changed, please train the model again',
        '訓練資料或設定已改變，請重新訓練模型', '训练数据或设置已改变，请重新训练模型'),
    st_noData: t('no training data yet', '還沒有訓練資料', '还没有训练数据'),
    st_oneLabel: t('only one label "{label}": add sentences of another label', '只有一個類別「{label}」：請加入其他類別的句子',
        '只有一个类别“{label}”：请加入其他类别的句子'),
    st_sheet: t('loaded {n} training sentences from Google data, not trained yet', '從 Google 資料讀入 {n} 則訓練句子，尚未訓練',
        '从 Google 数据读入 {n} 条训练句子，尚未训练'),
    st_badData: t('Google data is not readable: put the "Google data" block of the Google Sheets extension here',
        'Google 資料格式不對：請放「讀寫 Google 試算表」的「讀取的 Google 資料」積木',
        'Google 数据格式不对：请放“读写 Google 表格”的“读取的 Google 数据”积木'),
    st_noColumn: t('Google data has no column "{name}" (columns: {cols})', 'Google 資料裡沒有「{name}」欄（有：{cols}）',
        'Google 数据里没有“{name}”列（有：{cols}）'),
    st_classified: t('{label} (probability {p})', '{label}（機率 {p}）', '{label}（概率 {p}）'),
    st_noWords: t('{label} (probability {p}; no known words, only the share of each label was used)',
        '{label}（機率 {p}；沒有認得的詞，只看各類別的比例）', '{label}（概率 {p}；没有认得的词，只看各类别的比例）'),
    st_accuracy: t('cross-validation: {c} of {n} correct', '交叉驗證：{n} 則猜對 {c} 則', '交叉验证：{n} 条猜对 {c} 条'),
    st_sheetOpened: t('sample spreadsheet opened in a new tab', '已在新分頁開啟範例試算表', '已在新标签页打开示例表格'),
    st_sheetBlocked: t('new tab blocked: click the link on the page, or allow pop-ups for this site',
        '新分頁被擋住了：請點畫面上的連結，或允許此網站開啟彈出視窗', '新标签页被拦截：请点击画面上的链接，或允许此网站打开弹出窗口'),
    st_sheetNone: t('the sample spreadsheet is not available yet', '範例試算表的連結還沒設定', '示例表格的链接还没有设置'),
    sheetLink: t('Open the sample spreadsheet', '開啟範例試算表', '打开示例表格'),
    st_popup: t('pop-up blocked: showing the table on this page', '彈出視窗被擋住，改在本頁顯示', '弹出窗口被拦截，改在本页显示'),

    // 模型表視窗
    tbl_title: t('Naive Bayes model', '單純貝氏模型表', '朴素贝叶斯模型表'),
    tbl_labels: t('Labels', '類別', '类别'),
    tbl_label: t('Label', '類別', '类别'),
    tbl_docs: t('Sentences', '句子數', '句子数'),
    tbl_prior: t('P(label) = sentences ÷ all', 'P(類別) ＝ 句子數 ÷ 全部', 'P(类别) ＝ 句子数 ÷ 全部'),
    tbl_words: t('Words', '總詞數', '总词数'),
    tbl_top: t('Most typical words (times seen)', '最有代表性的詞（出現次數）', '最有代表性的词（出现次数）'),
    tbl_settings: t('Settings: {split}; find words automatically: {auto}; keyword features: {kw}; vocabulary: {v} words',
        '設定：{split}；自動找詞：{auto}；關鍵字特徵：{kw}；詞彙數：{v} 個',
        '设置：{split}；自动找词：{auto}；关键词特征：{kw}；词汇数：{v} 个'),
    tbl_formula: t('P(word | label) = (times the word appears in the label + 1) ÷ (words in the label + vocabulary). ' +
        'Score = P(label) × P(word₁ | label) × P(word₂ | label) × …, then scaled so all labels add up to 1.',
        'P(詞 | 類別) ＝（詞在這個類別出現的次數 + 1）÷（這個類別的總詞數 + 詞彙數）。' +
        '分數 ＝ P(類別) × P(詞₁ | 類別) × P(詞₂ | 類別) × …，再換算成所有類別加起來是 1 的機率。',
        'P(词 | 类别) ＝（词在这个类别出现的次数 + 1）÷（这个类别的总词数 + 词汇数）。' +
        '分数 ＝ P(类别) × P(词₁ | 类别) × P(词₂ | 类别) × …，再换算成所有类别加起来是 1 的概率。'),
    tbl_last: t('Last classified sentence', '最後分類的句子', '最后分类的句子'),
    tbl_word: t('Word', '詞', '词'),
    tbl_times: t('times in {label}', '在「{label}」出現次數', '在“{label}”出现次数'),
    tbl_prob: t('Probability', '機率', '概率'),
    tbl_unknown: t('Words not in the training data (skipped): {w}', '訓練資料沒出現過的詞（略過）：{w}',
        '训练数据没出现过的词（略过）：{w}'),
    tbl_result: t('Result: {label}', '結果：{label}', '结果：{label}'),
    tbl_cv: t('Cross-validation (leave one out): {c} of {n} correct, accuracy {a}',
        '交叉驗證（留一法）：{n} 則猜對 {c} 則，正確率 {a}', '交叉验证（留一法）：{n} 条猜对 {c} 条，准确率 {a}'),
    tbl_cvNote: t('Each sentence is taken out in turn; the model is trained on the others and guesses it.',
        '每次拿掉一句，用其他句子訓練後猜這一句。', '每次拿掉一句，用其他句子训练后猜这一句。'),
    tbl_data: t('Training sentences', '訓練句子', '训练句子'),
    tbl_no: t('No.', '編號', '编号'),
    tbl_text: t('Sentence', '句子', '句子'),
    tbl_guess: t('Cross-validation guess', '交叉驗證猜的類別', '交叉验证猜的类别'),
    tbl_allWords: t('All words the model learned ({v})', '模型學到的所有的詞（共 {v} 個）', '模型学到的所有的词（共 {v} 个）'),
    tbl_allWordsNote: t('How many times each word appears in each label, most frequent first. The label with the most is ' +
        'highlighted. Words starting with # are keyword features.',
    '每個詞在各類別出現幾次，總次數多的排前面，出現最多的類別標成黃色。# 開頭的是關鍵字特徵。',
    '每个词在各类别出现几次，总次数多的排前面，出现最多的类别标成黄色。# 开头的是关键字特征。'),
    tbl_allWordsMax: t('Only the first {n} words are listed.', '只列出前 {n} 個。', '只列出前 {n} 个。'),
    tbl_unusedKw: t('Keyword features that never appear in the training sentences (no effect): {w}',
        '訓練句子裡沒有出現過的關鍵字特徵（沒有作用）：{w}', '训练句子里没有出现过的关键字特征（没有作用）：{w}'),
    tbl_total: t('Total', '合計', '合计'),
    tbl_none: t('(none)', '（沒有）', '（没有）'),
    close: t('Close', '關閉', '关闭')
};
