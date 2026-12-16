// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/* 中英文字（CommonJS，可直接在 Node 測試） */
const t = (en, zh, cn) => ({'en': en, 'zh-tw': zh, 'zh-cn': cn});

module.exports = {
    title: t('Linear Regression', '線性迴歸', '线性回归'),

    // 積木：載入與設定
    openSample: t('open sample data [SAMPLE]', '開啟範例資料 [SAMPLE]', '打开示例数据 [SAMPLE]'),
    useSample: t('load sample [SAMPLE]', '載入範例 [SAMPLE]', '加载示例 [SAMPLE]'),
    setData: t('load training data from Google data [DATA]', '從 Google 資料 [DATA] 讀入訓練資料',
        '从 Google 数据 [DATA] 读入训练数据'),
    setX: t('set independent variable to [COL]', '設定自變數為 [COL]', '设置自变量为 [COL]'),
    setY: t('set dependent variable to [COL]', '設定依變數為 [COL]', '设置因变量为 [COL]'),
    rowCount: t('number of rows', '資料筆數', '数据条数'),

    // 積木：看資料
    showPlot: t('show scatter plot', '顯示散布圖', '显示散点图'),
    closePlot: t('close scatter plot', '關閉散布圖', '关闭散点图'),

    // 積木：訓練與預測
    train: t('train model', '訓練模型', '训练模型'),
    predict: t('predicted value for [X]', '[X] 的預測值', '[X] 的预测值'),
    formula: t('regression line formula', '迴歸線公式', '回归线公式'),
    slope: t('slope', '斜率', '斜率'),
    intercept: t('intercept', '截距', '截距'),

    // 積木：相關程度
    correlation: t('correlation coefficient', '相關係數', '相关系数'),
    correlationText: t('strength of correlation', '相關程度', '相关程度'),

    // 積木：誰上線？誰離線？
    rowPredict: t('predicted value of row [N]', '第 [N] 筆的預測值', '第 [N] 条的预测值'),
    rowError: t('error of row [N]', '第 [N] 筆的誤差', '第 [N] 条的误差'),
    rowAbove: t('row [N] above the regression line?', '第 [N] 筆在迴歸線上方？', '第 [N] 条在回归线上方？'),
    showErrorLines: t('show error lines [ONOFF]', '顯示誤差線 [ONOFF]', '显示误差线 [ONOFF]'),
    meanError: t('mean error', '平均誤差', '平均误差'),

    // 積木：檢查模型與進階挑戰
    getStatus: t('model status', '模型狀態', '模型状态'),
    setMyLine: t('set my line slope [A] intercept [B]', '設定我的直線 斜率 [A] 截距 [B]',
        '设置我的直线 斜率 [A] 截距 [B]'),
    myLineError: t('mean error of my line', '我的直線平均誤差', '我的直线平均误差'),

    sample_run: t('height, weight, run time', '身高、體重、跑步時間', '身高、体重、跑步时间'),

    on: t('on', '開啟', '开启'),
    off: t('off', '關閉', '关闭'),

    // 相關程度
    corr_high_pos: t('strong positive correlation', '高度正相關', '高度正相关'),
    corr_high_neg: t('strong negative correlation', '高度負相關', '高度负相关'),
    corr_mid_pos: t('moderate positive correlation', '中度正相關', '中度正相关'),
    corr_mid_neg: t('moderate negative correlation', '中度負相關', '中度负相关'),
    corr_low_pos: t('weak positive correlation', '低度正相關', '低度正相关'),
    corr_low_neg: t('weak negative correlation', '低度負相關', '低度负相关'),
    corr_none: t('almost no correlation', '幾乎沒有相關', '几乎没有相关'),

    // 錯誤提示
    err_noData: t('Please load the spreadsheet data first', '請先載入試算表資料', '请先加载表格数据'),
    err_noModel: t('Please train the model first', '請先訓練模型', '请先训练模型'),
    err_sameCol: t('The independent and dependent variables must be different columns',
        '自變數和依變數要選不同的欄位', '自变量和因变量要选不同的列'),
    err_skipRow: t('Row {n} is not a number and was skipped', '第 {n} 筆不是數字，已略過這一筆',
        '第 {n} 条不是数字，已略过这一条'),
    err_tooFew: t('At least 2 rows are needed to draw a line', '至少需要 2 筆資料才能畫出直線',
        '至少需要 2 条数据才能画出直线'),
    err_sameX: t('All values of the independent variable are the same, so no regression line can be drawn',
        '自變數的值都一樣，無法畫出迴歸線', '自变量的值都一样，无法画出回归线'),
    err_sameY: t('All values of the dependent variable are the same, so the correlation cannot be calculated',
        '依變數的值都一樣，無法計算相關係數', '因变量的值都一样，无法计算相关系数'),
    err_range: t('The row number must be between 1 and {n}', '第幾筆要在 1 到 {n} 之間',
        '第几条要在 1 到 {n} 之间'),
    err_changed: t('The settings have changed, please train the model again', '設定已改變，請重新訓練模型',
        '设置已改变，请重新训练模型'),
    err_noMyLine: t('Please set my line first', '請先設定我的直線', '请先设置我的直线'),
    err_notNumber: t('Please enter a number', '請輸入數字', '请输入数字'),
    err_noColumn: t('Number column "{name}" not found. Columns you can use: {cols}',
        '找不到數字欄位「{name}」，可以用的欄位：{cols}', '找不到数字列“{name}”，可以用的列：{cols}'),
    err_numCols: t('The data needs at least 2 number columns', '資料至少要有 2 個數字欄位',
        '数据至少要有 2 个数字列'),
    err_format: t('Cannot read the data. Put in the Google data or a spreadsheet link',
        '看不懂這份資料，請放入「讀取的 Google 資料」或試算表連結', '看不懂这份数据，请放入“读取的 Google 数据”或表格链接'),
    err_noRows: t('The data has no rows', '資料裡沒有任何一筆', '数据里没有任何一条'),
    err_url: t('Cannot read the spreadsheet. Share it as "Anyone with the link can view"',
        '讀不到試算表，請把共用設定改成「知道連結的任何人都能檢視」', '读不到表格，请把共享设置改成“知道链接的任何人都能查看”'),

    // 模型狀態
    st_none: t('No data loaded yet', '尚未載入資料', '尚未加载数据'),
    st_loading: t('Loading the spreadsheet...', '正在讀取試算表…', '正在读取表格…'),
    st_loaded: t('Loaded {n} rows, not trained yet', '已載入 {n} 筆，尚未訓練', '已加载 {n} 条，尚未训练'),
    st_trained: t('Trained: {n} rows, independent variable = {x}, dependent variable = {y}',
        '已訓練：{n} 筆，自變數 = {x}，依變數 = {y}', '已训练：{n} 条，自变量 = {x}，因变量 = {y}'),
    st_skipped: t(' (skipped {k} rows that are not numbers: row {rows})', '（略過 {k} 筆不是數字的資料：第 {rows} 筆）',
        '（略过 {k} 条不是数字的数据：第 {rows} 条）'),
    st_popup: t('The browser blocked the new window, so the scatter plot is shown on this page',
        '瀏覽器擋住了新視窗，散布圖改在本頁顯示', '浏览器挡住了新窗口，散点图改在本页显示'),

    err_noSheet: t('This sample has no spreadsheet yet', '這個範例還沒有試算表', '这个示例还没有表格'),

    // 開啟範例資料：新分頁被擋住時
    link_blocked: t('The browser blocked the new tab. Click the link to open the sample spreadsheet:',
        '瀏覽器擋住了新分頁，請點下面的連結開啟範例試算表：', '浏览器挡住了新标签页，请点下面的链接打开示例表格：'),
    link_open: t('Open sample data: {name}', '開啟範例資料：{name}', '打开示例数据：{name}'),

    // 散布圖視窗
    plot_title: t('Scatter Plot', '散布圖', '散点图'),
    plot_noData: t('No data yet. Use "load sample" or "load training data from Google data" first.',
        '還沒有資料。請先用「載入範例」或「從 Google 資料讀入訓練資料」。',
        '还没有数据。请先用“加载示例”或“从 Google 数据读入训练数据”。'),
    plot_points: t('Data', '資料點', '数据点'),
    plot_line: t('Regression line', '迴歸線', '回归线'),
    plot_myLine: t('My line', '我的直線', '我的直线'),
    plot_above: t('Above the line', '在迴歸線上方', '在回归线上方'),
    plot_below: t('Below the line', '在迴歸線下方', '在回归线下方'),
    plot_notTrained: t('Not trained yet: press "train model" to draw the regression line.',
        '尚未訓練：執行「訓練模型」後會畫出迴歸線。', '尚未训练：执行“训练模型”后会画出回归线。'),
    plot_row: t('Row {n}', '第 {n} 筆', '第 {n} 条'),
    plot_summary: t('Results', '結果', '结果'),
    plot_data: t('Data', '資料', '数据'),
    plot_no: t('Row', '第幾筆', '第几条'),
    plot_pred: t('Predicted', '預測值', '预测值'),
    plot_err: t('Error (actual − predicted)', '誤差（實際 − 預測）', '误差（实际 − 预测）'),
    plot_skippedRow: t('skipped (not a number)', '略過（不是數字）', '略过（不是数字）'),
    plot_myLineSet: t('slope {a}, intercept {b}', '斜率 {a}，截距 {b}', '斜率 {a}，截距 {b}'),
    close: t('Close', '關閉', '关闭')
};
