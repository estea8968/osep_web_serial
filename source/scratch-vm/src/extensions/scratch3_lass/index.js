const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const msg = require('./translation');
const formatMessage = require('format-message');
const ml5 = require('ml5');
const menuIconURI = null;
const blockIconURI = null;

// LASS（pm25.lass-net.org）的空氣盒子資料 2026-09-01 起停止更新，
// 改用 OSEP 的中繼程式（Google Apps Script，程式在 gas/Code.gs）轉存 Edimax 空氣盒子網站的資料，格式和 LASS 相同
// 原本：https://pm25.lass-net.org/data/last.php?device_id=
const AIRBOX_RELAY_URL = 'https://script.google.com/macros/s/AKfycbxT8a0laP6bOTx7q0skV8eOCgNOjrmiJ04kmdwlt7fGVu0qHxaHslPb7rL7Vi5CvcLw/exec';
const LASS_URI = AIRBOX_RELAY_URL + '?device_id=';
// 空氣盒子設備編號查詢網站（repo 的 airbox/index.html，由 myfork 的 GitHub Pages 提供）
const AIRBOX_FINDER_URL = 'https://andrewyang92.github.io/osep_web_serial/airbox/';
const AQI_URI = 'https://data.moenv.gov.tw/api/v2/aqx_p_432?api_key=0ef90d4c-45c1-4b11-b8cc-b9a28b142096';
const WERTHER_URL = 'https://opendata.cwa.gov.tw/api/v1/rest/datastore/F-C0032-001?format=JSON&Authorization=';

/** 選單的值是顯示文字：英文、繁中、簡中都認得（不同語言介面存的專案也能用） */
const isText = function (value, entry) {
    const v = String(value);
    return Object.keys(entry).some(lang => entry[lang] === v);
};
/** [[文字條目, 值], …] → {任一語言的文字: 值} */
const byText = function (pairs) {
    const map = {};
    pairs.forEach(([entry, value]) => Object.keys(entry).forEach(lang => {
        map[entry[lang]] = value;
    }));
    return map;
};

let theLocale = null;

// 比對地點名稱用：去掉空白、英文不分大小寫、「臺」「台」視為相同
function normalizeName(s) {
    return String(s || '').replace(/\s+/g, '').replace(/臺/g, '台').toLowerCase();
}

class gasoLASS {
    constructor(runtime) {
        theLocale = this._setLocale();
        this.runtime = runtime;
        this.comm = runtime.ioDevices.comm;
        this.session = null;
        this.runtime.registerPeripheralExtension('gasoLASS', this);
        this.reporter = null;
        this.onmessage = this.onmessage.bind(this);
        this.onclose = this.onclose.bind(this);
        this.write = this.write.bind(this);

        this.decoder = new TextDecoder();
        this.lineBuffer = '';

        this.LASSData = {};
        this.fetched = false;

        this.getEPAStation();
        this.siteName = ["基隆"];
        this.EPAData = {};

        this.weatherData = {};
    }


    onclose() {
        this.session = null;
    }

    write(data, parser = null) {
        if (this.session) {
            return new Promise(resolve => {
                if (parser) {
                    this.reporter = {
                        parser,
                        resolve
                    };
                }
                this.session.write(data);
            });
        }
    }

    onmessage(data) {
        const dataStr = this.decoder.decode(data);
        this.lineBuffer += dataStr;
        if (this.lineBuffer.indexOf('\n') !== -1) {
            const lines = this.lineBuffer.split('\n');
            this.lineBuffer = lines.pop();
            for (const l of lines) {
                if (this.reporter) {
                    const { parser, resolve } = this.reporter;
                    resolve(parser(l));
                }
            }
        }
    }

    scan() {
        this.comm.getDeviceList().then(result => {
            this.runtime.emit(this.runtime.constructor.PERIPHERAL_LIST_UPDATE, result);
        });
    }

    _setLocale() {
        let nowLocale = '';
        switch (formatMessage.setup().locale) {
            case 'zh-tw':
                nowLocale = 'zh-tw';
                break;
            case 'zh-cn':
                nowLocale = 'zh-cn';
                break;
            default:
                nowLocale = 'en';
                break;
        }
        return nowLocale;
    }

