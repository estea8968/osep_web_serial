/*
 * OpenAI 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "openai",
  "name": "OpenAI",
  "nameEn": "OpenAI",
  "author": "estea chen",
  "updated": "2026-12-20",
  "tags": [
    "AI",
    "對話",
    "繪圖"
  ],
  "needs": [
    "網路",
    "OpenAI 金鑰（付費）"
  ],
  "categories": [
    "genai"
  ],
  "color": {
    "primary": "#f95834",
    "secondary": "#f95834",
    "tertiary": "#f95834"
  },
  "card": "images/openai/card.png",
  "icon": "images/openai/small.svg",
  "blockIcon": "images/openai/block-icon.svg",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_openai",
  "tagline": "用自己的 OpenAI 金鑰問問題，或請 AI 依文字畫圖。",
  "overview": "把 OpenAI 的 AI 模型接到 Scratch：可以做問答機器人、故事產生器、AI 畫圖。\n\n### 先準備金鑰\n到 [OpenAI 平台](https://platform.openai.com/api-keys) 登入、建立 API 金鑰。API 是**付費**的，和 ChatGPT 訂閱分開計算，要先儲值才能用。\n\n### 步驟\n1. [[openai_apikey]] 填金鑰\n2. [[do_question]] 問問題\n3. [[aianswer]] 取得回答\n\n> ! 金鑰等於密碼，別人拿到會花你的錢。**分享或存檔前，請先把金鑰清掉。**AI 的回答可能有錯，重要的事要再查證。",
  "highlights": [],
  "groups": [
    {
      "name": "金鑰與繪圖",
      "intro": "",
      "blocks": [
        {
          "opcode": "openai_apikey",
          "type": "command",
          "text": "OpenAI金鑰[KEY]",
          "textEn": "OpenAI API key[KEY]",
          "args": {
            "KEY": {
              "type": "string",
              "value": "api key",
              "desc": "以 sk- 開頭的金鑰。"
            }
          },
          "summary": "設定 OpenAI 金鑰，要最先執行。",
          "detail": "",
          "tips": [
            "專案存檔時金鑰也會存進去。"
          ]
        },
        {
          "opcode": "drawimage_d3",
          "type": "command",
          "text": "繪圖:模型[MODEL]大小[SIZE][NUM]張 圖片描述[TEXT] ",
          "textEn": "model:[MODEL] create [NUM] image of[SIZE] size  based upon text[TEXT] ",
          "args": {
            "MODEL": {
              "type": "menu",
              "options": [
                "gpt-image-2.6-flare",
                "gpt-image-2.6-sunburst",
                "gpt-image-2.5-flare"
              ],
              "value": "gpt-image-2.6-flare",
              "values": [
                "gpt-image-2.6-flare",
                "gpt-image-2.6-sunburst",
                "gpt-image-2.5-flare"
              ],
              "optionsEn": [
                "gpt-image-2.6-flare",
                "gpt-image-2.6-sunburst",
                "gpt-image-2.5-flare"
              ],
              "acceptReporters": true,
              "desc": "畫圖用的模型。"
            },
            "TEXT": {
              "type": "string",
              "value": " ",
              "desc": "圖片的描述。"
            },
            "NUM": {
              "type": "menu",
              "options": [
                "1",
                "2",
                "3"
              ],
              "value": "1",
              "values": [
                "1",
                "2",
                "3"
              ],
              "optionsEn": [
                "1",
                "2",
                "3"
              ],
              "acceptReporters": true,
              "desc": "張數。"
            },
            "SIZE": {
              "type": "menu",
              "options": [
                "自動",
                "正方形1024x1024",
                "直1024x1536",
                "横1536x1024"
              ],
              "value": "自動",
              "values": [
                "自動",
                "正方形1024x1024",
                "直1024x1536",
                "横1536x1024"
              ],
              "optionsEn": [
                "auto",
                "1024x1024",
                "1024x1536",
                "1536x1024"
              ],
              "valueEn": "auto",
              "acceptReporters": true,
              "desc": "圖片大小與方向。"
            }
          },
          "summary": "依照描述畫圖，開新視窗顯示。",
          "detail": "描述越清楚，圖越接近想像：主角、動作、背景、風格都可以寫。畫一張通常要等幾十秒。",
          "tips": [
            "畫圖比聊天貴，每張都會收費。瀏覽器要允許彈出式視窗。"
          ]
        }
      ]
    },
    {
      "name": "提問",
      "intro": "",
      "blocks": [
        {
          "opcode": "set_ai_modle",
          "type": "command",
          "text": "設定AI模型為[MODLE]",
          "textEn": "configure modle of[MODLE]",
          "args": {
            "MODLE": {
              "type": "menu",
              "options": [
                "gpt-6-luna",
                "gpt-3.5-turbo",
                "gpt-4o"
              ],
              "value": "gpt-6-luna",
              "values": [
                "gpt-6-luna",
                "gpt-3.5-turbo",
                "gpt-4o"
              ],
              "optionsEn": [
                "gpt-6-luna",
                "gpt-3.5-turbo",
                "gpt-4o"
              ],
              "acceptReporters": true,
              "desc": "模型名稱。"
            }
          },
          "summary": "選擇回答問題的模型。",
          "detail": "",
          "tips": [
            "選單裡較舊的模型可能已經停用，出錯時換另一個。"
          ]
        },
        {
          "opcode": "set_assistant",
          "type": "command",
          "text": "設定問題形容詞、字數等等[ASSISTANT]",
          "textEn": "configure assistant of [ASSISTANT]",
          "args": {
            "ASSISTANT": {
              "type": "string",
              "value": " ",
              "desc": "給 AI 的指示。"
            }
          },
          "summary": "告訴 AI 要用什麼身分、語氣或長度回答。",
          "detail": "例如「你是國小自然老師，用 50 個字以內回答」。之後的問題都會照這個設定。"
        },
        {
          "opcode": "do_question",
          "type": "command",
          "text": "聊天內容[QUESTION]",
          "textEn": "talk text of [QUESTION]",
          "args": {
            "QUESTION": {
              "type": "string",
              "value": " ",
              "desc": "要問的問題。"
            }
          },
          "summary": "把問題送給 AI，等回答回來。",
          "detail": "",
          "tips": [
            "每次提問都是獨立的，AI 不會記得上一個問題。"
          ]
        }
      ]
    },
    {
      "name": "回答",
      "intro": "",
      "blocks": [
        {
          "opcode": "aianswer",
          "type": "reporter",
          "text": "AI回應訊息",
          "textEn": "response",
          "args": {
            "id": {
              "type": "string",
              "value": "id",
              "desc": ""
            }
          },
          "summary": "AI 最近一次的回答。",
          "detail": "",
          "returns": "文字。"
        },
        {
          "opcode": "copyTEXT_memory",
          "type": "command",
          "text": "複製[TEXT]到剪貼簿",
          "textEn": "copy [TEXT]to clipboard",
          "args": {
            "TEXT": {
              "type": "string",
              "value": " ",
              "desc": "要複製的文字，通常放 [[aianswer]]。"
            }
          },
          "summary": "把文字複製到剪貼簿，可以貼到其他地方。",
          "detail": ""
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "AI 小老師",
      "intro": "設定身分後，連續回答問題。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "openai_apikey",
          "args": {
            "KEY": "貼上金鑰"
          }
        },
        {
          "use": "set_assistant",
          "args": {
            "ASSISTANT": "你是國小自然老師，用 50 個字以內、簡單的話回答"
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
                "Q": "想問什麼？"
              }
            },
            {
              "use": "do_question",
              "args": {
                "QUESTION": {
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
                  "use": "aianswer"
                },
                "S": {
                  "num": "8"
                }
              }
            }
          ]
        }
      ],
      "explain": "把身分改成「海盜船長」，看看回答有什麼不同。"
    },
    {
      "title": "說故事畫圖",
      "intro": "輸入想看的畫面，請 AI 畫一張圖。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "openai_apikey",
          "args": {
            "KEY": "貼上金鑰"
          }
        },
        {
          "t": "詢問 [Q] 並等待",
          "cat": "sensing",
          "args": {
            "Q": "想看什麼畫面？"
          }
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": "畫圖中，請等一下…"
          }
        },
        {
          "use": "drawimage_d3",
          "args": {
            "MODEL": {
              "v": "gpt-image-2.6-flare",
              "menu": true
            },
            "TEXT": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "args": {
                "A": {
                  "t": "詢問的答案",
                  "cat": "sensing",
                  "type": "reporter"
                },
                "B": "，童話繪本風格"
              },
              "type": "reporter"
            },
            "NUM": {
              "v": "1",
              "menu": true
            },
            "SIZE": {
              "v": "自動",
              "menu": true
            }
          }
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": "畫好了！"
          }
        }
      ],
      "explain": "在描述後面加上風格，同一個主題會畫出很不一樣的圖。"
    }
  ],
  "faq": [
    {
      "q": "沒有回答？",
      "a": "檢查金鑰是否正確、帳號有沒有餘額、模型有沒有停用。也可以按 F12 看瀏覽器主控台的錯誤訊息。"
    },
    {
      "q": "有免費的選擇嗎？",
      "a": "Gemini 擴充功能的金鑰有免費額度；LLMStudio 則是在自己的電腦上跑，不用付費。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
