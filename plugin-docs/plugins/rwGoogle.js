/*
 * Google 試算表 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "rwGoogle",
  "name": "Google 試算表",
  "nameEn": "Google Sheets",
  "author": "estea chen、TYiC",
  "updated": "2026-12-20",
  "tags": [
    "Google",
    "試算表",
    "資料",
    "表單"
  ],
  "needs": [
    "網路",
    "Google 試算表"
  ],
  "categories": [
    "data"
  ],
  "color": {
    "primary": "#08086E",
    "secondary": "#08086E",
    "tertiary": "#08086E"
  },
  "card": "images/rwGoogle/card.png",
  "icon": "images/rwGoogle/small.png",
  "blockIcon": "images/rwGoogle/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_rwgoogle",
  "tagline": "讀取、寫入 Google 試算表，查詢和篩選資料，也能把答案送到 Google 表單。",
  "overview": "把 Google 試算表當成 Scratch 的資料庫：題庫、排行榜、感測器紀錄都能放在上面。很多擴充功能（圖表、地圖、決策樹、文字分類…）也用它來讀資料。\n\n### 最常用：讀取試算表\n1. 試算表第 1 列寫欄位名稱，第 2 列開始放資料\n2. 按右上角「共用」，把一般存取權改成「**知道連結的任何人**」「檢視者」，複製連結\n3. [[googleJSON]] 貼上連結，再用 [[readFromJSON]] 取得資料\n\n### 三種寫法怎麼選\n| 做法 | 要準備什麼 | 適合 |\n|---|---|---|\n| 名稱有 `*` 的積木 | 試算表開放「編輯者」權限 | 最簡單 |\n| 部署網址的積木 | 自己寫好、部署 Apps Script | 會寫程式的人 |\n| Google 表單 | 表單 ID 和欄位 ID | 很多人同時送資料 |\n\n> ! 開放「知道連結的任何人可以編輯」後，拿到連結的人都能改內容。名稱有 `*` 的積木還會經過作者架設的 Google Apps Script。**不要放姓名、電話等個人資料。**",
  "highlights": [],
  "groups": [
    {
      "name": "讀取試算表",
      "intro": "只要有共用連結就能讀，最常用的一組。",
      "blocks": [
        {
          "opcode": "googleJSON",
          "type": "command",
          "text": "取得 Google 試算表共用連結 [url]",
          "textEn": "get data from Google Sheet URL [url]",
          "args": {
            "url": {
              "type": "string",
              "value": "https://docs.google.com/spreadsheets/d/KEY_ID/edit?usp=sharing",
              "desc": "試算表的共用連結，權限至少要是「檢視者」。"
            }
          },
          "summary": "用共用連結讀取整張試算表。",
          "detail": "",
          "tips": [
            "只讀第一個工作表。儲存格的文字裡不要有逗號或換行，否則欄位會錯開。"
          ]
        },
        {
          "opcode": "readFromJSON",
          "type": "reporter",
          "text": "讀取的 Google 資料",
          "textEn": "Google data",
          "args": {
            "id": {
              "type": "string",
              "value": "id",
              "desc": ""
            }
          },
          "summary": "讀到的全部資料（JSON 格式）。",
          "detail": "把它放進查詢、圖表、地圖等積木使用。",
          "returns": "JSON 文字；還沒讀取時是提示訊息。"
        },
        {
          "opcode": "getJsonAllNum",
          "type": "reporter",
          "text": "Google [variable]資料筆數",
          "textEn": "length of Google [variable] ",
          "args": {
            "variable": {
              "type": "string",
              "value": "資料",
              "valueEn": "data",
              "desc": "要查的資料，放 [[readFromJSON]]。"
            }
          },
          "summary": "資料有幾筆（不含欄位名稱那一列）。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "googlecolumnTEXT",
          "type": "reporter",
          "text": "Google [variable] 第 [n] 筆欄位名稱[column]的值 ",
          "textEn": "value of the column name [column] of item #[n] of Google [variable]",
          "args": {
            "variable": {
              "type": "string",
              "value": "資料",
              "valueEn": "data",
              "desc": "要查的資料，放 [[readFromJSON]]。"
            },
            "n": {
              "type": "number",
              "value": "1",
              "desc": "第幾筆，從 1 開始。"
            },
            "column": {
              "type": "string",
              "value": " ",
              "desc": "欄位名稱，要和試算表第 1 列完全一樣。"
            }
          },
          "summary": "取出第 n 筆資料某個欄位的值。",
          "detail": "",
          "returns": "那一格的內容。"
        }
      ]
    },
    {
      "name": "寫入試算表（部署網址）",
      "intro": "需要自己在試算表寫 Apps Script 並部署成網頁應用程式；積木會把「欄位=值」送到那個網址。",
      "blocks": [
        {
          "opcode": "readGoogleSheetURL",
          "type": "command",
          "text": "取得 Google 試算表部署網址[url]",
          "textEn": "obtain the deploy URL [url] of Google Sheet",
          "args": {
            "url": {
              "type": "string",
              "value": "https://script.google.com/macros/s/「key」/exec",
              "desc": "以 /exec 結尾的網頁應用程式網址。"
            }
          },
          "summary": "設定自己部署的 Apps Script 網址。",
          "detail": ""
        },
        {
          "opcode": "writeGoogleSheetCol",
          "type": "command",
          "text": "寫入試算表欄位名稱[column]值[value]",
          "textEn": "insert value [value] into the column name [column] of Google Sheet",
          "args": {
            "column": {
              "type": "string",
              "value": " ",
              "desc": "欄位名稱（Apps Script 收到的參數名稱）。"
            },
            "value": {
              "type": "string",
              "value": " ",
              "desc": "要寫入的值。"
            }
          },
          "summary": "準備一個要寫入的欄位和值。",
          "detail": "",
          "tips": [
            "只是先記下來，執行 [[sendGoogleSheet]] 才會送出。"
          ]
        },
        {
          "opcode": "sendGoogleSheet",
          "type": "command",
          "text": "送出 Google 試算表的資料",
          "textEn": "submit data to Google Sheet",
          "summary": "把準備好的欄位送到部署網址。",
          "detail": "",
          "tips": [
            "看不到有沒有成功，請打開試算表確認。"
          ]
        }
      ]
    },
    {
      "name": "讀寫試算表（分享網址）",
      "intro": "積木名稱前面有 `*`。試算表的共用權限要設成「知道連結的任何人」「**編輯者**」。先設定網址和工作表名稱，再讀或寫。",
      "blocks": [
        {
          "opcode": "readGoogleSheetURL_1",
          "type": "command",
          "text": "*取得 Google 試算表分享網址[url]",
          "textEn": "obtain the share URL [url] of Google Sheet",
          "args": {
            "url": {
              "type": "string",
              "value": "https://docs.google.com/spreadsheets/d/xxIDxx/edit?usp=sharing",
              "desc": "試算表的共用連結，權限要是「編輯者」。"
            }
          },
          "summary": "設定要讀寫的試算表。",
          "detail": ""
        },
        {
          "opcode": "readGoogleSheetTAG_1",
          "type": "command",
          "text": "*取得 Google 試算表的工作表名稱[tag]",
          "textEn": "obtain the worksheet name [tag] of Google Sheet",
          "args": {
            "tag": {
              "type": "string",
              "value": "工作表1",
              "desc": "左下角的工作表名稱，例如「工作表1」。"
            }
          },
          "summary": "設定要讀寫哪一個工作表。",
          "detail": ""
        },
        {
          "opcode": "writeGoogleSheetCol_1",
          "type": "command",
          "text": "*寫入欄位的值[value1][value2][value3]",
          "textEn": "Write Spreadsheet Values [value1][value2][value3]",
          "args": {
            "value1": {
              "type": "string",
              "value": " ",
              "desc": "第 1 格。"
            },
            "value2": {
              "type": "string",
              "value": " ",
              "desc": "第 2 格，不用就清空。"
            },
            "value3": {
              "type": "string",
              "value": " ",
              "desc": "第 3 格。"
            }
          },
          "summary": "準備要寫入的一列資料，一次最多三格。",
          "detail": "",
          "tips": [
            "超過三格就多放幾塊，會接在後面。內容裡不要有逗號。"
          ]
        },
        {
          "opcode": "readGoogleSheetCol_1",
          "type": "reporter",
          "text": "*儲存格欄[COL]列[ROW]的值",
          "textEn": "cell col [COL] row[ROW] value of Google Sheet",
          "args": {
            "COL": {
              "type": "number",
              "value": "2",
              "desc": "第幾欄，A 是 1、B 是 2。"
            },
            "ROW": {
              "type": "number",
              "value": "3",
              "desc": "第幾列。"
            }
          },
          "summary": "讀取一個儲存格。",
          "detail": "",
          "returns": "儲存格的內容。"
        },
        {
          "opcode": "readGoogleSheet_json",
          "type": "command",
          "text": "*讀取從[COL_b]欄[ROW_b]列 到[COL_e]欄[ROW_e]列的值到資料",
          "textEn": "read Google Sheet cell from col [COL_b] row[ROW_b] to col[COL_e] row[ROW_e] value to data ",
          "args": {
            "COL_b": {
              "type": "number",
              "value": "1",
              "desc": "起始欄。"
            },
            "ROW_b": {
              "type": "number",
              "value": "1",
              "desc": "起始列（欄位名稱那一列）。"
            },
            "COL_e": {
              "type": "number",
              "value": "3",
              "desc": "結束欄。"
            },
            "ROW_e": {
              "type": "number",
              "value": "4",
              "desc": "結束列。"
            }
          },
          "summary": "讀取一個範圍，放進 [[readFromJSON]]。",
          "detail": "範圍的第一列要是欄位名稱。",
          "tips": [
            "這塊積木不會等資料回來，後面請等 2～3 秒再用資料。"
          ]
        },
        {
          "opcode": "sendGoogleSheet_1",
          "type": "command",
          "text": "*送出資料到Google試算表",
          "textEn": "submit data to Google Sheet",
          "summary": "把準備好的資料加到工作表最後面一列。",
          "detail": "",
          "tips": [
            "連續送很多筆時，中間等 1～2 秒。"
          ]
        },
        {
          "opcode": "sendGoogleSheet_2",
          "type": "command",
          "text": "*寫入Google試算表,起始 欄[COL_b] 列[ROW_b]",
          "textEn": "col[COL_b] row[ROW_b] submit data to Google Sheet",
          "args": {
            "COL_b": {
              "type": "number",
              "value": "3",
              "desc": "起始欄。"
            },
            "ROW_b": {
              "type": "number",
              "value": "4",
              "desc": "起始列。"
            }
          },
          "summary": "把準備好的資料寫到指定的位置。",
          "detail": "從指定的那一格開始往右寫，原本的內容會被蓋掉。"
        },
        {
          "opcode": "clearworksheet",
          "type": "command",
          "text": "*清除工作表內容",
          "textEn": "*Clear worksheet data",
          "summary": "清空整個工作表。",
          "detail": "",
          "tips": [
            "內容會全部刪除。執行前先確認工作表名稱；誤刪時可以用試算表的「版本記錄」救回來。"
          ]
        }
      ]
    },
    {
      "name": "查詢資料",
      "intro": "在讀到的資料裡找東西，不會改到試算表。",
      "blocks": [
        {
          "opcode": "useTextSearchGetData2",
          "type": "reporter",
          "text": "查詢資料[data]中欄位[column]包含特定值[value]的所有資料",
          "textEn": "Retrieve all data in the data [data] where the field [column] contains the value [value]",
          "args": {
            "data": {
              "type": "string",
              "value": "資料",
              "valueEn": "data",
              "desc": "要查的資料，放 [[readFromJSON]]。"
            },
            "column": {
              "type": "string",
              "value": "欄位名稱",
              "valueEn": "column name",
              "desc": "要找的欄位。"
            },
            "value": {
              "type": "string",
              "value": "值",
              "valueEn": "value",
              "desc": "要找的文字，部分符合就算。"
            }
          },
          "summary": "找出某個欄位包含某些文字的所有資料。",
          "detail": "",
          "returns": "符合的資料（JSON），可以再放進其他查詢或圖表積木。"
        },
        {
          "opcode": "queryTheNumber",
          "type": "reporter",
          "text": "查詢資料[data]中欄位[field]的資料值[data2]在第幾筆",
          "textEn": "Query data [data] column [field] data value [data2] in which number",
          "args": {
            "data": {
              "type": "string",
              "value": "資料",
              "desc": "要查的資料，放 [[readFromJSON]]。"
            },
            "field": {
              "type": "number",
              "value": "欄位",
              "desc": "要找的欄位。"
            },
            "data2": {
              "type": "string",
              "value": "資料值",
              "desc": "要找的值，要完全一樣。"
            }
          },
          "summary": "某個值在第幾筆。",
          "detail": "",
          "returns": "第幾筆（第一個符合的）；找不到是 0。"
        },
        {
          "opcode": "useTextSearchGetData",
          "type": "reporter",
          "text": "查詢資料[data]的欄位[column]若包含[value]的值，取得欄位[column2]的值",
          "textEn": "in JSON data [data] get all the values of the column [column2], when the column [column] of contains value [value] ",
          "args": {
            "data": {
              "type": "string",
              "value": "資料",
              "valueEn": "data",
              "desc": "要查的資料，放 [[readFromJSON]]。"
            },
            "column": {
              "type": "string",
              "value": "欄位名稱",
              "valueEn": "column name",
              "desc": "要找的欄位。"
            },
            "value": {
              "type": "string",
              "value": "文字",
              "valueEn": "text",
              "desc": "要找的文字。"
            },
            "column2": {
              "type": "string",
              "value": "欄位名稱",
              "valueEn": "column name",
              "desc": "要取出的欄位。"
            }
          },
          "summary": "找到包含某些文字的資料，取出另一個欄位的值。",
          "detail": "例如：姓名包含「小明」的，取出「分數」。",
          "returns": "值；有好幾筆時用逗號隔開。"
        },
        {
          "opcode": "useNumberCompareGetData",
          "type": "reporter",
          "text": "查詢資料[data]的欄位[column]數值是否[symbol][number]，取得欄位[column2]的值",
          "textEn": "in JSON data [data] get all the values of the column [column2], when the column [column] [symbol] [number]",
          "args": {
            "data": {
              "type": "string",
              "value": "資料",
              "valueEn": "data",
              "desc": "要查的資料，放 [[readFromJSON]]。"
            },
            "column": {
              "type": "string",
              "value": "欄位名稱",
              "valueEn": "column name",
              "desc": "要比較的欄位。"
            },
            "symbol": {
              "type": "menu",
              "options": [
                ">",
                ">=",
                "!=",
                "=",
                "<=",
                "<"
              ],
              "value": ">",
              "values": [
                ">",
                ">=",
                "!=",
                "=",
                "<=",
                "<"
              ],
              "optionsEn": [
                ">",
                ">=",
                "!=",
                "=",
                "<=",
                "<"
              ],
              "acceptReporters": true,
              "desc": "比較方式。"
            },
            "number": {
              "type": "number",
              "value": "數值",
              "valueEn": "number",
              "desc": "要比較的數字。"
            },
            "column2": {
              "type": "string",
              "value": "欄位名稱",
              "valueEn": "column name",
              "desc": "要取出的欄位。"
            }
          },
          "summary": "找到數字符合條件的資料，取出另一個欄位的值。",
          "detail": "例如：分數 > 80 的，取出「姓名」。",
          "returns": "值；有好幾筆時用逗號隔開。",
          "tips": [
            "比較的數字只看整數部分。"
          ]
        },
        {
          "opcode": "selectData",
          "type": "reporter",
          "text": "查詢資料[data]篩選欄位[field]是否[symbol]數值[value]",
          "textEn": "Query data [data] Filter field [field] whether [symbol] value [value]",
          "args": {
            "data": {
              "type": "string",
              "value": "資料",
              "desc": "要查的資料，放 [[readFromJSON]]。"
            },
            "field": {
              "type": "string",
              "value": "欄位",
              "desc": "要比較的欄位。"
            },
            "symbol": {
              "type": "menu",
              "options": [
                ">",
                ">=",
                "!=",
                "=",
                "<=",
                "<"
              ],
              "value": "=",
              "values": [
                ">",
                ">=",
                "!=",
                "=",
                "<=",
                "<"
              ],
              "optionsEn": [
                ">",
                ">=",
                "!=",
                "=",
                "<=",
                "<"
              ],
              "acceptReporters": true,
              "desc": "比較方式，`=` 最常用。"
            },
            "value": {
              "type": "string",
              "value": "數值",
              "desc": "要比較的值。"
            }
          },
          "summary": "留下某個欄位符合條件的資料。",
          "detail": "",
          "returns": "符合的資料（JSON）。",
          "tips": [
            "試算表讀來的是文字，大於、小於會一個字一個字比，`9` 會比 `70` 大。位數不同的數字，改用 [[useNumberCompareGetData]]。"
          ]
        }
      ]
    },
    {
      "name": "送出 Google 表單（一塊完成）",
      "intro": "",
      "blocks": [
        {
          "opcode": "writeGoogleForm",
          "type": "command",
          "text": "Google 表單ID [googleID] 欄位1 ID [column1_name] 欄位1值 [column1_value]，欄位2 ID [column2_name] 欄位2值 [column2_value]，欄位3 ID [column3_name] 欄位3值 [column3_value]",
          "textEn": "Google Form ID [googleID] Col1 ID [column1_name] Col1 value [column1_value], Col2 ID [column2_name] Col2 value [column2_value], Col3 ID [column3_name] Col3 value [column3_value] ",
          "args": {
            "googleID": {
              "type": "string",
              "value": " ",
              "desc": "表單 ID：表單網址 /d/e/ 和 /viewform 之間的文字。"
            },
            "column1_name": {
              "type": "string",
              "value": "entry.*",
              "desc": "欄位 ID，格式是 entry.數字。"
            },
            "column1_value": {
              "type": "string",
              "value": " ",
              "desc": "第 1 個答案。"
            },
            "column2_name": {
              "type": "string",
              "value": "entry.*",
              "desc": "第 2 個欄位 ID。"
            },
            "column2_value": {
              "type": "string",
              "value": " ",
              "desc": "第 2 個答案。"
            },
            "column3_name": {
              "type": "string",
              "value": "entry.*",
              "desc": "第 3 個欄位 ID。"
            },
            "column3_value": {
              "type": "string",
              "value": " ",
              "desc": "第 3 個答案。"
            }
          },
          "summary": "把最多三個答案送到 Google 表單。",
          "detail": "",
          "tips": [
            "執行完請到表單的「回覆」確認有沒有收到。"
          ]
        }
      ]
    },
    {
      "name": "送出 Google 表單（分開設定）",
      "intro": "欄位超過 3 個時用這一組。",
      "blocks": [
        {
          "opcode": "readGoogleFormID",
          "type": "command",
          "text": "取得 Google 表單 ID[ID]",
          "textEn": "obtain the ID[ID] of Google Form",
          "args": {
            "ID": {
              "type": "string",
              "value": "Google Form ID",
              "desc": "表單 ID：表單網址 /d/e/ 和 /viewform 之間的文字。"
            }
          },
          "summary": "設定要送到哪一個 Google 表單。",
          "detail": ""
        },
        {
          "opcode": "writeGoogleFormCol",
          "type": "command",
          "text": "寫入 Google 表單欄位 ID[column]值[value]",
          "textEn": "insert the value [value] into the column ID [column] of Google Form",
          "args": {
            "column": {
              "type": "string",
              "value": "entry.*",
              "desc": "欄位 ID，格式是 entry.數字。"
            },
            "value": {
              "type": "string",
              "value": " ",
              "desc": "答案。"
            }
          },
          "summary": "準備一個欄位的答案。",
          "detail": "欄位 ID 的找法：表單編輯頁右上角選單 →「取得預先填入的連結」，隨便填答案後複製連結，裡面的 entry.數字 就是欄位 ID。"
        },
        {
          "opcode": "sendGoogleForm",
          "type": "command",
          "text": "送出 Google 表單的資料",
          "textEn": "submit data to Google Form",
          "summary": "把準備好的答案送出。",
          "detail": "",
          "tips": [
            "送出後準備好的答案會清空。"
          ]
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "讀試算表、說出每一筆",
      "intro": "讀取範例試算表，逐筆說出姓名和身高。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "googleJSON",
          "args": {
            "url": "https://docs.google.com/spreadsheets/d/1TbgXWfonTP6TDh3sQW-RCwvXab9Vznnj6fkV_XNAOu0/edit?usp=sharing"
          }
        },
        {
          "t": "變數 [V] 設為 [N]",
          "cat": "data",
          "args": {
            "V": {
              "v": "n",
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
          "args": {
            "N": {
              "num": "5"
            }
          },
          "type": "c",
          "body": [
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "args": {
                    "A": {
                      "use": "googlecolumnTEXT",
                      "args": {
                        "variable": {
                          "use": "readFromJSON"
                        },
                        "n": {
                          "t": "n",
                          "cat": "data",
                          "type": "reporter"
                        },
                        "column": "姓名"
                      }
                    },
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "args": {
                        "A": "：",
                        "B": {
                          "t": "字串組合 [A] [B]",
                          "cat": "operators",
                          "args": {
                            "A": {
                              "use": "googlecolumnTEXT",
                              "args": {
                                "variable": {
                                  "use": "readFromJSON"
                                },
                                "n": {
                                  "t": "n",
                                  "cat": "data",
                                  "type": "reporter"
                                },
                                "column": "身高(公分)"
                              }
                            },
                            "B": " 公分"
                          },
                          "type": "reporter"
                        }
                      },
                      "type": "reporter"
                    }
                  },
                  "type": "reporter"
                },
                "S": {
                  "num": "1.5"
                }
              }
            },
            {
              "t": "變數 [V] 改變 [N]",
              "cat": "data",
              "args": {
                "V": {
                  "v": "n",
                  "menu": true
                },
                "N": {
                  "num": "1"
                }
              }
            }
          ]
        }
      ],
      "explain": "欄位名稱要和試算表第 1 列一模一樣，包括括號。"
    },
    {
      "title": "成績查詢",
      "intro": "不用試算表：資料先寫在變數裡，查出某個人的分數和及格名單。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "t": "變數 [V] 設為 [N]",
          "cat": "data",
          "args": {
            "V": {
              "v": "成績",
              "menu": true
            },
            "N": "[{\"姓名\":\"小明\",\"科目\":\"數學\",\"分數\":\"85\"},{\"姓名\":\"小美\",\"科目\":\"數學\",\"分數\":\"92\"},{\"姓名\":\"小華\",\"科目\":\"國文\",\"分數\":\"78\"},{\"姓名\":\"小玉\",\"科目\":\"國文\",\"分數\":\"88\"}]"
          }
        },
        {
          "t": "詢問 [Q] 並等待",
          "cat": "sensing",
          "args": {
            "Q": "要查誰的分數？"
          }
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "use": "useTextSearchGetData",
              "args": {
                "data": {
                  "t": "成績",
                  "cat": "data",
                  "type": "reporter"
                },
                "column": "姓名",
                "value": {
                  "t": "詢問的答案",
                  "cat": "sensing",
                  "type": "reporter"
                },
                "column2": "分數"
              }
            },
            "S": {
              "num": "3"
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
                "A": "80 分以上：",
                "B": {
                  "use": "useNumberCompareGetData",
                  "args": {
                    "data": {
                      "t": "成績",
                      "cat": "data",
                      "type": "reporter"
                    },
                    "column": "分數",
                    "symbol": {
                      "v": ">=",
                      "menu": true
                    },
                    "number": "80",
                    "column2": "姓名"
                  }
                }
              },
              "type": "reporter"
            }
          }
        }
      ],
      "explain": "把變數換成「讀取的 Google 資料」，就能查自己的試算表。"
    },
    {
      "title": "簡易排行榜",
      "intro": "把名字和分數加到試算表最後一列。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "readGoogleSheetURL_1",
          "args": {
            "url": "貼上你的試算表共用連結"
          }
        },
        {
          "use": "readGoogleSheetTAG_1",
          "args": {
            "tag": "工作表1"
          }
        },
        {
          "t": "詢問 [Q] 並等待",
          "cat": "sensing",
          "args": {
            "Q": "請輸入暱稱"
          }
        },
        {
          "use": "writeGoogleSheetCol_1",
          "args": {
            "value1": {
              "t": "詢問的答案",
              "cat": "sensing",
              "type": "reporter"
            },
            "value2": {
              "t": "分數",
              "cat": "data",
              "type": "reporter"
            },
            "value3": ""
          }
        },
        {
          "use": "sendGoogleSheet_1"
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": "已送出！"
          }
        }
      ],
      "explain": "先換成自己的試算表連結，共用權限設成「編輯者」。請用暱稱，不要用真實姓名。"
    }
  ],
  "faq": [
    {
      "q": "讀到的是空的或出現錯誤？",
      "a": "先確認共用權限是「知道連結的任何人」。學校帳號可能限制只有校內能看，改用個人帳號建立試算表。"
    },
    {
      "q": "試算表改了，讀到的還是舊資料？",
      "a": "Google 需要一點時間更新，等一下再重新執行 [[googleJSON]]。"
    },
    {
      "q": "要讀第二個工作表怎麼辦？",
      "a": "[[googleJSON]] 只讀第一個工作表。用分享網址那一組：設定工作表名稱，再用 [[readGoogleSheet_json]]。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