    getInfo() {
        theLocale = this._setLocale();

        return {
            id: 'gasoLASS',
            name: 'LASS',
            color1: '#4a90e2',
            color2: '#4a90e2',
            menuIconURI: menuIconURI,
            blockIconURI: blockIconURI,
            blocks: [
                {
                    opcode: 'openEdiGreen',
                    blockType: BlockType.COMMAND,
                    text: msg.openEdiGreen[theLocale]
                },
                {
                    opcode: 'openAirBoxDeviceData',
                    blockType: BlockType.COMMAND,
                    text: msg.openAirBoxDeviceData[theLocale]
                },
                {
                    opcode: 'openAirboxFinder',
                    blockType: BlockType.COMMAND,
                    text: msg.openAirboxFinder[theLocale]
                },
                {
                    // 2026-11-28 起改用上面的「空氣盒子設備編號查詢」網站（同名的盒子用名稱分不出來）。
                    // opcode 保留、功能照舊，只是不顯示在積木區（舊專案仍可使用）
                    opcode: 'searchDeviceMAC',
                    blockType: BlockType.REPORTER,
                    hideFromPalette: true,
                    arguments: {
                        name: {
                            type: ArgumentType.STRING,
                            defaultValue: '竹林國小'
                        }
                    },
                    text: msg.searchDeviceMAC[theLocale]
                },
                {
                    opcode: 'fetchLASS',
                    blockType: BlockType.COMMAND,
                    arguments: {
                        id: {
                            type: ArgumentType.STRING,
                            defaultValue: "74DA38F208E2"
                        }
                    },
                    text: msg.fetchLASS[theLocale]
                },
                {
                    opcode: 'onLASSReceived',
                    blockType: BlockType.HAT,
                    isEdgeActivated: false,
                    arguments: {},
                    text: msg.onLASSReceived[theLocale]
                },
                {
                    opcode: 'parseAttrFromLASS',
                    blockType: BlockType.REPORTER,
                    arguments: {
                        attr: {
                            type: ArgumentType.STRING,
                            menu: 'lassAttrs',
                            defaultValue: 'PM2.5'
                        }
                    },
                    text: msg.parseAttrFromLASS[theLocale]
                },
                "---",
                {
                    opcode: 'getEPAData',
                    blockType: BlockType.REPORTER,
                    arguments: {
                        siteName: {
                            type: ArgumentType.STRING,
                            menu: 'sitename',
                            defaultValue: "基隆"
                        },
                        attr: {
                            type: ArgumentType.STRING,
                            menu: 'EPAAttrs',
                            defaultValue: 'aqi',
                        }
                    },
                    text: msg.getEPAData[theLocale]
                },
                {
                    opcode: 'EPAStation',
                    blockType: BlockType.REPORTER,
                    text: msg.EPAStation[theLocale]
                },
                "---",
                {
                    opcode: 'authorization',
                    blockType: BlockType.COMMAND,
                    arguments: {
                        apiKey: {
                            type: ArgumentType.STRING,
                            defaultValue: "API Key"
                        }
                    },
                    text: msg.authorization[theLocale]
                },
                {
                    opcode: 'getWeatherData',
                    blockType: BlockType.REPORTER,
                    arguments: {
                        locationName: {
                            type: ArgumentType.STRING,
                            menu: 'locationName',
                            defaultValue: msg.taipeiCity[theLocale]
                        },
                        forecastTime: {
                            type: ArgumentType.NUMBER,
                            menu: 'forecastTime',
                            defaultValue: '12'
                        },
                        weatherAttrs: {
                            type: ArgumentType.STRING,
                            menu: 'weatherAttrs',
                            defaultValue: msg.Wx[theLocale]
                        }
                    },
                    text: msg.getWeatherData[theLocale]
                },
            ],
            menus: {
                lassAttrs: {
                    acceptReporters: true,
                    items: ["PM2.5", msg.tempc[theLocale], msg.humidity[theLocale], msg.time[theLocale]],
                },
                sitename: {
                    acceptReporters: true,
                    items: 'get_sitename_items',
                },
                EPAAttrs: {
                    acceptReporters: true,
                    items: [
                        { text: 'AQI', value: 'aqi' },
                        { text: 'PM2.5', value: 'pm2.5' },
                        { text: 'PM10', value: 'pm10' },
                        { text: 'O3', value: 'o3' },
                        { text: msg.publishTime[theLocale], value: 'publishtime' }
                    ]
                },
                locationName: {
                    acceptReporters: true,
                    items: [
                        msg.taipeiCity[theLocale],
                        msg.newTaipeiCity[theLocale],
                        msg.taoyuanCity[theLocale],
                        msg.taichungCity[theLocale],
                        msg.tainanCity[theLocale],
                        msg.kaohsiungCity[theLocale],
                        msg.keelungCity[theLocale],
                        msg.hsinchuCounty[theLocale],
                        msg.hsinchuCity[theLocale],
                        msg.miaoliCounty[theLocale],
                        msg.changhuaCounty[theLocale],
                        msg.nantouCounty[theLocale],
                        msg.yunlinCounty[theLocale],
                        msg.chiayiCounty[theLocale],
                        msg.chiayiCity[theLocale],
                        msg.pingtungCounty[theLocale],
                        msg.yilanCounty[theLocale],
                        msg.hualienCounty[theLocale],
                        msg.taitungCounty[theLocale],
                        msg.penghuCounty[theLocale],
                        msg.kinmenCounty[theLocale],
                        msg.lienchiangCounty[theLocale],
                    ]
                },
                forecastTime: {
                    acceptReporters: true,
                    items: ['12', '24', '36']
                },
                weatherAttrs: {
                    acceptReporters: true,
                    items: [msg.Wx[theLocale], msg.MaxT[theLocale], msg.MinT[theLocale], msg.CI[theLocale], msg.PoP[theLocale]]
                },
            }
        };
    }

