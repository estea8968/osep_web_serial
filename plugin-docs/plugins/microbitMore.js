/*
 * Microbit More 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "microbitMore",
  "name": "Microbit More",
  "nameEn": "Microbit More",
  "author": "Yengawa Lab",
  "updated": "2026-12-20",
  "tags": [
    "硬體",
    "micro:bit",
    "藍牙",
    "感測器"
  ],
  "needs": [
    "micro:bit",
    "藍牙",
    "Scratch Link"
  ],
  "categories": [
    "hardware"
  ],
  "color": {
    "primary": "#4C97FF",
    "secondary": "#4C97FF",
    "tertiary": "#3373CC"
  },
  "card": "images/microbitMore/card.png",
  "icon": "images/microbitMore/small.svg",
  "blockIcon": "images/microbitMore/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_microbitMore",
  "tagline": "用藍牙連接 micro:bit，使用按鈕、觸控、聲音、羅盤等所有感測器。",
  "overview": "比 Scratch 官方的 micro:bit 擴充功能多了很多積木：LOGO 觸控、亮度、溫度、音量、羅盤、腳位輸出、伺服馬達，還能和 MakeCode 寫的程式互傳資料。micro:bit 裝上電池就能**無線使用**。\n\n### 第一次使用\n1. 電腦安裝並打開 [Scratch Link](https://scratch.mit.edu/microbit)，開啟藍牙\n2. 到 [Microbit More 網站](https://microbit-more.github.io/) 下載 .hex 檔，拖進 MICROBIT 磁碟\n3. micro:bit 顯示圖案時，照指示傾斜一圈完成校正，畫面上會出現名稱\n4. 在 Scratch 的積木區，按分類名稱旁邊的**橘色「!」**，選擇你的 micro:bit\n\n> 音量、LOGO 觸控和喇叭只有 **micro:bit V2** 才有。不想用藍牙，可以改用 USB 線的 [w_micro:bit](#/p/webserialmicrobit)。",
  "highlights": [],
  "groups": [
    {
      "name": "連線",
      "intro": "",
      "blocks": [
        {
          "opcode": "whenConnectionChanged",
          "type": "hat",
          "text": "當 micro:bit [STATE]",
          "textEn": "when micro:bit is [STATE]",
          "args": {
            "STATE": {
              "type": "menu",
              "options": [
                "連線",
                "斷線"
              ],
              "value": "連線",
              "values": [
                "connected",
                "disconnected"
              ],
              "optionsEn": [
                "connected",
                "disconnected"
              ],
              "valueEn": "connected",
              "desc": "連線或斷線。"
            }
          },
          "summary": "連上或斷線時執行。",
          "detail": ""
        }
      ]
    },
    {
      "name": "按鈕與觸控",
      "intro": "",
      "blocks": [
        {
          "opcode": "whenButtonEvent",
          "type": "hat",
          "text": "當按鈕 [NAME] [EVENT]",
          "textEn": "when button [NAME] is [EVENT]",
          "args": {
            "NAME": {
              "type": "menu",
              "options": [
                "A",
                "B"
              ],
              "value": "A",
              "values": [
                "A",
                "B"
              ],
              "optionsEn": [
                "A",
                "B"
              ],
              "desc": "A 或 B 按鈕。"
            },
            "EVENT": {
              "type": "menu",
              "options": [
                "按下",
                "放開",
                "點擊"
              ],
              "value": "按下",
              "values": [
                "DOWN",
                "UP",
                "CLICK"
              ],
              "optionsEn": [
                "down",
                "up",
                "click"
              ],
              "valueEn": "down",
              "desc": "按下的瞬間、放開的瞬間，或按一下再放開。"
            }
          },
          "summary": "按鈕被按下、放開或點擊時執行。",
          "detail": ""
        },
        {
          "opcode": "isButtonPressed",
          "type": "boolean",
          "text": "按鈕 [NAME] 被按下？",
          "textEn": "button [NAME] is pressed ?",
          "args": {
            "NAME": {
              "type": "menu",
              "options": [
                "A",
                "B"
              ],
              "value": "A",
              "values": [
                "A",
                "B"
              ],
              "optionsEn": [
                "A",
                "B"
              ],
              "desc": "A 或 B 按鈕。"
            }
          },
          "summary": "按鈕有沒有被按住。",
          "detail": "",
          "returns": "`true` 或 `false`。"
        },
        {
          "opcode": "whenTouchEvent",
          "type": "hat",
          "text": "當腳位 [NAME] [EVENT]",
          "textEn": "when pin [NAME] is [EVENT]",
          "args": {
            "NAME": {
              "type": "menu",
              "options": [
                "LOGO",
                "P0",
                "P1",
                "P2"
              ],
              "value": "LOGO",
              "values": [
                "LOGO",
                "P0",
                "P1",
                "P2"
              ],
              "optionsEn": [
                "LOGO",
                "P0",
                "P1",
                "P2"
              ],
              "desc": "LOGO（V2 才有）或腳位。"
            },
            "EVENT": {
              "type": "menu",
              "options": [
                "觸碰",
                "放開",
                "點擊"
              ],
              "value": "觸碰",
              "values": [
                "DOWN",
                "UP",
                "CLICK"
              ],
              "optionsEn": [
                "touched",
                "released",
                "tapped"
              ],
              "valueEn": "touched",
              "desc": "觸碰、放開或點擊。"
            }
          },
          "summary": "LOGO 或腳位被觸碰時執行。",
          "detail": "",
          "tips": [
            "腳位 P0～P2 要同時用另一隻手碰 GND 才會感應。"
          ]
        },
        {
          "opcode": "isPinTouched",
          "type": "boolean",
          "text": "腳位 [NAME] 被觸碰？",
          "textEn": "pin [NAME] is touched ?",
          "args": {
            "NAME": {
              "type": "menu",
              "options": [
                "LOGO",
                "P0",
                "P1",
                "P2"
              ],
              "value": "LOGO",
              "values": [
                "LOGO",
                "P0",
                "P1",
                "P2"
              ],
              "optionsEn": [
                "LOGO",
                "P0",
                "P1",
                "P2"
              ],
              "desc": "LOGO（V2 才有）或腳位。"
            }
          },
          "summary": "LOGO 或腳位現在有沒有被觸碰。",
          "detail": "",
          "returns": "`true` 或 `false`。"
        }
      ]
    },
    {
      "name": "動作",
      "intro": "",
      "blocks": [
        {
          "opcode": "whenGesture",
          "type": "hat",
          "text": "當 [GESTURE]",
          "textEn": "when [GESTURE]",
          "args": {
            "GESTURE": {
              "type": "menu",
              "options": [
                "向上傾斜",
                "向下傾斜",
                "向左傾斜",
                "向右傾斜",
                "面朝上",
                "面朝下",
                "自由落體",
                "3G",
                "6G",
                "8G",
                "晃動"
              ],
              "value": "晃動",
              "values": [
                "TILT_UP",
                "TILT_DOWN",
                "TILT_LEFT",
                "TILT_RIGHT",
                "FACE_UP",
                "FACE_DOWN",
                "FREEFALL",
                "G3",
                "G6",
                "G8",
                "SHAKE"
              ],
              "optionsEn": [
                "tilt up",
                "tilt down",
                "tilt left",
                "tilt right",
                "face up",
                "face down",
                "free fall",
                "3G",
                "6G",
                "8G",
                "shake"
              ],
              "valueEn": "shake",
              "desc": "動作。3G、6G、8G 是用力甩動的程度。"
            }
          },
          "summary": "偵測到某個動作時執行，例如晃動。",
          "detail": ""
        }
      ]
    },
    {
      "name": "LED 畫面",
      "intro": "",
      "blocks": [
        {
          "opcode": "displayMatrix",
          "type": "command",
          "text": "顯示圖示 [MATRIX]",
          "textEn": "display pattern [MATRIX]",
          "args": {
            "MATRIX": {
              "type": "string",
              "value": "0101010101100010101000100",
              "desc": "點格子畫圖，亮的是 1。"
            }
          },
          "summary": "在 5×5 LED 上顯示自己畫的圖案。",
          "detail": ""
        },
        {
          "opcode": "displayText",
          "type": "command",
          "text": "顯示文字 [TEXT] [DELAY] 毫秒",
          "textEn": "display text [TEXT] delay [DELAY] ms",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "Hello!",
              "desc": "要顯示的文字。"
            },
            "DELAY": {
              "type": "number",
              "value": "120",
              "desc": "捲動速度，數字越大越慢。"
            }
          },
          "summary": "用跑馬燈顯示文字。",
          "detail": "",
          "tips": [
            "只能用英文和數字，太長會被截斷。"
          ]
        },
        {
          "opcode": "displayClear",
          "type": "command",
          "text": "清空畫面",
          "textEn": "clear display",
          "summary": "關掉所有 LED。",
          "detail": ""
        }
      ]
    },
    {
      "name": "感測器",
      "intro": "",
      "blocks": [
        {
          "opcode": "getLightLevel",
          "type": "reporter",
          "text": "亮度",
          "textEn": "light intensity",
          "summary": "環境有多亮。",
          "detail": "",
          "returns": "0 到 255 的數字，越大越亮。"
        },
        {
          "opcode": "getTemperature",
          "type": "reporter",
          "text": "溫度",
          "textEn": "temperature",
          "summary": "micro:bit 晶片的溫度。",
          "detail": "",
          "returns": "數字，單位是 °C。",
          "tips": [
            "會比室溫高一點。"
          ]
        },
        {
          "opcode": "getCompassHeading",
          "type": "reporter",
          "text": "羅盤角度",
          "textEn": "angle with the North",
          "summary": "micro:bit 朝向和北方的夾角。",
          "detail": "0 是北、90 是東、180 是南、270 是西。",
          "returns": "0 到 359 的數字。",
          "tips": [
            "附近有磁鐵或喇叭時會不準。"
          ]
        },
        {
          "opcode": "getPitch",
          "type": "reporter",
          "text": "俯仰角（pitch）",
          "textEn": "pitch",
          "summary": "前後傾斜的角度。",
          "detail": "",
          "returns": "數字，單位是度；平放是 0。"
        },
        {
          "opcode": "getRoll",
          "type": "reporter",
          "text": "翻滾角（roll）",
          "textEn": "roll",
          "summary": "左右傾斜的角度。",
          "detail": "",
          "returns": "數字，單位是度；平放是 0。"
        },
        {
          "opcode": "getSoundLevel",
          "type": "reporter",
          "text": "音量",
          "textEn": "sound level",
          "summary": "周圍的聲音有多大。",
          "detail": "只有 micro:bit V2 能用。",
          "returns": "0 到 255 的數字。"
        },
        {
          "opcode": "getMagneticForce",
          "type": "reporter",
          "text": "磁力 [AXIS]",
          "textEn": "magnetic force [AXIS]",
          "args": {
            "AXIS": {
              "type": "menu",
              "options": [
                "x",
                "y",
                "z",
                "絕對軸"
              ],
              "value": "絕對軸",
              "values": [
                "x",
                "y",
                "z",
                "absolute"
              ],
              "optionsEn": [
                "x",
                "y",
                "z",
                "absolute"
              ],
              "valueEn": "absolute",
              "desc": "方向；「絕對軸」是總強度。"
            }
          },
          "summary": "感受到的磁力大小。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "getAcceleration",
          "type": "reporter",
          "text": "加速度 [AXIS]",
          "textEn": "acceleration [AXIS]",
          "args": {
            "AXIS": {
              "type": "menu",
              "options": [
                "x",
                "y",
                "z",
                "絕對軸"
              ],
              "value": "x",
              "values": [
                "x",
                "y",
                "z",
                "absolute"
              ],
              "optionsEn": [
                "x",
                "y",
                "z",
                "absolute"
              ],
              "desc": "方向；「絕對軸」是總大小。"
            }
          },
          "summary": "感受到的加速度。",
          "detail": "平放不動時，z 方向大約是地心引力的大小。",
          "returns": "數字。"
        }
      ]
    },
    {
      "name": "讀取腳位",
      "intro": "",
      "blocks": [
        {
          "opcode": "getAnalogValue",
          "type": "reporter",
          "text": "讀取類比腳位 [PIN] ",
          "textEn": "analog value of pin [PIN]",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "P0",
                "P1",
                "P2"
              ],
              "value": "P0",
              "values": [
                "0",
                "1",
                "2"
              ],
              "optionsEn": [
                "P0",
                "P1",
                "P2"
              ],
              "desc": "腳位。"
            }
          },
          "summary": "讀取類比腳位的數值。",
          "detail": "",
          "returns": "數字，電壓越高越大。"
        },
        {
          "opcode": "setPullMode",
          "type": "command",
          "text": "設定腳位 [PIN] 輸入模式 [MODE]",
          "textEn": "set pin [PIN] to input pull [MODE]",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "value": "P0",
              "values": [
                "0",
                "1",
                "2",
                "8",
                "12",
                "13",
                "14",
                "15",
                "16"
              ],
              "optionsEn": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "desc": "腳位。"
            },
            "MODE": {
              "type": "menu",
              "options": [
                "無",
                "上拉",
                "下拉"
              ],
              "value": "上拉",
              "values": [
                "NONE",
                "UP",
                "DOWN"
              ],
              "optionsEn": [
                "none",
                "up",
                "down"
              ],
              "valueEn": "up",
              "desc": "無、上拉或下拉。"
            }
          },
          "summary": "設定腳位沒有接東西時預設是高還是低電位。",
          "detail": "接按鈕時用：按鈕另一端接 GND 選「上拉」，接 3V 選「下拉」。"
        },
        {
          "opcode": "isPinHigh",
          "type": "boolean",
          "text": " 腳位 [PIN] 高電位 ?",
          "textEn": " pin [PIN] is high ?",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "value": "P0",
              "values": [
                "0",
                "1",
                "2",
                "8",
                "12",
                "13",
                "14",
                "15",
                "16"
              ],
              "optionsEn": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "desc": "腳位。"
            }
          },
          "summary": "腳位現在是不是高電位。",
          "detail": "",
          "returns": "`true` 或 `false`。"
        }
      ]
    },
    {
      "name": "輸出與聲音",
      "intro": "",
      "blocks": [
        {
          "opcode": "setDigitalOut",
          "type": "command",
          "text": "腳位 [PIN] 數位輸出 [LEVEL]",
          "textEn": "set pin [PIN] digital [LEVEL]",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "value": "P0",
              "values": [
                "0",
                "1",
                "2",
                "8",
                "12",
                "13",
                "14",
                "15",
                "16"
              ],
              "optionsEn": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "desc": "腳位。"
            },
            "LEVEL": {
              "type": "menu",
              "options": [
                "0",
                "1"
              ],
              "value": "0",
              "values": [
                "false",
                "true"
              ],
              "optionsEn": [
                "low",
                "high"
              ],
              "valueEn": "low",
              "acceptReporters": true,
              "desc": "1 是高電位，0 是低電位。"
            }
          },
          "summary": "讓腳位輸出高電位或低電位。",
          "detail": ""
        },
        {
          "opcode": "setAnalogOut",
          "type": "command",
          "text": "腳位 [PIN] 類比輸出 [LEVEL]",
          "textEn": "set pin [PIN] analog [LEVEL] % ",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "value": "P0",
              "values": [
                "0",
                "1",
                "2",
                "8",
                "12",
                "13",
                "14",
                "15",
                "16"
              ],
              "optionsEn": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "desc": "腳位。"
            },
            "LEVEL": {
              "type": "number",
              "value": "0",
              "desc": "強度，0～100（%）。"
            }
          },
          "summary": "用 PWM 輸出不同的強度，例如調整 LED 亮度。",
          "detail": ""
        },
        {
          "opcode": "setServo",
          "type": "command",
          "text": "伺服馬達腳位 [PIN] 轉動角度 [ANGLE] 度",
          "textEn": "set servo pin [PIN] [ANGLE] degrees",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "value": "P0",
              "values": [
                "0",
                "1",
                "2",
                "8",
                "12",
                "13",
                "14",
                "15",
                "16"
              ],
              "optionsEn": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "desc": "腳位。"
            },
            "ANGLE": {
              "type": "number",
              "value": "0",
              "desc": "角度，0～180。"
            },
            "RANGE": {
              "type": "number",
              "value": "2000",
              "desc": ""
            },
            "CENTER": {
              "type": "number",
              "value": "1500",
              "desc": ""
            }
          },
          "summary": "讓伺服馬達轉到指定的角度。",
          "detail": ""
        },
        {
          "opcode": "playTone",
          "type": "command",
          "text": "播放音調 [FREQ] 赫茲，音量 [VOL] %",
          "textEn": "play tone [FREQ] Hz volume [VOL] %",
          "args": {
            "FREQ": {
              "type": "number",
              "value": "440",
              "desc": "頻率，440 是 La，262 是 Do。"
            },
            "VOL": {
              "type": "number",
              "value": "100",
              "desc": "音量，0～100。"
            }
          },
          "summary": "持續發出一個聲音。",
          "detail": "",
          "tips": [
            "會一直響到執行 [[stopTone]]。V1 要在 P0 外接蜂鳴器。"
          ]
        },
        {
          "opcode": "stopTone",
          "type": "command",
          "text": "停止播放",
          "textEn": "stop tone",
          "summary": "停止聲音。",
          "detail": ""
        }
      ]
    },
    {
      "name": "腳位事件",
      "intro": "進階用法：在腳位電位改變的瞬間執行。先用 [[listenPinEventType]] 開啟。",
      "blocks": [
        {
          "opcode": "listenPinEventType",
          "type": "command",
          "text": "腳位 [PIN] 接收到 [EVENT_TYPE]",
          "textEn": "catch event [EVENT_TYPE] at pin [PIN]",
          "args": {
            "EVENT_TYPE": {
              "type": "menu",
              "options": [
                "無",
                "脈衝",
                "電位改變"
              ],
              "value": "無",
              "values": [
                "NONE",
                "ON_PULSE",
                "ON_EDGE"
              ],
              "optionsEn": [
                "none",
                "pulse",
                "edge"
              ],
              "valueEn": "none",
              "desc": "無、脈衝或電位改變。"
            },
            "PIN": {
              "type": "menu",
              "options": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "value": "P0",
              "values": [
                "0",
                "1",
                "2",
                "8",
                "12",
                "13",
                "14",
                "15",
                "16"
              ],
              "optionsEn": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "desc": "腳位。"
            }
          },
          "summary": "設定要不要偵測腳位的電位變化。",
          "detail": ""
        },
        {
          "opcode": "whenPinEvent",
          "type": "hat",
          "text": "當腳位 [PIN] 接收到 [EVENT]",
          "textEn": "when catch event [EVENT] at pin [PIN]",
          "args": {
            "EVENT": {
              "type": "menu",
              "options": [
                "低脈衝",
                "高脈衝",
                "電位下降",
                "電位上升"
              ],
              "value": "低脈衝",
              "values": [
                "PULSE_LOW",
                "PULSE_HIGH",
                "FALL",
                "RISE"
              ],
              "optionsEn": [
                "low pulse",
                "high pulse",
                "fall",
                "rise"
              ],
              "valueEn": "low pulse",
              "desc": "脈衝是電位短暫改變又恢復；下降、上升是電位改變的瞬間。"
            },
            "PIN": {
              "type": "menu",
              "options": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "value": "P0",
              "values": [
                "0",
                "1",
                "2",
                "8",
                "12",
                "13",
                "14",
                "15",
                "16"
              ],
              "optionsEn": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "desc": "腳位。"
            }
          },
          "summary": "腳位發生指定的變化時執行。",
          "detail": ""
        },
        {
          "opcode": "getPinEventValue",
          "type": "reporter",
          "text": "腳位 [PIN] [EVENT] 的值 ",
          "textEn": "value of [EVENT] at pin [PIN]",
          "args": {
            "EVENT": {
              "type": "menu",
              "options": [
                "低脈衝",
                "高脈衝",
                "電位下降",
                "電位上升"
              ],
              "value": "低脈衝",
              "values": [
                "PULSE_LOW",
                "PULSE_HIGH",
                "FALL",
                "RISE"
              ],
              "optionsEn": [
                "low pulse",
                "high pulse",
                "fall",
                "rise"
              ],
              "valueEn": "low pulse",
              "desc": "脈衝是電位短暫改變又恢復；下降、上升是電位改變的瞬間。"
            },
            "PIN": {
              "type": "menu",
              "options": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "value": "P0",
              "values": [
                "0",
                "1",
                "2",
                "8",
                "12",
                "13",
                "14",
                "15",
                "16"
              ],
              "optionsEn": [
                "P0",
                "P1",
                "P2",
                "P8",
                "P12",
                "P13",
                "P14",
                "P15",
                "P16"
              ],
              "desc": "腳位。"
            }
          },
          "summary": "腳位最近一次變化的時間資料。",
          "detail": "脈衝給的是持續時間，電位改變給的是發生的時間點，單位都是微秒。",
          "returns": "數字。"
        }
      ]
    },
    {
      "name": "互傳資料",
      "intro": "進階用法：和 MakeCode 裡使用 Microbit More 擴充的程式互傳資料。",
      "blocks": [
        {
          "opcode": "whenDataReceived",
          "type": "hat",
          "text": "當收到 micro:bit 傳送標籤 [LABEL] 的資料",
          "textEn": "when data with label [LABEL] received from micro:bit",
          "args": {
            "LABEL": {
              "type": "string",
              "value": "label-01",
              "desc": "資料的標籤，要和 micro:bit 程式裡的一樣。"
            }
          },
          "summary": "收到 micro:bit 傳來的資料時執行。",
          "detail": ""
        },
        {
          "opcode": "getDataLabeled",
          "type": "reporter",
          "text": "標籤 [LABEL] 的資料",
          "textEn": "data of label [LABEL]",
          "args": {
            "LABEL": {
              "type": "string",
              "value": "label-01",
              "desc": "資料的標籤。"
            }
          },
          "summary": "某個標籤最近一次收到的資料。",
          "detail": "",
          "returns": "文字或數字。"
        },
        {
          "opcode": "sendData",
          "type": "command",
          "text": "傳送標籤 [LABEL] 的資料 [DATA] 到 micro:bit",
          "textEn": "send data [DATA] with label [LABEL] to micro:bit",
          "args": {
            "LABEL": {
              "type": "string",
              "value": "label-01",
              "desc": "資料的標籤。"
            },
            "DATA": {
              "type": "string",
              "value": "data",
              "desc": "要傳的文字或數字。"
            }
          },
          "summary": "把資料傳給 micro:bit。",
          "detail": ""
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "按鈕打招呼",
      "intro": "按 A 時，角色說話，micro:bit 也顯示文字。",
      "script": [
        {
          "use": "whenButtonEvent",
          "args": {
            "NAME": {
              "v": "A",
              "menu": true
            },
            "EVENT": {
              "v": "按下",
              "menu": true
            }
          }
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": "哈囉！"
          }
        },
        {
          "use": "displayText",
          "args": {
            "TEXT": "Hi!",
            "DELAY": "120"
          }
        }
      ],
      "explain": "一個按鈕事件可以同時控制舞台和 micro:bit。"
    },
    {
      "title": "傾斜控制角色",
      "intro": "拿著 micro:bit 左右傾斜，角色跟著移動。",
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
                      "use": "getRoll"
                    },
                    "B": {
                      "num": "3"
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
      "explain": "傾斜角度乘上 3，傾斜 80 度左右就到舞台邊緣。"
    },
    {
      "title": "搖一搖抽籤",
      "intro": "晃動 micro:bit，顯示愛心並說出運勢。",
      "script": [
        {
          "use": "whenGesture",
          "args": {
            "GESTURE": {
              "v": "晃動",
              "menu": true
            }
          }
        },
        {
          "use": "displayMatrix",
          "args": {
            "MATRIX": "0101011111111110111000100"
          }
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": "今天會有好事發生！"
          }
        },
        {
          "t": "等待 [S] 秒",
          "cat": "control",
          "args": {
            "S": {
              "num": "2"
            }
          }
        },
        {
          "use": "displayClear"
        }
      ],
      "explain": "把說話的內容換成從清單隨機挑選，就是真正的抽籤機。"
    }
  ],
  "faq": [
    {
      "q": "找不到 micro:bit？",
      "a": "確認 Scratch Link 正在執行、藍牙已開啟、micro:bit 有燒錄 Microbit More 的韌體，而且沒有連到其他電腦。"
    },
    {
      "q": "連上後很快就斷線？",
      "a": "電池快沒電或距離太遠，換電池、靠近電腦再試。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
