const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const formatMessage = require('format-message');
const msg = require('./translation');

const CHART_JS_URL = 'https://cdn.jsdelivr.net/npm/chart.js';
const DATE_ADAPTER_URL =
    'https://cdn.jsdelivr.net/npm/chartjs-adapter-date-fns/dist/chartjs-adapter-date-fns.bundle.min.js';
const HTML2CANVAS_URL = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';

const CATEGORY_COLOR = '#83251B';
const CHART_FONT = '"Segoe UI", "Microsoft JhengHei", "Microsoft YaHei", "PingFang TC", "PingFang SC", sans-serif';

const GANTT_NAME_KEYS = ['名稱', '名称', 'name'];
const GANTT_START_KEYS = ['開始日期', '开始日期', 'start date'];
const GANTT_END_KEYS = ['結束日期', '结束日期', 'end date'];

// 選單值沿用既有積木存檔，不能改。
const CHART_TYPE = {
    LINE: '1',
    BAR: '2',
    PIE: '3',
    DOUGHNUT: '4',
    RADAR: '5'
};

const CHART_KIND = {
    [CHART_TYPE.LINE]: 'lineChart',
    [CHART_TYPE.BAR]: 'barChart',
    [CHART_TYPE.PIE]: 'pieChart',
    [CHART_TYPE.DOUGHNUT]: 'donutChart',
    [CHART_TYPE.RADAR]: 'radarChart'
};

const CHART_MENU = [
    ['lineChart', CHART_TYPE.LINE],
    ['barChart', CHART_TYPE.BAR],
    ['pieChart', CHART_TYPE.PIE],
    ['donutChart', CHART_TYPE.DOUGHNUT],
    ['radarChart', CHART_TYPE.RADAR]
];

const SERIES_COLORS = ['#d64550', '#2f80ed', '#e39b14', '#129888', '#7d5cc4', '#ef6d45', '#5d6b7e'];

const UNSAFE_CHARS = /([,*=!:${}()|[\]/\\])/g;

const PAGE_STYLE = `
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
        html, body {
            margin: 0;
            height: 100%;
            overflow: hidden;
            background:
                radial-gradient(circle at top left, rgba(163, 59, 46, 0.08), transparent 32%),
                #f6f3f0;
            color: #2c2422;
            font-family: ${CHART_FONT};
        }
        body { display: flex; flex-direction: column; }
    header {
        position: relative;
        background: linear-gradient(135deg, #83251B 0%, #a33b2e 58%, #c45a45 100%);
        color: #fff;
        padding: 22px 168px 18px 32px;
        box-shadow: 0 10px 28px rgba(131, 37, 27, 0.18);
    }
    header .download {
        position: absolute;
        top: 22px;
        right: 24px;
        border: 0;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.18);
        color: #fff;
        font: 600 15px ${CHART_FONT};
        padding: 9px 16px;
        cursor: pointer;
    }
    header .download:hover { background: rgba(255, 255, 255, 0.3); }
    header .download:disabled { cursor: wait; opacity: 0.7; }
    header .kind {
        margin: 0 0 6px;
        font-size: 13px;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: capitalize;
        opacity: 0.86;
    }
    header h1 {
        margin: 0;
        font-size: 28px;
        line-height: 1.25;
        font-weight: 700;
    }
    header .meta {
        margin: 8px 0 0;
        font-size: 14px;
        line-height: 1.4;
        opacity: 0.92;
    }
        main {
            flex: 1;
            min-height: 0;
            padding: 20px 22px 22px;
            overflow: auto;
        }
        .card {
            height: 100%;
            min-height: 360px;
            background: #fff;
            border-radius: 20px;
            box-shadow: 0 14px 36px rgba(80, 40, 28, 0.08);
            padding: 18px 18px 10px;
        }
        main.grow .card { height: var(--chart-height); min-height: var(--chart-height); }
        .chart-wrap { position: relative; height: 100%; min-height: 0; }
        main.grow .chart-wrap { height: 100%; }
    .chart-wrap canvas {
        position: absolute;
        inset: 0;
        width: 100% !important;
        height: 100% !important;
    }
`;

const stringArg = defaultValue => ({
    type: ArgumentType.STRING,
    defaultValue
});

const menuArg = (menu, defaultValue) => ({
    type: ArgumentType.STRING,
    menu,
    defaultValue
});