    openEdiGreen() {
        window.open("https://airbox.edimaxcloud.com/");
    }

    openAirBoxDeviceData() {
        // 原本：https://pm25.lass-net.org/data/last-all-airbox.json
        window.open(AIRBOX_RELAY_URL);
    }

    async fetchLASS(args) {
        const id = args.id;
        const url = `${LASS_URI}${id}`;

        await fetch(url).then(res => {
            if (res.ok) {
                res.json().then(json => {
                    var jsonData = JSON.stringify(json);
                    var feeds = JSON.parse(jsonData)["feeds"]
                    var AirBox = feeds.length == 1 ? feeds[0]["AirBox"] : "設備不存在";
                    this.fetched = true;
                    this.LASSData = AirBox;
                    this.runtime.startHats('gasoLASS_onLASSReceived', {});
                });
            }
        });
    }

    // 2026-11-28 Andrew Yang：打開空氣盒子設備編號查詢網站（依縣市列出名稱、設備編號、GPS 位置）
    openAirboxFinder() {
        window.open(AIRBOX_FINDER_URL);
    }

    // 2026-11-27 Andrew Yang：用地點名稱查設備編號（MAC）。（2026-11-28 起隱藏，保留給舊專案）
    // 讀中繼的全部資料（約 150KB，5 分鐘內重複查詢用快取），
    // 依序找：名稱完全相同 → 名稱開頭相同 → 名稱包含關鍵字（例：「竹林」先找到「竹林國小」而不是「紫竹林」）。
    // 不用 async/await（見 claude-notes/extensions-regeneratorRuntime-調查.md）
    searchDeviceMAC(args) {
        const keyword = normalizeName(args.name);
        if (!keyword) return '';
        return this._loadAllAirbox()
            .then(feeds => {
                const hit = feeds.find(f => normalizeName(f.name) === keyword) ||
                    feeds.find(f => normalizeName(f.name).indexOf(keyword) === 0) ||
                    feeds.find(f => normalizeName(f.name).indexOf(keyword) !== -1);
                return hit ? hit.device_id : msg.deviceNotFound[theLocale];
            })
            .catch(() => msg.deviceNotFound[theLocale]);
    }

    _loadAllAirbox() {
        const now = Date.now();
        if (this._allAirbox && now - this._allAirboxTime < 5 * 60 * 1000) {
            return Promise.resolve(this._allAirbox);
        }
        return fetch(AIRBOX_RELAY_URL)
            .then(res => res.json())
            .then(data => {
                this._allAirbox = Array.isArray(data.feeds) ? data.feeds : [];
                this._allAirboxTime = now;
                return this._allAirbox;
            });
    }

