const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const formatMessage = require('format-message');
const msg = require('./translation');

const CATEGORY_COLOR = '#2C5862';
const SPREADSHEET_ID = '12n3DYmAemAAnJzBfNsGzRa-75ePxBNdsHkdYz_MX3qw';
const SHEET_NAME = '總表';
const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq` +
    `?tqx=out:json&headers=1&sheet=${encodeURIComponent(SHEET_NAME)}`;
const CACHE_MS = 60 * 1000;

const MARKET_COLUMN = '市場別';
const CODE_COLUMN = '股票代號';
const UPDATED_AT = '更新時間';
const UPDATED_AT_PREFIX = '最後合併';

// 選單值對應試算表「市場別」欄的內容。
const MARKETS = {
    1: {key: 'TSE', name: '上市'},
    2: {key: 'OTC', name: '上櫃'}
};

const NO_FIELD = '選擇欄位';

// [翻譯鍵, 選單值（試算表欄位名稱）]
const STOCK_FIELDS = [
    ['selectField', NO_FIELD],
    ['stockName', '股票名稱'],
    ['openPrice', '開盤價'],
    ['highPrice', '最高價'],
    ['lowPrice', '最低價'],
    ['closePrice', '收盤價'],
    ['change', '漲跌'],
    ['volume', '成交股數'],
    ['turnover', '成交金額'],
    ['transactions', '成交筆數'],
    ['updatedAt', UPDATED_AT]
];

const menuArg = (menu, defaultValue) => ({
    type: ArgumentType.STRING,
    menu,
    defaultValue
});

const menu = items => ({
    acceptReporters: true,
    items
});

const matchesLabel = (key, input) => Object.values(msg[key]).includes(input);

const findField = field => {
    const input = String(field).trim();
    const match = STOCK_FIELDS.find(([key, value]) => value === input || matchesLabel(key, input));
    return match && match[1] !== NO_FIELD ? match[1] : null;
};

const findMarket = option => {
    const input = String(option).trim();
    const market = MARKETS[input] || Object.values(MARKETS).find(m => matchesLabel(m.key, input));
    return market ? market.name : null;
};

const normalizeCode = code => {
    const value = String(code).trim().toUpperCase();
    if (!/^[0-9A-Z]+$/.test(value)) return null;
    // 數字型積木會去掉開頭的 0，例如 0050 會變成 50。
    return /^\d{1,3}$/.test(value) ? value.padStart(4, '0') : value;
};

const parseSheet = text => {
    const response = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    if (response.status !== 'ok' || !response.table) throw new Error('Invalid sheet response');

    const labels = response.table.cols.map(col => String(col.label || '').trim());
    if (!labels.includes(MARKET_COLUMN) || !labels.includes(CODE_COLUMN)) {
        throw new Error('Unexpected sheet columns');
    }

    const updatedLabel = labels.find(label => label.startsWith(UPDATED_AT_PREFIX));
    const updatedAt = updatedLabel ? updatedLabel.slice(UPDATED_AT_PREFIX.length).replace(/^[:：\s]+/, '') : '';

    return (response.table.rows || []).map(row => {
        const stock = {[UPDATED_AT]: updatedAt};
        labels.forEach((label, i) => {
            if (!label) return;
            const cell = row.c[i];
            stock[label] = cell && cell.v !== null && cell.v !== undefined ? cell.v : '';
        });
        return stock;
    });
};

class StockInfo {
    constructor (runtime) {
        this.runtime = runtime;
        this.cache = new Map();
    }

    _locale () {
        const locale = formatMessage.setup().locale;
        if (locale === 'zh-tw' || locale === 'zh-cn') return locale;
        return 'en';
    }

    getInfo () {
        const locale = this._locale();

        return {
            id: 'stockInfo',
            name: msg.title[locale],
            color1: CATEGORY_COLOR,
            color2: CATEGORY_COLOR,
            menuIconURI: null,
            blockIconURI: null,
            blocks: [
                {
                    opcode: 'stockData',
                    blockType: BlockType.REPORTER,
                    arguments: {
                        option: menuArg('selectClass', '1'),
                        code: {
                            type: ArgumentType.STRING,
                            defaultValue: '2330'
                        },
                        field: menuArg('stockField', NO_FIELD)
                    },
                    text: msg.stockData[locale]
                }
            ],
            menus: {
                selectClass: menu(Object.keys(MARKETS).map(value => ({
                    text: msg[MARKETS[value].key][locale],
                    value
                }))),
                stockField: menu(STOCK_FIELDS.map(([key, value]) => ({
                    text: msg[key][locale],
                    value
                })))
            }
        };
    }

    _fetchStock (code) {
        const cached = this.cache.get(code);
        if (cached && Date.now() - cached.time < CACHE_MS) return cached.request;

        // 試算表的 B 欄是股票代號，只取這一檔以減少傳輸量。
        const query = encodeURIComponent(`select * where B = '${code}'`);
        const request = fetch(`${SHEET_URL}&tq=${query}`).then(response => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.text();
        }).then(parseSheet);

        this.cache.set(code, {time: Date.now(), request});
        request.catch(() => this.cache.delete(code));
        return request;
    }

    async stockData (args) {
        const locale = this._locale();
        const field = findField(args.field);
        if (!field) return msg.pleaseSelectField[locale];

        const market = findMarket(args.option);
        const code = normalizeCode(args.code);
        if (!market || !code) return msg.stockNotFound[locale];

        try {
            const rows = await this._fetchStock(code);
            const stock = rows.find(row => row[MARKET_COLUMN] === market && String(row[CODE_COLUMN]) === code);
            if (!stock) return msg.stockNotFound[locale];
            return stock[field] === undefined ? '' : stock[field];
        } catch (e) {
            return msg.fetchFailed[locale];
        }
    }
}

module.exports = StockInfo;
