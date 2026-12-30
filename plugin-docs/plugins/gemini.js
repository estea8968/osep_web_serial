/*
 * Gemini 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "gemini",
  "name": "Gemini",
  "nameEn": "Gemini",
  "author": "estea chen",
  "updated": "2026-12-20",
  "tags": [
    "AI",
    "對話",
    "看圖",
    "繪圖"
  ],
  "needs": [
    "網路",
    "Gemini 金鑰"
  ],
  "categories": [
    "genai"
  ],
  "color": {
    "primary": "#0000CD",
    "secondary": "#0000CD",
    "tertiary": "#0000CD"
  },
  "card": "images/gemini/card.png",
  "icon": "images/gemini/small.svg",
  "blockIcon": "images/gemini/block-icon.svg",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_gemini",
  "tagline": "用 Google Gemini 問問題、看圖片回答，或依文字畫圖。",
  "overview": "把 Google 的 Gemini 接到 Scratch。除了問答，還可以上傳一張圖片或文字檔，請它看內容回答。\n\n### 先準備金鑰\n執行 [[gmeini_api_key_url]] 會開啟 Google AI Studio，登入 Google 帳號後建立金鑰。聊天模型有免費額度，畫圖可能需要付費方案。\n\n### 步驟\n1. [[openai_apikey]] 填金鑰\n2. [[do_question]] 選模型、問問題\n3. [[aianswer]] 取得回答\n\n> ! 金鑰等於密碼，**分享專案前請先清掉**。上傳的檔案會送到 Google，不要上傳有個人資料的內容或別人的照片。Google 帳號有年齡限制，學生請由老師或家長協助。",
  "highlights": [],
  "groups": [
    {
      "name": "設定、提問與繪圖",
      "intro": "",
      "blocks": [
        {
          "opcode": "gmeini_api_key_url",
          "type": "command",
          "text": "開啟Gemini api key網站",
          "textEn": "opne Gemini api key url",
          "summary": "開啟申請 Gemini 金鑰的網頁。",
          "detail": ""
        },
        {
          "opcode": "openai_apikey",
          "type": "command",
          "text": "Gemini金鑰[KEY]",
          "textEn": "Gemini API key[KEY]",
          "args": {
            "MODLE": {
              "type": "menu",
              "options": [
                "gemini-2.5-flash-image",
                "gemini-3.1-flash-image",
                "gemini-3-pro-image-preview"
              ],
              "value": "",
              "values": [
                "gemini-2.5-flash-image",
                "gemini-3.1-flash-image",
                "gemini-3-pro-image-preview"
              ],
              "optionsEn": [
                "gemini-2.5-flash-image",
                "gemini-3.1-flash-image",
                "gemini-3-pro-image-preview"
              ],
              "acceptReporters": true,
              "desc": ""
            },
            "KEY": {
              "type": "string",
              "value": "api key",
              "desc": "從 Google AI Studio 複製的金鑰。"
            }
          },
          "summary": "設定 Gemini 金鑰，要最先執行。",
          "detail": "",
          "tips": [
            "專案存檔時金鑰也會存進去。"
          ]
        },
        {
          "opcode": "drawimage",
          "type": "command",
          "text": "文圖，模型[MODLE]描述[TEXT] ",
          "textEn": "text create modle:[MODLE] images. [TEXT] ",
          "args": {
            "MODLE": {
              "type": "menu",
              "options": [
                "gemini-3.1-flash-lite",
                "gemma-4-26b-a4b-it",
                "gemma-4-31b-it"
              ],
              "value": "gemini-2.5-flash-image",
              "values": [
                "gemini-3.1-flash-lite",
                "gemma-4-26b-a4b-it",
                "gemma-4-31b-it"
              ],
              "optionsEn": [
                "gemini-3.1-flash-lite",
                "gemma-4-26b-a4b-it",
                "gemma-4-31b-it"
              ],
              "acceptReporters": true,
              "desc": "這個選單目前沒有作用。"
            },
            "TEXT": {
              "type": "string",
              "value": " ",
              "desc": "圖片的描述。"
            }
          },
          "summary": "依照描述畫圖，開新視窗顯示圖片和說明。",
          "detail": "如果有上傳圖片，會參考那張圖來畫，例如「把這隻貓變成太空人」。實際上固定使用 gemini-2.5-flash-image，選哪個模型都一樣。",
          "tips": [
            "瀏覽器要允許彈出式視窗。"
          ]
        },
        {
          "opcode": "set_temperature",
          "type": "command",
          "text": "輸出溫度(0真實與1創意)[TEMP]",
          "textEn": "configure temperature of[TEMP]",
          "args": {
            "TEMP": {
              "type": "string",
              "value": "0.5",
              "desc": "0 到 1 的數字。"
            }
          },
          "summary": "設定回答要保守還是有創意。",
          "detail": "0 最保守，1 最有創意；超出範圍會自動調整。"
        },
        {
          "opcode": "upload_file",
          "type": "command",
          "text": "上傳檔案",
          "textEn": "Up load file",
          "args": {
            "ASSISTANT": {
              "type": "string",
              "value": " ",
              "desc": ""
            }
          },
          "summary": "開小視窗，選一個檔案給 AI 看。",
          "detail": "可以用 png、jpeg 圖片或 txt 文字檔。選好後按視窗裡的按鈕，看到提示才算完成。",
          "tips": [
            "一次只記得一個檔案。之後的提問和畫圖都會附上它。"
          ]
        },
        {
          "opcode": "clear_upload_file",
          "type": "command",
          "text": "清除上傳的檔案",
          "textEn": "Clear upload file",
          "summary": "不再附上剛才的檔案。",
          "detail": ""
        },
        {
          "opcode": "do_question",
          "type": "command",
          "text": "聊天模型[MODLE],內容[QUESTION]",
          "textEn": "talk text of modle:[MODLE] [QUESTION]",
          "args": {
            "MODLE": {
              "type": "menu",
              "options": [
                "gemini-3.1-flash-lite",
                "gemma-4-26b-a4b-it",
                "gemma-4-31b-it"
              ],
              "value": "gemini-3.1-flash-lite",
              "values": [
                "gemini-3.1-flash-lite",
                "gemma-4-26b-a4b-it",
                "gemma-4-31b-it"
              ],
              "optionsEn": [
                "gemini-3.1-flash-lite",
                "gemma-4-26b-a4b-it",
                "gemma-4-31b-it"
              ],
              "acceptReporters": true,
              "desc": "回答問題的模型。"
            },
            "QUESTION": {
              "type": "string",
              "value": " ",
              "desc": "要問的問題。"
            }
          },
          "summary": "把問題送給 Gemini，等回答回來。",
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
          "detail": "呼叫失敗時，這裡會是錯誤訊息。",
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
      "title": "問 Gemini",
      "intro": "最基本的問答。",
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
                "MODLE": {
                  "v": "gemini-3.1-flash-lite",
                  "menu": true
                },
                "QUESTION": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "args": {
                    "A": "用 50 個字以內回答：",
                    "B": {
                      "t": "詢問的答案",
                      "cat": "sensing",
                      "type": "reporter"
                    }
                  },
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
      "explain": "在問題前面加上「用 50 個字以內回答」，對話框才放得下。"
    },
    {
      "title": "看圖說話",
      "intro": "上傳一張圖片，請 Gemini 說出看到什麼。",
      "script": [
        [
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
            "use": "upload_file"
          },
          {
            "t": "說出 [M]",
            "cat": "looks",
            "args": {
              "M": "上傳好圖片後，按空白鍵"
            }
          }
        ],
        [
          {
            "t": "當 [K] 鍵被按下",
            "cat": "events",
            "args": {
              "K": {
                "v": "空白",
                "menu": true
              }
            },
            "type": "hat"
          },
          {
            "t": "說出 [M]",
            "cat": "looks",
            "args": {
              "M": "我看看…"
            }
          },
          {
            "use": "do_question",
            "args": {
              "MODLE": {
                "v": "gemini-3.1-flash-lite",
                "menu": true
              },
              "QUESTION": "用一句話說明這張圖片"
            }
          },
          {
            "t": "說出 [M]",
            "cat": "looks",
            "args": {
              "M": {
                "use": "aianswer"
              }
            }
          }
        ]
      ],
      "explain": "上傳需要自己按按鈕，所以分成兩段程式。"
    }
  ],
  "faq": [
    {
      "q": "清除上傳的檔案後，AI 還在說那張圖？",
      "a": "重新上傳另一個檔案，或重新整理網頁再開啟專案。"
    },
    {
      "q": "顯示「API 呼叫失敗」？",
      "a": "看後面的訊息：多半是金鑰錯誤、免費額度用完，或模型已經停用。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