    onLASSReceived() {
        if (this.fetched) return true;
    }

    parseAttrFromLASS(args) {
        var attr = args.attr;
        console.log(this.LASSData);
        if (this.fetched) {
            if (attr == "PM2.5")
                return this.LASSData["s_d0"];
            if (isText(attr, msg.tempc))
                return this.LASSData["s_t0"];
            if (isText(attr, msg.humidity))
                return this.LASSData["s_h0"];
            if (isText(attr, msg.time)) {
                var date = this.LASSData["timestamp"].substring(0, 10);
                var dateTime = date + " " + this.LASSData["time"];
                return dateTime;
            }
        }
        return msg.readFromLASSErr[theLocale];
    }

    get_sitename_items() {
        return this.siteName;
    }

    async getEPAStation() {
        try {
            const res = await fetch(AQI_URI);
            if (!res.ok) return;

            const data = await res.json();
            const records = Array.isArray(data) ? data : (data.records || []);
            for (var i = 0; i < records.length; i++) {
                var tmpSitename = records[i]["sitename"];
                if (tmpSitename && this.siteName.indexOf(tmpSitename) === -1) {
                    this.siteName.push(tmpSitename);
                }
            }
        } catch (e) {
            console.warn('getEPAStation failed:', e);
        }
    }

    EPAStation() {
        var siteName = "";
        for (var i = 0; i < this.siteName.length; i++)
            siteName += this.siteName[i] + ", ";
        return siteName;
    }

    async fetchEPAData(siteName, attr) {
        const res = await fetch(AQI_URI);
        if (!res.ok) return undefined;
        const data = await res.json();
        // 環保署 API 直接回傳陣列，不是 { records: [...] }
        const records = Array.isArray(data) ? data : (data.records || []);
        for (var i = 0; i < records.length; i++) {
            if (siteName === records[i]["sitename"]) {
                return records[i][attr];
            }
        }
        return undefined;
    }

    async getEPAData(args) {
        var siteName = args.siteName;
        var attr = args.attr;
        const value = await this.fetchEPAData(siteName, attr);
        return value !== undefined ? value : '';
    }

    authorization(args) {
        var apiKey = args.apiKey;
        const url = `${WERTHER_URL}${apiKey}`;

        fetch(url)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(data => {
                this.weatherData = data;
            });
    }

    getWeatherData(args) {
        var locationName = args.locationName;
        var forecastTime = args.forecastTime;
        var weatherAttrs = args.weatherAttrs;

        var locationMap = byText([
            [msg.taipeiCity, 5],
            [msg.newTaipeiCity, 1],
            [msg.taoyuanCity, 13],
            [msg.taichungCity, 11],
            [msg.tainanCity, 6],
            [msg.kaohsiungCity, 15],
            [msg.keelungCity, 18],
            [msg.hsinchuCounty, 3],
            [msg.hsinchuCity, 4],
            [msg.miaoliCounty, 8],
            [msg.changhuaCounty, 20],
            [msg.nantouCounty, 14],
            [msg.yunlinCounty, 9],
            [msg.chiayiCounty, 0],
            [msg.chiayiCity, 2],
            [msg.pingtungCounty, 17],
            [msg.yilanCounty, 7],
            [msg.hualienCounty, 10],
            [msg.taitungCounty, 12],
            [msg.penghuCounty, 19],
            [msg.kinmenCounty, 16],
            [msg.lienchiangCounty, 21]
        ]);

        locationName = locationMap[locationName];

        var forecastTimeMap = {
            '12': 0,
            '24': 1,
            '36': 2,
        };

        forecastTime = forecastTimeMap[forecastTime];

        var weatherAttrsMap = byText([
            [msg.Wx, 0],
            [msg.MaxT, 4],
            [msg.MinT, 2],
            [msg.CI, 3],
            [msg.PoP, 1]
        ]);

        weatherAttrs = weatherAttrsMap[weatherAttrs];

        var jsonData = JSON.stringify(this.weatherData);
        var parseData = JSON.parse(jsonData);

        var wx8 = parseData["records"]["location"][locationName]["weatherElement"][weatherAttrs]["time"][forecastTime]["parameter"]["parameterName"];

        return wx8;
    }
}

module.exports = gasoLASS;
