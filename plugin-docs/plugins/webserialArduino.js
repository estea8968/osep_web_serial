/*
 * Webserial Arduino 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "webserialArduino",
  "name": "Webserial Arduino",
  "nameEn": "Webserial Arduino",
  "author": "estea chen",
  "updated": "2026-12-20",
  "tags": [
    "硬體",
    "Arduino",
    "感測器"
  ],
  "needs": [
    "Arduino 開發板",
    "Chrome 或 Edge",
    "USB 傳輸線"
  ],
  "categories": [
    "hardware"
  ],
  "color": {
    "primary": "#003D79",
    "secondary": "#34B0F7",
    "tertiary": "#34B0F7"
  },
  "card": "images/webserialArduino/card.png",
  "icon": "images/webserialArduino/small.png",
  "blockIcon": "images/webserialArduino/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_webserialArduino",
  "tagline": "用 USB 連接 Arduino，即時讀感測器、控制 LED、馬達、液晶和燈條。",
  "overview": "Scratch 透過 USB 即時和 Arduino（Uno、Nano、Mega）溝通：讀感測器、控制各種零件，角色和真實世界可以互動。\n\n執行時開發板要**一直接著電腦**。想讓 Arduino 拔掉 USB 也能自己跑，請看「[Arduino Uno 燒錄](#/p/arduinoUno)」擴充功能。\n\n### 第一次使用\n1. **燒錄韌體**：開發板要先燒錄 OSEP 的專用韌體，只要做一次。步驟看[硬體燒錄教學](https://sites.google.com/view/scratch-web-serial-api/%E7%A1%AC%E9%AB%94%E7%87%92%E9%8C%84/arduino)\n2. 用 USB 傳輸線接上電腦（有些線只能充電，不能傳資料）\n3. 用 **Chrome 或 Edge** 打開 Scratch，加入擴充功能，在跳出的視窗選擇開發板\n\n> ! 同一時間只有一個程式能使用連接埠。連不上時，先關掉 Arduino IDE 的序列埠監控視窗，以及其他開著 Scratch 的分頁。",
  "highlights": [],
  "groups": [
    {
      "name": "連線、腳位與液晶",
      "intro": "",
      "blocks": [
        {
          "opcode": "iscontent",
          "type": "reporter",
          "text": "連線否",
          "textEn": "is contented",
          "summary": "目前有沒有連上開發板。",
          "detail": "",
          "returns": "連線狀態的文字。"
        },
        {
          "opcode": "content_port",
          "type": "command",
          "text": "連線到Arduino",
          "textEn": "connect to Arduino",
          "summary": "選擇連接埠，連線到開發板。",
          "detail": "瀏覽器會跳出視窗列出連接埠，選擇開發板（常見名稱有 USB Serial、CH340、CP210x），再按「連線」。",
          "tips": [
            "加入擴充功能時通常會自動詢問一次；拔掉 USB 之後，再用這塊積木重新連線。"
          ]
        },
        {
          "opcode": "analog_read",
          "type": "reporter",
          "text": "讀取類比腳位[PIN]",
          "textEn": "read analog pin [PIN]",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "value": "A0",
              "values": [
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "optionsEn": [
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "acceptReporters": true,
              "desc": "腳位。"
            }
          },
          "summary": "讀取類比腳位的數值。",
          "detail": "讀到的是 0 到 1023 的數字，電壓越高數字越大。",
          "returns": "數字。"
        },
        {
          "opcode": "digital_read",
          "type": "reporter",
          "text": "讀取數位腳位[PIN]",
          "textEn": "read digital pin [PIN]",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)",
                "18(A4)",
                "19(A5)"
              ],
              "value": "2",
              "values": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)",
                "18(A4)",
                "19(A5)"
              ],
              "optionsEn": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)",
                "18(A4)",
                "19(A5)"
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
          "opcode": "digitalWrite",
          "type": "command",
          "text": "腳位[PIN]數位輸出[ON_OFF]",
          "textEn": "write digital pin [PIN] [ON_OFF]",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)",
                "18(A4)",
                "19(A5)"
              ],
              "value": "13",
              "values": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)",
                "18(A4)",
                "19(A5)"
              ],
              "optionsEn": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)",
                "18(A4)",
                "19(A5)"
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
              "desc": "1 是高電位（亮），0 是低電位（暗）。"
            }
          },
          "summary": "讓腳位輸出高電位或低電位，例如點亮 LED。",
          "detail": ""
        },
        {
          "opcode": "pwm_write",
          "type": "command",
          "text": "腳位[PIN]類比輸出[VALUE]",
          "textEn": "write PWM pin [PIN] [VALUE]%",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "3",
                "5",
                "6",
                "9",
                "10",
                "11"
              ],
              "value": "3",
              "values": [
                "3",
                "5",
                "6",
                "9",
                "10",
                "11"
              ],
              "optionsEn": [
                "3",
                "5",
                "6",
                "9",
                "10",
                "11"
              ],
              "acceptReporters": true,
              "desc": "腳位。"
            },
            "VALUE": {
              "type": "number",
              "value": "50",
              "desc": "強度，0～255。"
            }
          },
          "summary": "用 PWM 輸出不同的強度，調整 LED 亮度或馬達速度。",
          "detail": "",
          "tips": [
            "範圍是 0～255，不是百分比；128 大約是一半。"
          ]
        },
        {
          "opcode": "tone_on",
          "type": "command",
          "text": "音調在腳位[PIN]，頻率為[FREQ]時間為[DURATION]毫秒",
          "textEn": "Tone pin [PIN] [FREQ] Hz [DURATION] ms",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "value": "9",
              "values": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "optionsEn": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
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
          "opcode": "servo",
          "type": "command",
          "text": "伺服馬達腳位[PIN]轉動角度到[ANGLE]度",
          "textEn": "write Servo pin [PIN] [ANGLE] deg",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "3",
                "5",
                "6",
                "9",
                "10",
                "11"
              ],
              "value": "9",
              "values": [
                "3",
                "5",
                "6",
                "9",
                "10",
                "11"
              ],
              "optionsEn": [
                "3",
                "5",
                "6",
                "9",
                "10",
                "11"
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
          "text": "LED陣列，腳位[PIN]，亮第[NUM]顆，紅[RED] 綠[GREEN] 藍[BLUE]",
          "textEn": "WS2812 pin [PIN] light #[NUM] red[RED] green[GREEN] blue[BLUE]",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "value": "6",
              "values": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "optionsEn": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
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
          "detail": "填數字代表第幾顆：1～9，第 10、11、12 顆填 a、b、c。一次填 `135` 會亮第 1、3、5 顆，填 `*` 全部都亮。最多 12 顆。"
        },
        {
          "opcode": "lcd_show",
          "type": "command",
          "text": "LCD顯示文字[VALUE]在第[ROW]列",
          "textEn": "LCD show text [VALUE] at [ROW] row",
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
          "detail": "支援 I2C 位址 0x27、16 字 × 2 行的液晶。",
          "tips": [
            "只能顯示英文、數字和符號，中文會變成亂碼。沒有字時，用螺絲起子調背面的對比旋鈕。"
          ]
        },
        {
          "opcode": "lcd_clear",
          "type": "command",
          "text": "清除LCD文字",
          "textEn": "clear LCD text",
          "summary": "清除液晶螢幕上的文字。",
          "detail": ""
        }
      ]
    },
    {
      "name": "感測器",
      "intro": "",
      "blocks": [
        {
          "opcode": "conver_num",
          "type": "reporter",
          "text": "轉換[VALUE]從([F_BEGIN],[F_END])到([T_BEGIN],[T_END])",
          "textEn": "convert[VALUE]from ([F_BEGIN],[F_END]) to ([T_BEGIN],[T_END])",
          "args": {
            "VALUE": {
              "type": "number",
              "value": "50",
              "desc": "要換算的數字。"
            },
            "F_BEGIN": {
              "type": "number",
              "value": "0",
              "desc": "原本範圍的最小值，用 0。"
            },
            "F_END": {
              "type": "number",
              "value": "1023",
              "desc": "原本範圍的最大值。"
            },
            "T_BEGIN": {
              "type": "number",
              "value": "0",
              "desc": "新範圍的最小值。"
            },
            "T_END": {
              "type": "number",
              "value": "100",
              "desc": "新範圍的最大值。"
            }
          },
          "summary": "把一個範圍的數字，按比例換成另一個範圍。",
          "detail": "例如把感測器的 0～1023 換成 0～100：512 會變成 50。",
          "returns": "整數。",
          "tips": [
            "原本的範圍要從 0 開始，結果才會正確。"
          ]
        },
        {
          "opcode": "dht11_set",
          "type": "command",
          "text": "DHT11在腳位 [PIN]",
          "textEn": " DHT11 pin [PIN] ",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "value": "8",
              "values": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "optionsEn": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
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
              "valueEn": "temperature",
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
          "text": "HCSR超音波感測器，Echo在腳位[ECHO_PIN]Trig在腳位[TRIGGER_PIN]",
          "textEn": "read HC-SR04 Echo [ECHO_PIN] Trig [TRIGGER_PIN] ",
          "args": {
            "TRIGGER_PIN": {
              "type": "menu",
              "options": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "value": "12",
              "values": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "optionsEn": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "acceptReporters": true,
              "desc": "接感測器 Trig 的腳位。"
            },
            "ECHO_PIN": {
              "type": "menu",
              "options": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "value": "11",
              "values": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "optionsEn": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "acceptReporters": true,
              "desc": "接感測器 Echo 的腳位。"
            }
          },
          "summary": "用 HC-SR04 超音波感測器量距離。",
          "detail": "有效距離大約 2～400 公分。",
          "returns": "數字，單位是公分。"
        },
        {
          "opcode": "pms_read",
          "type": "command",
          "text": "讀取PMS5003 TX在腳位:2 ",
          "textEn": "read PMS5003 TX at pin:2 ",
          "summary": "讓 PMS5003 空氣品質感測器讀一次資料。",
          "detail": "",
          "tips": [
            "感測器的 TX 固定接腳位 2。剛開機時要等約 30 秒數值才穩定。"
          ]
        },
        {
          "opcode": "pms_value",
          "type": "reporter",
          "text": "PMS5003 [PMS]空氣品質",
          "textEn": "PMS5003 [PMS] value",
          "args": {
            "PMS": {
              "type": "menu",
              "options": [
                "PM1",
                "PM2.5",
                "PM10",
                "溫度",
                "濕度"
              ],
              "value": "PM2.5",
              "values": [
                "PM1",
                "PM2.5",
                "PM10",
                "溫度",
                "濕度"
              ],
              "optionsEn": [
                "PM1",
                "PM2.5",
                "PM10",
                "Temperature",
                "Humidity"
              ],
              "acceptReporters": true,
              "desc": "要看的項目；PM2.5 是細懸浮微粒。"
            }
          },
          "summary": "PMS5003 上次讀到的數值。",
          "detail": "",
          "returns": "數字；PM 的單位是 μg/m³。",
          "tips": [
            "先執行 [[pms_read]]。溫度和濕度要 PMS5003T 這類有溫濕度的型號才有。"
          ]
        }
      ]
    },
    {
      "name": "燈條（WS2812）：先設定再顯示",
      "intro": "一次更新很多顆燈時用這一組。",
      "blocks": [
        {
          "opcode": "ws2812_set_clear",
          "type": "command",
          "text": "清除LED設定",
          "textEn": "clear WS2812",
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
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "value": "6",
              "values": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "optionsEn": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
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
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12"
              ],
              "value": "1",
              "values": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12"
              ],
              "optionsEn": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12"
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
              "type": "string",
              "value": "2",
              "desc": "亮度，1～9。"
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
        }
      ]
    },
    {
      "name": "點矩陣（MAX7219）",
      "intro": "",
      "blocks": [
        {
          "opcode": "max7219_set",
          "type": "command",
          "text": "max7219設定  DIN 腳位[DATA_PIN] CS 腳位[CS_PIN] CLK 腳位[CLK_PIN]",
          "textEn": "Max7219 DIN:[DATA_PIN]CS:[CS_PIN]CLK: [CLK_PIN] ",
          "args": {
            "DATA_PIN": {
              "type": "menu",
              "options": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "value": "12",
              "values": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "optionsEn": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "acceptReporters": true,
              "desc": "接 DIN 的腳位。"
            },
            "CS_PIN": {
              "type": "menu",
              "options": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "value": "11",
              "values": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "optionsEn": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "acceptReporters": true,
              "desc": "接 CS 的腳位。"
            },
            "CLK_PIN": {
              "type": "menu",
              "options": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "value": "10",
              "values": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "optionsEn": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "14(A0)",
                "15(A1)",
                "16(A2)",
                "17(A3)"
              ],
              "acceptReporters": true,
              "desc": "接 CLK 的腳位。"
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
          "text": "max7219顯示HEX值:[TEXT]",
          "textEn": "Max7219 show HEX value:[TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "0018187e7e181800",
              "desc": "16 個十六進制數字，或圖案名稱。"
            }
          },
          "summary": "在 8×8 點矩陣上顯示圖案。",
          "detail": "填 16 個十六進制數字（每 2 個是一列），或直接填內建圖案的名稱：o、x、up、down、left、right、hart（愛心）、smile、sad。"
        },
        {
          "opcode": "max7219_matrix",
          "type": "command",
          "text": "顯示01值 [VALUE]",
          "textEn": "show value: [VALUE]",
          "args": {
            "VALUE": {
              "type": "string",
              "value": "0000000000011000000110000111111001111110000110000001100000000000",
              "desc": "64 個 0 和 1，1 是亮。"
            }
          },
          "summary": "點一點畫出 8×8 的圖案，顯示在點矩陣上。",
          "detail": ""
        }
      ]
    },
    {
      "name": "韌體",
      "intro": "",
      "blocks": [
        {
          "opcode": "firmwareversion",
          "type": "reporter",
          "text": "韌體版本",
          "textEn": "firmware version",
          "summary": "開發板上燒錄的韌體版本。",
          "detail": "可以用來確認真的連上了，韌體也是對的。",
          "returns": "文字。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "閃爍 LED",
      "intro": "不用接線，用 Uno 板子上 13 號腳位的 LED。",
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
              "use": "digitalWrite",
              "args": {
                "PIN": {
                  "v": "13",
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
              "use": "digitalWrite",
              "args": {
                "PIN": {
                  "v": "13",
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
      "title": "旋鈕控制角色",
      "intro": "轉動可變電阻，角色左右移動。",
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
              "t": "定位到 x: [X] y: [Y]",
              "cat": "motion",
              "args": {
                "X": {
                  "t": "[A] - [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "t": "[A] * [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": {
                          "use": "analog_read",
                          "args": {
                            "PIN": {
                              "v": "A0",
                              "menu": true
                            }
                          }
                        },
                        "B": {
                          "num": "0.469"
                        }
                      }
                    },
                    "B": {
                      "num": "240"
                    }
                  }
                },
                "Y": {
                  "num": "0"
                }
              }
            }
          ]
        }
      ],
      "explain": "讀到的是 0～1023，乘上比例再減 240，就變成舞台的 -240～240。"
    },
    {
      "title": "倒車雷達",
      "intro": "距離小於 20 公分時提醒。",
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
              "t": "變數 [V] 設為 [N]",
              "cat": "data",
              "args": {
                "V": {
                  "v": "距離",
                  "menu": true
                },
                "N": {
                  "use": "sonar_read",
                  "args": {
                    "ECHO_PIN": {
                      "v": "11",
                      "menu": true
                    },
                    "TRIGGER_PIN": {
                      "v": "12",
                      "menu": true
                    }
                  }
                }
              }
            },
            {
              "t": "如果 [C] 那麼",
              "cat": "control",
              "args": {
                "C": {
                  "t": "[A] < [B]",
                  "cat": "operators",
                  "type": "boolean",
                  "args": {
                    "A": {
                      "t": "距離",
                      "cat": "data",
                      "type": "reporter"
                    },
                    "B": {
                      "num": "20"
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
                    "M": "太近了！"
                  }
                }
              ],
              "else": [
                {
                  "t": "說出 [M]",
                  "cat": "looks",
                  "args": {
                    "M": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "args": {
                        "A": {
                          "t": "距離",
                          "cat": "data",
                          "type": "reporter"
                        },
                        "B": " cm"
                      },
                      "type": "reporter"
                    }
                  }
                }
              ]
            },
            {
              "t": "等待 [S] 秒",
              "cat": "control",
              "args": {
                "S": {
                  "num": "0.2"
                }
              }
            }
          ]
        }
      ],
      "explain": "先把距離存進變數，同一次測量才不會讀兩遍。"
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
              "v": "8",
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
    },
    {
      "title": "彩色燈條",
      "intro": "一次設定三顆燈的顏色，再一起顯示。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "ws2812_set_clear"
        },
        {
          "use": "ws2812_set_pin",
          "args": {
            "PIN": {
              "v": "6",
              "menu": true
            }
          }
        },
        {
          "use": "ws2812_set_num",
          "args": {
            "NUM": {
              "v": "1",
              "menu": true
            },
            "RGB": {
              "v": "紅",
              "menu": true
            },
            "VALUE": "5"
          }
        },
        {
          "use": "ws2812_set_num",
          "args": {
            "NUM": {
              "v": "2",
              "menu": true
            },
            "RGB": {
              "v": "綠",
              "menu": true
            },
            "VALUE": "5"
          }
        },
        {
          "use": "ws2812_set_num",
          "args": {
            "NUM": {
              "v": "3",
              "menu": true
            },
            "RGB": {
              "v": "藍",
              "menu": true
            },
            "VALUE": "5"
          }
        },
        {
          "use": "ws2812_show"
        }
      ],
      "explain": "燈條接 5V、GND 和資料腳位（DIN）。燈很多時請用外接電源。"
    },
    {
      "title": "點矩陣表情",
      "intro": "笑臉和哭臉輪流出現。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "max7219_set",
          "args": {
            "DATA_PIN": {
              "v": "12",
              "menu": true
            },
            "CS_PIN": {
              "v": "11",
              "menu": true
            },
            "CLK_PIN": {
              "v": "10",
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
              "use": "max7219_show",
              "args": {
                "TEXT": "smile"
              }
            },
            {
              "t": "等待 [S] 秒",
              "cat": "control",
              "args": {
                "S": {
                  "num": "1"
                }
              }
            },
            {
              "use": "max7219_show",
              "args": {
                "TEXT": "sad"
              }
            },
            {
              "t": "等待 [S] 秒",
              "cat": "control",
              "args": {
                "S": {
                  "num": "1"
                }
              }
            }
          ]
        }
      ],
      "explain": "想畫自己的圖案，改用 [[max7219_matrix]]。"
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
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