const menu = items => ({
    acceptReporters: true,
    items
});

const quote = value => {
    const escaped = String(value)
        .replace(/\\/g, '\\\\')
        .replace(/'/g, '\\\'')
        .replace(/\r/g, '\\r')
        .replace(/\n/g, '\\n');
    return `'${escaped}'`;
};

const quoteList = values => values.map(quote).join(', ');

const escapeHtml = value => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const sanitizeData = value => String(value).replace(UNSAFE_CHARS, '');

const formatDate = date => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
};

const currentMonthRange = () => {
    const now = new Date();
    return {
        start: formatDate(new Date(now.getFullYear(), now.getMonth(), 1)),
        end: formatDate(new Date(now.getFullYear(), now.getMonth() + 1, 0))
    };
};

const seriesColor = index => SERIES_COLORS[index % SERIES_COLORS.length];

const ganttField = (row, keys) => {
    for (let i = 0; i < keys.length; i++) {
        const value = row[keys[i]];
        if (value !== undefined && value !== null && String(value) !== '') return value;
    }
    return '';
};

const hexToRgba = (hex, alpha) => {
    const value = hex.replace('#', '');
    const r = parseInt(value.slice(0, 2), 16);
    const g = parseInt(value.slice(2, 4), 16);
    const b = parseInt(value.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const chartWindowFeatures = () => {
    const width = Math.round(Math.min(1080, Math.max(760, screen.availWidth * 0.68)));
    const height = Math.round(Math.min(780, Math.max(560, screen.availHeight * 0.74)));
    const left = Math.max(0, Math.round((screen.availWidth - width) / 2));
    const top = Math.max(0, Math.round((screen.availHeight - height) / 2));
    return [
        `width=${width}`,
        `height=${height}`,
        `left=${left}`,
        `top=${top}`,
        'toolbar=no',
        'scrollbars=yes',
        'menubar=no',
        'location=no',
        'status=no'
    ].join(',');
};

/**
 * 折線、長條、圓餅、環形、雷達圖吃 JSON 陣列：
 * 指定欄當標籤，後面每一欄是一組數值。
 * 甘特圖每一列要有名稱、開始日期、結束日期，簡體與英文欄名也可以。
 */
class Chart {
    constructor (runtime) {
        this.runtime = runtime;
        this.locale = this._locale();

        const dates = currentMonthRange();
        this.chartTitle = msg.chartTitle[this.locale];
        this.xAxisTitle = msg.XAxis[this.locale];
        this.yAxisTitle = msg.YAxis[this.locale];
        this.startDate = dates.start;
        this.endDate = dates.end;
        this.radarChartRangeMin = 0;
        this.radarChartRangeMax = 5;
        this.hasSetRadarRange = false;
    }

    _locale () {
        const locale = formatMessage.setup().locale;
        if (locale === 'zh-tw' || locale === 'zh-cn') return locale;
        return 'en';
    }

    getInfo () {
        const locale = this._locale();
        this.locale = locale;
        const block = (opcode, args = {}, textKey = opcode) => ({
            opcode,
            blockType: BlockType.COMMAND,
            arguments: args,
            text: msg[textKey][locale]
        });

        return {
            id: 'chart',
            name: msg.title[locale],
            color1: CATEGORY_COLOR,
            color2: CATEGORY_COLOR,
            menuIconURI: null,
            blockIconURI: null,
            blocks: [
                block('showChartTitle', {
                    title: stringArg(msg.chartTitle[locale])
                }),
                block('showAxisTitle', {
                    X_axis: stringArg(msg.XAxis[locale]),
                    Y_axis: stringArg(msg.YAxis[locale])
                }),
                '---',
                block('showChart2', {
                    n: stringArg('2'),
                    data: stringArg('data'),
                    chart: menuArg('chartSelectField', CHART_TYPE.LINE)
                }),
                block('showChart', {
                    data: stringArg('data'),
                    chart: menuArg('chartSelectField', CHART_TYPE.LINE)
                }),
                '---',
                block('setDate', {
                    start: stringArg(this.startDate),
                    end: stringArg(this.endDate)
                }),
                block('showGanttChart', {
                    data: stringArg(msg.ganttSample[locale])
                }),
                '---',
                block('setRadarChartRange', {
                    min: stringArg('0'),
                    max: stringArg('5')
                }, 'radarChartRange')
            ],
            menus: {
                chartSelectField: menu(CHART_MENU.map(([key, value]) => ({
                    text: msg[key][locale],
                    value
                })))
            }
        };
    }

    showChartTitle (args) {
        this.chartTitle = args.title;
    }

    showAxisTitle (args) {
        this.xAxisTitle = args.X_axis;
        this.yAxisTitle = args.Y_axis;
    }

    showChart (args) {
        this._presentStandardChart(args.chart, 1, args.data);
    }

    showChart2 (args) {
        this._presentStandardChart(args.chart, args.n, args.data);
    }

    setDate (args) {
        this.startDate = args.start;
        this.endDate = args.end;
    }

    setRadarChartRange (args) {
        this.radarChartRangeMin = args.min;
        this.radarChartRangeMax = args.max;
        this.hasSetRadarRange = true;
    }

    showGanttChart (args) {
        let rows;
        try {
            rows = JSON.parse(args.data);
            if (!Array.isArray(rows) || rows.length === 0) {
                throw new Error('empty chart data');
            }
        } catch (e) {
            alert(msg.alertBadFormat[this._locale()]);
            return;
        }

        this._openChart({
            scriptUrls: [CHART_JS_URL, DATE_ADAPTER_URL],
            inlineScript: this._ganttScript(rows),
            kindLabel: msg.ganttChart[this._locale()],
            meta: `${this.startDate} – ${this.endDate}`,
            scrollHeight: (rows.length * 52) + 72 > 520 ? (rows.length * 52) + 72 : 0
        });
    }

    _presentStandardChart (chartType, labelColumn, raw) {
        const table = this._parseTable(raw, labelColumn);
        if (!table) return;

        let script = '';
        switch (chartType) {
        case CHART_TYPE.LINE:
            script = this._standardScript('line', this._xyDataScript(table, labelColumn, 'line'));
            break;
        case CHART_TYPE.BAR:
            script = this._standardScript('bar', this._xyDataScript(table, labelColumn, 'bar'));
            break;
        case CHART_TYPE.PIE:
            script = this._standardScript('pie', this._pieDataScript(table, labelColumn));
            break;
        case CHART_TYPE.DOUGHNUT:
            script = this._standardScript('doughnut', this._pieDataScript(table, labelColumn), "cutout: '62%'");
            break;
        case CHART_TYPE.RADAR:
            script = this._standardScript('radar', this._xyDataScript(table, labelColumn, 'radar'), this._radarScales());
            break;
        default:
            return;
        }

        const meta = chartType === CHART_TYPE.RADAR && this.hasSetRadarRange ?
            `${this.radarChartRangeMin} – ${this.radarChartRangeMax}` :
            '';
        this._openChart({
            scriptUrls: [CHART_JS_URL],
            inlineScript: script,
            kindLabel: msg[CHART_KIND[chartType]][this._locale()],
            meta
        });
    }

    // labelColumn 是 1-based。標籤取該欄，數值從下一欄開始。
    _parseTable (raw, labelColumn) {
        try {
            const rows = JSON.parse(raw);
            const keys = Object.keys(rows[0]);
            if (labelColumn > keys.length - 1) {
                alert(msg.alertOutOfRange[this._locale()]);
                return null;
            }
            return {
                rows,
                keys,
                labels: rows.map(row => row[keys[labelColumn - 1]])
            };
        } catch (e) {
            alert(msg.alertBadFormat[this._locale()]);
            return null;
        }
    }

    _series (table, labelColumn) {
        const series = [];
        for (let column = labelColumn; column < table.keys.length; column++) {
            const key = table.keys[column];
            series.push({
                label: key,
                values: table.rows.map(row => row[key]),
                index: column
            });
        }
        return series;
    }

    _xyDataScript (table, labelColumn, kind) {
        const datasets = this._series(table, labelColumn).map(series => {
            const color = seriesColor(series.index - 1);
            const fillAlpha = kind === 'radar' ? 0.22 : 0.9;
            return `{
                label: ${quote(series.label)},
                backgroundColor: ${quote(hexToRgba(color, fillAlpha))},
                borderColor: ${quote(color)},
                borderWidth: 2,
                pointRadius: ${kind === 'bar' ? 0 : 4},
                pointHoverRadius: 6,
                pointBackgroundColor: ${quote(color)},
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                fill: ${kind === 'radar' ? 'true' : 'false'},
                borderRadius: ${kind === 'bar' ? 8 : 0},
                data: [${quoteList(series.values.map(sanitizeData))}]
            }`;
        });

        return `
            var labels = [${quoteList(table.labels)}];
            var data = {
                labels: labels,
                datasets: [${datasets.join(',')}]
            };
        `;
    }

    _pieDataScript (table, labelColumn) {
        const datasets = this._series(table, labelColumn).map(series => `{
            label: ${quote(series.label)},
            data: [${quoteList(series.values.map(sanitizeData))}],
            backgroundColor: color,
            borderColor: '#ffffff',
            borderWidth: 2,
            hoverOffset: 8
        }`);
        const fills = table.labels.map((_, index) => hexToRgba(seriesColor(index), 0.92));

        return `
            var label = [${quoteList(table.labels)}];
            var color = [${quoteList(fills)}];
            var data = {
                labels: label,
                datasets: [${datasets.join(',')}]
            };
        `;
    }

    _radarScales () {
        const range = this.hasSetRadarRange ? `
            suggestedMin: ${quote(this.radarChartRangeMin)},
            suggestedMax: ${quote(this.radarChartRangeMax)},` : '';
        return `scales: {
            r: {
                ${range}
                angleLines: {color: 'rgba(131, 37, 27, 0.16)'},
                grid: {color: 'rgba(90, 72, 64, 0.12)'},
                pointLabels: {color: '#3a322e', font: {size: 16, weight: '600'}},
                ticks: {
                    backdropColor: 'transparent',
                    showLabelBackdrop: false,
                    color: '#8a7e76',
                    font: {size: 14}
                }
            }
        }`;
    }

    _pluginOptions (showLegend) {
        return `plugins: {
            title: {display: false},
            legend: {
                display: ${showLegend ? 'true' : 'false'},
                position: 'bottom',
                labels: {
                    padding: 18,
                    usePointStyle: true,
                    pointStyle: 'circle',
                    color: '#3a322e',
                    font: {size: 13, weight: '600'}
                }
            },
            tooltip: {
                backgroundColor: '#2c2422',
                titleColor: '#ffffff',
                bodyColor: '#f6f1ee',
                padding: 12,
                cornerRadius: 10,
                displayColors: true,
                titleFont: {size: 13, weight: '700'},
                bodyFont: {size: 13}
            }
        }`;
    }

    _axisTitle (text, hidden) {
        return `{
            display: true,
            text: ${quote(text)},
            color: '${hidden ? 'transparent' : '#83251B'}',
            font: {size: 18, weight: '700'},
            padding: {top: 4, bottom: 4, left: 6, right: 6}
        }`;
    }

    // Chart.js 會把 Y 軸標題整段旋轉，中文會倒著。改成逐字直排。
    _verticalYTitlePlugin () {
        return `
            var verticalYTitle = {
                id: 'verticalYTitle',
                afterDraw: function (chart) {
                    var scale = chart.scales && chart.scales.y;
                    var text = ${quote(this.yAxisTitle)};
                    if (!scale || !text) return;
                    var ctx = chart.ctx;
                    var fontSize = 18;
                    var gap = 24;
                    var chars = Array.from(text);
                    var blockHeight = chars.length * gap;
                    var x = scale.left + fontSize / 2 + 2;
                    var y = (scale.top + scale.bottom) / 2 - blockHeight / 2 + gap / 2;
                    ctx.save();
                    ctx.fillStyle = '#83251B';
                    ctx.font = '700 ' + fontSize + 'px ' + ${quote(CHART_FONT)};
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    chars.forEach(function (ch) {
                        ctx.fillText(ch, x, y);
                        y += gap;
                    });
                    ctx.restore();
                }
            };
        `;
    }

    _cartesianScales () {
        return `scales: {
            x: {
                grid: {display: false},
                border: {display: false},
                ticks: {color: '#6b615b', font: {size: 16}, maxRotation: 0, autoSkipPadding: 8},
                title: ${this._axisTitle(this.xAxisTitle)}
            },
            y: {
                beginAtZero: true,
                grid: {color: 'rgba(90, 72, 64, 0.1)'},
                border: {display: false},
                ticks: {color: '#6b615b', font: {size: 16}, padding: 6},
                title: ${this._axisTitle(this.yAxisTitle, true)}
            }
        }`;
    }

    _themeScript () {
        return `
            Chart.defaults.font.family = ${quote(CHART_FONT)};
            Chart.defaults.color = '#5e564f';
            Chart.defaults.borderColor = 'rgba(90, 72, 64, 0.12)';
        `;
    }

    _standardScript (type, dataScript, extra = '') {
        const scales = type === 'line' || type === 'bar' ? `${this._cartesianScales()},` : '';
        const interaction = type === 'pie' || type === 'doughnut' || type === 'radar' ?
            "interaction: {mode: 'nearest', intersect: true}," :
            "interaction: {mode: 'index', intersect: false},";

        const verticalTitle = type === 'line' || type === 'bar';
        return `
            ${dataScript}
            ${this._themeScript()}
            ${verticalTitle ? this._verticalYTitlePlugin() : ''}
            var config = {
                type: ${quote(type)},
                data: data,
                ${verticalTitle ? 'plugins: [verticalYTitle],' : ''}
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    ${interaction}
                    layout: {padding: {top: 8, right: 12, bottom: 0, left: 8}},
                    ${this._pluginOptions(true)},
                    ${scales}
                    ${extra ? `${extra},` : ''}
                    animation: {duration: 600, easing: 'easeOutQuart'}
                }
            };
            var myChart = new Chart(document.getElementById('myChart'), config);
        `;
    }

    _ganttScript (rows) {
        const points = rows.map(row => {
            const start = ganttField(row, GANTT_START_KEYS);
            const end = ganttField(row, GANTT_END_KEYS);
            const name = ganttField(row, GANTT_NAME_KEYS);
            return `{x: [${quote(start)}, ${quote(end)}], y: ${quote(name)}}`;
        });
        const backgroundColor = rows.map((_, index) => quote(hexToRgba(seriesColor(index), 0.9)));
        const borderColor = rows.map((_, index) => quote(seriesColor(index)));
        const dateAxis = msg.dateAxis[this._locale()];

        return `
            var data = {
                datasets: [{
                    label: '',
                    data: [${points.join(', ')}],
                    backgroundColor: [${backgroundColor.join(', ')}],
                    borderColor: [${borderColor.join(', ')}],
                    borderWidth: 0,
                    borderSkipped: false,
                    borderRadius: 8,
                    barPercentage: 0.72,
                    categoryPercentage: 0.78
                }]
            };
            ${this._themeScript()}
            var config = {
                type: 'bar',
                data: data,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    indexAxis: 'y',
                    layout: {padding: {top: 8, right: 16, bottom: 8, left: 8}},
                    ${this._pluginOptions(false)},
                    scales: {
                        x: {
                            type: 'time',
                            min: ${quote(this.startDate)},
                            max: ${quote(this.endDate)},
                            time: {unit: 'day', displayFormats: {day: 'MM-dd'}},
                            grid: {color: 'rgba(90, 72, 64, 0.1)'},
                            border: {display: false},
                        ticks: {
                            color: '#6b615b',
                            font: {size: 16},
                            maxRotation: 0,
                            autoSkip: true,
                            maxTicksLimit: 8
                        },
                        title: ${this._axisTitle(dateAxis)}
                    },
                    y: {
                        grid: {display: false},
                        border: {display: false},
                        ticks: {color: '#3a322e', font: {size: 16, weight: '600'}, padding: 10}
                    }
                    },
                    animation: {duration: 600, easing: 'easeOutQuart'}
                }
            };
            var myChart = new Chart(document.getElementById('myChart'), config);
        `;
    }

    _downloadScript () {
        const locale = this._locale();
        const label = msg.downloadImage[locale];
        const busy = msg.downloading[locale];
        const failed = msg.downloadFailed[locale];
        return `
            document.getElementById('downloadImage').addEventListener('click', function () {
                var button = document.getElementById('downloadImage');
                var main = document.querySelector('main');
                if (!button || typeof html2canvas !== 'function') {
                    alert(${quote(failed)});
                    return;
                }
                var fullHeight = main.scrollHeight > main.clientHeight + 1;
                var previous = {
                    docHeight: document.documentElement.style.height,
                    docOverflow: document.documentElement.style.overflow,
                    bodyHeight: document.body.style.height,
                    bodyOverflow: document.body.style.overflow,
                    mainOverflow: main.style.overflow,
                    mainFlex: main.style.flex,
                    mainHeight: main.style.height,
                    scrollTop: main.scrollTop
                };
                if (fullHeight) {
                    document.documentElement.style.height = 'auto';
                    document.documentElement.style.overflow = 'visible';
                    document.body.style.height = 'auto';
                    document.body.style.overflow = 'visible';
                    main.style.overflow = 'visible';
                    main.style.flex = 'none';
                    main.style.height = 'auto';
                }
                button.disabled = true;
                button.textContent = ${quote(busy)};
                var cssWidth = document.documentElement.clientWidth;
                var cssHeight = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
                var exportScale = Math.min(4, 8192 / cssWidth, 8192 / cssHeight);
                var previousRatio = null;
                if (typeof myChart !== 'undefined' && myChart) {
                    previousRatio = myChart.options.devicePixelRatio;
                    myChart.options.devicePixelRatio = exportScale;
                    myChart.resize();
                    myChart.update('none');
                }
                html2canvas(document.body, {
                    backgroundColor: '#f6f3f0',
                    scale: exportScale,
                    useCORS: true,
                    scrollX: 0,
                    scrollY: 0,
                    windowWidth: cssWidth,
                    width: cssWidth,
                    height: cssHeight,
                    onclone: function (doc) {
                        var cloned = doc.getElementById('downloadImage');
                        if (cloned) cloned.remove();
                    }
                }).then(function (canvas) {
                    var heading = (document.querySelector('h1').textContent || 'chart')
                        .replace(/[\\\\/:*?"<>|]/g, '')
                        .trim() || 'chart';
                    var link = document.createElement('a');
                    link.download = heading + '.png';
                    link.href = canvas.toDataURL('image/png');
                    link.click();
                }).catch(function () {
                    alert(${quote(failed)});
                }).then(function () {
                    document.documentElement.style.height = previous.docHeight;
                    document.documentElement.style.overflow = previous.docOverflow;
                    document.body.style.height = previous.bodyHeight;
                    document.body.style.overflow = previous.bodyOverflow;
                    main.style.overflow = previous.mainOverflow;
                    main.style.flex = previous.mainFlex;
                    main.style.height = previous.mainHeight;
                    main.scrollTop = previous.scrollTop;
                    if (typeof myChart !== 'undefined' && myChart) {
                        myChart.options.devicePixelRatio = previousRatio;
                        myChart.resize();
                        myChart.update('none');
                    }
                    button.disabled = false;
                    button.textContent = ${quote(label)};
                });
            });
        `;
    }

    _openChart ({scriptUrls, inlineScript, kindLabel, meta, scrollHeight}) {
        const locale = this._locale();
        const windowName = msg.windowName[locale];
        const win = window.open('', windowName, chartWindowFeatures());
        if (!win) return;

        const heading = this.chartTitle || windowName;
        const downloadLabel = msg.downloadImage[locale];
        const scriptTags = scriptUrls.concat(HTML2CANVAS_URL)
            .map(url => `<script src="${url}"></script>`)
            .join('\n');
        const safeScript = inlineScript.replace(/<\/script/gi, '<\\/script');
        const metaHtml = meta ? `<p class="meta">${escapeHtml(meta)}</p>` : '';
        const mainClass = scrollHeight ? ' class="grow"' : '';
        const mainStyle = scrollHeight ? ` style="--chart-height:${scrollHeight}px"` : '';

        win.document.write(`<!DOCTYPE html>
            <html lang="${locale}">
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <title>${escapeHtml(heading)}</title>
                <style>${PAGE_STYLE}</style>
                ${scriptTags}
            </head>
            <body>
                <header>
                    <p class="kind">${escapeHtml(kindLabel)}</p>
                    <h1>${escapeHtml(heading)}</h1>
                    ${metaHtml}
                    <button id="downloadImage" class="download" type="button">${escapeHtml(downloadLabel)}</button>
                </header>
                <main${mainClass}${mainStyle}>
                    <section class="card">
                        <div class="chart-wrap">
                            <canvas id="myChart"></canvas>
                        </div>
                    </section>
                </main>
                <script>${safeScript}</script>
                <script>${this._downloadScript()}</script>
            </body>
            </html>`);
        win.document.close();
    }
}

module.exports = Chart;
