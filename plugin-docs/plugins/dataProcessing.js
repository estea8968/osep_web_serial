/*
 * 數位資料處理 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "dataProcessing",
  "name": "數位資料處理",
  "nameEn": "Data Processing",
  "author": "TYiC",
  "updated": "2026-12-20",
  "tags": [
    "文字",
    "資料",
    "數學",
    "離線"
  ],
  "needs": [],
  "categories": [
    "data"
  ],
  "color": {
    "primary": "#566988",
    "secondary": "#566988",
    "tertiary": "#566988"
  },
  "card": "images/dataProcessing/card.png",
  "icon": "images/dataProcessing/small.png",
  "blockIcon": "",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_dataProcessing",
  "tagline": "進制轉換、擷取和取代文字、大小寫與全形半形轉換、數值範圍轉換。",
  "overview": "補足 Scratch 內建「運算」裡沒有的文字和數字工具。全部在電腦上計算，不需要網路。\n\n- **資訊課**：二進制、八進制、十進制、十六進制互相轉換\n- **整理文字**：去掉多餘的空白、統一大小寫、全形轉半形\n- **感測器**：把 0～1023 的讀數換算成 0～100",
  "highlights": [],
  "groups": [
    {
      "name": "進制轉換",
      "intro": "",
      "blocks": [
        {
          "opcode": "conversion",
          "type": "reporter",
          "text": "[before][data]轉成[after]",
          "textEn": "convert [before][data] to [after]",
          "args": {
            "before": {
              "type": "menu",
              "options": [
                "二進制",
                "八進制",
                "十進制",
                "十六進制"
              ],
              "value": "二進制",
              "values": [
                "二進制",
                "八進制",
                "十進制",
                "十六進制"
              ],
              "optionsEn": [
                "binary",
                "octal",
                "decimal",
                "hexadecimal"
              ],
              "valueEn": "binary",
              "acceptReporters": true,
              "desc": "原本是哪一種進制。"
            },
            "data": {
              "type": "string",
              "value": "1010",
              "desc": "要轉換的數字。"
            },
            "after": {
              "type": "menu",
              "options": [
                "二進制",
                "八進制",
                "十進制",
                "十六進制"
              ],
              "value": "十進制",
              "values": [
                "二進制",
                "八進制",
                "十進制",
                "十六進制"
              ],
              "optionsEn": [
                "binary",
                "octal",
                "decimal",
                "hexadecimal"
              ],
              "valueEn": "decimal",
              "acceptReporters": true,
              "desc": "要換成哪一種進制。"
            }
          },
          "summary": "把數字從一種進制換成另一種進制。",
          "detail": "例如二進制 `1010` 轉成十進制是 `10`；十進制 `255` 轉成十六進制是 `ff`。",
          "returns": "轉換後的數字。十六進制的英文字母是小寫。",
          "tips": [
            "只處理整數，小數點後面會去掉。填了這個進制沒有的數字（例如二進制填 2）會得到 NaN。"
          ]
        }
      ]
    },
    {
      "name": "擷取文字",
      "intro": "",
      "blocks": [
        {
          "opcode": "substring",
          "type": "reporter",
          "text": "[data]第[start]到[finish]值",
          "textEn": "substring [data] pos1 [start] pos2 [finish]",
          "args": {
            "data": {
              "type": "string",
              "value": "text",
              "desc": "要處理的文字。"
            },
            "start": {
              "type": "string",
              "value": "1",
              "desc": "從第幾個字開始。"
            },
            "finish": {
              "type": "string",
              "value": "2",
              "desc": "到第幾個字為止（包含）。"
            }
          },
          "summary": "取出文字的第幾個字到第幾個字。",
          "detail": "例如「今天天氣真好」第 3 到第 4，得到「天氣」。",
          "returns": "文字。"
        }
      ]
    },
    {
      "name": "判斷開頭與結尾",
      "intro": "",
      "blocks": [
        {
          "opcode": "startsWith",
          "type": "boolean",
          "text": "[data]用[text]開頭?",
          "textEn": "[data] starts with [text]?",
          "args": {
            "data": {
              "type": "string",
              "value": "text",
              "desc": "要處理的文字。"
            },
            "text": {
              "type": "string",
              "value": "t",
              "desc": "開頭的文字。"
            }
          },
          "summary": "文字是不是用某些字開頭。",
          "detail": "",
          "returns": "`true` 或 `false`。",
          "tips": [
            "英文大小寫不同就不算符合。"
          ]
        },
        {
          "opcode": "endsWith",
          "type": "boolean",
          "text": "[data]用[text]結尾?",
          "textEn": "[data] ends with [text]?",
          "args": {
            "data": {
              "type": "string",
              "value": "text",
              "desc": "要處理的文字。"
            },
            "text": {
              "type": "string",
              "value": "d",
              "desc": "結尾的文字。"
            }
          },
          "summary": "文字是不是用某些字結尾。",
          "detail": "",
          "returns": "`true` 或 `false`。"
        }
      ]
    },
    {
      "name": "轉換文字與數值",
      "intro": "",
      "blocks": [
        {
          "opcode": "replaceAll",
          "type": "reporter",
          "text": "把[data]內所有的[originalText]取代成[replaceText]",
          "textEn": "replace all the [originalText] in [data] with [replaceText]",
          "args": {
            "data": {
              "type": "string",
              "value": "text",
              "desc": "要處理的文字。"
            },
            "originalText": {
              "type": "string",
              "value": "t",
              "desc": "要被換掉的文字。"
            },
            "replaceText": {
              "type": "string",
              "value": "a",
              "desc": "換成什麼；留空就是刪掉。"
            }
          },
          "summary": "把文字裡所有的某個詞換成另一個詞。",
          "detail": "",
          "returns": "換好的文字。"
        },
        {
          "opcode": "repeat",
          "type": "reporter",
          "text": "[data]重複[number]次",
          "textEn": "repeat [data] [number] times",
          "args": {
            "data": {
              "type": "string",
              "value": "text",
              "desc": "要重複的文字。"
            },
            "number": {
              "type": "string",
              "value": "3",
              "desc": "次數。"
            }
          },
          "summary": "把文字重複幾次接在一起。",
          "detail": "",
          "returns": "文字。"
        },
        {
          "opcode": "trim",
          "type": "reporter",
          "text": "移除[data]空白字元",
          "textEn": "trim [data]",
          "args": {
            "data": {
              "type": "string",
              "value": " text  ",
              "desc": "要處理的文字。"
            }
          },
          "summary": "去掉文字最前面和最後面的空白。",
          "detail": "",
          "returns": "文字。",
          "tips": [
            "中間的空白會留著；要全部去掉，用 [[replaceAll]] 把空白換成空的。"
          ]
        },
        {
          "opcode": "uppercase",
          "type": "reporter",
          "text": "[data]轉成大寫",
          "textEn": "uppercase [data]",
          "args": {
            "data": {
              "type": "string",
              "value": "text",
              "desc": "要處理的文字。"
            }
          },
          "summary": "把英文字母變成大寫。",
          "detail": "",
          "returns": "文字。"
        },
        {
          "opcode": "lowerCase",
          "type": "reporter",
          "text": "[data]轉成小寫",
          "textEn": "lowercase [data]",
          "args": {
            "data": {
              "type": "string",
              "value": "TEXT",
              "desc": "要處理的文字。"
            }
          },
          "summary": "把英文字母變成小寫。",
          "detail": "",
          "returns": "文字。",
          "tips": [
            "比對英文答案前先轉成小寫，Apple 和 apple 就會算一樣。"
          ]
        },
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
            "原本的範圍要從 0 開始，結果才會正確。結果四捨五入成整數。"
          ]
        },
        {
          "opcode": "fullwidthToHalfwidth",
          "type": "reporter",
          "text": "全形字[data]轉換為半形字",
          "textEn": "convert fullwidth [data] to halfwidth",
          "args": {
            "data": {
              "type": "string",
              "value": "ＡＢＣ１２３",
              "desc": "含有全形字的文字。"
            }
          },
          "summary": "把全形的英數字和符號換成半形。",
          "detail": "例如「１２３」變成 `123`，才能拿來計算。",
          "returns": "文字。"
        },
        {
          "opcode": "halfwidthToFullwidth",
          "type": "reporter",
          "text": "半形字[data]轉換為全形字",
          "textEn": "convert halfwidth [data] to fullwidth",
          "args": {
            "data": {
              "type": "string",
              "value": "ABC123",
              "desc": "含有半形字的文字。"
            }
          },
          "summary": "把半形的英數字和符號換成全形。",
          "detail": "",
          "returns": "文字。"
        },
        {
          "opcode": "text_isUppercase",
          "type": "reporter",
          "text": "[TEXT]第1字元是?",
          "textEn": "[TEXT] first text is?",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "A",
              "desc": "要判斷的文字，只看第一個字。"
            }
          },
          "summary": "判斷第一個字是大寫、小寫、數字還是其他。",
          "detail": "",
          "returns": "說明種類的文字。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "二進制練習",
      "intro": "輸入十進制數字，說出二進制和十六進制。",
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
            "Q": "請輸入一個整數"
          }
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "args": {
                "A": "二進制：",
                "B": {
                  "use": "conversion",
                  "args": {
                    "before": {
                      "v": "十進制",
                      "menu": true
                    },
                    "data": {
                      "t": "詢問的答案",
                      "cat": "sensing",
                      "type": "reporter"
                    },
                    "after": {
                      "v": "二進制",
                      "menu": true
                    }
                  }
                }
              },
              "type": "reporter"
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
              "args": {
                "A": "十六進制：",
                "B": {
                  "use": "conversion",
                  "args": {
                    "before": {
                      "v": "十進制",
                      "menu": true
                    },
                    "data": {
                      "t": "詢問的答案",
                      "cat": "sensing",
                      "type": "reporter"
                    },
                    "after": {
                      "v": "十六進制",
                      "menu": true
                    }
                  }
                }
              },
              "type": "reporter"
            },
            "S": {
              "num": "3"
            }
          }
        }
      ],
      "explain": "輸入 255 看看，二進制是 8 個 1。"
    },
    {
      "title": "不分大小寫的英文測驗",
      "intro": "先去掉空白、轉成小寫，再比對答案。",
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
            "Q": "「蘋果」的英文是什麼？"
          }
        },
        {
          "t": "如果 [C] 那麼",
          "cat": "control",
          "args": {
            "C": {
              "t": "[A] = [B]",
              "cat": "operators",
              "type": "boolean",
              "args": {
                "A": {
                  "use": "lowerCase",
                  "args": {
                    "data": {
                      "use": "trim",
                      "args": {
                        "data": {
                          "t": "詢問的答案",
                          "cat": "sensing",
                          "type": "reporter"
                        }
                      }
                    }
                  }
                },
                "B": "apple"
              }
            }
          },
          "type": "c",
          "body": [
            {
              "t": "說出 [M]",
              "cat": "looks",
              "args": {
                "M": "答對了！"
              }
            }
          ],
          "else": [
            {
              "t": "說出 [M]",
              "cat": "looks",
              "args": {
                "M": "再想想看"
              }
            }
          ]
        }
      ],
      "explain": "輸入「 Apple 」也會算對。"
    },
    {
      "title": "隱藏不想出現的字",
      "intro": "把句子裡的某個詞換成星號。",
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
            "Q": "說一句話（試試看加入「笨」）"
          }
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": {
              "use": "replaceAll",
              "args": {
                "data": {
                  "t": "詢問的答案",
                  "cat": "sensing",
                  "type": "reporter"
                },
                "originalText": "笨",
                "replaceText": "***"
              }
            }
          }
        }
      ],
      "explain": "可以多放幾層，一次換掉好幾個詞。"
    }
  ],
  "faq": [
    {
      "q": "進制轉換得到 NaN？",
      "a": "NaN 的意思是「不是數字」。檢查原本的進制有沒有選對，例如二進制只能有 0 和 1。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
