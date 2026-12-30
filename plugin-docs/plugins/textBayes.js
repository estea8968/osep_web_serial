/*
 * 文字分類（單純貝氏） 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "textBayes",
  "name": "文字分類（單純貝氏）",
  "nameEn": "Text Classifier (Naive Bayes)",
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
    "primary": "#3A7BD5",
    "secondary": "#2F66B3",
    "tertiary": "#244F8C"
  },
  "card": "images/textBayes/card.png",
  "icon": "images/textBayes/small.svg",
  "blockIcon": "images/textBayes/block-icon.svg",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_textBayes",
  "tagline": "用已經標好類別的句子訓練，讓電腦把新的句子分到最可能的類別。用單純貝氏計算，全部在瀏覽器裡完成，不用網路。",
  "overview": "這是文字的**監督式學習**：先給電腦很多已經標好答案（類別）的句子，它從裡面學到每個類別常出現哪些詞，再用這些詞判斷新的句子。類別的數量不限，例如開心／難過／生氣、詐騙／正常、運動／美食／科技／天氣。\n\n### 步驟\n1. **訓練資料**：用 [[openSample]] 先看範例內容、[[loadSample]] 載入範例，或用 [[loadFromSheet]] 讀入 Google 試算表的「句子」「類別」兩欄\n2. **切詞**：每個句子自動切成詞。中文可以選單字、兩字一組或兩者（[[setSplit]]，預設單字與兩字一組），英文以單字為單位，標點和空白是分隔\n3. **訓練**：[[train]] 數出每個詞在每個類別出現幾次\n4. **分類**：[[classify]] 算出新句子屬於每個類別的機率，回傳機率最大的類別；[[reasons]] 說出是哪幾個詞讓它這樣判斷\n5. **檢查**：[[accuracy]] 用交叉驗證算正確率，[[showTable]] 打開模型表看全部的計算\n\n### 單純貝氏怎麼算\n- P(類別) ＝ 這個類別的句子數 ÷ 全部句子數\n- P(詞｜類別) ＝（這個詞在這個類別出現的次數 ＋ 1）÷（這個類別的總詞數 ＋ 詞彙數）。加 1 是為了讓沒在這個類別出現過的詞，機率也不會是 0\n- 分數 ＝ P(類別) × 句子裡每個詞的 P(詞｜類別)，再把各類別的分數換成加起來是 1 的機率\n- 訓練資料裡沒出現過的詞直接略過\n\n「單純」的意思是假設每個詞各自獨立，不管詞的順序。所以它不懂句子的意思，「我不開心」裡有「開心」，還是可能被分到開心。\n\n### 範例資料\n| 範例 | 類別 | 句子數 | 交叉驗證正確率（單字與兩字一組） |\n|---|---|---|---|\n| 心情 | 開心、難過、生氣 | 24（各 8） | 0.75 |\n| 防詐簡訊 | 詐騙、正常 | 30 | 0.8 |\n\n心情範例是擴充功能自己寫的；防詐簡訊的前 10 則來自 116 年度新北市貓咪盃「智慧防詐訊息偵測員」的題目，其他 20 則是自己寫的。英文介面的心情範例是英文句子，防詐簡訊仍是中文。\n\n> 這個擴充功能只在 OSEP **新版**。舊版還沒有。\n\n> ! 訓練資料越少，結果越不穩定。判斷結果只能當參考。\n\n擴充功能作者：Andrew Yang。取代原本的「關鍵字風險偵測」：關鍵字風險偵測只能分兩類、特徵要自己設定，這個擴充功能可以分很多類，也會自己找詞。",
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
          "detail": "會取代目前所有的訓練資料。\n\n| 範例 | 類別 | 句子 |\n|---|---|---|\n| 心情 | 開心、難過、生氣 | 24 則，每類 8 則，例：「今天考了一百分，好開心」 |\n| 防詐簡訊 | 詐騙、正常 | 30 則，例：「您的帳戶異常，請立即點擊連結」 |\n\n載入後 [[getStatus]] 是「已載入範例：24 則句子、3 個類別」。\n\n下面的範例會說出「開心、難過、生氣」。",
          "tips": "載入後不用再按 [[train]]，分類的積木會自己訓練。",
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
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "use": "labelList"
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
          "detail": "數出每個詞在每個類別出現幾次。完成後 [[getStatus]] 是「已用 24 則句子訓練：3 個類別、344 個詞」（心情範例）。只有一個類別時沒辦法分類，狀態會請你加入其他類別的句子。",
          "tips": "載入資料後不會自動訓練，要執行這塊才能分類。之後改了訓練資料、切詞方式或關鍵字特徵，也要再訓練一次；沒有重新訓練時，分類的積木會回傳「訓練資料或設定已改變，請重新訓練模型」。"
        },
        {
          "opcode": "clearData",
          "type": "command",
          "text": "清除訓練資料",
          "textEn": "clear training data",
          "summary": "刪掉所有訓練句子。",
          "detail": "切詞方式不變。清掉之後分類的積木回傳空白，狀態是「還沒有訓練資料」。"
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
              "desc": "這個句子的類別。"
            }
          },
          "summary": "加入一則訓練句子和它的類別。",
          "detail": "句子或類別是空白時不加入。"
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
              "desc": "放「讀寫 Google 試算表」擴充功能的「讀取的 Google 資料」積木。"
            },
            "TEXTCOL": {
              "type": "string",
              "value": "句子",
              "valueEn": "sentence",
              "desc": "句子那一欄的欄名，預設「句子」。"
            },
            "LABELCOL": {
              "type": "string",
              "value": "類別",
              "valueEn": "label",
              "desc": "類別那一欄的欄名，預設「類別」。"
            }
          },
          "summary": "把 Google 試算表的資料讀進來當訓練資料。",
          "detail": "會取代目前所有的訓練資料。句子或類別是空白的那一列略過。欄名比對時全形半形、大小寫、前後空白都不計較。\n\n試算表的寫法：\n\n| 句子 | 類別 |\n|---|---|\n| 今天體育課打籃球 | 運動 |\n| 夜市的雞排又香又脆 | 美食 |\n| 今天下大雨，記得帶傘 | 天氣 |\n\n先用「取得 Google 試算表共用連結 [ ]」讀取試算表（共用設成知道連結的人都能檢視），再用這塊積木。欄名打錯時，[[getStatus]] 會列出試算表有哪些欄。",
          "tips": "「讀寫 Google 試算表」擴充功能要另外加入。"
        },
        {
          "opcode": "dataCount",
          "type": "reporter",
          "text": "訓練句子數量",
          "textEn": "number of training sentences",
          "summary": "目前有幾則訓練句子。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "dataProp",
          "type": "reporter",
          "text": "第 [N] 則訓練句子的 [PROP]",
          "textEn": "training sentence [N] [PROP]",
          "args": {
            "N": {
              "type": "number",
              "value": "1",
              "desc": "第幾則，從 1 開始。"
            },
            "PROP": {
              "type": "menu",
              "options": [
                "句子",
                "類別"
              ],
              "value": "句子",
              "values": [
                "text",
                "label"
              ],
              "optionsEn": [
                "sentence",
                "label"
              ],
              "valueEn": "sentence",
              "acceptReporters": true,
              "desc": "要句子還是類別。"
            }
          },
          "summary": "第 N 則訓練句子的內容或類別。",
          "detail": "下面的範例會說出「開心：今天考了一百分，好開心」。",
          "returns": "文字；沒有第 N 則時是空白。",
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
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "use": "dataProp",
                      "args": {
                        "N": {
                          "num": "1"
                        },
                        "PROP": {
                          "v": "類別",
                          "menu": true
                        }
                      }
                    },
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": "：",
                        "B": {
                          "use": "dataProp",
                          "args": {
                            "N": {
                              "num": "1"
                            },
                            "PROP": {
                              "v": "句子",
                              "menu": true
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
          "opcode": "labelList",
          "type": "reporter",
          "text": "所有類別",
          "textEn": "all labels",
          "summary": "訓練資料裡所有的類別。",
          "detail": "依類別第一次出現的順序。",
          "returns": "用「、」連接的文字，例：「開心、難過、生氣」。"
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
              "desc": "類別。選單會列出訓練資料裡的類別，也可以放變數或自己打。"
            }
          },
          "summary": "某個類別有幾則訓練句子。",
          "detail": "",
          "returns": "數字；沒有這個類別時是 0。"
        }
      ]
    },
    {
      "name": "切詞",
      "intro": "決定中文句子要怎麼切成詞。切法會影響正確率，可以每種都試試看。",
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
              "desc": "切詞方式。"
            }
          },
          "summary": "設定中文句子要怎麼切成詞。",
          "detail": "以「今天好開心」為例：\n\n| 切詞方式 | 切出來的詞 |\n|---|---|\n| 單字 | 今、天、好、開、心 |\n| 兩字一組 | 今天、天好、好開、開心 |\n| 單字與兩字一組（預設） | 上面兩種都要 |\n\n英文、數字一律以單字為單位，不受這個設定影響。只有一個字的中文（例：被標點隔開的「好」）在兩字一組時就是那個字。\n\n哪一種比較好要看資料：心情範例用兩字一組最準（0.875，單字 0.6667），因為「開心」「難過」這些詞會重複出現；主題分類（運動、美食…）的句子很少有共同的兩字詞，常常是單字比較準。",
          "tips": "改了之後用 [[accuracy]] 比較正確率。"
        },
        {
          "opcode": "setAuto",
          "type": "command",
          "text": "自動找詞 [ONOFF]",
          "textEn": "find words automatically [ONOFF]",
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
          "summary": "開啟或關閉自動切詞。",
          "detail": "平常保持開啟。關閉後句子不會切成詞，只剩關鍵字特徵可用；沒有關鍵字特徵時，每個句子都沒有詞可以判斷。"
        },
        {
          "opcode": "addKeyword",
          "type": "command",
          "text": "加入關鍵字特徵 [NAME] 關鍵字 [KEYWORDS]",
          "textEn": "add keyword feature [NAME] keywords [KEYWORDS]",
          "args": {
            "NAME": {
              "type": "string",
              "value": "連結",
              "valueEn": "link",
              "desc": "特徵名稱。"
            },
            "KEYWORDS": {
              "type": "string",
              "value": "連結、網址、點擊",
              "valueEn": "link、url、click",
              "desc": "關鍵字，用頓號、逗號或分號分開。"
            }
          },
          "summary": "加入一個關鍵字特徵。",
          "detail": "句子包含任何一個關鍵字時，多一個特徵詞「#名稱」。"
        },
        {
          "opcode": "clearKeywords",
          "type": "command",
          "text": "清除關鍵字特徵",
          "textEn": "clear keyword features",
          "summary": "刪掉所有關鍵字特徵。",
          "detail": ""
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
              "desc": "句子。"
            }
          },
          "summary": "一個句子會被切成哪些詞。",
          "detail": "照目前的切詞方式切。用來看模型「看到」的是什麼。\n\n下面的範例會說出「今、天、好、開、心、今天、天好、好開、開心」。",
          "returns": "用「、」連接的文字。",
          "example": [
            {
              "t": "當 🏁 被點擊",
              "cat": "events",
              "type": "hat"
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
                  "num": "2"
                }
              }
            }
          ]
        }
      ]
    },
    {
      "name": "分類",
      "intro": "用模型判斷新句子，打開模型表看計算過程。要先執行 [[train]]；訓練資料或設定改過，也要再訓練一次。",
      "blocks": [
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
          "summary": "判斷一個句子最可能是哪一個類別。",
          "detail": "回傳機率最大的類別。句子裡的詞都沒在訓練資料出現過時，只能依各類別句子的比例來猜，狀態會寫「沒有認得的詞」。\n\n下面的範例會說出「開心」。",
          "returns": "類別；還沒訓練時是「請先訓練模型」。",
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
          "opcode": "probability",
          "type": "reporter",
          "text": "[TEXT] 是 [LABEL] 的機率",
          "textEn": "probability that [TEXT] is [LABEL]",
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
              "desc": "類別。"
            }
          },
          "summary": "一個句子屬於某個類別的機率。",
          "detail": "下面的範例會說出 0.9891。",
          "returns": "0～1 的數字，最多 4 位小數；所有類別的機率加起來是 1。",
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
                  "use": "probability",
                  "args": {
                    "TEXT": "氣死我了",
                    "LABEL": {
                      "v": "生氣",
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
          "summary": "判斷結果那個類別的機率。",
          "detail": "等於 [[probability]] 填入 [[classify]] 回傳的類別。只有兩個類別時最少是 0.5，三個類別時最少約 0.33。數字越接近 1 越有把握。",
          "returns": "0～1 的數字；還沒訓練時是「請先訓練模型」。"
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
              "desc": "類別。"
            }
          },
          "summary": "判斷結果是不是某個類別。",
          "detail": "可以直接放進「如果」積木。",
          "returns": "是或否。"
        },
        {
          "opcode": "reasons",
          "type": "reporter",
          "text": "[TEXT] 的判斷依據",
          "textEn": "key words for [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "今天好開心",
              "valueEn": "I am so happy today",
              "desc": "要判斷的句子。"
            }
          },
          "summary": "是句子裡的哪些詞讓模型這樣判斷。",
          "detail": "把句子裡的詞依「在判斷出的類別比在其他類別常出現多少」排序，取前 3 個。例：「我的貓不見了，好難過」判斷為難過，依據是「難、難過、過」。",
          "returns": "最多 3 個詞，用「、」連接；沒有明顯的詞時是空白。"
        },
        {
          "opcode": "topWords",
          "type": "reporter",
          "text": "類別 [LABEL] 最有代表性的 [N] 個詞",
          "textEn": "top [N] words of label [LABEL]",
          "args": {
            "LABEL": {
              "type": "menu",
              "value": "開心",
              "valueEn": "happy",
              "dynamic": true,
              "acceptReporters": true,
              "desc": "類別。"
            },
            "N": {
              "type": "number",
              "value": "5",
              "desc": "要幾個詞。"
            }
          },
          "summary": "一個類別最有代表性的詞。",
          "detail": "在這個類別出現得比其他類別多很多的詞排在前面。心情範例的前 3 名：開心「開、好開、開心」，難過「難、難過、傷」，生氣「氣、真、弟」。\n\n「真」「弟」這種詞不是情緒詞，只是剛好常出現在生氣的句子裡（例：「弟弟又弄濕我的作業，氣死我了」）。這就是模型從資料學到的東西，不一定和人想的一樣。",
          "returns": "用「、」連接的詞，最多 50 個。"
        },
        {
          "opcode": "showTable",
          "type": "command",
          "text": "顯示模型表",
          "textEn": "show model table",
          "summary": "打開模型表視窗。",
          "detail": "模型表有：\n\n- 設定（切詞方式、詞彙數）和計算公式\n- 每個類別的句子數、P(類別)、總詞數、最有代表性的詞\n- 最後分類的句子：每個詞在各類別出現幾次、各類別的機率、略過的詞\n- 交叉驗證的結果表（每個類別猜成什麼）\n- 所有訓練句子和交叉驗證猜的類別，猜錯的標紅色\n- 模型學到的所有的詞：每個詞在各類別出現幾次（最多列 2000 個）；訓練句子裡沒出現過、沒有作用的關鍵字特徵也會列出來\n\n視窗開著時，資料改變或分類新句子會自動更新。瀏覽器擋住彈出視窗時，改在 OSEP 頁面上顯示浮動視窗。訓練句子超過 300 則時，要先用 [[accuracy]] 算過，表裡才有交叉驗證。"
        },
        {
          "opcode": "closeTable",
          "type": "command",
          "text": "關閉模型表",
          "textEn": "close model table",
          "summary": "關閉模型表視窗。",
          "detail": "新視窗和浮動視窗都會關掉。"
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
          "detail": "| 狀態 | 什麼時候 |\n|---|---|\n| 準備好了：請加入訓練句子 | 剛開始 |\n| 已載入範例：24 則句子、3 個類別，尚未訓練 | [[loadSample]] |\n| 從 Google 資料讀入 48 則訓練句子，尚未訓練 | [[loadFromSheet]] 成功 |\n| Google 資料格式不對：請放「讀寫 Google 試算表」的「讀取的 Google 資料」積木 | [[loadFromSheet]] 拿到別的東西 |\n| Google 資料裡沒有「句子」欄（有：…） | 欄名打錯 |\n| 已用 24 則句子訓練：3 個類別、344 個詞 | [[train]] |\n| 還沒有訓練資料 | [[clearData]] |\n| 請先載入或加入訓練資料 | 沒有句子時訓練或分類 |\n| 請先訓練模型 | 還沒 [[train]] 就分類 |\n| 訓練資料或設定已改變，請重新訓練模型 | 訓練後又改了資料或設定 |\n| 只有一個類別「開心」：請加入其他類別的句子 | 只有一個類別 |\n| 開心（機率 0.9976） | 分類之後 |\n| 開心（機率 0.3333；沒有認得的詞，只看各類別的比例） | 句子裡的詞都沒看過 |\n| 交叉驗證：24 則猜對 18 則 | [[accuracy]] |\n| 已在新分頁開啟範例試算表 | [[openSample]] |\n| 新分頁被擋住了：請點畫面上的連結，或允許此網站開啟彈出視窗 | [[openSample]] 開不了新分頁 |\n| 彈出視窗被擋住，改在本頁顯示 | [[showTable]] 開不了新視窗 |",
          "returns": "文字。"
        },
        {
          "opcode": "accuracy",
          "type": "reporter",
          "text": "交叉驗證正確率",
          "textEn": "cross-validation accuracy",
          "summary": "用交叉驗證算出模型的正確率。",
          "detail": "用「留一法」：每次拿掉一則訓練句子，用其他句子訓練，再猜拿掉的那一則，最後看猜對幾則。這樣量到的是模型面對**沒看過的句子**時的表現。\n\n| 範例 | 單字 | 兩字一組 | 單字與兩字一組 |\n|---|---|---|---|\n| 心情 | 0.6667 | 0.875 | 0.75 |\n| 防詐簡訊 | 0.7333 | 0.8667 | 0.8 |\n\n狀態會寫「交叉驗證：24 則猜對 18 則」，模型表裡有每個類別猜對、猜錯的表格。",
          "returns": "0～1 的數字；不到兩個類別時是空白，還沒訓練時是「請先訓練模型」。",
          "tips": "句子很多時要算比較久（每一則都要重新訓練一次）。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "猜心情",
      "intro": "載入心情範例，輸入一句話，角色說出類別、信心和判斷依據。",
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
                    "A": "因為有：",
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
                  "num": "2"
                }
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
                      "v": "生氣",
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
                    "M": "先深呼吸，冷靜一下。",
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
      "explain": "輸入「我的貓不見了，好難過」：說出「我猜是「難過」，信心 0.969」和「因為有：難、難過、過」。輸入「xyz」：這個詞沒在訓練資料出現過，三個類別機率一樣（0.3333），回傳第一個類別「開心」。"
    },
    {
      "title": "看每個類別的機率",
      "intro": "同一句話，說出切出來的詞和三個類別的機率，再打開模型表看怎麼算的。",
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
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "type": "reporter",
              "args": {
                "A": "切成：",
                "B": {
                  "use": "wordsOf",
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
                "A": "開心 ",
                "B": {
                  "use": "probability",
                  "args": {
                    "TEXT": {
                      "t": "詢問的答案",
                      "cat": "sensing",
                      "type": "reporter"
                    },
                    "LABEL": {
                      "v": "開心",
                      "menu": true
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
                "A": "難過 ",
                "B": {
                  "use": "probability",
                  "args": {
                    "TEXT": {
                      "t": "詢問的答案",
                      "cat": "sensing",
                      "type": "reporter"
                    },
                    "LABEL": {
                      "v": "難過",
                      "menu": true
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
                "A": "生氣 ",
                "B": {
                  "use": "probability",
                  "args": {
                    "TEXT": {
                      "t": "詢問的答案",
                      "cat": "sensing",
                      "type": "reporter"
                    },
                    "LABEL": {
                      "v": "生氣",
                      "menu": true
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
          "use": "showTable"
        }
      ],
      "explain": "輸入「今天好開心」：切成「今、天、好、開、心、今天、天好、好開、開心」，機率開心 0.9976、難過 0.0022、生氣 0.0002。模型表的「最後分類的句子」列出每個詞在三個類別各出現幾次。"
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
                "A": "生氣的代表詞：",
                "B": {
                  "use": "topWords",
                  "args": {
                    "LABEL": {
                      "v": "生氣",
                      "menu": true
                    },
                    "N": {
                      "num": "5"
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
      "explain": "心情範例依序說出 0.6667、0.875、0.75。把範例換成防詐簡訊，是 0.7333、0.8667、0.8。"
    },
    {
      "title": "用 Google 試算表的訓練資料",
      "intro": "在試算表裡寫「句子」「類別」兩欄，讀進來訓練，再列出所有類別和句子數。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "t": "取得 Google 試算表共用連結 [U]",
          "color": "#08086E",
          "args": {
            "U": "https://docs.google.com/spreadsheets/d/…"
          }
        },
        {
          "use": "loadFromSheet",
          "args": {
            "DATA": {
              "t": "讀取的 Google 資料",
              "color": "#08086E",
              "type": "reporter"
            },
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
        },
        {
          "use": "showTable"
        }
      ],
      "explain": "要另外加入「讀寫 Google 試算表」擴充功能，網址換成自己的試算表（共用設成知道連結的人都能檢視）。例如每類 12 句、運動／美食／科技／天氣四類的校園留言，讀入並訓練後，狀態是「已用 48 則句子訓練：4 個類別、…個詞」。類別寫什麼都可以，類別選單會自動列出試算表裡的類別。"
    }
  ],
  "faq": [
    {
      "q": "「我不開心」被分到開心？",
      "a": "單純貝氏只看有哪些詞，不懂否定。「我不開心」切出「不」「不開」「開心」，「開心」在開心類別很常見。可以在訓練資料裡多加幾句「不開心」標成難過，讓「不開」也變成難過的詞。"
    },
    {
      "q": "句子的詞都沒看過時會怎樣？",
      "a": "沒看過的詞會略過。全部都沒看過時，只剩各類別句子的比例可以用，範例的類別句子數一樣多，所以每個類別機率相同，回傳第一個類別。狀態會寫「沒有認得的詞」。"
    },
    {
      "q": "正確率很低怎麼辦？",
      "a": "- 換切詞方式（[[setSplit]]）比較看看\n- 每個類別多加一些句子，而且讓同一類的句子有共同的詞\n- 各類別的句子數差不多，不然模型會偏向句子多的類別"
    },
    {
      "q": "交叉驗證正確率和「把訓練句子拿來測」有什麼不同？",
      "a": "拿訓練過的句子來測，模型已經看過答案，正確率會偏高。交叉驗證每次都拿掉要猜的那一則，量到的才是面對新句子的表現。"
    },
    {
      "q": "和「關鍵字風險偵測」有什麼不同？",
      "a": "關鍵字風險偵測只能分有風險／正常兩類，特徵要自己用關鍵字設定。這個擴充功能可以分很多類，詞是自動切出來的。關鍵字風險偵測已從擴充庫拿掉；舊專案裡用到的積木還能執行。"
    },
    {
      "q": "在舊版找不到這個擴充功能？",
      "a": "目前只在 OSEP 新版。"
    },
    {
      "q": "模型表沒有跳出來？",
      "a": "瀏覽器擋住彈出視窗時，會改在 OSEP 頁面上顯示浮動視窗，按右上角的「關閉」或用 [[closeTable]] 關掉。允許這個網站的彈出視窗後，就會開在新視窗。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-10",
      "text": "擴充功能建立（範例、Google 資料、切詞、關鍵字特徵、分類、交叉驗證、模型表）"
    },
    {
      "date": "2026-12-13",
      "text": "隱藏加入訓練句子、自動找詞、加入關鍵字特徵、清除關鍵字特徵；建立說明頁"
    },
    {
      "date": "2026-12-17",
      "text": "和文字分類（KNN）統一積木文字與順序；新增「開啟範例資料」；切詞預設改成單字與兩字一組；重新顯示加入訓練句子、自動找詞、加入關鍵字特徵、清除關鍵字特徵；模型表加「模型學到的所有的詞」；模型不再自動訓練，要先執行「訓練模型」"
    },
    {
      "date": "2026-12-17",
      "text": "開另一個專案時，資料和設定會恢復預設"
    }
  ]
});
