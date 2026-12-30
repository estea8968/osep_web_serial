/*
 * 台語語音辨識（Breeze） 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "taigiToText",
  "name": "台語語音辨識（Breeze）",
  "nameEn": "Taiwanese Speech Recognition (Breeze)",
  "author": "Andrew Yang",
  "updated": "2026-12-25",
  "tags": [
    "語音",
    "台語",
    "文字",
    "麥克風"
  ],
  "needs": [
    "麥克風",
    "網路"
  ],
  "color": {
    "primary": "#B5446E",
    "secondary": "#93365A",
    "tertiary": "#93365A"
  },
  "card": "images/taigiToText/card.png",
  "icon": "images/taigiToText/small.svg",
  "blockIcon": "images/taigiToText/block-icon.svg",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_taigiToText",
  "tagline": "對麥克風說台語，把說的內容變成文字，或聽到某個詞就執行程式。",
  "overview": "用台語控制 Scratch。說一句台語，會變成**華語的字**，不是台文。\n\n### 三種用法\n- **問一句、答一句**：[[listenAndWait]]，聽完一句就停，結果在 [[sentence]]\n- **聽到某個詞就動作**：[[startListening]] 之後，用 [[whenHeard]]\n- **連續記錄**：[[startListening]] 之後，用 [[allText]] 看全部內容\n\n### 說話的方法\n- 一次說一句，不要超過 9 秒，說完停一下。\n- 說完要等辨識，一句大約 6～20 秒，看伺服器當時的速度。全班一起用會更久。\n\n> ! 第一次要允許網站使用麥克風。聲音會送到 Hugging Face 上的辨識伺服器（使用聯發創新基地的 Breeze ASR 26 模型），不要說出個人資料。\n\n> 只有 OSEP **新版**有這個擴充功能。要聽華語、英文等其他語言，請用「語音轉文字」。",
  "highlights": [],
  "groups": [
    {
      "name": "開始與停止",
      "intro": "",
      "blocks": [
        {
          "opcode": "startListening",
          "type": "command",
          "text": "開始聽台語",
          "textEn": "start listening for Taiwanese",
          "summary": "一直聽，直到你停止。",
          "detail": "辨識的時候也會繼續聽。"
        },
        {
          "opcode": "stopListening",
          "type": "command",
          "text": "停止聽台語",
          "textEn": "stop listening for Taiwanese",
          "summary": "停止聽，關掉麥克風。",
          "detail": "說到一半的那句還是會辨識。"
        },
        {
          "opcode": "listenAndWait",
          "type": "command",
          "text": "聽一句台語並等待",
          "textEn": "listen for a Taiwanese sentence and wait",
          "summary": "聽一句話，辨識完再往下執行。",
          "detail": "和「詢問並等待」很像，只是用說的。結果在 [[sentence]]。"
        }
      ]
    },
    {
      "name": "聽到時",
      "intro": "要先用 [[startListening]] 或 [[listenAndWait]]。",
      "blocks": [
        {
          "opcode": "whenSentence",
          "type": "hat",
          "text": "當辨識到一句台語",
          "textEn": "when a Taiwanese sentence is recognized",
          "summary": "每辨識好一句，就執行下面的程式。",
          "detail": ""
        },
        {
          "opcode": "whenHeard",
          "type": "hat",
          "text": "當台語文字包含 [TEXT]",
          "textEn": "when Taiwanese text contains [TEXT]",
          "args": {
            "TEXT": {
              "type": "string",
              "value": "你好",
              "desc": "要等的詞（華語的字）。"
            }
          },
          "summary": "句子裡有這個詞，就執行下面的程式。",
          "detail": "要填**華語的字**。例如想聽「開電火」，辨識結果可能是「開燈」，請先看 [[sentence]] 出現什麼字再填。標點和英文大小寫不影響。"
        }
      ]
    },
    {
      "name": "結果",
      "intro": "",
      "blocks": [
        {
          "opcode": "sentence",
          "type": "reporter",
          "text": "台語文字",
          "textEn": "Taiwanese text",
          "summary": "最近一句台語的文字。",
          "detail": "",
          "returns": "文字。"
        },
        {
          "opcode": "allText",
          "type": "reporter",
          "text": "全部台語文字",
          "textEn": "all Taiwanese text",
          "summary": "到目前為止所有句子的文字。",
          "detail": "用逗號隔開，最多留 200 句。",
          "returns": "文字。"
        },
        {
          "opcode": "clearText",
          "type": "command",
          "text": "清除台語文字",
          "textEn": "clear Taiwanese text",
          "summary": "清除辨識出來的文字。",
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
          "text": "正在聽台語？",
          "textEn": "listening for Taiwanese?",
          "summary": "麥克風是不是正在聽。",
          "detail": "",
          "returns": "`true` 或 `false`。"
        },
        {
          "opcode": "isRecognizing",
          "type": "boolean",
          "text": "正在辨識台語？",
          "textEn": "recognizing Taiwanese?",
          "summary": "是不是正在等辨識結果。",
          "detail": "可以用來顯示「辨識中…」。",
          "returns": "`true` 或 `false`。"
        },
        {
          "opcode": "errorText",
          "type": "reporter",
          "text": "台語辨識錯誤訊息",
          "textEn": "Taiwanese recognition error",
          "summary": "出了什麼問題。",
          "detail": "",
          "returns": "文字；沒有問題時是空白。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "你說了什麼",
      "intro": "說一句台語，貓咪把它變成文字。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "t": "說出 [M] 持續 [S] 秒",
          "cat": "looks",
          "args": {
            "M": "請說一句台語",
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
              "use": "sentence"
            }
          }
        }
      ],
      "explain": "瀏覽器詢問麥克風時，請選「允許」。說完要等幾秒到二十秒才會出現文字。",
      "newOnly": true
    },
    {
      "title": "台語聲控移動",
      "intro": "用台語說「左邊」或「右邊」，角色就移過去。",
      "script": [
        [
          {
            "t": "當 🏁 被點擊",
            "cat": "events",
            "type": "hat"
          },
          {
            "use": "startListening"
          }
        ],
        [
          {
            "use": "whenHeard",
            "args": {
              "TEXT": "左"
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
              "TEXT": "右"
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
      "explain": "只填一個字比較容易對到，因為「左邊」也可能寫成「左手邊」。",
      "newOnly": true
    },
    {
      "title": "台語字幕",
      "intro": "把說過的每一句顯示在角色旁邊。",
      "script": [
        [
          {
            "t": "當 🏁 被點擊",
            "cat": "events",
            "type": "hat"
          },
          {
            "use": "clearText"
          },
          {
            "use": "startListening"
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
                "use": "sentence"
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
            "use": "stopListening"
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
      "q": "說完沒有反應？",
      "a": "先等 20 秒左右。伺服器太久沒人用會休眠，第一次可能要等一兩分鐘。還是沒有的話，用 [[errorText]] 看原因。"
    },
    {
      "q": "出現的字和我說的不一樣？",
      "a": "結果是華語的字，意思對就可以。如果意思也不對，靠近麥克風、說慢一點再試一次。"
    },
    {
      "q": "不小心按了「封鎖」麥克風？",
      "a": "點網址列左邊的圖示，把麥克風改成「允許」，再重新整理網頁。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-25",
      "text": "建立說明頁"
    }
  ],
  "categories": [
    "perception"
  ]
});
