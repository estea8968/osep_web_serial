/*
 * Webserial Linkit7697 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "webserialLinkit7697",
  "name": "Webserial Linkit7697",
  "nameEn": "Webserial Linkit7697",
  "author": "estea chen",
  "updated": "2026-12-20",
  "tags": [
    "硬體",
    "LinkIt 7697",
    "感測器"
  ],
  "needs": [
    "LinkIt 7697 開發板",
    "Chrome 或 Edge",
    "USB 傳輸線"
  ],
  "categories": [
    "hardware"
  ],
  "color": {
    "primary": "#20540A",
    "secondary": "#34B0F7",
    "tertiary": "#34B0F7"
  },
  "card": "images/webserialLinkit7697/card.png",
  "icon": "images/webserialLinkit7697/small.png",
  "blockIcon": "images/webserialLinkit7697/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_webserialLinkit7697",
  "tagline": "用 USB 連接 LinkIt 7697，讀溫度、距離等感測器，控制馬達和液晶。",
  "overview": "LinkIt 7697 是聯發科推出、台灣學校常見的開發板，有 Wi-Fi 和藍牙。類比輸入的解析度比 Arduino 高（0～4095）。\n\n### 第一次使用\n1. **燒錄韌體**：開發板要先燒錄 OSEP 的專用韌體，只要做一次。步驟看[硬體燒錄教學](https://sites.google.com/view/scratch-web-serial-api/%E7%A1%AC%E9%AB%94%E7%87%92%E9%8C%84)\n2. 用 USB 傳輸線接上電腦（有些線只能充電，不能傳資料）\n3. 用 **Chrome 或 Edge** 打開 Scratch，加入擴充功能，在跳出的視窗選擇開發板\n\n> ! 同一時間只有一個程式能使用連接埠。連不上時，先關掉 Arduino IDE 的序列埠監控視窗，以及其他開著 Scratch 的分頁。\n\n> LinkIt 7697 的腳位是 **3.3V**，不要接 5V 的訊號。",
  "highlights": [],
  "groups": [
    {
      "name": "連線、腳位與液晶",
      "intro": "",
      "blocks": [
        {
          "opcode": "content_port",
          "type": "command",
          "text": "連線到Linkit7697",
          "textEn": "connect to Linkit7697",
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
                "A3"
              ],
              "value": "A0",
              "values": [
                "A0",
                "A1",
                "A2",
                "A3"
              ],
              "optionsEn": [
                "A0",
                "A1",
                "A2",
                "A3"
              ],
              "acceptReporters": true,
              "desc": "腳位。"
            }
          },
          "summary": "讀取類比腳位的數值。",
          "detail": "讀到的是 0～4095 的數字，電壓越高數字越大。",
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
                "10",
                "11",
                "12",
                "13"
              ],
              "value": "13",
              "values": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "10",
                "11",
                "12",
                "13"
              ],
              "optionsEn": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "10",
                "11",
                "12",
                "13"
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
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
              ],
              "value": "13",
              "values": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
              ],
              "optionsEn": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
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
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
              ],
              "value": "3",
              "values": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
              ],
              "optionsEn": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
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
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
              ],
              "value": "9",
              "values": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
              ],
              "optionsEn": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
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
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
              ],
              "value": "9",
              "values": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
              ],
              "optionsEn": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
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
      "name": "感測器與韌體",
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
          "opcode": "dht11_read",
          "type": "reporter",
          "text": "DHT11 在腳位 [PIN],[TH]的值",
          "textEn": "DHT11 pin [PIN] ,[TH] ",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "A0",
                "A1",
                "A2",
                "A3"
              ],
              "value": "A0",
              "values": [
                "A0",
                "A1",
                "A2",
                "A3"
              ],
              "optionsEn": [
                "A0",
                "A1",
                "A2",
                "A3"
              ],
              "acceptReporters": true,
              "desc": "腳位，接 DHT11 的資料腳。"
            },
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
          "opcode": "ntc_read",
          "type": "reporter",
          "text": "NTC溫度電壓[VOLTE]電阻[OM]型態[TYPE] 在腳位 [PIN]",
          "textEn": "NTC temperature volte[VOLTE] om[OM] tyep[TYPE] pin [PIN] ",
          "args": {
            "PIN": {
              "type": "menu",
              "options": [
                "A0",
                "A1",
                "A2",
                "A3"
              ],
              "value": "A0",
              "values": [
                "A0",
                "A1",
                "A2",
                "A3"
              ],
              "optionsEn": [
                "A0",
                "A1",
                "A2",
                "A3"
              ],
              "acceptReporters": true,
              "desc": "腳位。"
            },
            "OM": {
              "type": "menu",
              "options": [
                "100000",
                "5000"
              ],
              "value": "10000",
              "values": [
                "100000",
                "5000"
              ],
              "optionsEn": [
                "100000",
                "5000"
              ],
              "acceptReporters": true,
              "desc": "熱敏電阻的電阻值（Ω），照零件的規格填。"
            },
            "TYPE": {
              "type": "menu",
              "options": [
                "+",
                "-"
              ],
              "value": "+",
              "values": [
                "+",
                "-"
              ],
              "optionsEn": [
                "+",
                "-"
              ],
              "acceptReporters": true,
              "desc": "熱敏電阻的接法；溫度變化方向相反時，換另一個。"
            },
            "VOLTE": {
              "type": "menu",
              "options": [
                "5",
                "3.3"
              ],
              "value": "3.3",
              "values": [
                "5",
                "3.3"
              ],
              "optionsEn": [
                "5",
                "3.3"
              ],
              "acceptReporters": true,
              "desc": "電路用的電壓，LinkIt 7697 用 3.3。"
            }
          },
          "summary": "用 NTC 熱敏電阻測溫度。",
          "detail": "熱敏電阻和一個固定電阻串聯，中間接到類比腳位。",
          "returns": "數字，單位是 °C。"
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
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
              ],
              "value": "13",
              "values": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
              ],
              "optionsEn": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13"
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
                "10",
                "11",
                "12",
                "13"
              ],
              "value": "12",
              "values": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "10",
                "11",
                "12",
                "13"
              ],
              "optionsEn": [
                "2",
                "3",
                "4",
                "5",
                "6",
                "10",
                "11",
                "12",
                "13"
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
                          "num": "0.117"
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
      "explain": "讀到的是 0～4095，乘上比例再減 240，就變成舞台的 -240～240。"
    },
    {
      "title": "溫度警報",
      "intro": "用 DHT11 測溫度，太熱就提醒。",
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
                  "v": "溫度",
                  "menu": true
                },
                "N": {
                  "use": "dht11_read",
                  "args": {
                    "PIN": {
                      "v": "A0",
                      "menu": true
                    },
                    "TH": {
                      "v": "溫度",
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
                  "t": "[A] > [B]",
                  "cat": "operators",
                  "type": "boolean",
                  "args": {
                    "A": {
                      "t": "溫度",
                      "cat": "data",
                      "type": "reporter"
                    },
                    "B": {
                      "num": "30"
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
                    "M": "好熱！開電風扇"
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
                          "t": "溫度",
                          "cat": "data",
                          "type": "reporter"
                        },
                        "B": "°C"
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
                  "num": "3"
                }
              }
            }
          ]
        }
      ],
      "explain": "把說話換成數位輸出，就能真的打開風扇模組。"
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
