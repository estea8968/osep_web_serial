/*
 * WebSerial ESP-32 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "webserialEsp32",
  "name": "WebSerial ESP-32",
  "nameEn": "WebSerial ESP-32",
  "author": "estea chen",
  "updated": "2026-12-20",
  "tags": [
    "硬體",
    "ESP32",
    "感測器"
  ],
  "needs": [
    "ESP32 開發板",
    "Chrome 或 Edge",
    "USB 傳輸線"
  ],
  "categories": [
    "hardware"
  ],
  "color": {
    "primary": "#0C5986",
    "secondary": "#34B0F7",
    "tertiary": "#34B0F7"
  },
  "card": "images/webserialEsp32/card.png",
  "icon": "images/webserialEsp32/small.png",
  "blockIcon": "images/webserialEsp32/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_webserialEsp32",
  "tagline": "用 USB 連接 ESP32，讀觸控腳位、感測器，控制 OLED、液晶、馬達和燈條。",
  "overview": "ESP32 比 ESP8266 更快、腳位更多，還有**觸控腳位**：接一條線就能當觸控按鈕。\n\n### 第一次使用\n1. **燒錄韌體**：開發板要先燒錄 OSEP 的專用韌體，只要做一次。步驟看[硬體燒錄教學](https://sites.google.com/view/scratch-web-serial-api/%E7%A1%AC%E9%AB%94%E7%87%92%E9%8C%84/esp-32)\n2. 用 USB 傳輸線接上電腦（有些線只能充電，不能傳資料）\n3. 用 **Chrome 或 Edge** 打開 Scratch，加入擴充功能，在跳出的視窗選擇開發板\n\n> ! 同一時間只有一個程式能使用連接埠。連不上時，先關掉 Arduino IDE 的序列埠監控視窗，以及其他開著 Scratch 的分頁。\n\n> ESP32 的腳位是 **3.3V**，不要接 5V 的訊號。",
  "highlights": [],
  "groups": [
    {
      "name": "連線、輸出與感測器",
      "intro": "",
      "blocks": [
        {
          "opcode": "connect",
          "type": "command",
          "text": "連線到 ESP-32",
          "textEn": "Content to ESP-32",
          "summary": "選擇連接埠，連線到開發板。",
          "detail": "瀏覽器會跳出視窗列出連接埠，選擇開發板（常見名稱有 USB Serial、CH340、CP210x），再按「連線」。",
          "tips": [
            "加入擴充功能時通常會自動詢問一次；拔掉 USB 之後，再用這塊積木重新連線。"
          ]
        },
        {
          "opcode": "digital_write",
          "type": "command",
          "text": "腳位[PIN]數位輸出[ON_OFF]",
          "textEn": "Write Digital Pin [PIN] [ON_OFF]",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "value": "16",
              "values": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "acceptReporters": true,
              "desc": "腳位。"
            },
            "ON_OFF": {
              "type": "menu",
              "options": [
                "0",
                "1"
              ],
              "value": "0",
              "values": [
                "0",
                "1"
              ],
              "optionsEn": [
                "0",
                "1"
              ],
              "acceptReporters": true,
              "desc": "1 是高電位（亮），0 是低電位（暗）。"
            }
          },
          "summary": "讓腳位輸出高電位或低電位，例如點亮 LED。",
          "detail": ""
        },
        {
          "opcode": "pwm_write",
          "type": "command",
          "text": "腳位[PIN]類比輸出[VALUE]%",
          "textEn": "Write PWM Pin [PIN] [VALUE]%",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "3",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "value": "16",
              "values": [
                "3",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "optionsEn": [
                "3",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "acceptReporters": true,
              "desc": "腳位。"
            },
            "VALUE": {
              "type": "number",
              "value": "50",
              "desc": "強度，0～100（%）。"
            }
          },
          "summary": "用 PWM 輸出不同的強度，調整 LED 亮度或馬達速度。",
          "detail": ""
        },
        {
          "opcode": "tone_on",
          "type": "command",
          "text": "腳位[PIN]播放音調，頻率為[FREQ]時間為[DURATION]",
          "textEn": "Tone Pin [PIN] [FREQ] Hz [DURATION] ms",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "value": "16",
              "values": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "acceptReporters": true,
              "desc": "腳位。"
            },
            "FREQ": {
              "type": "string",
              "value": "60",
              "desc": "音高編號，不是頻率：60 是中央 Do（約 262 Hz），62 是 Re，64 是 Mi，數字加 12 高一個八度。"
            },
            "DURATION": {
              "type": "number",
              "value": "200",
              "desc": "聲音長度，1000 毫秒是 1 秒。"
            }
          },
          "summary": "讓無源蜂鳴器發出一個音。",
          "detail": "要接「無源」蜂鳴器；有源蜂鳴器只會發出固定的聲音。"
        },
        {
          "opcode": "oled_show",
          "type": "command",
          "text": "OLED x:[ROWX],y:[ROWY],顯示文字[VALUE]",
          "textEn": "OLED at x:[ROWX] y:[ROWY] show text [VALUE]",
          "args": {
            "VALUE": {
              "type": "string",
              "value": "Hello Word!",
              "desc": "要顯示的文字。"
            },
            "ROWX": {
              "type": "number",
              "value": "0",
              "desc": "水平位置，0～120。"
            },
            "ROWY": {
              "type": "number",
              "value": "13",
              "desc": "垂直位置，0～60；建議從 13 開始，字才不會被切到。"
            }
          },
          "summary": "在 OLED 螢幕的指定位置顯示文字。",
          "detail": "",
          "tips": [
            "只能顯示英文、數字，最多 32 個字。"
          ]
        },
        {
          "opcode": "oled_qrcode",
          "type": "command",
          "text": "OLED顯示Qrcode內容[VALUE]",
          "textEn": "OLED Qrcode text [VALUE] ",
          "args": {
            "VALUE": {
              "type": "string",
              "value": "Hello Word!",
              "desc": "QR Code 的內容。"
            }
          },
          "summary": "在 OLED 螢幕上顯示 QR Code。",
          "detail": "用手機掃描就能讀到內容，例如網址。",
          "tips": [
            "最多 32 個英文或數字，中文不行。"
          ]
        },
        {
          "opcode": "lcd_show",
          "type": "command",
          "text": "LCD SDA:4 SCL:5 顯示文字[VALUE]在第[ROW]列",
          "textEn": "LCD SDA:4 SCL:5 show text [VALUE] at [ROW] row",
          "args": {
            "VALUE": {
              "type": "string",
              "value": "Hello Word!",
              "desc": "要顯示的文字，最多 16 個字。"
            },
            "ROW": {
              "type": "menu",
              "options": [
                "0",
                "1"
              ],
              "value": "0",
              "values": [
                "0",
                "1"
              ],
              "optionsEn": [
                "0",
                "1"
              ],
              "acceptReporters": true,
              "desc": "0 是上面那行，1 是下面那行。"
            }
          },
          "summary": "在 I2C 液晶螢幕（LCD 1602）上顯示文字。",
          "detail": "I2C 液晶的 SDA 接腳位 4、SCL 接腳位 5。",
          "tips": [
            "只能顯示英文、數字和符號，中文會變成亂碼。沒有字時，用螺絲起子調背面的對比旋鈕。"
          ]
        },
        {
          "opcode": "lcd_clear",
          "type": "command",
          "text": "清除LCD文字",
          "textEn": "Clear LCD text",
          "summary": "清除液晶螢幕上的文字。",
          "detail": ""
        },
        {
          "opcode": "servo",
          "type": "command",
          "text": "伺服馬達腳位[PIN]轉動角度到[ANGLE]度",
          "textEn": "Write Servo Pin [PIN] [ANGLE] Deg.",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "value": "16",
              "values": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "acceptReporters": true,
              "desc": "腳位。"
            },
            "ANGLE": {
              "type": "number",
              "value": "90",
              "desc": "角度，0～180。"
            }
          },
          "summary": "讓伺服馬達轉到指定的角度。",
          "detail": "適合 SG90 這類 180 度的伺服馬達。",
          "tips": [
            "馬達抖動或開發板重新開機，多半是電力不足，請用外接電源並把地線（GND）接在一起。"
          ]
        },
        {
          "opcode": "ws2812_write",
          "type": "command",
          "text": "led陣列，腳位[PIN]，亮第[NUM]顆，紅[RED]綠[GREEN]藍[BLUE]",
          "textEn": "Led array pin:[PIN],light[NUM],red[RED]green[GREEN]blue[BLUE]",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "value": "16",
              "values": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "acceptReporters": true,
              "desc": "腳位，接燈條的 DIN。"
            },
            "NUM": {
              "type": "string",
              "value": "1",
              "desc": "第幾顆燈，可以一次填好幾顆。"
            },
            "RED": {
              "type": "number",
              "value": "2",
              "desc": "紅色亮度，0～255。"
            },
            "GREEN": {
              "type": "number",
              "value": "2",
              "desc": "綠色亮度，0～255。"
            },
            "BLUE": {
              "type": "number",
              "value": "2",
              "desc": "藍色亮度，0～255。"
            }
          },
          "summary": "馬上點亮 WS2812 燈條上的某幾顆燈。",
          "detail": "編號從 0 開始：0～9，第 10、11 顆填 a、b。一次填 `024` 會亮第 0、2、4 顆，填 `*` 全部都亮。最多 12 顆。"
        },
        {
          "opcode": "ws2812_set_clear",
          "type": "command",
          "text": "清除LED陣列設定",
          "textEn": "clear WS2812 set",
          "summary": "清掉之前設定的顏色，準備重新設定。",
          "detail": "一次設定很多顆燈的順序：清除設定 → 設定腳位 → 設定每一顆的顏色 → 顯示。"
        },
        {
          "opcode": "ws2812_set_pin",
          "type": "command",
          "text": "設定LED陣列在腳位[PIN]",
          "textEn": "WS2812 pin [PIN] ",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "value": "16",
              "values": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "acceptReporters": true,
              "desc": "腳位，接燈條的 DIN。"
            }
          },
          "summary": "設定燈條接在哪個腳位。",
          "detail": ""
        },
        {
          "opcode": "ws2812_set_num",
          "type": "command",
          "text": "LED 陣列，亮第[NUM]顆，顏色:[RGB]，值:[VALUE]",
          "textEn": "WS2812 light #[NUM] color [RGB] value [VALUE]",
          "args": {
            "NUM": {
              "type": "menu",
              "options": [
                "0",
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "a",
                "b"
              ],
              "value": "1",
              "values": [
                "0",
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "a",
                "b"
              ],
              "optionsEn": [
                "0",
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "a",
                "b"
              ],
              "acceptReporters": true,
              "desc": "第幾顆燈。"
            },
            "RGB": {
              "type": "menu",
              "options": [
                "紅",
                "橙",
                "黃",
                "綠",
                "藍",
                "青",
                "紫",
                "白"
              ],
              "value": "紅",
              "values": [
                "紅",
                "橙",
                "黃",
                "綠",
                "藍",
                "青",
                "紫",
                "白"
              ],
              "optionsEn": [
                "red",
                "oringe",
                "yellow",
                "green",
                "blue",
                "cyan",
                "purple",
                "white"
              ],
              "valueEn": "red",
              "acceptReporters": true,
              "desc": "顏色。"
            },
            "VALUE": {
              "type": "number",
              "value": "2",
              "desc": "亮度，1～85；橙色最多 28。數字大會很刺眼，從小的開始試。"
            }
          },
          "summary": "設定某一顆燈的顏色，先不亮。",
          "detail": "",
          "tips": [
            "執行 [[ws2812_show]] 才會一起亮。"
          ]
        },
        {
          "opcode": "ws2812_show",
          "type": "command",
          "text": "LED陣列顯示",
          "textEn": "WS2812 show",
          "summary": "把設定好的顏色一次顯示出來。",
          "detail": ""
        },
        {
          "opcode": "analog_read",
          "type": "reporter",
          "text": "讀取類比腳位[PIN]",
          "textEn": "Read Analog Pin [PIN]",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "32",
                "33",
                "34",
                "35",
                "36",
                "39"
              ],
              "value": "34",
              "values": [
                "32",
                "33",
                "34",
                "35",
                "36",
                "39"
              ],
              "optionsEn": [
                "32",
                "33",
                "34",
                "35",
                "36",
                "39"
              ],
              "acceptReporters": true,
              "desc": "腳位。"
            }
          },
          "summary": "讀取類比腳位的數值。",
          "detail": "讀到的數字越大，電壓越高。ESP32 的類比腳位是 32～39。",
          "returns": "數字。"
        },
        {
          "opcode": "digital_read",
          "type": "reporter",
          "text": "讀取數位腳位[PIN]",
          "textEn": "Read Digital Pin [PIN]",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "25",
                "26",
                "27",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "34",
                "35",
                "36",
                "37",
                "38",
                "39"
              ],
              "value": "16",
              "values": [
                "2",
                "4",
                "5",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "25",
                "26",
                "27",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "34",
                "35",
                "36",
                "37",
                "38",
                "39"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "25",
                "26",
                "27",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "34",
                "35",
                "36",
                "37",
                "38",
                "39"
              ],
              "acceptReporters": true,
              "desc": "腳位。"
            }
          },
          "summary": "讀取數位腳位是高電位還是低電位。",
          "detail": "可以接按鈕、開關、紅外線或人體感測器。",
          "returns": "1（高電位）或 0（低電位）。"
        },
        {
          "opcode": "touch_read",
          "type": "boolean",
          "text": "觸控腳位：[PIN] 的值",
          "textEn": "Touch Pin: [PIN] value",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "T0",
                "T3",
                "T4",
                "T7",
                "T9"
              ],
              "value": "T0",
              "values": [
                "T0",
                "T3",
                "T4",
                "T7",
                "T9"
              ],
              "optionsEn": [
                "T0",
                "T3",
                "T4",
                "T7",
                "T9"
              ],
              "acceptReporters": true,
              "desc": "腳位，T0 到 T9 是觸控腳位的編號。"
            }
          },
          "summary": "手有沒有碰到觸控腳位。",
          "detail": "接一條杜邦線或銅箔膠帶，用手摸就會觸發。",
          "returns": "`true` 或 `false`。"
        },
        {
          "opcode": "dht11_set",
          "type": "command",
          "text": "DHT11在腳位 [PIN]",
          "textEn": " DHT11 at Pin [PIN] ",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "3",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "34",
                "35",
                "36",
                "37",
                "38",
                "39"
              ],
              "value": "16",
              "values": [
                "3",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "34",
                "35",
                "36",
                "37",
                "38",
                "39"
              ],
              "optionsEn": [
                "3",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "34",
                "35",
                "36",
                "37",
                "38",
                "39"
              ],
              "acceptReporters": true,
              "desc": "腳位，接 DHT11 的資料腳。"
            }
          },
          "summary": "設定 DHT11 溫濕度感測器接在哪個腳位。",
          "detail": "",
          "tips": [
            "要先執行這塊，[[dht11_read]] 才讀得到。"
          ]
        },
        {
          "opcode": "dht11_read",
          "type": "reporter",
          "text": "DHT11 [TH]的值",
          "textEn": "DHT11 [TH] ",
          "args": {
            "TH": {
              "type": "menu",
              "value": "溫度",
              "valueEn": "Temperature",
              "dynamic": true,
              "desc": "溫度或溼度。"
            }
          },
          "summary": "讀取 DHT11 的溫度或濕度。",
          "detail": "溫度單位是 °C，濕度是 %。",
          "returns": "數字。",
          "tips": [
            "感測器反應慢，每次讀取間隔 2 秒以上。"
          ]
        },
        {
          "opcode": "sonar_read",
          "type": "reporter",
          "text": "HCSR超音波感測器，Echo在腳位[ECHO_PIN] Trig在腳位[TRIGGER_PIN]",
          "textEn": "Read SONAR  T [TRIGGER_PIN]  E [ECHO_PIN]",
          "args": {
            "TRIGGER_PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "value": "17",
              "values": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "acceptReporters": true,
              "desc": "接感測器 Trig 的腳位。"
            },
            "ECHO_PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "25",
                "26",
                "27",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "34",
                "35",
                "36",
                "37",
                "38",
                "39"
              ],
              "value": "16",
              "values": [
                "2",
                "4",
                "5",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "25",
                "26",
                "27",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "34",
                "35",
                "36",
                "37",
                "38",
                "39"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "25",
                "26",
                "27",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "34",
                "35",
                "36",
                "37",
                "38",
                "39"
              ],
              "acceptReporters": true,
              "desc": "接感測器 Echo 的腳位。"
            }
          },
          "summary": "用 HC-SR04 超音波感測器量距離。",
          "detail": "有效距離大約 2～400 公分。",
          "returns": "數字，單位是公分。"
        }
      ]
    },
    {
      "name": "點矩陣（MAX7219）",
      "intro": "",
      "blocks": [
        {
          "opcode": "max7219_max",
          "type": "command",
          "text": "max7219 DATA pin:[DATA_PIN] CS pin:[CS_PIN] CLK pin:[CLK_PIN] 有[DEVICES]個 顯示:[TEXT]",
          "textEn": "max7219  DATA pin:[DATA_PIN] CS pin:[CS_PIN] CLK pin:[CLK_PIN] devices:[DEVICES] show:[TEXT]",
          "args": {
            "DATA_PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "value": "16",
              "values": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "acceptReporters": true,
              "desc": ""
            },
            "CS_PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "value": "17",
              "values": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "acceptReporters": true,
              "desc": ""
            },
            "CLK_PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "value": "18",
              "values": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "acceptReporters": true,
              "desc": ""
            },
            "DEVICES": {
              "type": "number",
              "value": "1",
              "desc": ""
            },
            "TEXT": {
              "type": "string",
              "value": "A",
              "desc": ""
            }
          },
          "summary": "在 8×8 點矩陣（MAX7219）上顯示文字，可以串接好幾個。",
          "detail": ""
        },
        {
          "opcode": "max7219_set",
          "type": "command",
          "text": "max7219 設定 DATA pin:[DATA_PIN] CS pin:[CS_PIN] CLK pin:[CLK_PIN] 有[DEVICES]個",
          "textEn": "max7219 set DATA pin:[DATA_PIN] CS pin:[CS_PIN] CLK pin:[CLK_PIN] devices:[DEVICES]",
          "args": {
            "DATA_PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "value": "16",
              "values": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "acceptReporters": true,
              "desc": ""
            },
            "CS_PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "value": "17",
              "values": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "acceptReporters": true,
              "desc": ""
            },
            "CLK_PIN": {
              "type": "menu",
              "options": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "value": "18",
              "values": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "optionsEn": [
                "2",
                "4",
                "5",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21",
                "22",
                "23",
                "24",
                "28",
                "29",
                "30",
                "31",
                "32",
                "33",
                "37",
                "38"
              ],
              "acceptReporters": true,
              "desc": ""
            },
            "DEVICES": {
              "type": "number",
              "value": "1",
              "desc": ""
            }
          },
          "summary": "設定點矩陣（MAX7219）的腳位和數量。",
          "detail": "",
          "tips": [
            "先執行一次，後面才能一顆一顆控制。"
          ]
        },
        {
          "opcode": "max7219_show",
          "type": "command",
          "text": "max7219 第[DEVICES]個 列:[ROW] 行:[COL] 值:[VALUE] ",
          "textEn": "max7219 devices:[DEVICES] row:[ROW] col:[COL] value:[VALUE] show",
          "args": {
            "DEVICES": {
              "type": "number",
              "value": "1",
              "desc": ""
            },
            "ROW": {
              "type": "number",
              "value": "3",
              "desc": ""
            },
            "COL": {
              "type": "number",
              "value": "4",
              "desc": ""
            },
            "VALUE": {
              "type": "menu",
              "options": [
                "0",
                "1"
              ],
              "value": "1",
              "values": [
                "0",
                "1"
              ],
              "optionsEn": [
                "0",
                "1"
              ],
              "acceptReporters": true,
              "desc": ""
            }
          },
          "summary": "點亮或關掉點矩陣上的一顆燈。",
          "detail": ""
        },
        {
          "opcode": "max7219_row",
          "type": "command",
          "text": "max7219 亮燈 第[DEVICES]個 列:[ROW] 值:[VALUE] ",
          "textEn": "max7219 devices:[DEVICES] row:[ROW] value:[VALUE] show",
          "args": {
            "DEVICES": {
              "type": "number",
              "value": "1",
              "desc": ""
            },
            "ROW": {
              "type": "number",
              "value": "0",
              "desc": ""
            },
            "VALUE": {
              "type": "string",
              "value": "1",
              "desc": ""
            }
          },
          "summary": "一次設定點矩陣的一整列（8 顆燈）。",
          "detail": "可以填 0～255 的數字，或用二進制寫法 `B10101010`，1 是亮、0 是熄，看得比較清楚。"
        },
        {
          "opcode": "max7219_clear",
          "type": "command",
          "text": "max7219 led全關閉 ",
          "textEn": "max7219 leds all off",
          "summary": "關掉點矩陣所有的燈。",
          "detail": ""
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "閃爍 LED",
      "intro": "讓 LED 每秒閃一次。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "t": "重複無限次",
          "cat": "control",
          "type": "c",
          "body": [
            {
              "use": "digital_write",
              "args": {
                "PIN": {
                  "v": "16",
                  "menu": true
                },
                "ON_OFF": {
                  "v": "1",
                  "menu": true
                }
              }
            },
            {
              "t": "等待 [S] 秒",
              "cat": "control",
              "args": {
                "S": {
                  "num": "0.5"
                }
              }
            },
            {
              "use": "digital_write",
              "args": {
                "PIN": {
                  "v": "16",
                  "menu": true
                },
                "ON_OFF": {
                  "v": "0",
                  "menu": true
                }
              }
            },
            {
              "t": "等待 [S] 秒",
              "cat": "control",
              "args": {
                "S": {
                  "num": "0.5"
                }
              }
            }
          ]
        }
      ],
      "explain": "LED 長腳接腳位、短腳經過 220Ω 電阻接 GND。改變等待的秒數，閃的速度就會不同。"
    },
    {
      "title": "觸控按鈕",
      "intro": "用手摸 T0 接出來的線，角色就說話。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "t": "重複無限次",
          "cat": "control",
          "type": "c",
          "body": [
            {
              "t": "如果 [C] 那麼",
              "cat": "control",
              "args": {
                "C": {
                  "use": "touch_read",
                  "args": {
                    "PIN": {
                      "v": "T0",
                      "menu": true
                    }
                  }
                }
              },
              "type": "c",
              "body": [
                {
                  "t": "說出 [M]",
                  "cat": "looks",
                  "args": {
                    "M": "你摸到我了！"
                  }
                }
              ],
              "else": [
                {
                  "t": "說出 [M]",
                  "cat": "looks",
                  "args": {
                    "M": ""
                  }
                }
              ]
            }
          ]
        }
      ],
      "explain": "把線接到香蕉或鋁箔上，一樣可以用。"
    },
    {
      "title": "演奏 Do Re Mi",
      "intro": "用蜂鳴器發出三個音。",
      "script": [
        {
          "t": "當 [K] 鍵被按下",
          "cat": "events",
          "args": {
            "K": {
              "v": "空白",
              "menu": true
            }
          },
          "type": "hat"
        },
        {
          "use": "tone_on",
          "args": {
            "PIN": {
              "v": "16",
              "menu": true
            },
            "FREQ": "60",
            "DURATION": "300"
          }
        },
        {
          "t": "等待 [S] 秒",
          "cat": "control",
          "args": {
            "S": {
              "num": "0.35"
            }
          }
        },
        {
          "use": "tone_on",
          "args": {
            "PIN": {
              "v": "16",
              "menu": true
            },
            "FREQ": "62",
            "DURATION": "300"
          }
        },
        {
          "t": "等待 [S] 秒",
          "cat": "control",
          "args": {
            "S": {
              "num": "0.35"
            }
          }
        },
        {
          "use": "tone_on",
          "args": {
            "PIN": {
              "v": "16",
              "menu": true
            },
            "FREQ": "64",
            "DURATION": "300"
          }
        },
        {
          "t": "等待 [S] 秒",
          "cat": "control",
          "args": {
            "S": {
              "num": "0.35"
            }
          }
        }
      ],
      "explain": "60、62、64 是 Do、Re、Mi。等待的時間要比音長一點點，聲音才不會疊在一起。"
    },
    {
      "title": "溫濕度計",
      "intro": "每 3 秒說出一次溫度和濕度。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "dht11_set",
          "args": {
            "PIN": {
              "v": "16",
              "menu": true
            }
          }
        },
        {
          "t": "重複無限次",
          "cat": "control",
          "type": "c",
          "body": [
            {
              "t": "說出 [M]",
              "cat": "looks",
              "args": {
                "M": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "args": {
                    "A": {
                      "use": "dht11_read",
                      "args": {
                        "TH": {
                          "v": "溫度",
                          "menu": true
                        }
                      }
                    },
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "args": {
                        "A": "°C  ",
                        "B": {
                          "t": "字串組合 [A] [B]",
                          "cat": "operators",
                          "args": {
                            "A": {
                              "use": "dht11_read",
                              "args": {
                                "TH": {
                                  "v": "溼度",
                                  "menu": true
                                }
                              }
                            },
                            "B": "%"
                          },
                          "type": "reporter"
                        }
                      },
                      "type": "reporter"
                    }
                  },
                  "type": "reporter"
                }
              }
            },
            {
              "t": "等待 [S] 秒",
              "cat": "control",
              "args": {
                "S": {
                  "num": "3"
                }
              }
            }
          ]
        }
      ],
      "explain": "在感測器上哈一口氣，濕度會明顯上升。"
    }
  ],
  "faq": [
    {
      "q": "選單裡沒有開發板？",
      "a": "換一條能傳資料的 USB 線，再確認有沒有安裝驅動程式（很多板子用 CH340 或 CP210x 晶片，需要另外安裝）。"
    },
    {
      "q": "連上了，但積木沒反應？",
      "a": "多半是沒有燒錄 OSEP 韌體，或燒到別種開發板的韌體。重新燒錄，再按開發板上的重置鈕。"
    },
    {
      "q": "手機或平板可以用嗎？",
      "a": "不行，Web Serial 只支援電腦版的 Chrome、Edge。"
    },
    {
      "q": "燒錄時卡在 Connecting？",
      "a": "燒錄開始時按住板子上的 BOOT 按鈕，看到進度再放開。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
