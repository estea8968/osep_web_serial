/*
 * 語音轉文字 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "voicetoTEXT",
  "name": "語音轉文字",
  "nameEn": "Speech to Text",
  "author": "estea chen",
  "updated": "2026-12-20",
  "tags": [
    "語音",
    "文字",
    "麥克風"
  ],
  "needs": [
    "Chrome 或 Edge",
    "麥克風",
    "網路"
  ],
  "categories": [
    "perception"
  ],
  "color": {
    "primary": "#595a5c",
    "secondary": "#595a5c",
    "tertiary": "#595a5c"
  },
  "card": "images/voicetoTEXT/card.png",
  "icon": "images/voicetoTEXT/small.svg",
  "blockIcon": "images/voicetoTEXT/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_voicetotext",
  "tagline": "對麥克風說話，把說的內容變成文字，或聽到某個詞就執行程式。",
  "overview": "用說的控制 Scratch。支援繁中文、英文、日文、韓文、简中文和粵語。\n\n### 三種用法\n- **問一句、答一句**：[[listenAndWait]]，聽完一句話就停，結果在 [[voicetoTEXT]]\n- **聽到關鍵字就動作**：[[beginVoice]] 開始後，用 [[whenHeard]]\n- **連續記錄**：[[beginVoice]] 開始後，用 [[allText]] 看全部內容\n\n> ! 只能在 **Chrome 或 Edge** 使用，第一次要允許網站使用麥克風。聲音會送到瀏覽器公司的伺服器辨識（Chrome 是 Google），不要說出個人資料。\n\n> 上表的新積木（例如 [[listenAndWait]]、[[whenHeard]]）在 OSEP **新版**才有；舊版只有開始、暫停、語言、語音文字和清除 5 塊。",
  "highlights": [],
  "groups": [
    {
      "name": "開始與暫停",
      "intro": "",
      "blocks": [
        {
          "opcode": "setLang",
          "type": "command",
          "text": "語音設為[LANG]",
          "textEn": "Lang set [LANG]",
          "args": {
            "LANG": {
              "type": "menu",
              "options": [
                "繁中文",
                "English",
                "日文",
                "한국어",
                "简中文",
                "粵語"
              ],
              "value": "繁中文",
              "values": [
                "繁中文",
                "English",
                "日文",
                "한국어",
                "简中文",
                "粵語"
              ],
              "optionsEn": [
                "Chinese (Traditional)",
                "English",
                "Japanese",
                "Korean",
                "Chinese (Simplified)",
                "Cantonese"
              ],
              "valueEn": "Chinese (Traditional)",
              "acceptReporters": true,
              "desc": "語言。"
            }
          },
          "summary": "設定要聽哪一種語言。",
          "detail": "",
          "tips": [
            "一次只能聽一種語言。"
          ]
        },
        {
          "opcode": "beginVoice",
          "type": "command",
          "text": "語音辨識開始",
          "textEn": "launch speech to text",
          "summary": "開始聽，會一直聽到暫停為止。",
          "detail": "沒聲音一段時間後，瀏覽器會自己停止，擴充功能會自動重新開始。"
        },
        {
          "opcode": "pauseVoice",
          "type": "command",
          "text": "暫停語音辨識",
          "textEn": "pause speech to text",
          "summary": "停止聽。",
          "detail": "說到一半的句子還是會辨識完。"
        },
        {
          "opcode": "listenAndWait",
          "type": "command",
          "text": "語音辨識一句話並等待",
          "textEn": "listen and wait for a sentence",
          "summary": "聽一句話，聽完才執行下一塊積木。",
          "detail": "和「詢問並等待」很像，只是改用說的。結果在 [[voicetoTEXT]]。"
        }
      ]
    },
    {
      "name": "聽到時執行",
      "intro": "要先用 [[beginVoice]] 開始辨識。",
      "blocks": [
        {
          "opcode": "whenSentence",
          "type": "hat",
          "text": "當辨識到一句話",
          "textEn": "when a sentence is recognized",
          "summary": "每辨識完一句話，就執行下面的積木。",
          "detail": ""
        },
        {
          "opcode": "whenHeard",
          "type": "hat",
          "text": "當聽到 [TEXT]",
          "textEn": "when I hear [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "你好",
              "valueEn": "hello",
              "desc": "要等的詞。"
            }
          },
          "summary": "說的話裡有這個詞，就執行下面的積木。",
          "detail": "部分符合就算，不分大小寫，也不管標點符號。例如填「開燈」，說「請幫我開燈」也會執行。"
        }
      ]
    },
    {
      "name": "辨識結果",
      "intro": "",
      "blocks": [
        {
          "opcode": "voicetoTEXT",
          "type": "reporter",
          "text": "語音文字",
          "textEn": "transcribed text",
          "args": {
            "id": {
              "type": "string",
              "value": "id",
              "desc": ""
            }
          },
          "summary": "最近一句話的文字。",
          "detail": "",
          "returns": "文字。"
        },
        {
          "opcode": "interimText",
          "type": "reporter",
          "text": "還沒說完的文字",
          "textEn": "text being spoken",
          "hidden": true,
          "summary": "正在說、還沒說完的文字。",
          "detail": "",
          "returns": "文字。"
        },
        {
          "opcode": "allText",
          "type": "reporter",
          "text": "全部語音文字",
          "textEn": "all transcribed text",
          "summary": "到目前為止的所有句子。",
          "detail": "最多保留 200 句。",
          "returns": "文字。"
        },
        {
          "opcode": "nullTEXT",
          "type": "command",
          "text": "清除語音文字",
          "textEn": "clear transcribed text",
          "summary": "清空辨識到的文字。",
          "detail": ""
        }
      ]
    },
    {
      "name": "狀態",
      "intro": "",
      "blocks": [
        {
          "opcode": "isListening",
          "type": "boolean",
          "text": "正在語音辨識？",
          "textEn": "listening?",
          "summary": "現在是不是在聽。",
          "detail": "",
          "returns": "`true` 或 `false`。"
        },
        {
          "opcode": "errorText",
          "type": "reporter",
          "text": "語音辨識錯誤訊息",
          "textEn": "speech recognition error",
          "summary": "語音辨識出了什麼問題。",
          "detail": "",
          "returns": "文字；沒有問題時是空白。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "用說的聊天",
      "intro": "角色問名字，你用說的回答。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "setLang",
          "args": {
            "LANG": {
              "v": "繁中文",
              "menu": true
            }
          }
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": "你叫什麼名字？",
            "S": {
              "num": "2"
            }
          }
        },
        {
          "use": "listenAndWait"
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "args": {
                "A": "你好，",
                "B": {
                  "use": "voicetoTEXT"
                }
              },
              "type": "reporter"
            }
          }
        }
      ],
      "explain": "看到瀏覽器詢問麥克風時，請選「允許」。",
      "newOnly": true
    },
    {
      "title": "聲控移動",
      "intro": "說「左邊」或「右邊」，角色就移過去。",
      "script": [
        [
          {
            "t": "當 🏁 被點擊",
            "cat": "events",
            "type": "hat"
          },
          {
            "use": "setLang",
            "args": {
              "LANG": {
                "v": "繁中文",
                "menu": true
              }
            }
          },
          {
            "use": "beginVoice"
          }
        ],
        [
          {
            "use": "whenHeard",
            "args": {
              "TEXT": "左邊"
            }
          },
          {
            "t": "定位到 x: [X] y: [Y]",
            "cat": "motion",
            "args": {
              "X": {
                "num": "-150"
              },
              "Y": {
                "num": "0"
              }
            }
          }
        ],
        [
          {
            "use": "whenHeard",
            "args": {
              "TEXT": "右邊"
            }
          },
          {
            "t": "定位到 x: [X] y: [Y]",
            "cat": "motion",
            "args": {
              "X": {
                "num": "150"
              },
              "Y": {
                "num": "0"
              }
            }
          }
        ]
      ],
      "explain": "說完一句話、稍微停一下，才會辨識完成。",
      "newOnly": true
    },
    {
      "title": "即時字幕",
      "intro": "把說過的每一句話顯示在角色旁邊。",
      "script": [
        [
          {
            "t": "當 🏁 被點擊",
            "cat": "events",
            "type": "hat"
          },
          {
            "use": "nullTEXT"
          },
          {
            "use": "beginVoice"
          }
        ],
        [
          {
            "use": "whenSentence"
          },
          {
            "t": "說出 [M]",
            "cat": "looks",
            "args": {
              "M": {
                "use": "voicetoTEXT"
              }
            }
          }
        ],
        [
          {
            "t": "當角色被點擊",
            "cat": "events",
            "type": "hat"
          },
          {
            "use": "pauseVoice"
          },
          {
            "t": "說出 [M]",
            "cat": "looks",
            "args": {
              "M": {
                "use": "allText"
              }
            }
          }
        ]
      ],
      "explain": "點角色會停止聽，並顯示全部的內容。",
      "newOnly": true
    }
  ],
  "faq": [
    {
      "q": "可以聽台語嗎？",
      "a": "請改用「台語語音辨識（Breeze）」擴充功能。"
    },
    {
      "q": "沒有反應？",
      "a": "檢查：是不是 Chrome 或 Edge、有沒有允許麥克風、有沒有網路。再用 [[errorText]] 看錯誤原因。"
    },
    {
      "q": "不小心按了「封鎖」麥克風？",
      "a": "點網址列左邊的圖示，把麥克風改成「允許」，再重新整理網頁。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
