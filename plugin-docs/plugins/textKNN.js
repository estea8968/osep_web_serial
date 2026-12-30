/*
 * 文字分類（KNN） 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "textKNN",
  "name": "文字分類（KNN）",
  "nameEn": "Text Classifier (KNN)",
  "author": "Andrew Yang",
  "updated": "2026-12-17",
  "tags": [
    "文字",
    "分類",
    "機器學習",
    "資料",
    "離線"
  ],
  "needs": [],
  "categories": [
    "ml"
  ],
  "color": {
    "primary": "#1FA38A",
    "secondary": "#178A74",
    "tertiary": "#0F6B5A"
  },
  "card": "images/textKNN/card.png",
  "icon": "images/textKNN/small.svg",
  "blockIcon": "images/textKNN/block-icon.svg",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_textKNN",
  "tagline": "找出和新句子最像的 K 句話，看它們大多是哪一類，就猜是那一類。適合第一次學機器學習，全部在瀏覽器裡計算。",
  "overview": "KNN（K 個最近的鄰居）的想法是「物以類聚」：像的東西通常是同一類。先給電腦很多已經標好類別的句子，遇到新句子時，找出**最像的 K 句**，讓它們投票決定類別。\n\n### 步驟\n1. **訓練資料**：用 [[openSample]] 先看範例內容、[[loadSample]] 載入範例，用 [[loadFromSheet]] 讀入自己的 Google 試算表，或用 [[addExample]] 一句一句加入\n2. **訓練**：[[train]] 把每一句話切成詞，記下來。載入資料後一定要執行這塊，才能分類\n3. **設定 K**：[[setK]] 決定找幾句話來投票，預設 3\n4. **分類**：[[classify]] 說出新句子的類別，[[reasons]] 說出是哪幾句話投的票\n5. **檢查**：[[showTable]] 看每個鄰居有多像，[[accuracy]] 用交叉驗證算正確率\n\n### 怎麼算「像不像」\n相似度 ＝ 兩句**相同**的詞數 ÷ 兩句合起來**不重複**的詞數，在 0（完全不像）到 1（詞完全一樣）之間。這個算法叫 Jaccard 相似度。\n\n例：「今天好開心」和訓練句子「今天考了一百分，好開心」有 8 個相同的詞，合起來有 19 個不重複的詞，相似度是 8 ÷ 19 ＝ 0.42。\n\n### 投票\n- 得票最多的類別就是答案，**信心 ＝ 票數 ÷ K**\n- 平手時，由最像的那一句決定\n- 完全沒有相同詞的句子不能投票\n\n例：「我的貓不見了，好難過」，K ＝ 3（心情範例）\n\n| 最像的 3 句 | 相似度 | 投給 |\n|---|---|---|\n| 我的小狗生病了，好難過 | 0.36 | 難過 |\n| 他拿走我的鉛筆還不承認，太過分了 | 0.158 | 生氣 |\n| 考試沒考好，心情很難過 | 0.138 | 難過 |\n\n難過 2 票、生氣 1 票，所以猜「難過」，信心 2 ÷ 3 ＝ 0.6667。\n\n### 範例資料\n| 範例 | 類別 | 句子數 | 交叉驗證正確率（K ＝ 3） |\n|---|---|---|---|\n| 心情 | 開心、難過、生氣 | 24（各 8） | 0.7083 |\n| 防詐簡訊 | 詐騙、正常 | 30 | 0.9 |\n\n範例和「文字分類（單純貝氏）」完全相同，可以用同一份資料比較兩種方法。心情範例是擴充功能自己寫的；防詐簡訊的前 10 則來自 116 年度新北市貓咪盃「智慧防詐訊息偵測員」的題目，其他 20 則是自己寫的。英文介面的心情範例是英文句子，防詐簡訊仍是中文。\n\n> 這個擴充功能只在 OSEP **新版**。舊版還沒有。\n\n> ! KNN 只比對有沒有相同的字詞，不懂句子的意思。判斷結果只能當參考。\n\n擴充功能作者：Andrew Yang。",
  "highlights": [],
  "groups": [
    {
      "name": "訓練資料",
      "intro": "先準備好已經標好類別的句子（載入範例，或從 Google 試算表讀入），再訓練模型。",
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
                "心情（開心／難過／生氣）",
                "防詐簡訊（詐騙／正常）"
              ],
              "value": "心情（開心／難過／生氣）",
              "values": [
                "mood",
                "scam"
              ],
              "optionsEn": [
                "mood (happy / sad / angry)",
                "scam messages (scam / normal)"
              ],
              "valueEn": "mood (happy / sad / angry)",
              "desc": "要開啟哪一個範例，選項和 [[loadSample]] 相同。"
            }
          },
          "summary": "在新分頁開啟範例資料的 Google 試算表。",
          "detail": "先看範例裡有哪些句子，也可以在 Google 試算表用「檔案 → 建立副本」複製一份，改成自己的資料，再用 [[loadFromSheet]] 讀入。試算表的內容和 [[loadSample]] 載入的完全相同。\n\n只會開啟試算表，不會載入資料，也不會改變目前的訓練資料。",
          "tips": "新分頁被瀏覽器擋住時，畫面上會出現可以點的連結。直接點積木執行比較不會被擋。"
        },
        {
          "opcode": "loadSample",
          "type": "command",
          "text": "載入範例 [SAMPLE]",
          "textEn": "load sample [SAMPLE]",
          "args": {
            "SAMPLE": {
              "type": "menu",
              "options": [
                "心情（開心／難過／生氣）",
                "防詐簡訊（詐騙／正常）"
              ],
              "value": "心情（開心／難過／生氣）",
              "values": [
                "mood",
                "scam"
              ],
              "optionsEn": [
                "mood (happy / sad / angry)",
                "scam messages (scam / normal)"
              ],
              "valueEn": "mood (happy / sad / angry)",
              "desc": "要載入哪一個範例。"
            }
          },
          "summary": "載入內建的範例訓練資料。",
          "detail": "會換掉目前全部的訓練資料。載入後狀態是「已載入 24 句，尚未訓練」（心情範例），要再執行 [[train]]。\n\n| 範例 | 類別 | 句子數 |\n|---|---|---|\n| 心情 | 開心、難過、生氣 | 24 |\n| 防詐簡訊 | 詐騙、正常 | 30 |",
          "tips": "範例跟著介面語言：英文介面的心情範例是英文句子，類別是 happy、sad、angry。",
          "example": [
            {
              "t": "當 🏁 被點擊",
              "cat": "events",
              "type": "hat"
            },
            {
              "use": "loadSample",
              "args": {
                "SAMPLE": {
                  "v": "心情（開心／難過／生氣）",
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
                  "num": "2"
                }
              }
            }
          ]
        },
        {
          "opcode": "train",
          "type": "command",
          "text": "訓練模型",
          "textEn": "train model",
          "summary": "用目前的訓練資料訓練模型。",
          "detail": "KNN 的訓練很簡單：把每一句話切成詞，記下來。真正的比對是在判斷新句子時才做。\n\n完成後 [[getStatus]] 是「已訓練：24 句、3 類、K = 3」（心情範例）。",
          "tips": "載入資料後不會自動訓練。換了訓練資料或切詞方式，要再訓練一次；只改 K 不用。"
        },
        {
          "opcode": "clearData",
          "type": "command",
          "text": "清除訓練資料",
          "textEn": "clear training data",
          "summary": "刪掉全部的訓練資料和訓練好的模型。",
          "detail": "清除後要重新載入資料、再訓練。切詞方式和 K 不會改變。"
        },
        {
          "opcode": "addExample",
          "type": "command",
          "text": "加入訓練句子 [TEXT] 類別 [LABEL]",
          "textEn": "add training sentence [TEXT] label [LABEL]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "今天好開心",
              "valueEn": "I am so happy today",
              "desc": "訓練句子。"
            },
            "LABEL": {
              "type": "menu",
              "value": "開心",
              "valueEn": "happy",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "這個句子的類別。要用選單裡沒有的新類別，就放一個變數進來。"
            }
          },
          "summary": "加入一句訓練句子和它的類別。",
          "detail": "可以加在載入的資料後面，也可以從零開始一句一句加。句子或類別是空白時不加入。",
          "tips": "加完要執行 [[train]]，新句子才會有作用；不然分類會回傳「訓練資料已改變，請重新訓練模型」。"
        },
        {
          "opcode": "loadFromSheet",
          "type": "command",
          "text": "從 Google 資料 [DATA] 讀入訓練資料，句子欄 [TEXTCOL] 類別欄 [LABELCOL]",
          "textEn": "load training data from Google data [DATA] sentence column [TEXTCOL] label column [LABELCOL]",
          "args": {
            "DATA": {
              "type": "string",
              "value": " ",
              "desc": "試算表共用連結、「讀取的 Google 資料」積木，或 CSV 文字。"
            },
            "TEXTCOL": {
              "type": "string",
              "value": "句子",
              "valueEn": "sentence",
              "desc": "放句子的欄名，要和試算表第一列一樣。"
            },
            "LABELCOL": {
              "type": "string",
              "value": "類別",
              "valueEn": "label",
              "desc": "放類別的欄名，要和試算表第一列一樣。"
            }
          },
          "summary": "從 Google 試算表讀入訓練資料。",
          "detail": "試算表第一列是欄名，每一列是一句話和它的類別：\n\n| 句子 | 類別 |\n|---|---|\n| 今天考了一百分，好開心 | 開心 |\n| 我的小狗生病了，好難過 | 難過 |\n\n「Google 資料」可以放三種東西：\n\n- **試算表的共用連結**：直接貼上就可以\n- 「讀寫 Google 試算表」擴充功能的「讀取的 Google 資料」積木\n- CSV 文字\n\n會換掉目前全部的訓練資料。句子或類別空白的列會略過，狀態會寫略過幾列。讀入後要執行 [[train]]。",
          "tips": "試算表的共用要設成「知道連結的任何人都能檢視」。每個類別建議至少 10 句，各類別的句子數差不多比較好。",
          "example": [
            {
              "t": "當 🏁 被點擊",
              "cat": "events",
              "type": "hat"
            },
            {
              "use": "loadFromSheet",
              "args": {
                "DATA": "https://docs.google.com/spreadsheets/d/1nHT-HempOku8KgLnGTjqJYnLnLRgY2YTdHtcDJ-hyfU/edit?usp=sharing",
                "TEXTCOL": "句子",
                "LABELCOL": "類別"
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
                  "num": "2"
                }
              }
            }
          ]
        },
        {
          "opcode": "setData",
          "type": "command",
          "text": "設定資料為 [DATA]",
          "textEn": "set data to [DATA]",
          "args": {
            "DATA": {
              "type": "string",
              "value": " ",
              "desc": "試算表共用連結、「讀取的 Google 資料」積木，或 CSV 文字。"
            }
          },
          "hidden": true,
          "summary": "舊的讀入資料積木，已改用 [[loadFromSheet]]。（隱藏）",
          "detail": "積木區看不到，舊專案裡的仍可執行。固定用第一欄當句子、第二欄當類別。"
        },
        {
          "opcode": "dataCount",
          "type": "reporter",
          "text": "訓練句子數量",
          "textEn": "number of training sentences",
          "summary": "目前有幾句訓練資料。",
          "detail": "",
          "returns": "數字；沒有資料時是 0。"
        },
        {
          "opcode": "labelList",
          "type": "reporter",
          "text": "所有類別",
          "textEn": "all labels",
          "summary": "訓練資料裡所有的類別。",
          "detail": "依第一次出現的順序排列。",
          "returns": "用「、」連接的文字，例如「開心、難過、生氣」。"
        },
        {
          "opcode": "labelCount",
          "type": "reporter",
          "text": "類別 [LABEL] 的句子數量",
          "textEn": "number of sentences labelled [LABEL]",
          "args": {
            "LABEL": {
              "type": "menu",
              "value": "開心",
              "valueEn": "happy",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "類別。選單會列出訓練資料裡的類別，也可以放變數或自己打字。"
            }
          },
          "summary": "某個類別有幾句訓練資料。",
          "detail": "用來檢查各類別的句子數是不是差不多。",
          "returns": "數字；沒有這個類別時是 0。"
        }
      ]
    },
    {
      "name": "切詞",
      "intro": "決定中文句子要怎麼切成詞。兩句話像不像，是看有多少相同的詞，所以切法會影響結果。",
      "blocks": [
        {
          "opcode": "setSplit",
          "type": "command",
          "text": "中文切詞方式設為 [SPLIT]",
          "textEn": "split Chinese text into [SPLIT]",
          "args": {
            "SPLIT": {
              "type": "menu",
              "options": [
                "單字",
                "兩字一組",
                "單字與兩字一組"
              ],
              "value": "單字與兩字一組",
              "values": [
                "char",
                "bigram",
                "both"
              ],
              "optionsEn": [
                "single characters",
                "pairs of characters",
                "single characters and pairs"
              ],
              "valueEn": "single characters and pairs",
              "desc": "切詞的方式。"
            }
          },
          "summary": "設定中文句子怎麼切成詞。",
          "detail": "以「今天好開心」為例：\n\n| 切詞方式 | 切出來的詞 |\n|---|---|\n| 單字 | 今、天、好、開、心 |\n| 兩字一組 | 今天、天好、好開、開心 |\n| 單字與兩字一組（預設） | 上面兩種都要 |\n\n英文和數字一律以整個單字為單位，不受影響；標點、空白和表情符號是分隔。\n\n哪一種比較準要看資料，可以用 [[accuracy]] 比較。",
          "tips": "改了切詞方式要再執行 [[train]]，不然分類會回傳「切詞方式已改變，請重新訓練模型」。"
        },
        {
          "opcode": "wordsOf",
          "type": "reporter",
          "text": "[TEXT] 的詞",
          "textEn": "words of [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "今天好開心",
              "valueEn": "I am so happy today",
              "desc": "要切詞的句子。"
            }
          },
          "summary": "一個句子會被切成哪些詞。",
          "detail": "照目前的切詞方式切，重複的詞只算一次。用來看電腦「看到」的是什麼。\n\n下面的範例會說出「今 / 天 / 好 / 開 / 心 / 今天 / 天好 / 好開 / 開心」。",
          "returns": "用「 / 」分開的文字。",
          "example": [
            {
              "t": "當 🏁 被點擊",
              "cat": "events",
              "type": "hat"
            },
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "use": "wordsOf",
                  "args": {
                    "TEXT": "今天好開心"
                  }
                },
                "S": {
                  "num": "3"
                }
              }
            }
          ]
        }
      ]
    },
    {
      "name": "分類",
      "intro": "設定 K，判斷新句子，再看是哪幾句話投的票。",
      "blocks": [
        {
          "opcode": "setK",
          "type": "command",
          "text": "設定 K 為 [K]",
          "textEn": "set K to [K]",
          "args": {
            "K": {
              "type": "menu",
              "options": [
                "1",
                "3",
                "5",
                "7"
              ],
              "value": "3",
              "values": [
                "1",
                "3",
                "5",
                "7"
              ],
              "optionsEn": [
                "1",
                "3",
                "5",
                "7"
              ],
              "acceptReporters": true,
              "desc": "要找幾句。預設 3。"
            }
          },
          "summary": "設定找幾個最像的句子來投票。",
          "detail": "K 會影響類別和信心。心情範例的「今天好開心」都猜開心，但信心不同：\n\n| K | 開心的票數 | 信心 |\n|---|---|---|\n| 1 | 1 | 1 |\n| 3 | 3 | 1 |\n| 5 | 3 | 0.6 |\n| 7 | 4 | 0.5714 |\n\n- **K 太小**：只聽一兩句話，容易被一句特別的句子影響\n- **K 太大**：不太像的句子也來投票，信心會下降，也可能猜錯",
          "tips": "改 K 不用重新訓練。選單是 1、3、5、7（單數比較不會平手），也可以放變數；K 要是 1 到訓練句子數之間的整數。"
        },
        {
          "opcode": "classify",
          "type": "reporter",
          "text": "[TEXT] 的類別",
          "textEn": "label of [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "今天好開心",
              "valueEn": "I am so happy today",
              "desc": "要判斷的句子。"
            }
          },
          "summary": "判斷一個句子是哪一個類別。",
          "detail": "找出最像的 K 句話，回傳得票最多的類別；平手時由最像的那一句決定。\n\n下面的範例會說出「開心」。",
          "returns": "類別。不能判斷時回傳提示文字，例如「請先訓練模型」「找不到相似的句子，請多加一些訓練資料」。",
          "example": [
            {
              "t": "當 🏁 被點擊",
              "cat": "events",
              "type": "hat"
            },
            {
              "use": "loadSample",
              "args": {
                "SAMPLE": {
                  "v": "心情（開心／難過／生氣）",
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
                  "use": "classify",
                  "args": {
                    "TEXT": "今天好開心"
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
          "opcode": "isLabel",
          "type": "boolean",
          "text": "[TEXT] 是 [LABEL]？",
          "textEn": "[TEXT] is [LABEL]?",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "今天好開心",
              "valueEn": "I am so happy today",
              "desc": "要判斷的句子。"
            },
            "LABEL": {
              "type": "menu",
              "value": "開心",
              "valueEn": "happy",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "要比對的類別。"
            }
          },
          "summary": "判斷結果是不是某個類別。",
          "detail": "可以直接放進「如果」積木。",
          "returns": "是或否；還沒訓練或不能判斷時是「否」。"
        },
        {
          "opcode": "confidence",
          "type": "reporter",
          "text": "[TEXT] 的信心",
          "textEn": "confidence for [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "今天好開心",
              "valueEn": "I am so happy today",
              "desc": "要判斷的句子。"
            }
          },
          "summary": "K 句裡有多少比例投給答案。",
          "detail": "信心 ＝ 得票數 ÷ K。K ＝ 3 時，3 票是 1、2 票是 0.6667、1 票是 0.3333。\n\n有相同詞的句子不到 K 句時，仍然除以 K，所以信心會比較低。",
          "returns": "0～1 的數字，最多 4 位小數。不能判斷時回傳提示文字，例如「請先訓練模型」「找不到相似的句子，請多加一些訓練資料」。",
          "tips": "信心高不代表真的很像。「明天要去露營」在心情範例（K ＝ 3）信心有 0.6667，但最像的一句相似度只有 0.04。要看有多像，請用 [[showTable]]。"
        },
        {
          "opcode": "reasons",
          "type": "reporter",
          "text": "[TEXT] 的判斷依據",
          "textEn": "nearest sentences to [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "今天好開心",
              "valueEn": "I am so happy today",
              "desc": "要判斷的句子。"
            }
          },
          "summary": "是哪幾句訓練資料投的票。",
          "detail": "列出最像的 K 句話和它們的類別，最像的排最前面。\n\n「我的貓不見了，好難過」（K ＝ 3）的判斷依據是「我的小狗生病了，好難過（難過）、他拿走我的鉛筆還不承認，太過分了（生氣）、考試沒考好，心情很難過（難過）」。",
          "returns": "用「、」連接的句子。不能判斷時回傳提示文字，例如「請先訓練模型」「找不到相似的句子，請多加一些訓練資料」。"
        },
        {
          "opcode": "showTable",
          "type": "command",
          "text": "顯示鄰居表",
          "textEn": "show neighbor table",
          "summary": "打開鄰居表視窗，看最後一次判斷的過程。",
          "detail": "鄰居表有：\n\n- 設定（切詞方式、K、訓練句子數）\n- 新句子和它切成的詞\n- 預測結果、信心的算式、每個類別得幾票\n- 最像的 K 句話：類別、相似度（相同幾個 ÷ 全部幾個）、切成的詞，和新句子相同的詞會標色\n\n視窗開著時，判斷新句子會自動更新。",
          "tips": "要先用 [[classify]] 這類積木判斷過一句話，不然狀態會寫「請先進行一次預測」。瀏覽器擋住新視窗時，會改在 OSEP 頁面上顯示。"
        },
        {
          "opcode": "closeTable",
          "type": "command",
          "text": "關閉鄰居表",
          "textEn": "close neighbor table",
          "summary": "關閉鄰居表視窗。",
          "detail": "新視窗和頁面上的浮動視窗都會關掉。"
        }
      ]
    },
    {
      "name": "檢查模型",
      "intro": "讀出目前的狀態，或用交叉驗證算正確率。",
      "blocks": [
        {
          "opcode": "getStatus",
          "type": "reporter",
          "text": "分類器狀態",
          "textEn": "classifier status",
          "summary": "目前的狀態。",
          "detail": "| 狀態 | 什麼時候 |\n|---|---|\n| 尚未載入資料 | 剛開始，或 [[clearData]] 之後 |\n| 正在讀取試算表… | [[loadFromSheet]] 用連結讀取中 |\n| 已載入 24 句，尚未訓練 | 載入資料之後 |\n| 請先載入或加入訓練資料 | 沒有資料就訓練 |\n| 已訓練：24 句、3 類、K = 3 | [[train]] 之後 |\n| …（「開心」只有 4 筆資料，建議每類至少 10 句） | 某個類別的句子數比 K 還少 |\n| 訓練資料已改變，請重新訓練模型 | 訓練後又用了 [[addExample]] |\n| 切詞方式已改變，請重新訓練模型 | 訓練後又改了 [[setSplit]] |\n| K 要在 1 到 24 之間 | [[setK]] 的數字不對 |\n| 請先進行一次預測 | 還沒判斷過句子就 [[showTable]] |\n| 資料裡沒有「句子」欄（有：…） | 欄名打錯 |\n| 讀不到試算表，請把共用設定改成「知道連結的任何人都能檢視」 | 試算表沒有共用，或連結不對 |\n| 新分頁被擋住了：請點畫面上的連結，或允許此網站開啟彈出視窗 | [[openSample]] 開不了新分頁 |\n| 瀏覽器擋住了新視窗，鄰居表改在本頁顯示 | [[showTable]] 開不了新視窗 |",
          "returns": "文字。"
        },
        {
          "opcode": "accuracy",
          "type": "reporter",
          "text": "交叉驗證正確率",
          "textEn": "cross-validation accuracy",
          "summary": "用交叉驗證算出模型的正確率。",
          "detail": "把訓練句子平均分成 5 份，每次拿 1 份當考題、用其他 4 份當鄰居來猜，5 份輪流考完，看總共猜對幾成。這樣量到的是面對**沒看過的句子**時的表現。\n\n心情範例（中文）：\n\n| K | 單字 | 兩字一組 | 單字與兩字一組 |\n|---|---|---|---|\n| 1 | 0.5417 | 0.7917 | 0.7917 |\n| 3 | 0.5833 | 0.8333 | 0.7083 |\n| 5 | 0.5 | 0.875 | 0.4583 |\n| 7 | 0.3333 | 0.875 | 0.4167 |\n\n同一份資料和設定，每次算出來都一樣。",
          "returns": "0～1 的數字，最多 4 位小數。還沒訓練時是「請先訓練模型」；某個類別不到 5 句時是「「…」資料太少，無法計算交叉驗證正確率」。",
          "tips": "單純貝氏的交叉驗證是每次只拿掉一句，分法不同，兩邊的數字只能大致比較。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "猜心情",
      "intro": "載入心情範例，輸入一句話，角色說出類別、信心和判斷依據，再打開鄰居表。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "loadSample",
          "args": {
            "SAMPLE": {
              "v": "心情（開心／難過／生氣）",
              "menu": true
            }
          }
        },
        {
          "use": "train"
        },
        {
          "use": "setK",
          "args": {
            "K": {
              "v": "3",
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
              "t": "詢問 [Q] 並等待",
              "cat": "sensing",
              "args": {
                "Q": "說說你今天的心情"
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
                    "A": "我猜是「",
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": {
                          "use": "classify",
                          "args": {
                            "TEXT": {
                              "t": "詢問的答案",
                              "cat": "sensing",
                              "type": "reporter"
                            }
                          }
                        },
                        "B": {
                          "t": "字串組合 [A] [B]",
                          "cat": "operators",
                          "type": "reporter",
                          "args": {
                            "A": "」，信心 ",
                            "B": {
                              "use": "confidence",
                              "args": {
                                "TEXT": {
                                  "t": "詢問的答案",
                                  "cat": "sensing",
                                  "type": "reporter"
                                }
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
                    "A": "最像的句子：",
                    "B": {
                      "use": "reasons",
                      "args": {
                        "TEXT": {
                          "t": "詢問的答案",
                          "cat": "sensing",
                          "type": "reporter"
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
              "use": "showTable"
            }
          ]
        }
      ],
      "explain": "輸入「我的貓不見了，好難過」：說出「我猜是「難過」，信心 0.6667」，最像的句子有兩句難過、一句生氣。鄰居表會標出每一句和你的句子相同的詞。"
    },
    {
      "title": "K 會影響什麼",
      "intro": "同一句話用不同的 K 判斷，看類別和信心怎麼變。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "loadSample",
          "args": {
            "SAMPLE": {
              "v": "心情（開心／難過／生氣）",
              "menu": true
            }
          }
        },
        {
          "use": "train"
        },
        {
          "t": "詢問 [Q] 並等待",
          "cat": "sensing",
          "args": {
            "Q": "輸入一句話"
          }
        },
        {
          "use": "setK",
          "args": {
            "K": {
              "v": "1",
              "menu": true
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
                "A": "K = 1：",
                "B": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "use": "classify",
                      "args": {
                        "TEXT": {
                          "t": "詢問的答案",
                          "cat": "sensing",
                          "type": "reporter"
                        }
                      }
                    },
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": "，信心 ",
                        "B": {
                          "use": "confidence",
                          "args": {
                            "TEXT": {
                              "t": "詢問的答案",
                              "cat": "sensing",
                              "type": "reporter"
                            }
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
        },
        {
          "use": "setK",
          "args": {
            "K": {
              "v": "3",
              "menu": true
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
                "A": "K = 3：",
                "B": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "use": "classify",
                      "args": {
                        "TEXT": {
                          "t": "詢問的答案",
                          "cat": "sensing",
                          "type": "reporter"
                        }
                      }
                    },
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": "，信心 ",
                        "B": {
                          "use": "confidence",
                          "args": {
                            "TEXT": {
                              "t": "詢問的答案",
                              "cat": "sensing",
                              "type": "reporter"
                            }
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
        },
        {
          "use": "setK",
          "args": {
            "K": {
              "v": "5",
              "menu": true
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
                "A": "K = 5：",
                "B": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "use": "classify",
                      "args": {
                        "TEXT": {
                          "t": "詢問的答案",
                          "cat": "sensing",
                          "type": "reporter"
                        }
                      }
                    },
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": "，信心 ",
                        "B": {
                          "use": "confidence",
                          "args": {
                            "TEXT": {
                              "t": "詢問的答案",
                              "cat": "sensing",
                              "type": "reporter"
                            }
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
        },
        {
          "use": "setK",
          "args": {
            "K": {
              "v": "7",
              "menu": true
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
                "A": "K = 7：",
                "B": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "use": "classify",
                      "args": {
                        "TEXT": {
                          "t": "詢問的答案",
                          "cat": "sensing",
                          "type": "reporter"
                        }
                      }
                    },
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": "，信心 ",
                        "B": {
                          "use": "confidence",
                          "args": {
                            "TEXT": {
                              "t": "詢問的答案",
                              "cat": "sensing",
                              "type": "reporter"
                            }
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
      ],
      "explain": "輸入「今天好開心」：都是開心，信心依序是 1、1、0.6、0.5714。輸入「明天要去露營」：K ＝ 1 猜開心、K ＝ 3 猜難過、K ＝ 5 又變成開心，因為沒有一句真的像，結果很不穩定。改 K 不用重新訓練。"
    },
    {
      "title": "比較切詞方式",
      "intro": "同一份資料換三種切詞方式，看哪一種交叉驗證正確率最高。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "loadSample",
          "args": {
            "SAMPLE": {
              "v": "心情（開心／難過／生氣）",
              "menu": true
            }
          }
        },
        {
          "use": "setK",
          "args": {
            "K": {
              "v": "3",
              "menu": true
            }
          }
        },
        {
          "use": "setSplit",
          "args": {
            "SPLIT": {
              "v": "單字",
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
                "A": "單字：",
                "B": {
                  "use": "accuracy"
                }
              }
            },
            "S": {
              "num": "2"
            }
          }
        },
        {
          "use": "setSplit",
          "args": {
            "SPLIT": {
              "v": "兩字一組",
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
                "A": "兩字一組：",
                "B": {
                  "use": "accuracy"
                }
              }
            },
            "S": {
              "num": "2"
            }
          }
        },
        {
          "use": "setSplit",
          "args": {
            "SPLIT": {
              "v": "單字與兩字一組",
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
                "A": "單字與兩字一組：",
                "B": {
                  "use": "accuracy"
                }
              }
            },
            "S": {
              "num": "2"
            }
          }
        }
      ],
      "explain": "心情範例（K ＝ 3）依序說出 0.5833、0.8333、0.7083。把範例換成防詐簡訊，是 0.8667、0.8、0.9。每次換切詞方式都要重新訓練。"
    },
    {
      "title": "防詐簡訊小幫手",
      "intro": "貼上一則簡訊，如果像詐騙就提醒，並說出最像的訓練句子。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "loadSample",
          "args": {
            "SAMPLE": {
              "v": "防詐簡訊（詐騙／正常）",
              "menu": true
            }
          }
        },
        {
          "use": "train"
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
                "Q": "貼上一則簡訊"
              }
            },
            {
              "t": "如果 [C] 那麼",
              "cat": "control",
              "type": "c",
              "args": {
                "C": {
                  "use": "isLabel",
                  "args": {
                    "TEXT": {
                      "t": "詢問的答案",
                      "cat": "sensing",
                      "type": "reporter"
                    },
                    "LABEL": {
                      "v": "詐騙",
                      "menu": true
                    }
                  }
                }
              },
              "body": [
                {
                  "t": "說出 [M] 持續 [S] 秒",
                  "cat": "looks",
                  "args": {
                    "M": "小心！這則簡訊很像詐騙。",
                    "S": {
                      "num": "2"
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
                    "A": "最像的句子：",
                    "B": {
                      "use": "reasons",
                      "args": {
                        "TEXT": {
                          "t": "詢問的答案",
                          "cat": "sensing",
                          "type": "reporter"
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
          ]
        }
      ],
      "explain": "輸入「您的帳戶異常，請點擊連結」：最像的 3 句都是詐騙，會提醒小心。輸入「明天記得帶作業」：最像的 3 句都是正常，不會提醒。結果只能當參考，真的收到可疑簡訊請打 165 反詐騙專線。"
    },
    {
      "title": "用自己的 Google 試算表",
      "intro": "直接貼上試算表的共用連結，讀入訓練資料。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "loadFromSheet",
          "args": {
            "DATA": "https://docs.google.com/spreadsheets/d/1nHT-HempOku8KgLnGTjqJYnLnLRgY2YTdHtcDJ-hyfU/edit?usp=sharing",
            "TEXTCOL": "句子",
            "LABELCOL": "類別"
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
              "num": "2"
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
                "A": "類別：",
                "B": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "use": "labelList"
                    },
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": "，共 ",
                        "B": {
                          "t": "字串組合 [A] [B]",
                          "cat": "operators",
                          "type": "reporter",
                          "args": {
                            "A": {
                              "use": "dataCount"
                            },
                            "B": " 句"
                          }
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
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "正確率：",
                "B": {
                  "use": "accuracy"
                }
              }
            },
            "S": {
              "num": "2"
            }
          }
        }
      ],
      "explain": "範例裡的連結是心情範例的試算表，會說出「已訓練：24 句、3 類、K = 3」。換成自己的試算表時，第一列要有「句子」「類別」兩個欄名，共用設成「知道連結的任何人都能檢視」。類別寫什麼都可以。"
    }
  ],
  "faq": [
    {
      "q": "分類積木說「請先訓練模型」？",
      "a": "載入資料後不會自動訓練，要在分類之前放 [[train]]。換了訓練資料或切詞方式，也要再訓練一次。"
    },
    {
      "q": "和「文字分類（單純貝氏）」有什麼不同？",
      "a": "| | KNN | 單純貝氏 |\n|---|---|---|\n| 怎麼判斷 | 找最像的 K 句話投票 | 看每個詞常出現在哪個類別，算機率 |\n| 判斷依據 | 最像的句子 | 影響最大的詞 |\n| 信心 | 票數 ÷ K | 算出來的機率 |\n\n兩個擴充功能的範例資料相同，可以輸入同一句話比較。"
    },
    {
      "q": "「我不開心」為什麼猜成開心？",
      "a": "KNN 只看有沒有相同的詞，不懂「不」的意思。「我不開心」和「老師說我的畫很棒，好開心」有相同的「開心」，所以被當成很像。可以在訓練資料裡多加幾句「不開心」，標成難過。"
    },
    {
      "q": "說「找不到相似的句子」？",
      "a": "這句話切出來的詞，在訓練資料裡一個都沒有。多加一些訓練句子，或換一種說法。"
    },
    {
      "q": "正確率很低怎麼辦？",
      "a": "- 換 K（[[setK]]）和切詞方式（[[setSplit]]）比較看看\n- 每個類別多加一些句子，而且讓同一類的句子有共同的詞\n- 各類別的句子數差不多，不然句子多的類別比較容易當鄰居"
    },
    {
      "q": "在舊版找不到這個擴充功能？",
      "a": "目前只在 OSEP 新版。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-15",
      "text": "擴充功能建立（切詞、相似度、K、鄰居表、交叉驗證、Google 資料）"
    },
    {
      "date": "2026-12-17",
      "text": "和文字分類（單純貝氏）統一積木文字與順序；新增開啟範例資料、載入範例、清除訓練資料、所有類別；讀入 Google 資料可以指定欄名；建立說明頁"
    },
    {
      "date": "2026-12-17",
      "text": "開另一個專案時，資料和設定會恢復預設"
    }
  ]
});
