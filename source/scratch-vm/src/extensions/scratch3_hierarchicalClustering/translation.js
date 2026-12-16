// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/* 中英文字（CommonJS，可直接在 Node 測試） */
const t = (en, zh, cn) => ({'en': en, 'zh-tw': zh, 'zh-cn': cn});

module.exports = {
    title: t('Hierarchical Clustering', '階層式分群', '层次聚类'),

    // 積木：載入資料
    openSample: t('open sample data [SAMPLE]', '開啟範例資料 [SAMPLE]', '打开示例数据 [SAMPLE]'),
    useSample: t('load sample [SAMPLE]', '載入範例 [SAMPLE]', '加载示例 [SAMPLE]'),
    setData: t('load data from Google data [DATA]', '從 Google 資料 [DATA] 讀入資料', '从 Google 数据 [DATA] 读入数据'),
    rowCount: t('number of rows', '資料筆數', '数据条数'),
    cellValue: t('[COL] of row [N]', '第 [N] 筆的 [COL]', '第 [N] 条的 [COL]'),

    // 積木：分群設定
    setLabel: t('set label column to [COL]', '設定標籤欄位為 [COL]', '设置标签字段为 [COL]'),
    ignoreColumn: t('ignore column [COL]', '忽略欄位 [COL]', '忽略字段 [COL]'),
    useAllColumns: t('use all columns', '使用全部欄位', '使用全部字段'),
    setScaling: t('set scaling to [SCALE]', '標準化方式設為 [SCALE]', '标准化方式设为 [SCALE]'),
    setLinkage: t('set linkage to [LINK]', '合併方式設為 [LINK]', '合并方式设为 [LINK]'),
    settings: t('current clustering settings', '目前的分群設定', '当前的聚类设置'),

    // 積木：執行分群
    cluster: t('start hierarchical clustering', '開始階層式分群', '开始层次聚类'),

    // 積木：樹狀圖
    showTree: t('show dendrogram', '顯示樹狀圖', '显示树状图'),
    colorBy: t('color dendrogram names by [COL]', '樹狀圖的名稱依 [COL] 上色', '树状图的名称按 [COL] 上色'),
    closeTree: t('close dendrogram', '關閉樹狀圖', '关闭树状图'),

    // 積木：使用分群結果
    cutTree: t('cut dendrogram into [K] clusters', '把樹狀圖切成 [K] 群', '把树状图切成 [K] 类'),
    clusterMembers: t('items in cluster [N]', '第 [N] 群裡的資料', '第 [N] 类里的数据'),
    clusterSize: t('number of items in cluster [N]', '第 [N] 群有幾筆', '第 [N] 类有几条'),
    clusterOf: t('cluster of [NAME]', '[NAME] 屬於第幾群', '[NAME] 属于第几类'),
    distance: t('distance between [A] and [B]', '[A] 和 [B] 的距離', '[A] 和 [B] 的距离'),
    nearest: t('most similar to [NAME]', '和 [NAME] 最像的是', '和 [NAME] 最像的是'),

    // 選單
    sample_animals: t('animals', '動物', '动物'),
    scale_minmax: t('0–1', '0～1', '0～1'),
    scale_none: t('none', '不標準化', '不标准化'),
    link_average: t('average distance', '平均距離', '平均距离'),
    link_single: t('shortest distance', '最短距離', '最短距离'),
    link_complete: t('longest distance', '最長距離', '最长距离'),
    noColor: t('no color', '不上色', '不上色'),
    defaultA: t('dog', '狗', '狗'),
    defaultB: t('cat', '貓', '猫'),

    // 目前的分群設定
    set_label: t('label: {v}', '標籤：{v}', '标签：{v}'),
    set_ignore: t('ignored: {v}', '忽略：{v}', '忽略：{v}'),
    set_scale: t('scaling: {v}', '標準化：{v}', '标准化：{v}'),
    set_link: t('linkage: {v}', '合併：{v}', '合并：{v}'),
    set_none: t('none', '無', '无'),
    set_sep: t(' / ', '／', '／'),
    list_sep: t(', ', '、', '、'),
    warn: t('⚠ {v}', '⚠ {v}', '⚠ {v}'),

    // 錯誤提示（規格書第七節）
    err_noData: t('Please load the spreadsheet data first', '請先載入試算表資料', '请先加载表格数据'),
    err_noModel: t('Please start hierarchical clustering first', '請先開始階層式分群', '请先开始层次聚类'),
    err_noCut: t('Please cut the dendrogram into clusters first', '請先把樹狀圖切成幾群', '请先把树状图切成几类'),
    err_notNumber: t('"{col}" in row {n} is not a number, please check the spreadsheet',
        '第 {n} 筆的「{col}」不是數字，請檢查試算表', '第 {n} 条的「{col}」不是数字，请检查表格'),
    err_k: t('The number of clusters must be between 1 and {n}', '群數要在 1 到 {n} 之間',
        '类数要在 1 到 {n} 之间'),
    err_noLabel: t('"{name}" not found, please check the name', '找不到「{name}」，請檢查名稱是否正確',
        '找不到「{name}」，请检查名称是否正确'),
    err_dupLabel: t('"{name}" appears more than once, please give each one a different name',
        '「{name}」出現不只一次，請改成不同名稱', '「{name}」出现不止一次，请改成不同名称'),
    err_noFeature: t('There is no number column to cluster with', '沒有可以用來分群的數字欄位',
        '没有可以用来聚类的数字字段'),
    // 規格書以外
    err_changed: t('The settings have changed, please start hierarchical clustering again',
        '設定已變更，請重新開始階層式分群', '设置已变更，请重新开始层次聚类'),
    err_group: t('The cluster number must be between 1 and {k}', '第幾群要在 1 到 {k} 之間',
        '第几类要在 1 到 {k} 之间'),
    err_row: t('The row number must be between 1 and {n}', '第幾筆要在 1 到 {n} 之間',
        '第几条要在 1 到 {n} 之间'),
    err_noColumn: t('Column "{name}" not found', '找不到欄位「{name}」', '找不到字段「{name}」'),
    err_tooFew: t('At least 2 rows are needed for clustering', '至少要有 2 筆資料才能分群',
        '至少要有 2 条数据才能聚类'),
    err_format: t('Cannot read the data. Put in the Google data or a spreadsheet link',
        '看不懂這份資料，請放入「讀取的 Google 資料」或試算表的共用連結',
        '看不懂这份数据，请放入「读取的 Google 数据」或表格的共享链接'),
    err_noRows: t('The data has no rows', '資料裡沒有任何一筆', '数据里没有任何一条'),
    err_url: t('Cannot read the spreadsheet. Share it as "Anyone with the link can view"',
        '讀不到試算表，請把共用設定改成「知道連結的任何人」都能檢視',
        '读不到表格，请把共享设置改成「知道链接的任何人」都能查看'),
    st_loading: t('Loading the spreadsheet...', '正在讀取試算表…', '正在读取表格…'),
    st_popup: t('The browser blocked the new window, so the dendrogram is shown on this page',
        '瀏覽器擋住了新視窗，樹狀圖改在本頁顯示', '浏览器拦截了新窗口，树状图改在本页显示'),

    err_noSheet: t('This sample has no spreadsheet yet', '這個範例還沒有試算表', '这个示例还没有表格'),

    // 開啟範例資料：新分頁被擋住時
    link_blocked: t('The browser blocked the new tab. Click the link to open the sample spreadsheet:',
        '瀏覽器擋住了新分頁，請點下面的連結開啟範例試算表：', '浏览器挡住了新标签页，请点下面的链接打开示例表格：'),
    link_open: t('Open sample data: {name}', '開啟範例資料：{name}', '打开示例数据：{name}'),

    // 樹狀圖視窗
    view_title: t('Hierarchical Clustering · Dendrogram', '階層式分群・樹狀圖', '层次聚类・树状图'),
    view_noData: t('No data yet. Use "load sample" or "load data from Google data" first.',
        '還沒有資料。請先用「載入範例」或「從 Google 資料讀入資料」。',
        '还没有数据。请先用“加载示例”或“从 Google 数据读入数据”。'),
    view_settings: t('Settings', '分群設定', '聚类设置'),
    view_features: t('Columns used ({k}): {v}', '用來計算的欄位（{k} 個）：{v}', '用来计算的字段（{k} 个）：{v}'),
    view_axis: t('distance when merged', '合併時的距離', '合并时的距离'),
    view_note: t('The height of each joining line is the distance when the two groups were merged ' +
        '(Manhattan distance: add up the differences of every column).',
    '線段高度＝兩群合併時的距離（曼哈頓距離：每個欄位的差距加起來）。',
    '线段高度＝两类合并时的距离（曼哈顿距离：每个字段的差距加起来）。'),
    view_cut: t('cut into {k} clusters', '切成 {k} 群', '切成 {k} 类'),
    view_groups: t('Clusters', '分群結果', '聚类结果'),
    view_group: t('Cluster {i}', '第 {i} 群', '第 {i} 类'),
    view_count: t('{n} items', '{n} 筆', '{n} 条'),
    view_steps: t('Merge order', '合併順序', '合并顺序'),
    view_step: t('Step', '步驟', '步骤'),
    view_merge: t('Merged', '合併的兩群', '合并的两类'),
    view_dist: t('Distance', '距離', '距离'),
    view_crowded: t('There are {n} rows, so the dendrogram may be crowded (12–20 rows is easiest to read).',
        '資料有 {n} 筆，樹狀圖可能比較擁擠（12～20 筆最容易看）。', '数据有 {n} 条，树状图可能比较拥挤（12～20 条最容易看）。'),
    view_colorBy: t('Name colors: {v}', '名稱顏色：{v}', '名称颜色：{v}'),
    close: t('Close', '關閉', '关闭')
};
