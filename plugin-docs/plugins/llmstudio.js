/*
 * LLMStudio 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "llmstudio",
  "name": "LLMStudio",
  "nameEn": "LLMStudio",
  "author": "estea chen",
  "updated": "2026-12-20",
  "tags": [
    "AI",
    "對話",
    "本機"
  ],
  "needs": [
    "LM Studio 軟體"
  ],
  "categories": [
    "genai"
  ],
  "color": {
    "primary": "#f95834",
    "secondary": "#f95834",
    "tertiary": "#f95834"
  },
  "card": "images/llmstudio/card.svg",
  "icon": "images/llmstudio/small.png",
  "blockIcon": "images/llmstudio/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_llmstudio",
  "tagline": "連到自己電腦上的 LM Studio，不用金鑰、不用付費就能和 AI 對話。",
  "overview": "[LM Studio](https://lmstudio.ai/) 是可以在自己電腦執行 AI 模型的免費軟體。問題不會送到網路上，適合注重隱私或沒有金鑰的教室。\n\n### 先準備\n1. 安裝 LM Studio，下載一個模型（記憶體較小的電腦，選小一點的模型）\n2. 在 LM Studio 載入模型，打開「Developer」頁的**本機伺服器**\n3. 在伺服器設定打開 **CORS**，瀏覽器才連得上\n\n### 步驟\n1. [[set_ai_modle]] 填模型名稱（在 LM Studio 裡可以複製）\n2. 伺服器在別台電腦時，用 [[set_ai_server]] 設定位址\n3. [[do_question]] 問問題，[[aianswer]] 取得回答\n\n> 回答的速度和品質，由電腦效能和模型決定。",
  "highlights": [],
  "groups": [
    {
      "name": "設定與提問",
      "intro": "",
      "blocks": [
        {
          "opcode": "set_ai_modle",
          "type": "command",
          "text": "設定AI模型為[MODLE]",
          "textEn": "configure modle of[MODLE]",
          "args": {
            "MODLE": {
              "type": "string",
              "value": " ",
              "desc": "LM Studio 裡顯示的模型名稱，例如 google/gemma-3-4b。"
            }
          },
          "summary": "設定要用的模型名稱，一定要填。",
          "detail": ""
        },
        {
          "opcode": "set_ai_server",
          "type": "command",
          "text": "設定AI主機位址[URL]",
          "textEn": "configure llm server url of[URL]",
          "args": {
            "URL": {
              "type": "string",
              "value": "http://127.0.0.1:1234/v1",
              "desc": "伺服器位址，最後要有 /v1。"
            }
          },
          "summary": "設定 LM Studio 伺服器的位址。",
          "detail": "LM Studio 在同一台電腦時不用改。"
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
          "summary": "把問題送給模型，等回答回來。",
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
      "title": "離線 AI 聊天",
      "intro": "不用金鑰，和自己電腦上的模型對話。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "set_ai_modle",
          "args": {
            "MODLE": "google/gemma-3-4b"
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
                "Q": "想聊什麼？"
              }
            },
            {
              "t": "說出 [M]",
              "cat": "looks",
              "args": {
                "M": "想一下…"
              }
            },
            {
              "use": "do_question",
              "args": {
                "QUESTION": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "args": {
                    "A": "用一兩句話回答：",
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
      "explain": "把模型名稱換成你下載的那一個。"
    }
  ],
  "faq": [
    {
      "q": "一直沒有回答？",
      "a": "依序檢查：LM Studio 的伺服器有沒有啟動、CORS 有沒有打開、模型名稱對不對。第一次回答通常比較慢。"
    },
    {
      "q": "在 github.io 網站上連不到本機？",
      "a": "瀏覽器可能會詢問是否允許連線到本機網路，請選「允許」。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
