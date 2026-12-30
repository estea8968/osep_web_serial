/*
 * Telegram Bot 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "telegrambot",
  "name": "Telegram Bot",
  "nameEn": "Telegram Bot",
  "author": "estea chen",
  "updated": "2026-12-20",
  "tags": [
    "通知",
    "訊息",
    "網路"
  ],
  "needs": [
    "網路",
    "Telegram 帳號"
  ],
  "categories": [
    "iot"
  ],
  "color": {
    "primary": "#336600",
    "secondary": "#FFFFFF",
    "tertiary": "#FFFFFF"
  },
  "card": "images/telegrambot/card.svg",
  "icon": "images/telegrambot/small.svg",
  "blockIcon": "images/telegrambot/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_telegrambot",
  "tagline": "用 Telegram 機器人把文字、表情和圖片傳到手機。",
  "overview": "讓 Scratch 作品把訊息傳到手機上的 Telegram，例如溫度太高、有人經過、遊戲破紀錄時通知你。\n\n### 先準備機器人（只要做一次）\n1. 在 Telegram 搜尋 **@BotFather**，傳送 `/newbot`，照指示取名字\n2. BotFather 會給一串**權杖（Token）**，長得像 `123456789:AAExxxx…`\n3. 打開你的機器人，按「開始」或隨便傳一句話給它\n4. 執行 [[checkchatid]]，新分頁會顯示一段資料，找到 `\"chat\":{\"id\":` 後面的數字，就是**聊天室序號**\n\n### 步驟\n[[gettoken]] → [[get_chat_id]] → [[setsendtext]] → [[sendmessage]]\n\n> ! 權杖等於機器人的密碼，拿到的人都能用你的機器人。**分享專案前，請先把權杖清掉。**不小心公開了，可以在 BotFather 用 `/revoke` 換新的。",
  "highlights": [],
  "groups": [
    {
      "name": "設定與傳送",
      "intro": "",
      "blocks": [
        {
          "opcode": "checkOut",
          "type": "command",
          "text": "查閱表情主題與代號",
          "textEn": "check out sticker definitions",
          "summary": "開網頁查詢有哪些表情符號。",
          "detail": "想用選單以外的表情，可以從網頁複製，貼到 [[setsendtext]]。"
        },
        {
          "opcode": "checkchatid",
          "type": "command",
          "text": "查閱聊天室id 你的權杖:[TOKEN]",
          "textEn": "check out chat id . TOEN text:[TOKEN]",
          "args": {
            "TOKEN": {
              "type": "string",
              "value": " ",
              "desc": "機器人的權杖。"
            }
          },
          "summary": "開網頁查詢聊天室序號。",
          "detail": "要先在 Telegram 傳一句話給機器人，才會有資料。找 `\"chat\":{\"id\":` 後面的數字；群組的序號是負數。"
        },
        {
          "opcode": "gettoken",
          "type": "command",
          "text": "權杖[TOKEN]",
          "textEn": "token text [TOKEN]",
          "args": {
            "TOKEN": {
              "type": "string",
              "value": " ",
              "desc": "BotFather 給的權杖，前後不要有空白。"
            }
          },
          "summary": "設定要用哪一個機器人。",
          "detail": ""
        },
        {
          "opcode": "get_chat_id",
          "type": "command",
          "text": "聊天室序號[ID]",
          "textEn": "Chat ID: [ID] ",
          "args": {
            "ID": {
              "type": "string",
              "value": " ",
              "desc": "聊天室序號。"
            }
          },
          "summary": "設定要傳給誰。",
          "detail": ""
        },
        {
          "opcode": "sendimagefile",
          "type": "command",
          "text": "傳送圖片網址：[URL]",
          "textEn": "send the image file[URL]",
          "args": {
            "URL": {
              "type": "string",
              "value": "https://.png",
              "desc": "圖片網址，直接開啟要只看到圖片。"
            }
          },
          "summary": "馬上傳送一張網路上的圖片。",
          "detail": "",
          "tips": [
            "圖片下面會附上「圖片來自Scratch」。"
          ]
        },
        {
          "opcode": "sendsticker",
          "type": "command",
          "text": "設定的送出表情圖[STICKER]",
          "textEn": "set Send Package image[STICKER]",
          "args": {
            "STICKER": {
              "type": "menu",
              "options": [
                "😀",
                "😕",
                "😁",
                "😅",
                "🤣",
                "😍",
                "🤫",
                "🤔",
                "🤥",
                "😪",
                "😵‍💫",
                "🥳",
                "😭",
                "💓",
                "💔",
                "👋",
                "👌",
                "💩"
              ],
              "value": "😀",
              "values": [
                "😀",
                "😕",
                "😁",
                "😅",
                "🤣",
                "😍",
                "🤫",
                "🤔",
                "🤥",
                "😪",
                "😵‍💫",
                "🥳",
                "😭",
                "💓",
                "💔",
                "👋",
                "👌",
                "💩"
              ],
              "optionsEn": [
                "😀",
                "😕",
                "😁",
                "😅",
                "🤣",
                "😍",
                "🤫",
                "🤔",
                "🤥",
                "😪",
                "😵‍💫",
                "🥳",
                "😭",
                "💓",
                "💔",
                "👋",
                "👌",
                "💩"
              ],
              "acceptReporters": true,
              "desc": "要加的表情。"
            }
          },
          "summary": "在要傳送的訊息後面加一個表情。",
          "detail": ""
        },
        {
          "opcode": "setsendtext",
          "type": "command",
          "text": "設定送出訊息[TEXT]",
          "textEn": "set send the message [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": " ",
              "desc": "要加的文字。"
            }
          },
          "summary": "在要傳送的訊息後面加文字。",
          "detail": "",
          "tips": [
            "用好幾次會接在一起，直到 [[sendmessage]] 送出後才清空。"
          ]
        },
        {
          "opcode": "sendmessage",
          "type": "command",
          "text": "送出訊息",
          "textEn": "send the message",
          "summary": "把準備好的訊息傳出去。",
          "detail": "",
          "tips": [
            "失敗時不會有提示。手機沒收到，請檢查權杖和聊天室序號。"
          ]
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "傳訊息到手機",
      "intro": "輸入一句話，傳到 Telegram。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "gettoken",
          "args": {
            "TOKEN": "貼上權杖"
          }
        },
        {
          "use": "get_chat_id",
          "args": {
            "ID": "貼上聊天室序號"
          }
        },
        {
          "t": "詢問 [Q] 並等待",
          "cat": "sensing",
          "args": {
            "Q": "要傳什麼？"
          }
        },
        {
          "use": "setsendtext",
          "args": {
            "TEXT": {
              "t": "詢問的答案",
              "cat": "sensing",
              "type": "reporter"
            }
          }
        },
        {
          "use": "sendsticker",
          "args": {
            "STICKER": {
              "v": "😀",
              "menu": true
            }
          }
        },
        {
          "use": "sendmessage"
        }
      ],
      "explain": "先把權杖和聊天室序號換成自己的。"
    },
    {
      "title": "分數破紀錄通知",
      "intro": "分數超過 100 就通知一次。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "gettoken",
          "args": {
            "TOKEN": "貼上權杖"
          }
        },
        {
          "use": "get_chat_id",
          "args": {
            "ID": "貼上聊天室序號"
          }
        },
        {
          "t": "變數 [V] 設為 [N]",
          "cat": "data",
          "args": {
            "V": {
              "v": "分數",
              "menu": true
            },
            "N": {
              "num": "0"
            }
          }
        },
        {
          "t": "等待直到 [C]",
          "cat": "control",
          "args": {
            "C": {
              "t": "[A] > [B]",
              "cat": "operators",
              "type": "boolean",
              "args": {
                "A": {
                  "t": "分數",
                  "cat": "data",
                  "type": "reporter"
                },
                "B": {
                  "num": "100"
                }
              }
            }
          }
        },
        {
          "use": "setsendtext",
          "args": {
            "TEXT": "破紀錄了！"
          }
        },
        {
          "use": "sendmessage"
        }
      ],
      "explain": "用「等待直到」而不是「重複無限次」，才不會一直傳。在遊戲裡改變「分數」變數就會觸發。"
    }
  ],
  "faq": [
    {
      "q": "查詢聊天室序號的網頁是空的？",
      "a": "先在 Telegram 打開你的機器人，傳一句話給它，再重新整理網頁。"
    },
    {
      "q": "可以傳到群組嗎？",
      "a": "可以。把機器人加進群組，在群組裡傳一句話，再查聊天室序號（負數，負號也要填）。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
