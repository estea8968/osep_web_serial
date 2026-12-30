/*
 * Arduino Uno 燒錄 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "arduinoUno",
  "name": "Arduino Uno 燒錄",
  "nameEn": "Arduino Uno Upload",
  "author": "Andrew Yang",
  "updated": "2026-12-08",
  "tags": [
    "硬體",
    "Arduino",
    "程式語言"
  ],
  "needs": [
    "Chrome 或 Edge（Web Serial）",
    "Arduino Uno 和 USB 線"
  ],
  "categories": [
    "hardware"
  ],
  "color": {
    "primary": "#1C8FC9",
    "secondary": "#1673A3",
    "tertiary": "#0F5A80"
  },
  "card": "images/arduinoUno/card.png",
  "icon": "images/arduinoUno/small.svg",
  "blockIcon": "images/arduinoUno/block-icon.svg",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_arduinoUno",
  "tagline": "用積木寫 Arduino Uno 的程式，舞台旁邊同時顯示對應的 Arduino C 程式碼，按一下就用 USB 燒進 Uno。燒完拔掉電腦也能獨立運行，不用安裝 Arduino IDE。",
  "overview": "這個擴充功能把「當 Arduino 開機」下面的積木轉成 Arduino Uno 的程式：\n\n1. 從「當 Arduino 開機」開始接積木（LED、按鈕、伺服馬達、蜂鳴器、燈條、LCD…，加上 Scratch 原本的重複、如果、變數、運算）\n2. 按舞台上方的「{ } Arduino」打開程式碼面板，看到對應的 Arduino C 程式碼；積木一改，程式碼馬上跟著改\n3. 用 USB 線接上 Uno，按面板的「燒錄」（或點 [[upload]]），選擇 Arduino 的連接埠\n4. 燒完 Uno 會自己重新開始，執行剛剛的程式；拔掉 USB 接電池也一樣\n\n### 怎麼燒錄的\n網頁沒辦法編譯 C 程式，所以燒進 Uno 的是「直譯韌體＋積木轉成的指令碼」：韌體讀指令碼、一步一步執行，效果和面板上的 C 程式一樣。燒錄用 Uno 原本的 bootloader（和 Arduino IDE 燒錄的方式相同），會覆蓋板子上原來的程式。\n\n面板上的 C 程式碼也可以「下載 .ino」或「複製」，貼到 Arduino IDE 自己編譯燒錄。用到燈條、DHT11、LCD 時，要先在 Arduino IDE 的程式庫管理員安裝 Adafruit NeoPixel、DHT sensor library（Adafruit）、LiquidCrystal I2C，程式碼開頭的註解有寫。\n\n### 可以用的 Scratch 積木\n- 控制：重複無限次、重複 N 次、重複直到、如果、如果否則、等待秒、等待直到、停止全部\n- 運算：四則、餘數、隨機（兩邊都是整數時取整數）、比較、且／或／不成立、四捨五入、數學函式（sin、cos 用角度）、字串組合（只能放在 [[serialPrint]]、[[lcdPrint]] 裡）\n- 變數：設為、改變（只能存數字）\n\n不能用的積木（例如說出、移動、清單）會在面板上顯示紅字，點紅字會讓那塊積木發光；有紅字時不能燒錄。\n\n### 腳位\n| 腳位 | 說明 |\n|---|---|\n| 2～13 | 數位腳位。13 接著板子上的 L 燈 |\n| 3、5、6、9、10、11 | 可以調亮度（PWM）。用了伺服馬達後 9、10 不能調亮度；蜂鳴器響的時候 3、11 不能調亮度 |\n| A0～A5（14～19） | 類比輸入，也可以當數位腳位用（A0 = 14 … A5 = 19） |\n| A4、A5 | 接 I2C LCD 時固定是 SDA、SCL |\n| 0、1 | 序列埠（USB）用的，不能用 |\n\n> 這個擴充功能只在 OSEP **新版**。燒錄要用電腦版的 Chrome 或 Edge（需要 Web Serial），Firefox、Safari、手機不行。\n\n> ! 燒錄會蓋掉 Uno 原本的程式。在 OSEP 裡直接點硬體積木不會有動作，要燒錄到 Arduino 才會執行。\n\n擴充功能作者：Andrew Yang。",
  "highlights": [],
  "groups": [
    {
      "name": "開始",
      "intro": "每個程式都從 [[whenStart]] 開始，而且只能有一個。",
      "blocks": [
        {
          "opcode": "whenStart",
          "type": "hat",
          "text": "當 Arduino 開機",
          "textEn": "when Arduino starts",
          "summary": "Arduino 開機（燒錄完、按 RESET、接上電源）時，從這裡開始執行下面的積木。",
          "detail": "最後一塊是「重複無限次」時，前面的積木會放進 C 程式的 `setup()`，重複的內容放進 `loop()`。\n\n程式執行到最後就停住，不會從頭再跑一次；要一直執行就用「重複無限次」包起來。",
          "tips": "只能有一個「當 Arduino 開機」。其他角色、綠旗的積木不會燒進 Arduino。"
        }
      ]
    },
    {
      "name": "LED 與亮度",
      "intro": "控制腳位輸出：開關 LED、調亮度、RGB 燈。",
      "blocks": [
        {
          "opcode": "digitalWrite",
          "type": "command",
          "text": "腳位 [PIN] 輸出 [LEVEL]",
          "textEn": "set pin [PIN] to [LEVEL]",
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "acceptReporters": true,
              "desc": "從選單選腳位 2～13 或 A0～A5，也可以放變數或運算（A0～A5 是 14～19）。"
            },
            "LEVEL": {
              "type": "menu",
              "options": [
                "高",
                "低"
              ],
              "value": "高",
              "values": [
                "HIGH",
                "LOW"
              ],
              "optionsEn": [
                "high",
                "low"
              ],
              "valueEn": "high",
              "acceptReporters": true,
              "desc": "高（5V，LED 亮）或低（0V，LED 暗）。"
            }
          },
          "summary": "讓腳位輸出高或低。",
          "detail": "第一次用到這個腳位時會自動設成輸出。腳位 13 是板子上的 L 燈，不用接線就能測試。",
          "example": [
            {
              "use": "digitalWrite",
              "args": {
                "PIN": {
                  "v": "13",
                  "menu": true
                },
                "LEVEL": {
                  "v": "高",
                  "menu": true
                }
              }
            }
          ]
        },
        {
          "opcode": "pwmWrite",
          "type": "command",
          "text": "腳位 [PIN] 亮度設為 [VALUE]（0～255）",
          "textEn": "set brightness of pin [PIN] to [VALUE] (0~255)",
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
              "desc": "可以調亮度的腳位：3、5、6、9、10、11。"
            },
            "VALUE": {
              "type": "number",
              "value": "128",
              "desc": "0（全暗）～255（最亮），超出範圍會自動改成 0 或 255。"
            }
          },
          "summary": "用 PWM 調整腳位的亮度，例如讓 LED 半亮或做呼吸燈。",
          "detail": "腳位快速地開開關關，亮的時間比例就是 數值 ÷ 255。"
        },
        {
          "opcode": "rgbLed",
          "type": "command",
          "text": "RGB 燈 腳位 紅 [RPIN] 綠 [GPIN] 藍 [BPIN] 顏色 紅 [R] 綠 [G] 藍 [B]（0～255） [TYPE]",
          "textEn": "RGB LED pins R [RPIN] G [GPIN] B [BPIN] color R [R] G [G] B [B] (0~255) [TYPE]",
          "args": {
            "RPIN": {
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
              "desc": "紅色接的腳位（3、5、6、9、10、11）。"
            },
            "GPIN": {
              "type": "menu",
              "options": [
                "3",
                "5",
                "6",
                "9",
                "10",
                "11"
              ],
              "value": "5",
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
              "desc": "綠色接的腳位。"
            },
            "BPIN": {
              "type": "menu",
              "options": [
                "3",
                "5",
                "6",
                "9",
                "10",
                "11"
              ],
              "value": "6",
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
              "desc": "藍色接的腳位。"
            },
            "R": {
              "type": "number",
              "value": "255",
              "desc": "紅色亮度 0～255。"
            },
            "G": {
              "type": "number",
              "value": "0",
              "desc": "綠色亮度 0～255。"
            },
            "B": {
              "type": "number",
              "value": "0",
              "desc": "藍色亮度 0～255。"
            },
            "TYPE": {
              "type": "menu",
              "options": [
                "共陽極（V 接 5V）",
                "共陰極（- 接 GND）"
              ],
              "value": "共陽極（V 接 5V）",
              "values": [
                "anode",
                "cathode"
              ],
              "optionsEn": [
                "common anode (V to 5V)",
                "common cathode (- to GND)"
              ],
              "valueEn": "common anode (V to 5V)",
              "desc": "RGB 燈的種類：共陽極（共同腳 V 接 5V）或共陰極（共同腳 - 接 GND）。"
            }
          },
          "summary": "一次設定 RGB 燈三個顏色的亮度，混出各種顏色。",
          "detail": "共陽極的燈是腳位輸出低才亮，積木會自動換算（送出 255 減去亮度），只要填想要的亮度。\n\n| 顏色 | 紅 | 綠 | 藍 |\n|---|---|---|---|\n| 紅 | 255 | 0 | 0 |\n| 黃 | 255 | 255 | 0 |\n| 紫 | 255 | 0 | 255 |\n| 白 | 255 | 255 | 255 |\n| 關掉 | 0 | 0 | 0 |",
          "tips": "顏色不對時，先確認三隻腳接的腳位和積木一樣，再試試另一種接法（共陽極／共陰極）。"
        },
        {
          "opcode": "waitMs",
          "type": "command",
          "text": "等待 [MS] 毫秒",
          "textEn": "wait [MS] milliseconds",
          "args": {
            "MS": {
              "type": "number",
              "value": "500",
              "desc": "要等幾毫秒（1000 毫秒 = 1 秒）。"
            }
          },
          "summary": "暫停一段時間再執行下一塊積木。",
          "detail": "Scratch 的「等待 () 秒」也可以用，會換算成毫秒。"
        }
      ]
    },
    {
      "name": "按鈕與感測器",
      "intro": "讀腳位的值。這些積木在 OSEP 裡會回傳 0 或 false，燒到 Arduino 才會讀到真的值。",
      "blocks": [
        {
          "opcode": "buttonPressed",
          "type": "boolean",
          "text": "按鈕 [PIN] 被按下？ [MODE]",
          "textEn": "button on pin [PIN] pressed? [MODE]",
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "acceptReporters": true,
              "desc": "按鈕接的腳位（選單或變數）。"
            },
            "MODE": {
              "type": "menu",
              "options": [
                "按下是低電位",
                "按下是高電位"
              ],
              "value": "按下是低電位",
              "values": [
                "pullup",
                "module"
              ],
              "optionsEn": [
                "pressed = low",
                "pressed = high"
              ],
              "valueEn": "pressed = low",
              "desc": "按下是低電位：按下時腳位讀到低（0V），會開內建上拉，按鈕一腳接腳位、一腳接 GND 就用這個；按下是高電位：按下時讀到高（5V）。按鈕模組兩種都有，看模組的說明，或先試一次。"
            }
          },
          "summary": "按鈕有沒有被按下（是或否）。",
          "detail": "不知道按鈕模組按下是高還是低時，先用 [[digitalRead]] 搭配 [[serialPrint]] 看看按下和放開的值。",
          "returns": "是（true）或否（false）。"
        },
        {
          "opcode": "digitalRead",
          "type": "reporter",
          "text": "讀取數位腳位 [PIN] 的值",
          "textEn": "read digital pin [PIN] value",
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "acceptReporters": true,
              "desc": "從選單選腳位 2～13 或 A0～A5，也可以放變數。"
            }
          },
          "summary": "讀數位腳位的值。",
          "detail": "",
          "returns": "1（高）或 0（低）。"
        },
        {
          "opcode": "analogRead",
          "type": "reporter",
          "text": "讀取類比腳位 [PIN] 的值",
          "textEn": "read analog pin [PIN] value",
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
              "desc": "A0～A5。"
            }
          },
          "summary": "讀類比腳位的電壓，例如可變電阻、光敏電阻、土壤濕度感測器。",
          "detail": "",
          "returns": "0（0V）～1023（5V）的整數。"
        }
      ]
    },
    {
      "name": "伺服馬達與超音波",
      "intro": "",
      "blocks": [
        {
          "opcode": "servoWrite",
          "type": "command",
          "text": "伺服馬達 腳位 [PIN] 轉到 [ANGLE] 度",
          "textEn": "servo on pin [PIN] turn to [ANGLE] degrees",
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "13",
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "acceptReporters": true,
              "desc": "伺服馬達訊號線（通常是橘色或黃色）接的腳位，從選單選（不能放變數）。"
            },
            "ANGLE": {
              "type": "number",
              "value": "90",
              "desc": "0～180 度。"
            }
          },
          "summary": "讓伺服馬達轉到指定角度。",
          "detail": "脈寬 544～2400 微秒、每 20 毫秒一次，和 Arduino 的 Servo 函式庫一樣，最多 8 個伺服馬達。伺服馬達的紅線接 5V、棕線接 GND。",
          "tips": "用了伺服馬達之後，腳位 9、10 不能用 [[pwmWrite]] 調亮度。"
        },
        {
          "opcode": "ultrasonic",
          "type": "reporter",
          "text": "超音波 Trig [TRIG] Echo [ECHO] 的距離（公分）",
          "textEn": "ultrasonic Trig [TRIG] Echo [ECHO] distance (cm)",
          "args": {
            "TRIG": {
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "13",
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "acceptReporters": true,
              "desc": "HC-SR04 的 Trig 接的腳位。"
            },
            "ECHO": {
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "13",
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "acceptReporters": true,
              "desc": "Echo 接的腳位。"
            }
          },
          "summary": "用超音波感測器（HC-SR04）量距離。",
          "detail": "量不到（太遠、超過約 5 公尺，或沒接好）時回傳 0。",
          "returns": "距離（公分），可能有小數。"
        }
      ]
    },
    {
      "name": "蜂鳴器",
      "intro": "無源蜂鳴器接在任一個數位腳位（另一腳接 GND）。同一時間只能有一個腳位發出聲音。",
      "blocks": [
        {
          "opcode": "buzzerPlay",
          "type": "command",
          "text": "蜂鳴器 腳位 [PIN] 發出 [FREQ] Hz 持續 [MS] 毫秒",
          "textEn": "buzzer on pin [PIN] play [FREQ] Hz for [MS] ms",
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "13",
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "acceptReporters": true,
              "desc": "蜂鳴器接的腳位。"
            },
            "FREQ": {
              "type": "number",
              "value": "262",
              "desc": "頻率（Hz），可以放 [[note]]。小於 31 會當成休止（不發聲）。"
            },
            "MS": {
              "type": "number",
              "value": "500",
              "desc": "發聲幾毫秒。"
            }
          },
          "summary": "蜂鳴器發出一個音，響完才執行下一塊積木。",
          "detail": "頻率越高音越高，例如 262 是 Do、440 是 La。連續兩個一樣的音聽起來會黏在一起，中間可以加「等待 50 毫秒」。",
          "tips": "要用**無源**蜂鳴器才能發出不同的音高；有源蜂鳴器只會發出固定的嗶聲。",
          "example": [
            {
              "use": "buzzerPlay",
              "args": {
                "PIN": {
                  "v": "8",
                  "menu": true
                },
                "FREQ": {
                  "use": "note",
                  "args": {
                    "NOTE": {
                      "v": "Do (262)",
                      "menu": true
                    }
                  }
                },
                "MS": {
                  "num": "500"
                }
              }
            }
          ]
        },
        {
          "opcode": "buzzerStart",
          "type": "command",
          "text": "蜂鳴器 腳位 [PIN] 開始發出 [FREQ] Hz",
          "textEn": "buzzer on pin [PIN] start [FREQ] Hz",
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "13",
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "acceptReporters": true,
              "desc": "蜂鳴器接的腳位。"
            },
            "FREQ": {
              "type": "number",
              "value": "440",
              "desc": "頻率（Hz），可以放 [[note]]。"
            }
          },
          "summary": "蜂鳴器開始一直響，不等待，直到 [[buzzerStop]] 或換成另一個頻率。",
          "detail": "適合做警報：例如距離太近就開始響、離開就停止。"
        },
        {
          "opcode": "buzzerStop",
          "type": "command",
          "text": "蜂鳴器 腳位 [PIN] 停止",
          "textEn": "buzzer on pin [PIN] stop",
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "13",
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "acceptReporters": true,
              "desc": "蜂鳴器接的腳位。"
            }
          },
          "summary": "讓蜂鳴器停止發聲。",
          "detail": ""
        },
        {
          "opcode": "note",
          "type": "reporter",
          "text": "音符 [NOTE]",
          "textEn": "note [NOTE]",
          "args": {
            "NOTE": {
              "type": "menu",
              "options": [
                "低音 Sol (196)",
                "低音 La (220)",
                "低音 Si (247)",
                "Do (262)",
                "Re (294)",
                "Mi (330)",
                "Fa (349)",
                "Sol (392)",
                "La (440)",
                "Si (494)",
                "高音 Do (523)",
                "高音 Re (587)",
                "高音 Mi (659)",
                "高音 Fa (698)",
                "高音 Sol (784)",
                "高音 La (880)",
                "高音 Si (988)",
                "休止 (0)"
              ],
              "value": "Do (262)",
              "values": [
                "196",
                "220",
                "247",
                "262",
                "294",
                "330",
                "349",
                "392",
                "440",
                "494",
                "523",
                "587",
                "659",
                "698",
                "784",
                "880",
                "988",
                "0"
              ],
              "optionsEn": [
                "G3 (196)",
                "A3 (220)",
                "B3 (247)",
                "C4 (262)",
                "D4 (294)",
                "E4 (330)",
                "F4 (349)",
                "G4 (392)",
                "A4 (440)",
                "B4 (494)",
                "C5 (523)",
                "D5 (587)",
                "E5 (659)",
                "F5 (698)",
                "G5 (784)",
                "A5 (880)",
                "B5 (988)",
                "rest (0)"
              ],
              "valueEn": "C4 (262)",
              "desc": "音符：低音 Sol～高音 Si（G3～B5），或休止。"
            }
          },
          "summary": "音符的頻率，放進蜂鳴器積木的頻率格子裡。",
          "detail": "| 音符 | Do | Re | Mi | Fa | Sol | La | Si |\n|---|---|---|---|---|---|---|---|\n| 頻率（Hz） | 262 | 294 | 330 | 349 | 392 | 440 | 494 |\n\n高音是兩倍（高音 Do 523），低音是一半（低音 Sol 196）。休止是 0。",
          "returns": "頻率（Hz）。這塊在 OSEP 裡也會回傳數字。"
        }
      ]
    },
    {
      "name": "WS2812 燈條",
      "intro": "先放 [[neoSetup]] 設定燈條接在哪個腳位、有幾顆，再用其他燈條積木改顏色。只能接一條燈條。",
      "blocks": [
        {
          "opcode": "neoSetup",
          "type": "command",
          "text": "WS2812 燈條 腳位 [PIN] 共 [COUNT] 顆",
          "textEn": "WS2812 strip on pin [PIN] with [COUNT] LEDs",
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "value": "7",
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "acceptReporters": true,
              "desc": "燈條 DIN 接的腳位，從選單選（不能放變數）。"
            },
            "COUNT": {
              "type": "number",
              "value": "8",
              "desc": "燈條有幾顆燈，1～100，要直接填數字。"
            }
          },
          "summary": "設定 WS2812 燈條接在哪個腳位、有幾顆燈。",
          "detail": "這塊是設定，放在程式裡的任何地方都一樣（建議放在「當 Arduino 開機」下面第一塊）。開機時燈條會先全部關掉。\n\n燈條的 5V 接 5V、GND 接 GND。燈很多又很亮時，USB 的電可能不夠，要另外接電源。",
          "tips": "用了其他燈條積木卻沒有這塊時，面板會顯示紅字。"
        },
        {
          "opcode": "neoPixel",
          "type": "command",
          "text": "燈條 第 [N] 顆 設為 紅 [R] 綠 [G] 藍 [B]",
          "textEn": "strip LED [N] color R [R] G [G] B [B]",
          "args": {
            "N": {
              "type": "number",
              "value": "1",
              "desc": "第幾顆，從 1 開始。超出範圍不會有動作。"
            },
            "R": {
              "type": "number",
              "value": "255",
              "desc": "紅 0～255。"
            },
            "G": {
              "type": "number",
              "value": "0",
              "desc": "綠 0～255。"
            },
            "B": {
              "type": "number",
              "value": "0",
              "desc": "藍 0～255。"
            }
          },
          "summary": "設定燈條某一顆燈的顏色，馬上亮。",
          "detail": ""
        },
        {
          "opcode": "neoFill",
          "type": "command",
          "text": "燈條 全部設為 紅 [R] 綠 [G] 藍 [B]",
          "textEn": "strip all LEDs color R [R] G [G] B [B]",
          "args": {
            "R": {
              "type": "number",
              "value": "0",
              "desc": "紅 0～255。"
            },
            "G": {
              "type": "number",
              "value": "0",
              "desc": "綠 0～255。"
            },
            "B": {
              "type": "number",
              "value": "255",
              "desc": "藍 0～255。"
            }
          },
          "summary": "把整條燈都設成同一個顏色。",
          "detail": ""
        },
        {
          "opcode": "neoClear",
          "type": "command",
          "text": "燈條 全部關掉",
          "textEn": "strip all off",
          "summary": "把整條燈都關掉。",
          "detail": ""
        },
        {
          "opcode": "neoBrightness",
          "type": "command",
          "text": "燈條 亮度設為 [B]（0～255）",
          "textEn": "strip brightness [B] (0~255)",
          "args": {
            "B": {
              "type": "number",
              "value": "50",
              "desc": "0～255。預設是 255（最亮）。"
            }
          },
          "summary": "設定整條燈的亮度。",
          "detail": "亮度會套用到每一顆燈的顏色上（和 Adafruit NeoPixel 的 setBrightness 一樣），設了之後馬上更新。WS2812 全亮很刺眼也很耗電，教室裡建議 30～80。"
        }
      ]
    },
    {
      "name": "DHT11 溫溼度",
      "intro": "DHT11 模組的 S（DATA）接數位腳位、+ 接 5V、- 接 GND。",
      "blocks": [
        {
          "opcode": "dhtTemp",
          "type": "reporter",
          "text": "DHT11 腳位 [PIN] 的溫度（°C）",
          "textEn": "DHT11 on pin [PIN] temperature (°C)",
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "value": "4",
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "acceptReporters": true,
              "desc": "DHT11 的 S（DATA）接的腳位，從選單選（不能放變數）。"
            }
          },
          "summary": "讀 DHT11 量到的溫度。",
          "detail": "DHT11 兩秒才能讀一次；兩秒內再讀會回傳上一次的值。最多可以接 4 個 DHT11（不同腳位）。",
          "returns": "溫度（°C）。讀不到（沒接好、接錯腳位）時是 NaN。"
        },
        {
          "opcode": "dhtHum",
          "type": "reporter",
          "text": "DHT11 腳位 [PIN] 的濕度（%）",
          "textEn": "DHT11 on pin [PIN] humidity (%)",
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "value": "4",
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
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
                "A0",
                "A1",
                "A2",
                "A3",
                "A4",
                "A5"
              ],
              "acceptReporters": true,
              "desc": "DHT11 的 S（DATA）接的腳位，從選單選（不能放變數）。"
            }
          },
          "summary": "讀 DHT11 量到的相對濕度。",
          "detail": "",
          "returns": "濕度（%）。讀不到時是 NaN。"
        }
      ]
    },
    {
      "name": "LCD 顯示",
      "intro": "16×2 的 I2C LCD（背面有 PCF8574 小板）：SDA 接 A4、SCL 接 A5、VCC 接 5V、GND 接 GND。只能顯示英文字母、數字和符號。",
      "blocks": [
        {
          "opcode": "lcdSetup",
          "type": "command",
          "text": "LCD 的 I2C 位址設為 [ADDR]",
          "textEn": "LCD I2C address [ADDR]",
          "args": {
            "ADDR": {
              "type": "menu",
              "options": [
                "0x27",
                "0x3F"
              ],
              "value": "0x27",
              "values": [
                "0x27",
                "0x3F"
              ],
              "optionsEn": [
                "0x27",
                "0x3F"
              ],
              "desc": "LCD 背板的 I2C 位址：0x27 或 0x3F。"
            }
          },
          "summary": "設定 LCD 的 I2C 位址。",
          "detail": "這塊是設定，放在程式裡的任何地方都一樣。沒有這塊時用 0x27。\n\n背光亮了但沒有字：先換成另一個位址；還是沒有字，用螺絲起子轉背板上的藍色可變電阻調對比。"
        },
        {
          "opcode": "lcdPrint",
          "type": "command",
          "text": "LCD 在第 [ROW] 列 第 [COL] 格 顯示 [TEXT]",
          "textEn": "LCD row [ROW] column [COL] show [TEXT]",
          "args": {
            "ROW": {
              "type": "number",
              "value": "1",
              "desc": "第幾列：1 或 2。"
            },
            "COL": {
              "type": "number",
              "value": "1",
              "desc": "第幾格：1～16。"
            },
            "TEXT": {
              "type": "string",
              "value": "Hello",
              "desc": "要顯示的文字或數字，可以放「字串組合」、變數或感測器積木。只能用英文字母、數字和符號。"
            }
          },
          "summary": "在 LCD 的指定位置顯示文字。",
          "detail": "只會蓋掉寫到的格子，後面原本的字會留著。數字變短時（例如 100 變成 99），在後面多加幾個空白就能把舊的字蓋掉。超過 16 格的字不會顯示。",
          "tips": "中文和全形符號不能顯示，面板會顯示紅字。",
          "example": [
            {
              "use": "lcdPrint",
              "args": {
                "ROW": {
                  "num": "1"
                },
                "COL": {
                  "num": "1"
                },
                "TEXT": "Hello OSEP!"
              }
            }
          ]
        },
        {
          "opcode": "lcdClear",
          "type": "command",
          "text": "LCD 清除畫面",
          "textEn": "LCD clear",
          "summary": "清除 LCD 上所有的字。",
          "detail": "清除需要一點時間，放在「重複無限次」裡會讓畫面閃爍；更新數字時建議用 [[lcdPrint]] 直接蓋過去。"
        },
        {
          "opcode": "lcdBacklight",
          "type": "command",
          "text": "LCD 背光 [ONOFF]",
          "textEn": "LCD backlight [ONOFF]",
          "args": {
            "ONOFF": {
              "type": "menu",
              "options": [
                "開",
                "關"
              ],
              "value": "開",
              "values": [
                "on",
                "off"
              ],
              "optionsEn": [
                "on",
                "off"
              ],
              "valueEn": "on",
              "desc": "開或關。"
            }
          },
          "summary": "打開或關掉 LCD 的背光。",
          "detail": ""
        }
      ]
    },
    {
      "name": "序列埠",
      "intro": "把文字傳回電腦，在程式碼面板的「序列埠監看」看。速度 9600。",
      "blocks": [
        {
          "opcode": "serialPrint",
          "type": "command",
          "text": "序列埠輸出 [TEXT]",
          "textEn": "serial print [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "你好！",
              "valueEn": "Hello!",
              "desc": "要傳的文字或數字，可以放「字串組合」、變數或感測器積木。"
            }
          },
          "summary": "從 USB 序列埠傳一行文字回電腦。",
          "detail": "在程式碼面板按「序列埠監看」的「連線」就看得到（速度 9600）。連線時 Arduino 程式會重新開始。數字最多顯示 4 位小數。",
          "tips": "在 Arduino IDE 的序列埠監控視窗也看得到，速度要選 9600。"
        }
      ]
    },
    {
      "name": "燒錄與程式碼",
      "intro": "這幾塊在 OSEP 裡執行，不會燒進 Arduino。",
      "blocks": [
        {
          "opcode": "upload",
          "type": "command",
          "text": "燒錄到 Arduino",
          "textEn": "upload to Arduino",
          "summary": "把「當 Arduino 開機」下面的程式燒進 Arduino Uno。",
          "detail": "會打開程式碼面板，跳出選擇連接埠的視窗：選 Arduino（名稱通常有 USB 或 CH340）。燒錄時面板會顯示進度，燒完 Uno 自動重新開始。\n\n常見的錯誤訊息：\n\n| 訊息 | 怎麼辦 |\n|---|---|\n| 連接埠被占用 | 關掉 Arduino IDE、序列埠監看，或其他用到這個連接埠的擴充功能 |\n| 找不到 Arduino 的燒錄程式 | 確認是 Arduino Uno、換一條 USB 線（有些線只能充電），或按一下板子上的 RESET 再試 |\n| 這塊板子不是 Arduino Uno | 只支援 Uno（ATmega328P），Nano、Mega 等不行 |\n| 積木有錯 | 看程式碼面板的紅字 |",
          "tips": "面板上的「燒錄」按鈕和這塊積木一樣。"
        },
        {
          "opcode": "showCode",
          "type": "command",
          "text": "顯示 Arduino 程式碼",
          "textEn": "show Arduino code",
          "summary": "打開舞台上的 Arduino 程式碼面板。",
          "detail": "和按舞台上方的「{ } Arduino」一樣。面板可以燒錄、下載 .ino、複製程式碼、開序列埠監看，最下面顯示程式大小（最多約 17.9 KB）。"
        },
        {
          "opcode": "uploadStatus",
          "type": "reporter",
          "text": "燒錄狀態",
          "textEn": "upload status",
          "summary": "最近一次燒錄的狀態。",
          "detail": "",
          "returns": "文字，例如「還沒燒錄」「燒錄中 45%」「燒錄完成！可以拔掉電腦，接電池獨立運行」或錯誤訊息。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "LED 閃爍（不用接線）",
      "intro": "板子上的 L 燈（腳位 13）每 0.5 秒亮暗一次，開機時從序列埠傳一行文字。",
      "script": [
        {
          "use": "whenStart"
        },
        {
          "use": "serialPrint",
          "args": {
            "TEXT": "LED 閃爍開始"
          }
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
                "LEVEL": {
                  "v": "高",
                  "menu": true
                }
              }
            },
            {
              "use": "waitMs",
              "args": {
                "MS": {
                  "num": "500"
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
                "LEVEL": {
                  "v": "低",
                  "menu": true
                }
              }
            },
            {
              "use": "waitMs",
              "args": {
                "MS": {
                  "num": "500"
                }
              }
            }
          ]
        }
      ],
      "explain": "按舞台上方的「{ } Arduino」看程式碼，接上 USB 後按「燒錄」。燒完 L 燈開始閃；按「序列埠監看」的「連線」會看到「LED 閃爍開始」。"
    },
    {
      "title": "按鈕開燈",
      "intro": "按一下按鈕，L 燈亮 1 秒。",
      "script": [
        {
          "use": "whenStart"
        },
        {
          "t": "重複無限次",
          "cat": "control",
          "type": "c",
          "body": [
            {
              "t": "等待直到 [C]",
              "cat": "control",
              "args": {
                "C": {
                  "use": "buttonPressed",
                  "args": {
                    "PIN": {
                      "v": "2",
                      "menu": true
                    },
                    "MODE": {
                      "v": "按下是低電位",
                      "menu": true
                    }
                  }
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
                "LEVEL": {
                  "v": "高",
                  "menu": true
                }
              }
            },
            {
              "use": "waitMs",
              "args": {
                "MS": {
                  "num": "1000"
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
                "LEVEL": {
                  "v": "低",
                  "menu": true
                }
              }
            }
          ]
        }
      ],
      "explain": "按鈕一腳接腳位 2、一腳接 GND，按下是低電位。用按鈕模組（S、+、- 三隻腳）時，S 接 2；如果放開時燈就亮、按下反而不亮，改成「按下是高電位」。"
    },
    {
      "title": "蜂鳴器：小星星",
      "intro": "用音符積木唱「一閃一閃亮晶晶」的第一句。",
      "script": [
        {
          "use": "whenStart"
        },
        {
          "use": "buzzerPlay",
          "args": {
            "PIN": {
              "v": "8",
              "menu": true
            },
            "FREQ": {
              "use": "note",
              "args": {
                "NOTE": {
                  "v": "Do (262)",
                  "menu": true
                }
              }
            },
            "MS": {
              "num": "350"
            }
          }
        },
        {
          "use": "waitMs",
          "args": {
            "MS": {
              "num": "50"
            }
          }
        },
        {
          "use": "buzzerPlay",
          "args": {
            "PIN": {
              "v": "8",
              "menu": true
            },
            "FREQ": {
              "use": "note",
              "args": {
                "NOTE": {
                  "v": "Do (262)",
                  "menu": true
                }
              }
            },
            "MS": {
              "num": "350"
            }
          }
        },
        {
          "use": "waitMs",
          "args": {
            "MS": {
              "num": "50"
            }
          }
        },
        {
          "use": "buzzerPlay",
          "args": {
            "PIN": {
              "v": "8",
              "menu": true
            },
            "FREQ": {
              "use": "note",
              "args": {
                "NOTE": {
                  "v": "Sol (392)",
                  "menu": true
                }
              }
            },
            "MS": {
              "num": "350"
            }
          }
        },
        {
          "use": "waitMs",
          "args": {
            "MS": {
              "num": "50"
            }
          }
        },
        {
          "use": "buzzerPlay",
          "args": {
            "PIN": {
              "v": "8",
              "menu": true
            },
            "FREQ": {
              "use": "note",
              "args": {
                "NOTE": {
                  "v": "Sol (392)",
                  "menu": true
                }
              }
            },
            "MS": {
              "num": "350"
            }
          }
        },
        {
          "use": "waitMs",
          "args": {
            "MS": {
              "num": "50"
            }
          }
        },
        {
          "use": "buzzerPlay",
          "args": {
            "PIN": {
              "v": "8",
              "menu": true
            },
            "FREQ": {
              "use": "note",
              "args": {
                "NOTE": {
                  "v": "La (440)",
                  "menu": true
                }
              }
            },
            "MS": {
              "num": "350"
            }
          }
        },
        {
          "use": "waitMs",
          "args": {
            "MS": {
              "num": "50"
            }
          }
        },
        {
          "use": "buzzerPlay",
          "args": {
            "PIN": {
              "v": "8",
              "menu": true
            },
            "FREQ": {
              "use": "note",
              "args": {
                "NOTE": {
                  "v": "La (440)",
                  "menu": true
                }
              }
            },
            "MS": {
              "num": "350"
            }
          }
        },
        {
          "use": "waitMs",
          "args": {
            "MS": {
              "num": "50"
            }
          }
        },
        {
          "use": "buzzerPlay",
          "args": {
            "PIN": {
              "v": "8",
              "menu": true
            },
            "FREQ": {
              "use": "note",
              "args": {
                "NOTE": {
                  "v": "Sol (392)",
                  "menu": true
                }
              }
            },
            "MS": {
              "num": "700"
            }
          }
        }
      ],
      "explain": "無源蜂鳴器的 S（或 +）接腳位 8、- 接 GND。每個音之間等 50 毫秒，兩個一樣的音才不會黏在一起。"
    },
    {
      "title": "WS2812 跑馬燈",
      "intro": "8 顆燈的燈條，藍色的光點一顆一顆往前跑。",
      "script": [
        {
          "use": "whenStart"
        },
        {
          "use": "neoSetup",
          "args": {
            "PIN": {
              "v": "7",
              "menu": true
            },
            "COUNT": {
              "num": "8"
            }
          }
        },
        {
          "use": "neoBrightness",
          "args": {
            "B": {
              "num": "40"
            }
          }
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
                  "v": "i",
                  "menu": true
                },
                "N": {
                  "num": "1"
                }
              }
            },
            {
              "t": "重複 [N] 次",
              "cat": "control",
              "type": "c",
              "args": {
                "N": {
                  "num": "8"
                }
              },
              "body": [
                {
                  "use": "neoClear"
                },
                {
                  "use": "neoPixel",
                  "args": {
                    "N": {
                      "t": "i",
                      "cat": "data",
                      "type": "reporter"
                    },
                    "R": {
                      "num": "0"
                    },
                    "G": {
                      "num": "0"
                    },
                    "B": {
                      "num": "255"
                    }
                  }
                },
                {
                  "use": "waitMs",
                  "args": {
                    "MS": {
                      "num": "100"
                    }
                  }
                },
                {
                  "t": "變數 [V] 改變 [N]",
                  "cat": "data",
                  "args": {
                    "V": {
                      "v": "i",
                      "menu": true
                    },
                    "N": {
                      "num": "1"
                    }
                  }
                }
              ]
            }
          ]
        }
      ],
      "explain": "燈條的 DIN 接腳位 7、5V 接 5V、GND 接 GND。要先建立變數「i」。"
    },
    {
      "title": "溫溼度看板",
      "intro": "LCD 顯示 DHT11 量到的溫度和濕度，超過 28 度時蜂鳴器嗶一聲。",
      "script": [
        {
          "use": "whenStart"
        },
        {
          "use": "lcdSetup",
          "args": {
            "ADDR": {
              "v": "0x27",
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
              "use": "lcdPrint",
              "args": {
                "ROW": {
                  "num": "1"
                },
                "COL": {
                  "num": "1"
                },
                "TEXT": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": "Temp: ",
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": {
                          "use": "dhtTemp",
                          "args": {
                            "PIN": {
                              "v": "4",
                              "menu": true
                            }
                          }
                        },
                        "B": " C  "
                      }
                    }
                  }
                }
              }
            },
            {
              "use": "lcdPrint",
              "args": {
                "ROW": {
                  "num": "2"
                },
                "COL": {
                  "num": "1"
                },
                "TEXT": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": "Humi: ",
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": {
                          "use": "dhtHum",
                          "args": {
                            "PIN": {
                              "v": "4",
                              "menu": true
                            }
                          }
                        },
                        "B": " %  "
                      }
                    }
                  }
                }
              }
            },
            {
              "t": "如果 [C] 那麼",
              "cat": "control",
              "type": "c",
              "args": {
                "C": {
                  "t": "[A] > [B]",
                  "cat": "operators",
                  "type": "boolean",
                  "args": {
                    "A": {
                      "use": "dhtTemp",
                      "args": {
                        "PIN": {
                          "v": "4",
                          "menu": true
                        }
                      }
                    },
                    "B": {
                      "num": "28"
                    }
                  }
                }
              },
              "body": [
                {
                  "use": "buzzerPlay",
                  "args": {
                    "PIN": {
                      "v": "8",
                      "menu": true
                    },
                    "FREQ": {
                      "num": "880"
                    },
                    "MS": {
                      "num": "200"
                    }
                  }
                }
              ]
            },
            {
              "use": "waitMs",
              "args": {
                "MS": {
                  "num": "2000"
                }
              }
            }
          ]
        }
      ],
      "explain": "DHT11 的 S 接 4；LCD 的 SDA 接 A4、SCL 接 A5；蜂鳴器接 8。文字後面多加的空白用來蓋掉上一次比較長的數字。LCD 沒有字時，把位址改成 0x3F。"
    }
  ],
  "faq": [
    {
      "q": "點了積木，Arduino 沒有反應？",
      "a": "硬體積木在 OSEP 裡不會動作，要按 [[upload]]（或面板的「燒錄」）把程式燒進 Arduino。燒進去的只有「當 Arduino 開機」下面的積木。"
    },
    {
      "q": "選擇連接埠的視窗裡沒有 Arduino？",
      "a": "- 換一條 USB 線（有些線只能充電，不能傳資料）\n- 相容板用 CH340 晶片時，Windows 可能要先安裝 CH340 驅動程式\n- 用電腦版的 Chrome 或 Edge"
    },
    {
      "q": "燒錄失敗，說連接埠被占用？",
      "a": "同一個連接埠一次只能給一個程式用。關掉 Arduino IDE、其他分頁的 OSEP，或程式碼面板的序列埠監看（燒錄時會自動中斷），再燒一次。"
    },
    {
      "q": "面板上有紅字、不能燒錄？",
      "a": "紅字是轉換不了的積木，點紅字會讓那塊積木發光。常見原因：用了 Arduino 不能執行的積木（說出、移動、清單…）、數字格子裡放了文字、LCD 文字有中文。"
    },
    {
      "q": "燒錄後 Arduino 還是原本的程式？",
      "a": "看程式碼面板的燒錄狀態是不是「燒錄完成」。如果是「找不到 Arduino 的燒錄程式」，按一下板子上的 RESET 再燒；確認板子是 Arduino Uno。"
    },
    {
      "q": "可以把程式碼拿到 Arduino IDE 用嗎？",
      "a": "可以，按面板的「下載 .ino」或「複製」。用到燈條、DHT11、LCD 時，先在程式庫管理員安裝 Adafruit NeoPixel、DHT sensor library、LiquidCrystal I2C。兩種燒法的結果一樣。"
    },
    {
      "q": "LCD 背光有亮，但沒有字？",
      "a": "用 [[lcdSetup]] 換成另一個位址（0x27、0x3F）；還是沒有字，轉背板上的藍色可變電阻調對比。"
    },
    {
      "q": "DHT11 讀到 NaN？",
      "a": "讀不到 DHT11：檢查 S 接的腳位和積木一樣、+ 接 5V、- 接 GND。DHT11 剛通電要等 1～2 秒才能讀。"
    },
    {
      "q": "在舊版找不到這個擴充功能？",
      "a": "目前只在 OSEP 新版。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-06",
      "text": "擴充功能建立（LED、按鈕、PWM、類比、伺服馬達、超音波、序列埠，程式碼面板、Web Serial 燒錄）"
    },
    {
      "date": "2026-12-06",
      "text": "加 RGB 燈（共陽極／共陰極）"
    },
    {
      "date": "2026-12-06",
      "text": "加蜂鳴器、WS2812 燈條、DHT11 溫溼度、I2C LCD；建立說明頁"
    },
    {
      "date": "2026-12-08",
      "text": "讀腳位的積木前面加「讀取」；按鈕的選項改成「按下是低電位／按下是高電位」；腳位改成下拉選單"
    }
  ]
});
