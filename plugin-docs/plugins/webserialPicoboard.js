/*
 * Picoboard 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "webserialPicoboard",
  "name": "Picoboard",
  "nameEn": "Picoboard",
  "author": "estea chen",
  "updated": "2026-12-20",
  "tags": [
    "硬體",
    "PicoBoard",
    "感測器"
  ],
  "needs": [
    "PicoBoard",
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
  "card": "images/webserialPicoboard/card.png",
  "icon": "images/webserialPicoboard/small.png",
  "blockIcon": "images/webserialPicoboard/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_webserialPicoboard",
  "tagline": "用 USB 連接 PicoBoard，直接使用板子上的滑桿、光線、聲音和按鈕。",
  "overview": "PicoBoard 是 Scratch 早期就有的感測板，滑桿、光線、聲音感測器和按鈕都做在板子上，**不用接線**就能玩。另外有 A～D 四個插孔，可以用鱷魚夾接其他電阻式的感測器。\n\n也可以用 Arduino 加上感測器自製相容的板子，燒錄 picoboard 韌體就能使用。\n\n### 第一次使用\n1. **燒錄韌體**：開發板要先燒錄 OSEP 的專用韌體，只要做一次。步驟看[硬體燒錄教學](https://sites.google.com/view/scratch-web-serial-api/%E7%A1%AC%E9%AB%94%E7%87%92%E9%8C%84/picoboard)\n2. 用 USB 傳輸線接上電腦（有些線只能充電，不能傳資料）\n3. 用 **Chrome 或 Edge** 打開 Scratch，加入擴充功能，在跳出的視窗選擇開發板\n\n> ! 同一時間只有一個程式能使用連接埠。連不上時，先關掉 Arduino IDE 的序列埠監控視窗，以及其他開著 Scratch 的分頁。",
  "highlights": [],
  "groups": [
    {
      "name": "感測器",
      "intro": "",
      "blocks": [
        {
          "opcode": "connect",
          "type": "command",
          "text": "連線到 PicoBoard",
          "textEn": "connect PicoBoard",
          "summary": "選擇連接埠，連線到開發板。",
          "detail": "瀏覽器會跳出視窗列出連接埠，選擇開發板（常見名稱有 USB Serial、CH340、CP210x），再按「連線」。",
          "tips": [
            "加入擴充功能時通常會自動詢問一次；拔掉 USB 之後，再用這塊積木重新連線。"
          ]
        },
        {
          "opcode": "current_sensor_value",
          "type": "reporter",
          "text": "讀取 [SENSOR]",
          "textEn": "read [SENSOR]",
          "args": {
            "SENSOR": {
              "type": "menu",
              "options": [
                "滑桿",
                "光線",
                "聲音",
                "按鈕",
                "A",
                "B",
                "C",
                "D"
              ],
              "value": "滑桿",
              "values": [
                "滑桿",
                "光線",
                "聲音",
                "按鈕",
                "A",
                "B",
                "C",
                "D"
              ],
              "optionsEn": [
                "Slider",
                "Light",
                "Sound",
                "Button",
                "A",
                "B",
                "C",
                "D"
              ],
              "valueEn": "Slider",
              "desc": "感測器；A～D 是外接的插孔。"
            }
          },
          "summary": "讀取一個感測器的數值。",
          "detail": "",
          "returns": "0 到 1023 的數字。"
        },
        {
          "opcode": "range_convert",
          "type": "reporter",
          "text": "轉換 [SENSOR] 的偵測值到 [RANGE1] 與 [RANGE2] 之間",
          "textEn": "convert [SENSOR] value to a range of [RANGE1] to [RANGE2]",
          "args": {
            "SENSOR": {
              "type": "menu",
              "value": "滑桿",
              "valueEn": "Slider",
              "dynamic": true,
              "desc": "感測器。"
            },
            "RANGE1": {
              "type": "number",
              "value": "-240",
              "desc": "新範圍的起點。"
            },
            "RANGE2": {
              "type": "number",
              "value": "240",
              "desc": "新範圍的終點。"
            }
          },
          "summary": "把感測器的數值換算成想要的範圍。",
          "detail": "換成 -240～240，就能直接拿來當角色的 x 座標。",
          "returns": "數字。"
        },
        {
          "opcode": "is_button_pressed",
          "type": "boolean",
          "text": "按鈕被按下？",
          "textEn": "Button pressed ?",
          "summary": "板子上的按鈕有沒有被按住。",
          "detail": "",
          "returns": "`true` 或 `false`。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "滑桿控制角色",
      "intro": "推動滑桿，角色左右移動。",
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
                  "use": "range_convert",
                  "args": {
                    "SENSOR": {
                      "v": "滑桿",
                      "menu": true
                    },
                    "RANGE1": "-240",
                    "RANGE2": "240"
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
      "explain": "換算好的數值可以直接放進「定位到」。"
    },
    {
      "title": "小夜燈",
      "intro": "用手遮住光線感測器，角色就說天黑了。",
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
                  "t": "[A] < [B]",
                  "cat": "operators",
                  "type": "boolean",
                  "args": {
                    "A": {
                      "use": "current_sensor_value",
                      "args": {
                        "SENSOR": {
                          "v": "光線",
                          "menu": true
                        }
                      }
                    },
                    "B": {
                      "num": "200"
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
                    "M": "天黑了，開燈！"
                  }
                }
              ],
              "else": [
                {
                  "t": "說出 [M]",
                  "cat": "looks",
                  "args": {
                    "M": "好亮"
                  }
                }
              ]
            }
          ]
        }
      ],
      "explain": "先看看平常和遮住時各是多少，再決定用 200 或其他數字。"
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
