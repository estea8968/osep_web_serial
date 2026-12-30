/*
 * w_micro:bit 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "webserialmicrobit",
  "name": "w_micro:bit",
  "nameEn": "w_micro:bit",
  "author": "micro:bit、estea chen",
  "updated": "2026-12-20",
  "tags": [
    "硬體",
    "micro:bit",
    "感測器"
  ],
  "needs": [
    "micro:bit",
    "Chrome 或 Edge",
    "USB 傳輸線"
  ],
  "categories": [
    "hardware"
  ],
  "color": {
    "primary": "#4C97FF",
    "secondary": "#4C97FF",
    "tertiary": "#3373CC"
  },
  "card": "images/webserialmicrobit/card.png",
  "icon": "images/webserialmicrobit/small.svg",
  "blockIcon": "images/webserialmicrobit/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_webserialMicrobit",
  "tagline": "用 USB 線連接 micro:bit，不用藍牙、不用安裝軟體。",
  "overview": "用 USB 線就能讓 Scratch 使用 micro:bit 的按鈕、LED、加速度計、溫度和腳位，還能外接燈條、DHT11、液晶。\n\n### 和「Microbit More」有什麼不同？\n| | 這個擴充功能 | [Microbit More](#/p/microbitMore) |\n|---|---|---|\n| 連線 | USB 線 | 藍牙（可以拿著走） |\n| 安裝 | 不用 | 要裝 Scratch Link |\n| 外接零件 | 燈條、DHT11、OLED、液晶 | 腳位、伺服馬達 |\n\n名稱開頭是 `v2_` 的積木只有 **micro:bit V2** 能用（有喇叭和麥克風的那一版）。\n\n### 第一次使用\n1. **燒錄韌體**：開發板要先燒錄 OSEP 的專用韌體，只要做一次。步驟看[硬體燒錄教學](https://sites.google.com/view/scratch-web-serial-api/%E7%A1%AC%E9%AB%94%E7%87%92%E9%8C%84/microbit/%E7%87%92%E9%8C%84%E9%9F%8C%E9%AB%94)\n2. 用 USB 傳輸線接上電腦（有些線只能充電，不能傳資料）\n3. 用 **Chrome 或 Edge** 打開 Scratch，加入擴充功能，在跳出的視窗選擇開發板\n\n> ! 同一時間只有一個程式能使用連接埠。連不上時，先關掉 Arduino IDE 的序列埠監控視窗，以及其他開著 Scratch 的分頁。",
  "highlights": [],
  "groups": [
    {
      "name": "連線與按鈕",
      "intro": "",
      "blocks": [
        {
          "opcode": "w_content",
          "type": "command",
          "text": "連線到micro:bit",
          "textEn": "Contented micro:bit",
          "summary": "選擇連接埠，連線到開發板。",
          "detail": "瀏覽器會跳出視窗列出連接埠，選擇開發板（常見名稱有 USB Serial、CH340、CP210x），再按「連線」。",
          "tips": [
            "加入擴充功能時通常會自動詢問一次；拔掉 USB 之後，再用這塊積木重新連線。"
          ]
        },
        {
          "opcode": "isButtonPressed",
          "type": "boolean",
          "text": "按鈕 [BTN] 被按下？",
          "textEn": "[BTN] button pressed?",
          "args": {
            "BTN": {
              "type": "menu",
              "options": [
                "A",
                "B",
                "A+B",
                "any"
              ],
              "value": "A",
              "values": [
                "A",
                "B",
                "A+B",
                "any"
              ],
              "optionsEn": [
                "A",
                "B",
                "A+B",
                "any"
              ],
              "acceptReporters": true,
              "desc": "A、B、兩個一起按，或任何一個。"
            }
          },
          "summary": "micro:bit 的按鈕有沒有被按住。",
          "detail": "",
          "returns": "`true` 或 `false`。"
        }
      ]
    },
    {
      "name": "LED 畫面與動作",
      "intro": "",
      "blocks": [
        {
          "opcode": "displaySymbol",
          "type": "command",
          "text": "顯示圖示 [MATRIX]",
          "textEn": "display [MATRIX]",
          "args": {
            "MATRIX": {
              "type": "string",
              "value": "0101010101100010101000100",
              "desc": "點格子畫圖，亮的是 1。"
            }
          },
          "summary": "在 5×5 LED 上顯示自己畫的圖案。",
          "detail": "",
          "tips": [
            "也可以放 [[displayTextAry]]，直接顯示現成的圖案。"
          ]
        },
        {
          "opcode": "displaydrawPixel",
          "type": "command",
          "text": "x:[X] y:[Y]亮熄[ONOFF]",
          "textEn": "x:[X] y:[Y] LED [ONOFF]",
          "args": {
            "X": {
              "type": "menu",
              "options": [
                "0",
                "1",
                "2",
                "3",
                "4"
              ],
              "value": "0",
              "values": [
                "0",
                "1",
                "2",
                "3",
                "4"
              ],
              "optionsEn": [
                "0",
                "1",
                "2",
                "3",
                "4"
              ],
              "acceptReporters": true,
              "desc": "水平位置，0（左）～4（右）。"
            },
            "Y": {
              "type": "menu",
              "options": [
                "0",
                "1",
                "2",
                "3",
                "4"
              ],
              "value": "0",
              "values": [
                "0",
                "1",
                "2",
                "3",
                "4"
              ],
              "optionsEn": [
                "0",
                "1",
                "2",
                "3",
                "4"
              ],
              "acceptReporters": true,
              "desc": "垂直位置，0（上）～4（下）。"
            },
            "ONOFF": {
              "type": "menu",
              "options": [
                "1",
                "0"
              ],
              "value": "1",
              "values": [
                "1",
                "0"
              ],
              "optionsEn": [
                "1",
                "0"
              ],
              "acceptReporters": true,
              "desc": "1 亮、0 熄。"
            }
          },
          "summary": "點亮或關掉一顆 LED。",
          "detail": ""
        },
        {
          "opcode": "displayTextAry",
          "type": "reporter",
          "text": "led顯示圖像[TEXT]",
          "textEn": "led display bmp [TEXT]",
          "args": {
            "TEXT": {
              "type": "menu",
              "options": [
                "smile",
                "sad",
                "led_on",
                "yes",
                "no"
              ],
              "value": "smile",
              "values": [
                "smile",
                "sad",
                "led_on",
                "yes",
                "no"
              ],
              "optionsEn": [
                "smile",
                "sad",
                "led_on",
                "yes",
                "no"
              ],
              "acceptReporters": true,
              "desc": "圖案名稱。"
            }
          },
          "summary": "現成圖案的資料：笑臉、哭臉、全亮、勾、叉。",
          "detail": "",
          "returns": "圖案資料，放進 [[displaySymbol]] 或 [[displayText]] 使用。"
        },
        {
          "opcode": "displayText",
          "type": "command",
          "text": "顯示文字 [TEXT]",
          "textEn": "display text [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "Hello!",
              "desc": "要顯示的文字。"
            }
          },
          "summary": "用跑馬燈顯示文字。",
          "detail": "",
          "tips": [
            "最多 19 個英文或數字。"
          ]
        },
        {
          "opcode": "displayLine",
          "type": "command",
          "text": "x:[BX] y:[BY],到點x:[EX] y:[EY]亮燈",
          "textEn": "LED line on x:[BX] y:[BY] ,to x:[EX] y:[EY]",
          "args": {
            "BX": {
              "type": "number",
              "value": "0",
              "desc": "起點 x，0～4。"
            },
            "BY": {
              "type": "number",
              "value": "0",
              "desc": "起點 y，0～4。"
            },
            "EX": {
              "type": "number",
              "value": "5",
              "desc": "終點 x，0～4。"
            },
            "EY": {
              "type": "number",
              "value": "5",
              "desc": "終點 y，0～4。"
            }
          },
          "summary": "在兩點之間點亮一條線。",
          "detail": ""
        },
        {
          "opcode": "displayClear",
          "type": "command",
          "text": "清空畫面",
          "textEn": "clear display",
          "summary": "關掉所有 LED。",
          "detail": ""
        },
        {
          "opcode": "isTilted",
          "type": "boolean",
          "text": "傾斜 [DIRECTION]？",
          "textEn": "tilted [DIRECTION]?",
          "args": {
            "DIRECTION": {
              "type": "menu",
              "options": [
                "向前",
                "向後",
                "向左",
                "向右",
                "任何"
              ],
              "value": "任何",
              "values": [
                "向前",
                "向後",
                "向左",
                "向右",
                "任何"
              ],
              "optionsEn": [
                "front",
                "back",
                "left",
                "right",
                "any"
              ],
              "valueEn": "any",
              "acceptReporters": true,
              "desc": "前、後、左、右或任何方向。"
            }
          },
          "summary": "micro:bit 有沒有往某個方向傾斜。",
          "detail": "",
          "returns": "`true` 或 `false`。"
        },
        {
          "opcode": "getTiltAngle",
          "type": "reporter",
          "text": "傾斜角度 [DIRECTION]",
          "textEn": "tilt angle [DIRECTION]",
          "args": {
            "DIRECTION": {
              "type": "menu",
              "options": [
                "向前",
                "向後",
                "向左",
                "向右",
                "任何"
              ],
              "value": "向前",
              "values": [
                "向前",
                "向後",
                "向左",
                "向右",
                "任何"
              ],
              "optionsEn": [
                "front",
                "back",
                "left",
                "right",
                "any"
              ],
              "valueEn": "front",
              "acceptReporters": true,
              "desc": "前、後、左或右。"
            }
          },
          "summary": "往某個方向傾斜了多少。",
          "detail": "",
          "returns": "數字，大約 0～90，平放是 0。"
        },
        {
          "opcode": "mma8653_read",
          "type": "reporter",
          "text": "三軸[XYZ]值",
          "textEn": "mma8653 [XYZ] valume",
          "args": {
            "XYZ": {
              "type": "menu",
              "options": [
                "x",
                "y",
                "z"
              ],
              "value": "x",
              "values": [
                "x",
                "y",
                "z"
              ],
              "optionsEn": [
                "x",
                "y",
                "z"
              ],
              "acceptReporters": true,
              "desc": "方向。"
            }
          },
          "summary": "加速度計 x、y、z 方向的數值。",
          "detail": "平放不動時 z 方向的數值最大，因為有地心引力。",
          "returns": "數字。"
        },
        {
          "opcode": "mag3110_read",
          "type": "reporter",
          "text": "磁感[XYZ]值",
          "textEn": "mag3110 [XYZ] valume",
          "args": {
            "XYZ": {
              "type": "menu",
              "options": [
                "x",
                "y",
                "z"
              ],
              "value": "y",
              "values": [
                "x",
                "y",
                "z"
              ],
              "optionsEn": [
                "x",
                "y",
                "z"
              ],
              "acceptReporters": true,
              "desc": "方向。"
            }
          },
          "summary": "磁力計 x、y、z 方向的數值。",
          "detail": "拿磁鐵靠近，數值會明顯改變。",
          "returns": "數字。"
        }
      ]
    },
    {
      "name": "腳位",
      "intro": "",
      "blocks": [
        {
          "opcode": "analog_read",
          "type": "reporter",
          "text": "類比腳位[PIN]值",
          "textEn": "analog pin [PIN] valume",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "0",
                "1",
                "2",
                "3",
                "4",
                "10"
              ],
              "value": "0",
              "values": [
                "0",
                "1",
                "2",
                "3",
                "4",
                "10"
              ],
              "optionsEn": [
                "0",
                "1",
                "2",
                "3",
                "4",
                "10"
              ],
              "acceptReporters": true,
              "desc": "腳位，用 0、1 或 2。"
            }
          },
          "summary": "讀取類比腳位的數值。",
          "detail": "",
          "returns": "0 到 1023 的數字。",
          "tips": [
            "只有腳位 0、1、2 讀得到。"
          ]
        },
        {
          "opcode": "digital_read",
          "type": "reporter",
          "text": "數位腳位[PIN]值",
          "textEn": "digital pin [PIN] valume",
          "args": {
            "PIN": {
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
              ],
              "value": "0",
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
              ],
              "acceptReporters": true,
              "desc": "腳位，用 0、1 或 2。"
            }
          },
          "summary": "讀取數位腳位的數值。",
          "detail": "",
          "returns": "1 或 0。",
          "tips": [
            "只有腳位 0、1、2 讀得到。"
          ]
        },
        {
          "opcode": "analog_write",
          "type": "command",
          "text": "PWM腳位[PIN]輸出[VALUE]",
          "textEn": "PWM pin [PIN] output [VALUE]",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "0",
                "1",
                "2",
                "3",
                "4",
                "10"
              ],
              "value": "0",
              "values": [
                "0",
                "1",
                "2",
                "3",
                "4",
                "10"
              ],
              "optionsEn": [
                "0",
                "1",
                "2",
                "3",
                "4",
                "10"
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
          "summary": "用 PWM 輸出不同的強度，例如調整 LED 亮度。",
          "detail": ""
        },
        {
          "opcode": "digital_write",
          "type": "command",
          "text": "數位腳位[PIN]輸出[VALUE]",
          "textEn": "digital pin [PIN] output [VALUE]",
          "args": {
            "PIN": {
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
              ],
              "value": "0",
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
              ],
              "acceptReporters": true,
              "desc": "腳位。"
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
              "desc": "1 是高電位，0 是低電位。"
            }
          },
          "summary": "讓腳位輸出高電位或低電位。",
          "detail": ""
        }
      ]
    },
    {
      "name": "micro:bit V2 專用",
      "intro": "",
      "blocks": [
        {
          "opcode": "light_read",
          "type": "reporter",
          "text": "v2_光線值",
          "textEn": "v2_temperature valume",
          "summary": "環境有多亮。",
          "detail": "只有 micro:bit V2 能用。",
          "returns": "數字，越大越亮。"
        },
        {
          "opcode": "temp_read",
          "type": "reporter",
          "text": "v2_溫度",
          "textEn": "v2_ ",
          "summary": "micro:bit 晶片的溫度。",
          "detail": "只有 micro:bit V2 能用。",
          "returns": "數字，單位是 °C。",
          "tips": [
            "會比室溫高一點。"
          ]
        },
        {
          "opcode": "tone_on",
          "type": "command",
          "text": "v2_音調頻率為[FREQ]時間為[DURATION]毫秒",
          "textEn": "v2_Tone [FREQ] Hz [DURATION] ms",
          "args": {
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
          "summary": "用 micro:bit 的喇叭發出一個音。",
          "detail": "只有 micro:bit V2 能用。"
        },
        {
          "opcode": "radio_read",
          "type": "reporter",
          "text": "v2_收到廣播值",
          "textEn": "v2_radio valume",
          "summary": "最近收到的廣播內容。",
          "detail": "只有 micro:bit V2 能用。",
          "returns": "文字。"
        },
        {
          "opcode": "radio_groupid",
          "type": "command",
          "text": "v2_設定廣群組ID[TEXT]",
          "textEn": "v2_radio group id[TEXT]",
          "args": {
            "TEXT": {
              "type": "number",
              "value": "10",
              "desc": "群組編號，0～255。"
            }
          },
          "summary": "設定無線廣播的群組。",
          "detail": "只有 micro:bit V2 能用。",
          "tips": [
            "同一個群組的 micro:bit 才收得到彼此的訊息。"
          ]
        },
        {
          "opcode": "radio_send",
          "type": "command",
          "text": "v2_廣播送出[TEXT]",
          "textEn": "v2_radio send [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "A",
              "desc": "要送出的文字。"
            }
          },
          "summary": "用無線廣播送出文字。",
          "detail": "只有 micro:bit V2 能用。"
        },
        {
          "opcode": "servo_value",
          "type": "command",
          "text": "v2_[PIN]腳位伺服馬達角度[VALUE]",
          "textEn": "v2_servo at [PIN] angle[VALUE]",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "0",
                "1",
                "2"
              ],
              "value": "1",
              "values": [
                "0",
                "1",
                "2"
              ],
              "optionsEn": [
                "0",
                "1",
                "2"
              ],
              "acceptReporters": true,
              "desc": "腳位，0、1 或 2。"
            },
            "VALUE": {
              "type": "number",
              "value": "90",
              "desc": "角度，0～180。"
            }
          },
          "summary": "讓伺服馬達轉到指定的角度。",
          "detail": "只有 micro:bit V2 能用。"
        },
        {
          "opcode": "isg248",
          "type": "reporter",
          "text": "v2_加速度[GXXX]",
          "textEn": "v2_accelerometer [GXXX]",
          "args": {
            "GXXX": {
              "type": "menu",
              "options": [
                "2G",
                "4G",
                "8G"
              ],
              "value": "2G",
              "values": [
                "2G",
                "4G",
                "8G"
              ],
              "optionsEn": [
                "2G",
                "4G",
                "8G"
              ],
              "acceptReporters": true,
              "desc": "量測的等級：2G、4G 或 8G，數字越大適合越激烈的動作。"
            }
          },
          "summary": "甩動 micro:bit 時的加速度數值。",
          "detail": "只有 micro:bit V2 能用。",
          "returns": "數字。",
          "tips": [
            "先看看靜止和甩動時各是多少，再決定用多少當作門檻。"
          ]
        },
        {
          "opcode": "FirmwareVersion",
          "type": "reporter",
          "text": "韌體版本",
          "textEn": "firmware version",
          "summary": "開發板上燒錄的韌體版本。",
          "detail": "可以用來確認真的連上了，韌體也是對的。",
          "returns": "文字。"
        }
      ]
    },
    {
      "name": "外接零件",
      "intro": "",
      "blocks": [
        {
          "opcode": "ws2812_write",
          "type": "command",
          "text": "LED陣列，腳位[PIN]，亮第[NUM]顆，紅[RED] 綠[GREEN] 藍[BLUE]",
          "textEn": "WS2812 pin [PIN] light #[NUM] red[RED] green[GREEN] blue[BLUE]",
          "args": {
            "PIN": {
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
              ],
              "value": "12",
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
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
          "opcode": "dht11_read",
          "type": "command",
          "text": "取得DHT11在腳位[PIN]資料",
          "textEn": "Get pin [PIN] dht11 data",
          "args": {
            "PIN": {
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
              ],
              "acceptReporters": true,
              "desc": "腳位，接 DHT11 的資料腳。"
            }
          },
          "summary": "讓 DHT11 溫濕度感測器量一次。",
          "detail": "",
          "tips": [
            "結果在 [[dht11_data]]，每次間隔 2 秒以上。"
          ]
        },
        {
          "opcode": "dht11_data",
          "type": "reporter",
          "text": "DHT11的[TH]",
          "textEn": "DHT11 [TH]",
          "args": {
            "TH": {
              "type": "menu",
              "options": [
                "溫度",
                "溼度"
              ],
              "value": "溫度",
              "values": [
                "溫度",
                "溼度"
              ],
              "optionsEn": [
                "temperature",
                "humidity"
              ],
              "valueEn": "temperature",
              "acceptReporters": true,
              "desc": "溫度或溼度。"
            }
          },
          "summary": "DHT11 上次量到的溫度或濕度。",
          "detail": "",
          "returns": "數字。"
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
              ],
              "value": "12",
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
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
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20"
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
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "按鈕表情",
      "intro": "按 A 笑臉、按 B 哭臉。",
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
                  "use": "isButtonPressed",
                  "args": {
                    "BTN": {
                      "v": "A",
                      "menu": true
                    }
                  }
                }
              },
              "type": "c",
              "body": [
                {
                  "use": "displaySymbol",
                  "args": {
                    "MATRIX": {
                      "use": "displayTextAry",
                      "args": {
                        "TEXT": {
                          "v": "smile",
                          "menu": true
                        }
                      }
                    }
                  }
                }
              ]
            },
            {
              "t": "如果 [C] 那麼",
              "cat": "control",
              "args": {
                "C": {
                  "use": "isButtonPressed",
                  "args": {
                    "BTN": {
                      "v": "B",
                      "menu": true
                    }
                  }
                }
              },
              "type": "c",
              "body": [
                {
                  "use": "displaySymbol",
                  "args": {
                    "MATRIX": {
                      "use": "displayTextAry",
                      "args": {
                        "TEXT": {
                          "v": "sad",
                          "menu": true
                        }
                      }
                    }
                  }
                }
              ]
            }
          ]
        }
      ],
      "explain": "兩個判斷分開寫，兩個按鈕才都有反應。"
    },
    {
      "title": "傾斜控制",
      "intro": "把 micro:bit 往左右傾斜，角色跟著移動。",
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
                  "t": "[A] * [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "t": "[A] - [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": {
                          "use": "getTiltAngle",
                          "args": {
                            "DIRECTION": {
                              "v": "向右",
                              "menu": true
                            }
                          }
                        },
                        "B": {
                          "use": "getTiltAngle",
                          "args": {
                            "DIRECTION": {
                              "v": "向左",
                              "menu": true
                            }
                          }
                        }
                      }
                    },
                    "B": {
                      "num": "2"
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
      "explain": "右傾減左傾：向右是正數、向左是負數。乘上 2 讓角色移動得更遠。"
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
      "q": "之前用 Scratch 官方的 micro:bit，可以直接用嗎？",
      "a": "韌體不一樣，要重新燒錄 OSEP 的 .hex 檔：把檔案拖進電腦上的 MICROBIT 磁碟就好。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
