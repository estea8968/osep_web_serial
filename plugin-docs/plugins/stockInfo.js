/*
 * 台股資訊 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "stockInfo",
  "name": "台股資訊",
  "nameEn": "Taiwan Stock Info",
  "author": "TYiC",
  "updated": "2026-12-30",
  "tags": [
    "股票",
    "資料",
    "台灣"
  ],
  "needs": [
    "網路"
  ],
  "categories": [
    "data"
  ],
  "color": {
    "primary": "#2C5862",
    "secondary": "#2C5862",
    "tertiary": "#2C5862"
  },
  "card": "images/stockInfo/card.png",
  "icon": "images/stockInfo/small.png",
  "blockIcon": "",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_stockInfo",
  "tagline": "用股票代號查台灣上市、上櫃股票的名稱、開盤價、收盤價、成交股數等資訊。",
  "overview": "填入股票代號，就能查到台灣上市、上櫃股票的資訊，例如 2330 是台積電。資料來自作者整理的 Google 試算表，不是即時報價；資料是什麼時候的，選「更新時間」就看得到。\n\n### 使用方式\n選「上市」或「上櫃」、填股票代號、再選要看的欄位。\n\n### 舊專案要換積木\n2026-12-29 更新後，舊的「即時查詢…」積木換成了現在這一塊。以前存的專案如果用到舊積木，請刪掉，改放新的積木。\n\n> 股票資訊只適合用來練習讀資料，不要拿來當投資的依據。",
  "highlights": [],
  "groups": [
    {
      "name": "查詢股票",
      "intro": "",
      "blocks": [
        {
          "opcode": "stockData",
          "type": "reporter",
          "text": "查詢[option]股票代號[code]取得[field]",
          "textEn": "look up [option] stock code [code] to obtain [field]",
          "args": {
            "option": {
              "type": "menu",
              "options": [
                "上市",
                "上櫃"
              ],
              "value": "上市",
              "values": [
                "1",
                "2"
              ],
              "optionsEn": [
                "TSE",
                "OTC"
              ],
              "valueEn": "TSE",
              "acceptReporters": true,
              "desc": "上市或上櫃。選錯會查不到。"
            },
            "code": {
              "type": "string",
              "value": "2330",
              "desc": "股票代號，例如 2330。開頭的 0 少打也可以，50 會當成 0050。"
            },
            "field": {
              "type": "menu",
              "options": [
                "選擇欄位",
                "股票名稱",
                "開盤價",
                "最高價",
                "最低價",
                "收盤價",
                "漲跌",
                "成交股數",
                "成交金額",
                "成交筆數",
                "更新時間"
              ],
              "value": "選擇欄位",
              "values": [
                "選擇欄位",
                "股票名稱",
                "開盤價",
                "最高價",
                "最低價",
                "收盤價",
                "漲跌",
                "成交股數",
                "成交金額",
                "成交筆數",
                "更新時間"
              ],
              "optionsEn": [
                "select field",
                "stock name",
                "opening price",
                "highest price",
                "lowest price",
                "closing price",
                "change",
                "trading volume",
                "trading value",
                "number of transactions",
                "update time"
              ],
              "valueEn": "select field",
              "acceptReporters": true,
              "desc": "要看的欄位，要先選一個。"
            }
          },
          "summary": "查一檔股票的某一項資訊。",
          "detail": "可以選的欄位：股票名稱、開盤價、最高價、最低價、收盤價、漲跌、成交股數、成交金額、成交筆數、更新時間。\n\n同一檔股票 1 分鐘內再查，會直接用剛才查到的資料，不會重新連網。",
          "returns": "文字或數字。沒選欄位時回傳「請選擇欄位」；代號不對，或上市、上櫃選錯時回傳「找不到這檔股票」；連不到資料時回傳「無法取得股票資料」。",
          "tips": [
            "查詢要連網，會等一下才有結果。先查好放進變數，再拿來用。"
          ]
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "股票小幫手",
      "intro": "輸入代號，說出股票名稱和收盤價。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "t": "詢問 [Q] 並等待",
          "cat": "sensing",
          "args": {
            "Q": "想查哪一檔上市股票？請輸入代號"
          }
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": "查詢中…"
          }
        },
        {
          "t": "變數 [V] 設為 [N]",
          "cat": "data",
          "args": {
            "V": {
              "v": "名稱",
              "menu": true
            },
            "N": {
              "use": "stockData",
              "args": {
                "option": {
                  "v": "上市",
                  "menu": true
                },
                "code": {
                  "t": "詢問的答案",
                  "cat": "sensing",
                  "type": "reporter"
                },
                "field": {
                  "v": "股票名稱",
                  "menu": true
                }
              }
            }
          }
        },
        {
          "t": "變數 [V] 設為 [N]",
          "cat": "data",
          "args": {
            "V": {
              "v": "價格",
              "menu": true
            },
            "N": {
              "use": "stockData",
              "args": {
                "option": {
                  "v": "上市",
                  "menu": true
                },
                "code": {
                  "t": "詢問的答案",
                  "cat": "sensing",
                  "type": "reporter"
                },
                "field": {
                  "v": "收盤價",
                  "menu": true
                }
              }
            }
          }
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "args": {
                "A": {
                  "t": "名稱",
                  "cat": "data",
                  "type": "reporter"
                },
                "B": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "args": {
                    "A": " 收盤價 ",
                    "B": {
                      "t": "價格",
                      "cat": "data",
                      "type": "reporter"
                    }
                  },
                  "type": "reporter"
                }
              },
              "type": "reporter"
            }
          }
        }
      ],
      "explain": "試試看輸入 2330 或 0050。這個範例查的是上市股票，輸入上櫃股票的代號（例如 5483）會說「找不到這檔股票」，把兩塊查詢積木都改選「上櫃」就查得到。"
    }
  ],
  "faq": [
    {
      "q": "為什麼說「找不到這檔股票」？",
      "a": "先看上市、上櫃有沒有選對，再看代號有沒有打錯，代號裡不能有空格或中文。"
    },
    {
      "q": "為什麼價格和看盤軟體不一樣？",
      "a": "這裡查到的不是即時報價，是試算表上次更新時的資料。選「更新時間」可以看到是什麼時候更新的。"
    },
    {
      "q": "為什麼以前的專案不能用了？",
      "a": "2026-12-29 更新時換了新的積木，舊積木不會執行。請刪掉舊積木，改放「查詢…股票代號…取得…」。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-30",
      "text": "配合擴充功能更新：換成新的查詢積木，資料改由 Google 試算表提供；重寫說明和範例"
    },
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
