/*
 * 階層式分群 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "hierarchicalClustering",
  "name": "階層式分群",
  "nameEn": "Hierarchical Clustering",
  "author": "Andrew Yang",
  "updated": "2026-12-17",
  "tags": [
    "分群",
    "機器學習",
    "資料",
    "樹狀圖",
    "國小"
  ],
  "needs": [],
  "color": {
    "primary": "#7B4FD6",
    "secondary": "#6A3FC8",
    "tertiary": "#4E2C99"
  },
  "card": "images/hierarchicalClustering/card.png",
  "icon": "images/hierarchicalClustering/small.svg",
  "blockIcon": "images/hierarchicalClustering/block-icon.svg",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_hierarchicalClustering",
  "tagline": "把相似的資料一層層合併，畫成樹狀圖，再切成幾群。不用先給答案，讓電腦自己找出誰和誰比較像。",
  "overview": "這是**非監督式學習**：資料不用先標好答案（類別），電腦只看數字，把相似的資料放在一起。和決策樹、單純貝氏不同，它沒有「訓練」和「預測」，而是幫你看出資料自然分成哪幾群。\n\n### 步驟\n1. **載入資料**：用 [[openSample]] 先看範例內容、[[useSample]] 載入範例，或用 [[setData]] 讀入自己的 Google 試算表\n2. **設定**：哪一欄是名稱（[[setLabel]]）、哪些欄位不要算（[[ignoreColumn]]）、標準化方式（[[setScaling]]）、合併方式（[[setLinkage]]）\n3. **分群**：[[cluster]] 從「每筆資料自己一群」開始，每次把最近的兩群合併，直到全部變成一群\n4. **看樹狀圖**：[[showTree]] 畫出合併的過程，越早（越低）合併的越像\n5. **切成幾群**：[[cutTree]] 在樹狀圖上切一刀，再用 [[clusterMembers]] 看每一群有誰\n\n### 距離怎麼算\n距離越小越像。這裡用**曼哈頓距離**：每個欄位的差距加起來。\n\n先把每個欄位換算成 0～1：（數值 － 最小值）÷（最大值 － 最小值），這樣每個欄位的影響力上限相同。以範例的狗和貓、狗和鯨魚為例：\n\n| 欄位 | 狗 | 貓 | 差距 | 鯨魚 | 和狗的差距 |\n|---|---|---|---|---|---|\n| 腳的數量 | 1 | 1 | 0 | 0 | 1 |\n| 體型 | 0.5 | 0.25 | 0.25 | 1 | 0.5 |\n| 有毛 | 1 | 1 | 0 | 0 | 1 |\n| 有羽毛 | 0 | 0 | 0 | 0 | 0 |\n| 有鱗片 | 0 | 0 | 0 | 0 | 0 |\n| 會飛 | 0 | 0 | 0 | 0 | 0 |\n| 住在水裡 | 0 | 0 | 0 | 1 | 1 |\n| **距離** | | | **0.25** | | **3.5** |\n\n### 範例資料：動物\n16 種動物，7 個數字欄位（腳的數量、體型 1～5，以及有毛、有羽毛、有鱗片、會飛、住在水裡，有是 1、沒有是 0），加上文字欄位「課本分類」。用預設設定切成 3 群：\n\n| 群 | 動物 |\n|---|---|\n| 第 1 群 | 狗、貓、獅子、大象、蝙蝠 |\n| 第 2 群 | 麻雀、老鷹、企鵝、鴕鳥 |\n| 第 3 群 | 鯨魚、海豚、金魚、鯊魚、蛇、烏龜、青蛙 |\n\n鯨魚和海豚在課本上是哺乳類，卻和魚分在同一群，因為電腦只看到「沒有腳、沒有毛、住在水裡」。這很適合拿來討論：選哪些特徵，會影響分群的結果。\n\n> 資料是為了教學簡化過的，不是精確的生物資料。\n\n> 這個擴充功能只在 OSEP **新版**。舊版還沒有。\n\n擴充功能作者：Andrew Yang。",
  "highlights": [],
  "groups": [
    {
      "name": "載入資料",
      "intro": "先把資料放進來：載入範例，或從 Google 試算表讀入。每一列是一筆資料，第一列是欄位名稱。",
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
                "動物"
              ],
              "value": "動物",
              "values": [
                "animals"
              ],
              "optionsEn": [
                "animals"
              ],
              "valueEn": "animals",
              "desc": "要開啟哪一個範例，選項和 [[useSample]] 相同。"
            }
          },
          "summary": "在新分頁開啟範例資料的 Google 試算表。",
          "detail": "先看範例裡有哪些資料，也可以在 Google 試算表用「檔案 → 建立副本」複製一份，改成自己的資料，再用 [[setData]] 讀入。試算表的內容和 [[useSample]] 載入的完全相同。\n\n只會開啟試算表，不會載入資料，也不會改變目前的設定。",
          "tips": "新分頁被瀏覽器擋住時，畫面上會出現可以點的連結。直接點積木執行比較不會被擋。"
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
                "動物"
              ],
              "value": "動物",
              "values": [
                "animals"
              ],
              "optionsEn": [
                "animals"
              ],
              "valueEn": "animals",
              "desc": "要用哪一個範例，目前只有「動物」。"
            }
          },
          "summary": "載入內建的範例資料。",
          "detail": "「動物」範例有 16 種動物、9 個欄位。會取代目前的資料，之前的分群結果也會清除。\n\n下面的範例會說出「16」。",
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
                  "v": "動物",
                  "menu": true
                }
              }
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "use": "rowCount"
                },
                "S": {
                  "num": "2"
                }
              }
            }
          ]
        },
        {
          "opcode": "setData",
          "type": "command",
          "text": "從 Google 資料 [DATA] 讀入資料",
          "textEn": "load data from Google data [DATA]",
          "args": {
            "DATA": {
              "type": "string",
              "value": " ",
              "desc": "試算表的共用連結、「讀取的 Google 資料」積木，或 CSV 文字。"
            }
          },
          "summary": "讀入自己的資料。",
          "detail": "可以放三種內容：\n\n- Google 試算表的**共用連結**（共用設定要是「知道連結的任何人」都能檢視）\n- Google 試算表擴充功能的「讀取的 Google 資料」\n- CSV 文字\n\n試算表第一列是欄位名稱，下面每一列是一筆資料：\n\n| 水果 | 甜度 | 酸度 | 重量 |\n|---|---|---|---|\n| 蘋果 | 7 | 3 | 200 |\n| 檸檬 | 2 | 9 | 100 |\n| 西瓜 | 9 | 1 | 5000 |\n\n數字欄位會參與計算，文字欄位自動忽略。每筆資料的名稱不能重複，數字欄位不能有空格或文字。",
          "tips": "建議 12～20 筆，樹狀圖比較容易看；超過 30 筆會比較擠。",
          "example": [
            {
              "t": "當 🏁 被點擊",
              "cat": "events",
              "type": "hat"
            },
            {
              "use": "setData",
              "args": {
                "DATA": "https://docs.google.com/spreadsheets/d/1t_czYE_u7IZu-5WkesVVlK19jIXtJXCxjQ5gm7AboDk/edit?usp=sharing"
              }
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "use": "rowCount"
                },
                "S": {
                  "num": "2"
                }
              }
            }
          ]
        },
        {
          "opcode": "rowCount",
          "type": "reporter",
          "text": "資料筆數",
          "textEn": "number of rows",
          "summary": "目前有幾筆資料。",
          "detail": "用來檢查資料有沒有讀進來。第一列的欄位名稱不算。",
          "returns": "數字；還沒載入資料時是 0。"
        },
        {
          "opcode": "cellValue",
          "type": "reporter",
          "text": "第 [N] 筆的 [COL]",
          "textEn": "[COL] of row [N]",
          "args": {
            "N": {
              "type": "number",
              "value": "1",
              "desc": "第幾筆，從 1 開始。"
            },
            "COL": {
              "type": "menu",
              "value": "動物名稱",
              "valueEn": "Animal",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "欄位名稱。選單會列出目前資料的欄位，也可以放變數。"
            }
          },
          "summary": "讀取某一筆資料的某個欄位。",
          "detail": "用來檢查資料有沒有讀對。第 1 筆是欄位名稱下面的第一列。下面的範例會說出「4」。",
          "returns": "數字或文字。",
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
                  "v": "動物",
                  "menu": true
                }
              }
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "use": "cellValue",
                  "args": {
                    "N": {
                      "num": "1"
                    },
                    "COL": {
                      "v": "腳的數量",
                      "menu": true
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
      ]
    },
    {
      "name": "分群設定",
      "intro": "決定哪些欄位要參與計算、距離怎麼算。不設定也可以，預設是第一欄當標籤、0～1 標準化、平均距離。",
      "blocks": [
        {
          "opcode": "setLabel",
          "type": "command",
          "text": "設定標籤欄位為 [COL]",
          "textEn": "set label column to [COL]",
          "args": {
            "COL": {
              "type": "menu",
              "value": "動物名稱",
              "valueEn": "Animal",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "欄位名稱。選單會列出目前資料的欄位，也可以放變數。"
            }
          },
          "summary": "指定哪一欄是每筆資料的名稱。",
          "detail": "標籤會顯示在樹狀圖下方，[[clusterMembers]]、[[clusterOf]]、[[distance]] 也用它來稱呼每筆資料。標籤欄**不參與計算**，就算裡面是數字（例如座號）也一樣。\n\n沒有設定時，用第一欄。",
          "tips": "同一欄裡的名稱不能重複，否則電腦分不出是哪一筆。"
        },
        {
          "opcode": "ignoreColumn",
          "type": "command",
          "text": "忽略欄位 [COL]",
          "textEn": "ignore column [COL]",
          "args": {
            "COL": {
              "type": "menu",
              "value": "課本分類",
              "valueEn": "Textbook class",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "欄位名稱。選單會列出目前資料的欄位，也可以放變數。"
            }
          },
          "summary": "讓某個欄位不參與計算。",
          "detail": "通常用在兩種時候：\n\n- 這一欄本來就不該拿來分群，例如「課本分類」（這是答案）、編號、座號\n- 想比較「少了這個特徵，分群會不會改變」\n\n要忽略好幾欄，就重複用這塊積木。文字欄位就算不設定也會自動忽略。"
        },
        {
          "opcode": "useAllColumns",
          "type": "command",
          "text": "使用全部欄位",
          "textEn": "use all columns",
          "summary": "取消所有的忽略設定。",
          "detail": "恢復使用全部的數字欄位。標籤欄和文字欄位還是不會參與計算。"
        },
        {
          "opcode": "setScaling",
          "type": "command",
          "text": "標準化方式設為 [SCALE]",
          "textEn": "set scaling to [SCALE]",
          "args": {
            "SCALE": {
              "type": "menu",
              "options": [
                "0～1",
                "不標準化"
              ],
              "value": "0～1",
              "values": [
                "minmax",
                "none"
              ],
              "optionsEn": [
                "0–1",
                "none"
              ],
              "valueEn": "0–1",
              "desc": "0～1 或不標準化。"
            }
          },
          "summary": "設定計算距離之前，要不要先把欄位換算成 0～1。",
          "detail": "| 方式 | 說明 |\n|---|---|\n| 0～1（預設） | 每個欄位都換算成 0～1，影響力上限相同 |\n| 不標準化 | 直接用原本的數字，數字大的欄位影響比較大 |\n\n範例裡「腳的數量」是 0～4、「有毛」是 0 或 1。不標準化時，腳的數量差距最大可以到 4，會蓋過其他特徵：切成 3 群時，烏龜和青蛙因為有 4 隻腳，就和狗、貓分在一起。蝙蝠有 2 隻腳，也改和鳥類同一群。"
        },
        {
          "opcode": "setLinkage",
          "type": "command",
          "text": "合併方式設為 [LINK]",
          "textEn": "set linkage to [LINK]",
          "args": {
            "LINK": {
              "type": "menu",
              "options": [
                "平均距離",
                "最短距離",
                "最長距離"
              ],
              "value": "平均距離",
              "values": [
                "average",
                "single",
                "complete"
              ],
              "optionsEn": [
                "average distance",
                "shortest distance",
                "longest distance"
              ],
              "valueEn": "average distance",
              "desc": "平均距離、最短距離或最長距離。"
            }
          },
          "summary": "設定兩群之間的距離怎麼算。",
          "detail": "一群裡面不只一筆資料，所以要決定用哪個距離代表兩群：\n\n| 方式 | 兩群的距離 | 特色 |\n|---|---|---|\n| 平均距離（預設） | 所有配對距離的平均 | 介於另外兩種之間 |\n| 最短距離 | 最近的那一對 | 容易一個接一個串成一大群 |\n| 最長距離 | 最遠的那一對 | 分出來的每一群比較集中 |\n\n範例切成 3 群時，平均距離和最短距離的成員相同；最長距離會把企鵝、鴕鳥和狗、貓分在一起，蝙蝠則和麻雀、老鷹同一群。",
          "tips": "改完要再執行 [[cluster]]，樹狀圖才會改變。"
        },
        {
          "opcode": "settings",
          "type": "reporter",
          "text": "目前的分群設定",
          "textEn": "current clustering settings",
          "summary": "目前的設定。",
          "detail": "自動忽略的文字欄位也會列出來。前面的積木出錯時，開頭會多一段「⚠ 提示」，例如「⚠ 群數要在 1 到 16 之間／標籤：…」。積木沒有反應時，先看看這裡。",
          "returns": "文字，例如「標籤：動物名稱／忽略：課本分類／標準化：0～1／合併：平均距離」。"
        }
      ]
    },
    {
      "name": "執行分群",
      "intro": "設定好就開始分群。改了資料或設定之後要再執行一次。",
      "blocks": [
        {
          "opcode": "cluster",
          "type": "command",
          "text": "開始階層式分群",
          "textEn": "start hierarchical clustering",
          "summary": "開始分群。",
          "detail": "算出每兩筆資料的距離，再一步步把最近的兩群合併，記下每次合併的順序和距離。\n\n範例有 16 筆，會合併 15 次：第一次是狗和貓（距離 0.25）。距離一樣時，依資料的順序先合併前面的，所以狗先和貓合併，不代表貓比獅子更像狗。\n\n改了標籤、忽略欄位、標準化或合併方式之後要再執行一次，不然查詢積木會回傳「設定已變更，請重新開始階層式分群」。之前切過群的話，會自動用同樣的群數再切一次。"
        }
      ]
    },
    {
      "name": "樹狀圖",
      "intro": "把合併的過程畫成樹狀圖。",
      "blocks": [
        {
          "opcode": "showTree",
          "type": "command",
          "text": "顯示樹狀圖",
          "textEn": "show dendrogram",
          "summary": "打開樹狀圖視窗。",
          "detail": "- 最下面是每筆資料的名稱\n- 橫線連起合併的兩群，**高度是合併時的距離**：越低越像\n- 滑鼠移到橫線上，會顯示合併了誰、距離多少\n- 用 [[cutTree]] 切群後，每一群的線有不同顏色，紅色虛線是切的位置\n- 圖的下面有分群結果和每一次合併的順序\n\n視窗開著時，重新分群、切群、上色都會自動更新。",
          "tips": "瀏覽器擋住彈出視窗時，改在 OSEP 頁面上用浮動視窗顯示。",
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
                  "v": "動物",
                  "menu": true
                }
              }
            },
            {
              "use": "cluster"
            },
            {
              "use": "cutTree",
              "args": {
                "K": {
                  "num": "3"
                }
              }
            },
            {
              "use": "showTree"
            }
          ]
        },
        {
          "opcode": "colorBy",
          "type": "command",
          "text": "樹狀圖的名稱依 [COL] 上色",
          "textEn": "color dendrogram names by [COL]",
          "args": {
            "COL": {
              "type": "menu",
              "value": "課本分類",
              "valueEn": "Textbook class",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "要依哪一欄上色；選「不上色」就恢復。"
            }
          },
          "summary": "依某個欄位的內容，替樹狀圖的名稱上色。",
          "detail": "例如依「課本分類」上色，就能一眼比較電腦的分群和課本的分類一不一樣：名稱的顏色是課本分類，線的顏色是電腦分的群。只改變顯示，不影響分群結果。"
        },
        {
          "opcode": "closeTree",
          "type": "command",
          "text": "關閉樹狀圖",
          "textEn": "close dendrogram",
          "summary": "關閉樹狀圖視窗。",
          "detail": "彈出視窗和浮動視窗都會關閉。"
        }
      ]
    },
    {
      "name": "使用分群結果",
      "intro": "把樹狀圖切成幾群，再查每一群有哪些資料。",
      "blocks": [
        {
          "opcode": "cutTree",
          "type": "command",
          "text": "把樹狀圖切成 [K] 群",
          "textEn": "cut dendrogram into [K] clusters",
          "args": {
            "K": {
              "type": "number",
              "value": "3",
              "desc": "要切成幾群，1 到資料筆數之間的整數。"
            }
          },
          "summary": "把樹狀圖切成指定的群數。",
          "detail": "從最後一次合併開始往回拆，拆到剛好是這個群數。不用重新分群，可以一直換不同的群數。樹狀圖開著時，切線會跟著移動。\n\n範例切成 5 群是：狗、貓、獅子、大象｜蝙蝠｜麻雀、老鷹、企鵝、鴕鳥｜鯨魚、海豚、金魚、鯊魚、蛇｜烏龜、青蛙。",
          "tips": "切在樹狀圖上線段比較長的地方，分出來的群差別比較明顯。"
        },
        {
          "opcode": "clusterMembers",
          "type": "reporter",
          "text": "第 [N] 群裡的資料",
          "textEn": "items in cluster [N]",
          "args": {
            "N": {
              "type": "number",
              "value": "1",
              "desc": "第幾群，從 1 開始，依樹狀圖由左到右編號。"
            }
          },
          "summary": "某一群裡有哪些資料。",
          "detail": "要先用 [[cutTree]] 切群。",
          "returns": "用「、」連起來的標籤，例如「狗、貓、獅子、大象、蝙蝠」。",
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
                  "v": "動物",
                  "menu": true
                }
              }
            },
            {
              "use": "cluster"
            },
            {
              "use": "cutTree",
              "args": {
                "K": {
                  "num": "3"
                }
              }
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "use": "clusterMembers",
                  "args": {
                    "N": {
                      "num": "1"
                    }
                  }
                },
                "S": {
                  "num": "3"
                }
              }
            }
          ]
        },
        {
          "opcode": "clusterSize",
          "type": "reporter",
          "text": "第 [N] 群有幾筆",
          "textEn": "number of items in cluster [N]",
          "args": {
            "N": {
              "type": "number",
              "value": "1",
              "desc": "第幾群，從 1 開始，依樹狀圖由左到右編號。"
            }
          },
          "summary": "某一群有幾筆資料。",
          "detail": "要先用 [[cutTree]] 切群。範例切成 3 群時，第 1 群有 5 筆。",
          "returns": "數字。"
        },
        {
          "opcode": "clusterOf",
          "type": "reporter",
          "text": "[NAME] 屬於第幾群",
          "textEn": "cluster of [NAME]",
          "args": {
            "NAME": {
              "type": "menu",
              "value": "狗",
              "valueEn": "dog",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "標籤名稱。從選單選，或放入變數、「詢問的答案」。"
            }
          },
          "summary": "某筆資料屬於第幾群。",
          "detail": "要先用 [[cutTree]] 切群。編號只是由左到右的順序，沒有好壞或大小的意思；換了設定或群數，編號可能會變。",
          "returns": "數字，從 1 開始。"
        }
      ]
    },
    {
      "name": "誰和誰比較像",
      "intro": "查兩筆資料的距離。和切成幾群無關，載入資料後就能用，不用先分群。",
      "blocks": [
        {
          "opcode": "distance",
          "type": "reporter",
          "text": "[A] 和 [B] 的距離",
          "textEn": "distance between [A] and [B]",
          "args": {
            "A": {
              "type": "menu",
              "value": "狗",
              "valueEn": "dog",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "標籤名稱。從選單選，或放入變數、「詢問的答案」。"
            },
            "B": {
              "type": "menu",
              "value": "貓",
              "valueEn": "cat",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "另一筆資料的標籤名稱。"
            }
          },
          "summary": "兩筆資料的距離。",
          "detail": "每個欄位的差距加起來（曼哈頓距離），依**目前的**標籤、忽略欄位和標準化方式計算。載入資料後就能用，不用先分群，可以先查幾組距離、猜猜誰會先合併。\n\n下面的範例會說出「0.25」。",
          "returns": "數字，最多 2 位小數。越小越像，0 代表參與計算的欄位都一樣。",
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
                  "v": "動物",
                  "menu": true
                }
              }
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "use": "distance",
                  "args": {
                    "A": {
                      "v": "狗",
                      "menu": true
                    },
                    "B": {
                      "v": "貓",
                      "menu": true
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
          "opcode": "nearest",
          "type": "reporter",
          "text": "和 [NAME] 最像的是",
          "textEn": "most similar to [NAME]",
          "args": {
            "NAME": {
              "type": "menu",
              "value": "狗",
              "valueEn": "dog",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "標籤名稱。從選單選，或放入變數、「詢問的答案」。"
            }
          },
          "summary": "和某筆資料距離最近的資料。",
          "detail": "載入資料後就能用，不用先分群。下面的範例會說出「貓、獅子」，因為牠們和狗的距離都是 0.25。",
          "returns": "標籤名稱；距離一樣近時全部列出，用「、」連起來。",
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
                  "v": "動物",
                  "menu": true
                }
              }
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "use": "nearest",
                  "args": {
                    "NAME": {
                      "v": "狗",
                      "menu": true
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
      ]
    }
  ],
  "examples": [
    {
      "title": "動物分成幾群？",
      "intro": "載入動物範例，切成 3 群，再和課本分類比一比。",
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
              "v": "動物",
              "menu": true
            }
          }
        },
        {
          "use": "setLabel",
          "args": {
            "COL": {
              "v": "動物名稱",
              "menu": true
            }
          }
        },
        {
          "use": "ignoreColumn",
          "args": {
            "COL": {
              "v": "課本分類",
              "menu": true
            }
          }
        },
        {
          "use": "setLinkage",
          "args": {
            "LINK": {
              "v": "平均距離",
              "menu": true
            }
          }
        },
        {
          "use": "cluster"
        },
        {
          "use": "cutTree",
          "args": {
            "K": {
              "num": "3"
            }
          }
        },
        {
          "use": "colorBy",
          "args": {
            "COL": {
              "v": "課本分類",
              "menu": true
            }
          }
        },
        {
          "use": "showTree"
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
                "A": "第 1 群：",
                "B": {
                  "use": "clusterMembers",
                  "args": {
                    "N": {
                      "num": "1"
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
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "第 2 群：",
                "B": {
                  "use": "clusterMembers",
                  "args": {
                    "N": {
                      "num": "2"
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
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "第 3 群：",
                "B": {
                  "use": "clusterMembers",
                  "args": {
                    "N": {
                      "num": "3"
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
      "explain": "角色依序說出三群的動物。在樹狀圖上，線的顏色是電腦分的群，名稱的顏色是課本分類。找找看：哪些動物的分群和課本不一樣？（鯨魚和海豚）"
    },
    {
      "title": "先猜再分群",
      "intro": "分群之前先查距離，猜猜看誰會先合併，再用樹狀圖驗證。",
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
              "v": "動物",
              "menu": true
            }
          }
        },
        {
          "use": "setLabel",
          "args": {
            "COL": {
              "v": "動物名稱",
              "menu": true
            }
          }
        },
        {
          "t": "詢問 [Q] 並等待",
          "cat": "sensing",
          "args": {
            "Q": "想查哪一種動物？"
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
                "A": "和牠最像的是：",
                "B": {
                  "use": "nearest",
                  "args": {
                    "NAME": {
                      "t": "詢問的答案",
                      "cat": "sensing",
                      "type": "reporter"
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
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "和貓的距離：",
                "B": {
                  "use": "distance",
                  "args": {
                    "A": {
                      "t": "詢問的答案",
                      "cat": "sensing",
                      "type": "reporter"
                    },
                    "B": {
                      "v": "貓",
                      "menu": true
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
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "和鯨魚的距離：",
                "B": {
                  "use": "distance",
                  "args": {
                    "A": {
                      "t": "詢問的答案",
                      "cat": "sensing",
                      "type": "reporter"
                    },
                    "B": {
                      "v": "鯨魚",
                      "menu": true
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
          "use": "cluster"
        },
        {
          "use": "showTree"
        }
      ],
      "explain": "輸入「狗」：最像的是「貓、獅子」，和貓的距離 0.25，和鯨魚的距離 3.5。樹狀圖上狗和貓在最下面就合併，和鯨魚要到最上面才合併。輸入資料裡沒有的動物，會說「找不到…，請檢查名稱是否正確」。"
    },
    {
      "title": "比較三種合併方式",
      "intro": "同一份資料換不同的合併方式，看看蝙蝠和誰同一群。",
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
              "v": "動物",
              "menu": true
            }
          }
        },
        {
          "use": "setLabel",
          "args": {
            "COL": {
              "v": "動物名稱",
              "menu": true
            }
          }
        },
        {
          "use": "setLinkage",
          "args": {
            "LINK": {
              "v": "平均距離",
              "menu": true
            }
          }
        },
        {
          "use": "cluster"
        },
        {
          "use": "cutTree",
          "args": {
            "K": {
              "num": "3"
            }
          }
        },
        {
          "use": "showTree"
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
                "A": "平均距離，第 1 群：",
                "B": {
                  "use": "clusterMembers",
                  "args": {
                    "N": {
                      "num": "1"
                    }
                  }
                }
              }
            },
            "S": {
              "num": "4"
            }
          }
        },
        {
          "use": "setLinkage",
          "args": {
            "LINK": {
              "v": "最短距離",
              "menu": true
            }
          }
        },
        {
          "use": "cluster"
        },
        {
          "use": "cutTree",
          "args": {
            "K": {
              "num": "3"
            }
          }
        },
        {
          "use": "showTree"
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
                "A": "最短距離，第 1 群：",
                "B": {
                  "use": "clusterMembers",
                  "args": {
                    "N": {
                      "num": "1"
                    }
                  }
                }
              }
            },
            "S": {
              "num": "4"
            }
          }
        },
        {
          "use": "setLinkage",
          "args": {
            "LINK": {
              "v": "最長距離",
              "menu": true
            }
          }
        },
        {
          "use": "cluster"
        },
        {
          "use": "cutTree",
          "args": {
            "K": {
              "num": "3"
            }
          }
        },
        {
          "use": "showTree"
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
                "A": "最長距離，第 1 群：",
                "B": {
                  "use": "clusterMembers",
                  "args": {
                    "N": {
                      "num": "1"
                    }
                  }
                }
              }
            },
            "S": {
              "num": "4"
            }
          }
        }
      ],
      "explain": "第 1 群在平均距離和最短距離都是「狗、貓、獅子、大象、蝙蝠」，最長距離變成「狗、貓、獅子、大象、企鵝、鴕鳥」，蝙蝠改和麻雀、老鷹同一群。"
    },
    {
      "title": "用 Google 試算表的資料分群",
      "intro": "讀入試算表的共用連結，分群並顯示設定和樹狀圖。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "setData",
          "args": {
            "DATA": "https://docs.google.com/spreadsheets/d/1t_czYE_u7IZu-5WkesVVlK19jIXtJXCxjQ5gm7AboDk/edit?usp=sharing"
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
                "A": "資料筆數：",
                "B": {
                  "use": "rowCount"
                }
              }
            },
            "S": {
              "num": "2"
            }
          }
        },
        {
          "use": "setLabel",
          "args": {
            "COL": {
              "v": "動物名稱",
              "menu": true
            }
          }
        },
        {
          "use": "setLinkage",
          "args": {
            "LINK": {
              "v": "平均距離",
              "menu": true
            }
          }
        },
        {
          "use": "cluster"
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "use": "settings"
            },
            "S": {
              "num": "3"
            }
          }
        },
        {
          "use": "cutTree",
          "args": {
            "K": {
              "num": "3"
            }
          }
        },
        {
          "use": "showTree"
        }
      ],
      "explain": "範例裡的連結是動物範例的試算表，可以直接執行，角色會說「資料筆數：16」。把連結換成自己的試算表（共用設定為「知道連結的任何人」都能檢視），標籤欄位也改成自己的欄位名稱，就能分群自己的資料，例如水果、縣市、同學的興趣分數。"
    }
  ],
  "faq": [
    {
      "q": "為什麼鯨魚和魚分在同一群？",
      "a": "電腦只看你給的特徵。範例的特徵是腳、體型、毛、羽毛、鱗片、會飛、住在水裡，鯨魚在這些特徵上比較像魚。如果加上「用肺呼吸」「會餵奶」這類欄位，結果可能就不同。可以用 [[openSample]] 建立副本，自己加欄位試試看。"
    },
    {
      "q": "積木說「設定已變更，請重新開始階層式分群」？",
      "a": "分群之後又改了標籤、忽略欄位、標準化或合併方式。再執行一次 [[cluster]] 就好；改回原本的設定也可以。[[distance]]、[[nearest]] 不受影響，會直接用新的設定計算。"
    },
    {
      "q": "說「第 N 筆的某欄不是數字」？",
      "a": "那一欄大部分是數字，但有一格是空白或文字。到試算表補上數字，或用 [[ignoreColumn]] 忽略那一欄。"
    },
    {
      "q": "說「讀不到試算表」？",
      "a": "在 Google 試算表按「共用」，把一般存取權改成「知道連結的任何人」，再複製連結。"
    },
    {
      "q": "要切成幾群才對？",
      "a": "沒有標準答案。可以在樹狀圖上找線段比較長的地方切，或試不同的群數，看哪一種最說得通。"
    },
    {
      "q": "名稱的下拉選單可以自己打字嗎？",
      "a": "選單本身不能打字，但可以放入變數或「詢問的答案」。英文不分大小寫。"
    },
    {
      "q": "開了另一個專案，結果和說明不一樣？",
      "a": "標籤、忽略欄位、標準化和合併方式會一直留著，直到重新整理網頁，所以會沿用上一個專案的設定。重新整理網頁，或在程式開頭用積木把需要的設定都設一次。可以用 [[settings]] 檢查。"
    },
    {
      "q": "在舊版找不到這個擴充功能？",
      "a": "目前只有 OSEP 新版有。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-15",
      "text": "建立擴充功能（動物範例、Google 資料、標準化、三種合併方式、樹狀圖、切群）"
    },
    {
      "date": "2026-12-17",
      "text": "新增「開啟範例資料」；積木文字和其他擴充功能統一；距離和最像的資料不用先分群就能查；建立說明頁"
    }
  ]
});
