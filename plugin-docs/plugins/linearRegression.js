/*
 * 線性迴歸 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "linearRegression",
  "name": "線性迴歸",
  "nameEn": "Linear Regression",
  "author": "Andrew Yang",
  "updated": "2026-12-20",
  "tags": [
    "資料",
    "預測",
    "機器學習",
    "數學",
    "離線"
  ],
  "needs": [],
  "categories": [
    "ml"
  ],
  "color": {
    "primary": "#7B4FD6",
    "secondary": "#6A3FC8",
    "tertiary": "#4E2C99"
  },
  "card": "images/linearRegression/card.png",
  "icon": "images/linearRegression/small.svg",
  "blockIcon": "images/linearRegression/block-icon.svg",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_linearRegression",
  "tagline": "用一個數值預測另一個數值，例如用身高預測跑步時間。畫出散布圖和迴歸線，再用相關係數和誤差看預測準不準。",
  "overview": "線性迴歸是在一堆資料點中間，找出一條**最貼近所有點的直線**，再用這條直線預測。例如先記下 10 位同學的身高和跑步時間，就能用新同學的身高估計跑步時間。\n\n- **自變數（x）**：用來預測的數值，例如身高\n- **依變數（y）**：想要預測的數值，例如跑步時間\n\n### 步驟\n1. **載入資料**：用 [[openSample]] 先看範例內容，[[useSample]] 載入範例，或用 [[setData]] 讀入自己的 Google 試算表\n2. **選欄位**：用 [[setX]] 和 [[setY]] 決定用哪一欄預測哪一欄\n3. **看資料**：[[showPlot]] 畫出散布圖，先看看點的分布像不像一條直線\n4. **訓練**：[[train]] 算出迴歸線。載入資料或改欄位後，都要執行這塊\n5. **預測**：[[predict]] 用迴歸線算出預測值\n6. **檢查**：[[correlationText]] 看兩個數值的關係有多強，[[meanError]] 看平均差多少\n\n### 迴歸線公式\n**依變數 ＝ 斜率 × 自變數 ＋ 截距**\n\n範例資料算出來是「1600公尺跑步時間 = −0.0712 × 身高 + 19.81」。身高 170 公分時，−0.0712 × 170 ＋ 19.81 ＝ 7.706，所以預測值是 7.71 分鐘。\n\n### 誤差\n**誤差 ＝ 實際值 − 預測值**。點在迴歸線上方，誤差是正的；在下方，誤差是負的。\n\n迴歸線是用「最小平方法」找的：把每一筆的誤差平方後加起來，總和最小的那條直線就是迴歸線。\n\n### 範例資料\n10 位學生的姓名、身高、體重、1600 公尺跑步時間。這是擴充功能**自己編的**資料，不是真實的測量結果。\n\n| 自變數 → 依變數 | 迴歸線 | 相關係數 | 相關程度 | 平均誤差 |\n|---|---|---|---|---|\n| 身高 → 跑步時間 | −0.0712 × 身高 + 19.81 | −0.64 | 中度負相關 | 0.63 |\n| 身高 → 體重 | 0.5289 × 身高 − 33.9 | 0.62 | 中度正相關 | 5.13 |\n| 體重 → 跑步時間 | −0.0267 × 體重 + 9.54 | −0.2 | 低度負相關 | 0.78 |\n\n> 這個擴充功能只在 OSEP **新版**。舊版還沒有。\n\n> ! 有相關不代表有因果。身高和跑步時間有關，不能說「長高就會跑得快」。\n\n擴充功能作者：Andrew Yang。",
  "highlights": [],
  "groups": [
    {
      "name": "載入與設定",
      "intro": "先準備好資料，再決定用哪一欄（自變數）預測哪一欄（依變數）。",
      "blocks": [
        {
          "opcode": "openSample",
          "type": "command",
          "text": "開啟範例資料 [SAMPLE]",
          "textEn": "open sample data [SAMPLE]",
          "args": {
            "SAMPLE": {
              "type": "menu",
              "options": [
                "身高、體重、跑步時間"
              ],
              "value": "身高、體重、跑步時間",
              "values": [
                "run"
              ],
              "optionsEn": [
                "height, weight, run time"
              ],
              "valueEn": "height, weight, run time",
              "desc": "要看哪一份範例。"
            }
          },
          "summary": "在新分頁開啟範例資料的 Google 試算表。",
          "detail": "先看看範例裡有哪些資料。想改成自己的資料時，在試算表選「檔案 → 建立副本」，再用 [[setData]] 讀入。\n\n這塊只會開啟試算表，不會載入資料，也不會改變目前的設定。",
          "tips": "如果瀏覽器擋住新分頁，畫面上方會出現可以點的連結。"
        },
        {
          "opcode": "useSample",
          "type": "command",
          "text": "載入範例 [SAMPLE]",
          "textEn": "load sample [SAMPLE]",
          "args": {
            "SAMPLE": {
              "type": "menu",
              "options": [
                "身高、體重、跑步時間"
              ],
              "value": "身高、體重、跑步時間",
              "values": [
                "run"
              ],
              "optionsEn": [
                "height, weight, run time"
              ],
              "valueEn": "height, weight, run time",
              "desc": "要載入哪一份範例。"
            }
          },
          "summary": "載入內建的範例資料。",
          "detail": "載入 10 位學生的身高、體重和跑步時間，並把自變數設為「身高(公分)」、依變數設為「1600公尺跑步時間(分)」。原本的資料會被換掉。\n\n載入後 [[getStatus]] 是「已載入 10 筆，尚未訓練」，接著要執行 [[train]]。",
          "tips": "欄位名稱會跟著介面語言改變。在英文介面，欄位叫「Height (cm)」等。",
          "example": [
            {
              "t": "當 🏁 被點擊",
              "cat": "events",
              "type": "hat"
            },
            {
              "use": "useSample",
              "args": {
                "SAMPLE": {
                  "v": "身高、體重、跑步時間",
                  "menu": true
                }
              }
            },
            {
              "use": "train"
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "use": "formula"
                },
                "S": {
                  "num": "3"
                }
              }
            }
          ]
        },
        {
          "opcode": "setData",
          "type": "command",
          "text": "從 Google 資料 [DATA] 讀入訓練資料",
          "textEn": "load training data from Google data [DATA]",
          "args": {
            "DATA": {
              "type": "string",
              "value": " ",
              "desc": "試算表共用連結、「讀取的 Google 資料」積木，或 CSV 文字。"
            }
          },
          "summary": "讀入自己的資料。",
          "detail": "第一列是欄位名稱，下面每一列是一筆資料：\n\n| 姓名 | 身高(公分) | 1600公尺跑步時間(分) |\n|---|---|---|\n| 小安 | 150 | 9.6 |\n| 小博 | 155 | 7.9 |\n\n「Google 資料」可以放三種東西：\n\n- **試算表的共用連結**：直接貼上就可以\n- Google 試算表擴充功能的「讀取的 Google 資料」積木\n- CSV 文字\n\n資料至少要有 2 個數字欄位。文字欄位（例如姓名）可以留著，滑鼠移到散布圖的點上會顯示。",
          "tips": "試算表的共用設定要改成「知道連結的任何人都能檢視」。沒有設定欄位時，會自動用第一個數字欄位當自變數、第二個當依變數。",
          "example": [
            {
              "t": "當 🏁 被點擊",
              "cat": "events",
              "type": "hat"
            },
            {
              "use": "setData",
              "args": {
                "DATA": "https://docs.google.com/spreadsheets/d/1TbgXWfonTP6TDh3sQW-RCwvXab9Vznnj6fkV_XNAOu0/edit?usp=sharing"
              }
            },
            {
              "use": "train"
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "use": "getStatus"
                },
                "S": {
                  "num": "3"
                }
              }
            }
          ]
        },
        {
          "opcode": "setX",
          "type": "command",
          "text": "設定自變數為 [COL]",
          "textEn": "set independent variable to [COL]",
          "args": {
            "COL": {
              "type": "menu",
              "value": "身高(公分)",
              "valueEn": "Height (cm)",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "欄位名稱。也可以放變數。"
            }
          },
          "summary": "選擇用哪一欄來預測（x）。",
          "detail": "選單只會列出**數字欄位**，像姓名這種文字欄位不會出現。還沒載入資料時，先列出範例資料的欄位。",
          "tips": "訓練後才改欄位，要再執行一次 [[train]]，不然其他積木會說「設定已改變，請重新訓練模型」。"
        },
        {
          "opcode": "setY",
          "type": "command",
          "text": "設定依變數為 [COL]",
          "textEn": "set dependent variable to [COL]",
          "args": {
            "COL": {
              "type": "menu",
              "value": "1600公尺跑步時間(分)",
              "valueEn": "1600 m run time (min)",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "欄位名稱。也可以放變數。"
            }
          },
          "summary": "選擇要預測哪一欄（y）。",
          "detail": "不能和自變數同一欄，否則 [[getStatus]] 會是「自變數和依變數要選不同的欄位」。",
          "tips": "把自變數和依變數對調，迴歸線會不一樣，但相關係數相同。"
        },
        {
          "opcode": "rowCount",
          "type": "reporter",
          "text": "資料筆數",
          "textEn": "number of rows",
          "summary": "目前有幾筆資料。",
          "detail": "包含訓練時略過的資料（不是數字的那幾筆）。適合搭配「重複 [ ] 次」，一筆一筆檢查。",
          "returns": "數字；沒有資料時是 0。"
        }
      ]
    },
    {
      "name": "看資料",
      "intro": "把資料畫成散布圖，用眼睛看看兩個數值有沒有關係。",
      "blocks": [
        {
          "opcode": "showPlot",
          "type": "command",
          "text": "顯示散布圖",
          "textEn": "show scatter plot",
          "summary": "在新視窗顯示散布圖。",
          "detail": "每一筆資料是圖上的一個點，橫軸是自變數、縱軸是依變數。\n\n- 還沒訓練：只有點\n- 訓練後：加上迴歸線，下面列出公式、相關係數、平均誤差\n- [[showErrorLines]] 開啟後：畫出每個點到迴歸線的距離\n- [[setMyLine]] 設定後：用綠色虛線畫出自己的直線\n\n滑鼠移到點上，會顯示第幾筆、姓名、數值、預測值和誤差。視窗最下面有資料表，略過的資料是灰色。",
          "tips": "視窗開著時，重新訓練或改設定，圖會自動更新。如果瀏覽器擋住新視窗，會改在 OSEP 頁面上顯示。",
          "example": [
            {
              "t": "當 🏁 被點擊",
              "cat": "events",
              "type": "hat"
            },
            {
              "use": "useSample",
              "args": {
                "SAMPLE": {
                  "v": "身高、體重、跑步時間",
                  "menu": true
                }
              }
            },
            {
              "use": "train"
            },
            {
              "use": "showPlot"
            }
          ]
        },
        {
          "opcode": "closePlot",
          "type": "command",
          "text": "關閉散布圖",
          "textEn": "close scatter plot",
          "summary": "關閉散布圖。",
          "detail": "新視窗和頁面上的散布圖都會關掉。"
        }
      ]
    },
    {
      "name": "訓練與預測",
      "intro": "算出迴歸線，再用它預測新的數值。",
      "blocks": [
        {
          "opcode": "train",
          "type": "command",
          "text": "訓練模型",
          "textEn": "train model",
          "summary": "用目前的資料算出迴歸線。",
          "detail": "用「最小平方法」找出誤差平方和最小的直線。完成後 [[getStatus]] 是「已訓練：10 筆，自變數 = 身高，依變數 = 1600公尺跑步時間」（範例資料）。\n\n自變數或依變數不是數字的資料會略過，狀態會說略過了哪幾筆。",
          "tips": "載入資料後不會自動訓練。載入新資料或改欄位後，都要再執行一次。至少要有 2 筆資料，而且自變數的值不能全部一樣。"
        },
        {
          "opcode": "predict",
          "type": "reporter",
          "text": "[X] 的預測值",
          "textEn": "predicted value for [X]",
          "args": {
            "X": {
              "type": "number",
              "value": "170",
              "desc": "自變數的值，例如身高 170。"
            }
          },
          "summary": "用迴歸線算出預測值。",
          "detail": "把數字代入迴歸線公式：斜率 × 數字 ＋ 截距。範例資料（用身高預測跑步時間）：\n\n| 身高 | 預測值（分鐘） |\n|---|---|\n| 150 | 9.13 |\n| 160 | 8.42 |\n| 170 | 7.71 |\n| 180 | 7 |",
          "returns": "數字，到小數第 2 位。還不能算時，回傳提示文字，例如「請先訓練模型」。",
          "tips": "數字離原本的資料太遠時，預測就不可靠。範例的身高在 150 到 178 公分之間，如果問 300 公分，會得到 −1.54 分鐘，不合理。",
          "example": [
            {
              "t": "當 🏁 被點擊",
              "cat": "events",
              "type": "hat"
            },
            {
              "use": "useSample",
              "args": {
                "SAMPLE": {
                  "v": "身高、體重、跑步時間",
                  "menu": true
                }
              }
            },
            {
              "use": "train"
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "use": "predict",
                  "args": {
                    "X": {
                      "num": "170"
                    }
                  }
                },
                "S": {
                  "num": "2"
                }
              }
            }
          ]
        },
        {
          "opcode": "formula",
          "type": "reporter",
          "text": "迴歸線公式",
          "textEn": "regression line formula",
          "summary": "迴歸線的公式。",
          "detail": "斜率顯示到小數第 4 位，截距到第 2 位。欄位名稱最後的單位（例如「(公分)」）會省略。",
          "returns": "文字，例如「1600公尺跑步時間 = −0.0712 × 身高 + 19.81」。還不能算時，回傳提示文字，例如「請先訓練模型」。",
          "tips": "照公式手算，結果會很接近 [[predict]]，但可能差 0.01 左右，因為積木內部用的是沒有四捨五入的數字。"
        },
        {
          "opcode": "slope",
          "type": "reporter",
          "text": "斜率",
          "textEn": "slope",
          "summary": "迴歸線的斜率。",
          "detail": "自變數每增加 1，預測值會改變多少。範例的斜率是 −0.0712：身高每多 1 公分，預測的跑步時間少 0.0712 分鐘（大約 4 秒）。\n\n- 正的：自變數越大，預測值越大（線往右上）\n- 負的：自變數越大，預測值越小（線往右下）",
          "returns": "數字，到小數第 4 位。還不能算時，回傳提示文字，例如「請先訓練模型」。"
        },
        {
          "opcode": "intercept",
          "type": "reporter",
          "text": "截距",
          "textEn": "intercept",
          "summary": "迴歸線的截距。",
          "detail": "自變數是 0 時的預測值，範例是 19.81。\n\n它不一定有實際意義，像身高 0 公分就不可能。它的作用是決定直線的高低。",
          "returns": "數字，到小數第 2 位。還不能算時，回傳提示文字，例如「請先訓練模型」。"
        }
      ]
    },
    {
      "name": "相關程度",
      "intro": "兩個數值的關係有多強、是一起變大還是一大一小。",
      "blocks": [
        {
          "opcode": "correlation",
          "type": "reporter",
          "text": "相關係數",
          "textEn": "correlation coefficient",
          "summary": "兩個數值的相關係數（r）。",
          "detail": "- 接近 1：一個變大，另一個也變大\n- 接近 −1：一個變大，另一個變小\n- 接近 0：看不出直線關係\n\n離 0 越遠，點越靠近迴歸線。範例的身高和跑步時間是 −0.64。",
          "returns": "−1 到 1 的數字，到小數第 2 位。還不能算時，回傳提示文字，例如「請先訓練模型」。",
          "tips": "依變數的值全部一樣時無法計算，會回傳「依變數的值都一樣，無法計算相關係數」。"
        },
        {
          "opcode": "correlationText",
          "type": "reporter",
          "text": "相關程度",
          "textEn": "strength of correlation",
          "summary": "用文字說明相關程度。",
          "detail": "依相關係數分成幾種：\n\n| 相關係數（不看正負號） | 相關程度 |\n|---|---|\n| 0.7 以上 | 高度 |\n| 0.3 以上，不到 0.7 | 中度 |\n| 0.1 以上，不到 0.3 | 低度 |\n| 不到 0.1 | 幾乎沒有相關 |\n\n正的是「正相關」，負的是「負相關」。",
          "returns": "文字，例如「中度負相關」。還不能算時，回傳提示文字，例如「請先訓練模型」。",
          "tips": "相關程度強，不代表一個是另一個的原因。",
          "example": [
            {
              "t": "當 🏁 被點擊",
              "cat": "events",
              "type": "hat"
            },
            {
              "use": "useSample",
              "args": {
                "SAMPLE": {
                  "v": "身高、體重、跑步時間",
                  "menu": true
                }
              }
            },
            {
              "use": "train"
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "use": "correlationText"
                },
                "S": {
                  "num": "2"
                }
              }
            }
          ]
        }
      ]
    },
    {
      "name": "誰上線？誰離線？",
      "intro": "一筆一筆看：實際值和預測值差多少，在迴歸線的上方還是下方。",
      "blocks": [
        {
          "opcode": "rowPredict",
          "type": "reporter",
          "text": "第 [N] 筆的預測值",
          "textEn": "predicted value of row [N]",
          "args": {
            "N": {
              "type": "number",
              "value": "1",
              "desc": "第幾筆。欄位名稱下面的第一列是第 1 筆。"
            }
          },
          "summary": "某一筆資料的預測值。",
          "detail": "用那一筆的自變數算出來的預測值。範例第 1 筆是小安（150 公分），預測值 9.13，實際是 9.6。",
          "returns": "數字，到小數第 2 位。沒有這一筆、這一筆被略過，或還沒訓練時，回傳提示文字。"
        },
        {
          "opcode": "rowError",
          "type": "reporter",
          "text": "第 [N] 筆的誤差",
          "textEn": "error of row [N]",
          "args": {
            "N": {
              "type": "number",
              "value": "1",
              "desc": "第幾筆。"
            }
          },
          "summary": "某一筆資料的誤差。",
          "detail": "誤差 ＝ 實際值 − 預測值。範例資料的前 4 筆：\n\n| 第幾筆 | 實際值 | 預測值 | 誤差 |\n|---|---|---|---|\n| 1 小安 | 9.6 | 9.13 | 0.47 |\n| 2 小博 | 7.9 | 8.78 | −0.88 |\n| 3 小晴 | 8.4 | 8.56 | −0.16 |\n| 4 小德 | 9.3 | 8.42 | 0.88 |",
          "returns": "數字，到小數第 2 位，可能是負的。沒有這一筆、這一筆被略過，或還沒訓練時，回傳提示文字。"
        },
        {
          "opcode": "rowAbove",
          "type": "boolean",
          "text": "第 [N] 筆在迴歸線上方？",
          "textEn": "row [N] above the regression line?",
          "args": {
            "N": {
              "type": "number",
              "value": "1",
              "desc": "第幾筆。"
            }
          },
          "summary": "某一筆資料是不是在迴歸線上方。",
          "detail": "實際值比預測值大，就在上方。以跑步時間來說，上方表示「比預測慢」，下方表示「比預測快」。\n\n範例資料在上方的是第 1、4、6、8、9 筆。",
          "returns": "是或否。沒有這一筆、這一筆被略過，或還沒訓練時都是「否」。"
        },
        {
          "opcode": "showErrorLines",
          "type": "command",
          "text": "顯示誤差線 [ONOFF]",
          "textEn": "show error lines [ONOFF]",
          "args": {
            "ONOFF": {
              "type": "menu",
              "options": [
                "開啟",
                "關閉"
              ],
              "value": "開啟",
              "values": [
                "on",
                "off"
              ],
              "optionsEn": [
                "on",
                "off"
              ],
              "valueEn": "on",
              "desc": "開啟或關閉。"
            }
          },
          "summary": "在散布圖上畫出或隱藏誤差線。",
          "detail": "誤差線是每個點到迴歸線的垂直線：上方的點是橘色，下方的點是藍色。線越長，誤差越大。",
          "tips": "要先執行 [[train]]，並用 [[showPlot]] 打開散布圖才看得到。",
          "example": [
            {
              "t": "當 🏁 被點擊",
              "cat": "events",
              "type": "hat"
            },
            {
              "use": "useSample",
              "args": {
                "SAMPLE": {
                  "v": "身高、體重、跑步時間",
                  "menu": true
                }
              }
            },
            {
              "use": "train"
            },
            {
              "use": "showErrorLines",
              "args": {
                "ONOFF": {
                  "v": "開啟",
                  "menu": true
                }
              }
            },
            {
              "use": "showPlot"
            }
          ]
        },
        {
          "opcode": "meanError",
          "type": "reporter",
          "text": "平均誤差",
          "textEn": "mean error",
          "summary": "迴歸線的平均誤差。",
          "detail": "把每一筆的誤差去掉正負號，再取平均。範例是 0.63，表示預測的跑步時間平均和實際差 0.63 分鐘（大約 38 秒）。\n\n單位和依變數一樣，所以不同的依變數不能直接比。範例「身高 → 體重」的平均誤差是 5.13，單位是公斤。",
          "returns": "數字，到小數第 2 位。還不能算時，回傳提示文字，例如「請先訓練模型」。"
        }
      ]
    },
    {
      "name": "模型狀態",
      "intro": "看目前做到哪一步、出了什麼問題。",
      "blocks": [
        {
          "opcode": "getStatus",
          "type": "reporter",
          "text": "模型狀態",
          "textEn": "model status",
          "summary": "目前的狀態。",
          "detail": "| 狀態 | 什麼時候 |\n|---|---|\n| 尚未載入資料 | 一開始 |\n| 正在讀取試算表… | [[setData]] 正在讀取連結 |\n| 已載入 10 筆，尚未訓練 | 載入資料後 |\n| 已訓練：10 筆，自變數 = 身高，依變數 = 1600公尺跑步時間 | [[train]] 之後 |\n| …（略過 1 筆不是數字的資料：第 2 筆） | 訓練時有空白或文字 |\n| 請先載入試算表資料 | 沒有資料就訓練或選欄位 |\n| 設定已改變，請重新訓練模型 | 訓練後改了自變數或依變數 |\n| 自變數和依變數要選不同的欄位 | 兩個選了同一欄 |\n| 找不到數字欄位「…」，可以用的欄位：… | 欄位名稱打錯，或那一欄不是數字 |\n| 資料至少要有 2 個數字欄位 | 數字欄位不夠 |\n| 至少需要 2 筆資料才能畫出直線 | 能用的資料太少 |\n| 自變數的值都一樣，無法畫出迴歸線 | 例如每個人的身高都相同 |\n| 讀不到試算表，請把共用設定改成「知道連結的任何人都能檢視」 | 試算表沒有共用，或連結錯誤 |\n| 瀏覽器擋住了新視窗，散布圖改在本頁顯示 | [[showPlot]] 開不了新視窗 |",
          "returns": "文字。",
          "tips": "積木沒有反應時，先說出這塊的內容，就知道缺了哪一步。"
        }
      ]
    },
    {
      "name": "挑戰：我的直線",
      "intro": "自己猜一條直線，和電腦算的迴歸線比一比。",
      "blocks": [
        {
          "opcode": "setMyLine",
          "type": "command",
          "text": "設定我的直線 斜率 [A] 截距 [B]",
          "textEn": "set my line slope [A] intercept [B]",
          "args": {
            "A": {
              "type": "number",
              "value": "-0.1",
              "desc": "斜率。"
            },
            "B": {
              "type": "number",
              "value": "25",
              "desc": "截距。"
            }
          },
          "summary": "設定一條自己猜的直線。",
          "detail": "直線的公式是「依變數 ＝ 斜率 × 自變數 ＋ 截距」。設定後，散布圖會用綠色虛線畫出這條線。",
          "tips": "不用先訓練，只要有資料就可以。可以先自己猜，再執行 [[train]] 對答案。"
        },
        {
          "opcode": "myLineError",
          "type": "reporter",
          "text": "我的直線平均誤差",
          "textEn": "mean error of my line",
          "summary": "自己那條直線的平均誤差。",
          "detail": "算法和 [[meanError]] 一樣，數字越小，直線越貼近資料。範例資料（身高 → 跑步時間）：\n\n| 斜率 | 截距 | 平均誤差 |\n|---|---|---|\n| 0 | 8.13（跑步時間的平均） | 0.83 |\n| −0.1 | 25 | 0.72 |\n| −0.08 | 21 | 0.66 |\n| −0.096 | 24 | 0.62 |\n| −0.0712（迴歸線） | 19.81 | 0.63 |",
          "returns": "數字，到小數第 2 位。沒有設定直線時是「請先設定我的直線」。",
          "tips": "真的有可能贏過迴歸線！迴歸線讓「誤差**平方**的總和」最小，不是讓平均誤差最小。不過差距通常很小。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "用身高預測跑步時間",
      "intro": "載入範例、訓練、打開散布圖，再輸入身高，角色說出預測的 1600 公尺跑步時間。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "useSample",
          "args": {
            "SAMPLE": {
              "v": "身高、體重、跑步時間",
              "menu": true
            }
          }
        },
        {
          "use": "train"
        },
        {
          "use": "showPlot"
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "use": "formula"
            },
            "S": {
              "num": "3"
            }
          }
        },
        {
          "t": "重複無限次",
          "cat": "control",
          "type": "c",
          "body": [
            {
              "t": "詢問 [Q] 並等待",
              "cat": "sensing",
              "args": {
                "Q": "身高幾公分？"
              }
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": "預測跑 ",
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": {
                          "use": "predict",
                          "args": {
                            "X": {
                              "t": "詢問的答案",
                              "cat": "sensing",
                              "type": "reporter"
                            }
                          }
                        },
                        "B": " 分鐘"
                      }
                    }
                  }
                },
                "S": {
                  "num": "2"
                }
              }
            }
          ]
        }
      ],
      "explain": "輸入 170，角色說「預測跑 7.71 分鐘」；輸入 160，說「預測跑 8.42 分鐘」。試試看輸入 300，想一想為什麼答案不合理。"
    },
    {
      "title": "誰跑得比預測慢？",
      "intro": "一筆一筆檢查，說出哪幾筆在迴歸線上方，也就是實際時間比預測長。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "useSample",
          "args": {
            "SAMPLE": {
              "v": "身高、體重、跑步時間",
              "menu": true
            }
          }
        },
        {
          "use": "train"
        },
        {
          "use": "showErrorLines",
          "args": {
            "ONOFF": {
              "v": "開啟",
              "menu": true
            }
          }
        },
        {
          "use": "showPlot"
        },
        {
          "t": "變數 [V] 設為 [N]",
          "cat": "data",
          "args": {
            "V": {
              "v": "第幾筆",
              "menu": true
            },
            "N": "1"
          }
        },
        {
          "t": "重複 [N] 次",
          "cat": "control",
          "type": "c",
          "args": {
            "N": {
              "use": "rowCount"
            }
          },
          "body": [
            {
              "t": "如果 [C] 那麼",
              "cat": "control",
              "type": "c",
              "args": {
                "C": {
                  "use": "rowAbove",
                  "args": {
                    "N": {
                      "t": "第幾筆",
                      "cat": "data",
                      "type": "reporter"
                    }
                  }
                }
              },
              "body": [
                {
                  "t": "說出 [M] 持續 [S] 秒",
                  "cat": "looks",
                  "args": {
                    "M": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": "第 ",
                        "B": {
                          "t": "字串組合 [A] [B]",
                          "cat": "operators",
                          "type": "reporter",
                          "args": {
                            "A": {
                              "t": "第幾筆",
                              "cat": "data",
                              "type": "reporter"
                            },
                            "B": {
                              "t": "字串組合 [A] [B]",
                              "cat": "operators",
                              "type": "reporter",
                              "args": {
                                "A": " 筆比預測慢 ",
                                "B": {
                                  "t": "字串組合 [A] [B]",
                                  "cat": "operators",
                                  "type": "reporter",
                                  "args": {
                                    "A": {
                                      "use": "rowError",
                                      "args": {
                                        "N": {
                                          "t": "第幾筆",
                                          "cat": "data",
                                          "type": "reporter"
                                        }
                                      }
                                    },
                                    "B": " 分鐘"
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    },
                    "S": {
                      "num": "2"
                    }
                  }
                }
              ]
            },
            {
              "t": "變數 [V] 改變 [N]",
              "cat": "data",
              "args": {
                "V": {
                  "v": "第幾筆",
                  "menu": true
                },
                "N": {
                  "num": "1"
                }
              }
            }
          ]
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "平均誤差 ",
                "B": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "use": "meanError"
                    },
                    "B": " 分鐘"
                  }
                }
              }
            },
            "S": {
              "num": "2"
            }
          }
        }
      ],
      "explain": "角色會說出第 1、4、6、8、9 筆，誤差是 0.47、0.88、0.83、0.89、0.07，最後說「平均誤差 0.63 分鐘」。對照散布圖，這 5 個點都有橘色的誤差線。"
    },
    {
      "title": "哪兩個數值最有關係？",
      "intro": "換不同的自變數和依變數，比較相關係數和相關程度。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "useSample",
          "args": {
            "SAMPLE": {
              "v": "身高、體重、跑步時間",
              "menu": true
            }
          }
        },
        {
          "use": "setX",
          "args": {
            "COL": {
              "v": "身高(公分)",
              "menu": true
            }
          }
        },
        {
          "use": "setY",
          "args": {
            "COL": {
              "v": "1600公尺跑步時間(分)",
              "menu": true
            }
          }
        },
        {
          "use": "train"
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "身高和跑步時間：",
                "B": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "use": "correlation"
                    },
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": "，",
                        "B": {
                          "use": "correlationText"
                        }
                      }
                    }
                  }
                }
              }
            },
            "S": {
              "num": "3"
            }
          }
        },
        {
          "use": "setX",
          "args": {
            "COL": {
              "v": "身高(公分)",
              "menu": true
            }
          }
        },
        {
          "use": "setY",
          "args": {
            "COL": {
              "v": "體重(公斤)",
              "menu": true
            }
          }
        },
        {
          "use": "train"
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "身高和體重：",
                "B": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "use": "correlation"
                    },
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": "，",
                        "B": {
                          "use": "correlationText"
                        }
                      }
                    }
                  }
                }
              }
            },
            "S": {
              "num": "3"
            }
          }
        },
        {
          "use": "setX",
          "args": {
            "COL": {
              "v": "體重(公斤)",
              "menu": true
            }
          }
        },
        {
          "use": "setY",
          "args": {
            "COL": {
              "v": "1600公尺跑步時間(分)",
              "menu": true
            }
          }
        },
        {
          "use": "train"
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "體重和跑步時間：",
                "B": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "use": "correlation"
                    },
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": "，",
                        "B": {
                          "use": "correlationText"
                        }
                      }
                    }
                  }
                }
              }
            },
            "S": {
              "num": "3"
            }
          }
        }
      ],
      "explain": "結果依序是 −0.64（中度負相關）、0.62（中度正相關）、−0.2（低度負相關）。比強弱時不看正負號，所以身高和跑步時間關係最強。每次換欄位都要重新訓練。這個範例要在中文介面執行，因為欄位名稱是中文。"
    },
    {
      "title": "我的直線挑戰",
      "intro": "自己輸入斜率和截距，看看平均誤差能不能和電腦的迴歸線一樣小。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "useSample",
          "args": {
            "SAMPLE": {
              "v": "身高、體重、跑步時間",
              "menu": true
            }
          }
        },
        {
          "use": "showPlot"
        },
        {
          "t": "重複無限次",
          "cat": "control",
          "type": "c",
          "body": [
            {
              "t": "詢問 [Q] 並等待",
              "cat": "sensing",
              "args": {
                "Q": "斜率？（例如 -0.1）"
              }
            },
            {
              "t": "變數 [V] 設為 [N]",
              "cat": "data",
              "args": {
                "V": {
                  "v": "斜率",
                  "menu": true
                },
                "N": {
                  "t": "詢問的答案",
                  "cat": "sensing",
                  "type": "reporter"
                }
              }
            },
            {
              "t": "詢問 [Q] 並等待",
              "cat": "sensing",
              "args": {
                "Q": "截距？（例如 25）"
              }
            },
            {
              "use": "setMyLine",
              "args": {
                "A": {
                  "t": "斜率",
                  "cat": "data",
                  "type": "reporter"
                },
                "B": {
                  "t": "詢問的答案",
                  "cat": "sensing",
                  "type": "reporter"
                }
              }
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": "我的平均誤差：",
                    "B": {
                      "use": "myLineError"
                    }
                  }
                },
                "S": {
                  "num": "3"
                }
              }
            },
            {
              "use": "train"
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": "電腦的平均誤差：",
                    "B": {
                      "use": "meanError"
                    }
                  }
                },
                "S": {
                  "num": "3"
                }
              }
            }
          ]
        }
      ],
      "explain": "輸入 -0.1 和 25，我的平均誤差是 0.72，電腦是 0.63。第一次猜完後，散布圖會出現電腦的迴歸線，可以照著調整。輸入 -0.096 和 24 會得到 0.62，比電腦還小一點，因為迴歸線比的是誤差平方的總和。"
    },
    {
      "title": "用自己的 Google 試算表",
      "intro": "貼上試算表的共用連結，讀入資料後選欄位、訓練。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "setData",
          "args": {
            "DATA": "https://docs.google.com/spreadsheets/d/1TbgXWfonTP6TDh3sQW-RCwvXab9Vznnj6fkV_XNAOu0/edit?usp=sharing"
          }
        },
        {
          "use": "setX",
          "args": {
            "COL": {
              "v": "身高(公分)",
              "menu": true
            }
          }
        },
        {
          "use": "setY",
          "args": {
            "COL": {
              "v": "1600公尺跑步時間(分)",
              "menu": true
            }
          }
        },
        {
          "use": "train"
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "use": "getStatus"
            },
            "S": {
              "num": "3"
            }
          }
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "use": "formula"
            },
            "S": {
              "num": "3"
            }
          }
        },
        {
          "use": "showPlot"
        }
      ],
      "explain": "範例的連結是範例資料的試算表，角色會說「已訓練：10 筆，自變數 = 身高，依變數 = 1600公尺跑步時間」。換成自己的試算表時，欄位名稱要和第一列相同，共用設定要改成「知道連結的任何人都能檢視」。"
    }
  ],
  "faq": [
    {
      "q": "積木說「請先訓練模型」？",
      "a": "載入資料後不會自動訓練，要放 [[train]]。換了資料也要再訓練一次。"
    },
    {
      "q": "選單裡找不到我的欄位？",
      "a": "選單只列出數字欄位。那一欄如果有超過一半不是數字（例如寫成「150 公分」），就不會出現。把單位寫在欄位名稱裡，例如「身高(公分)」，格子裡只留數字。"
    },
    {
      "q": "資料裡有空白或文字會怎樣？",
      "a": "訓練時會略過那一筆，[[getStatus]] 會說略過了第幾筆。用第幾筆的積木查詢它，會得到「第 2 筆不是數字，已略過這一筆」。"
    },
    {
      "q": "誤差為什麼有負的？",
      "a": "誤差是「實際值 − 預測值」。實際值比預測值小，就是負的，點在迴歸線下方。計算平均誤差時會先去掉負號。"
    },
    {
      "q": "預測值和我用公式算的差一點？",
      "a": "公式上的斜率和截距是四捨五入後的數字，積木內部用完整的數字計算。"
    },
    {
      "q": "平均誤差多少才算準？",
      "a": "沒有固定的標準，要看依變數的大小和用途。可以和「每次都猜平均」比：範例每次都猜 8.13 分鐘，平均誤差是 0.83；迴歸線是 0.63，比較準。"
    },
    {
      "q": "和「決策樹」「文字分類」有什麼不同？",
      "a": "線性迴歸預測的是**數值**（例如 7.71 分鐘）；決策樹和文字分類預測的是**類別**（例如開心、難過）。"
    },
    {
      "q": "在舊版找不到這個擴充功能？",
      "a": "目前只在 OSEP 新版。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-15",
      "text": "擴充功能建立（散布圖、迴歸線、預測、相關係數、誤差、我的直線）"
    },
    {
      "date": "2026-12-17",
      "text": "新增開啟範例資料；載入範例與讀入資料的積木文字和其他擴充功能統一；斜率顯示到小數第 4 位"
    },
    {
      "date": "2026-12-17",
      "text": "開另一個專案時，資料和設定會恢復預設"
    },
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
