/*
 * Push Notify API 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "pushnotifyapi",
  "name": "Push Notify API",
  "nameEn": "Push Notify API",
  "author": "estea chen",
  "updated": "2026-12-20",
  "tags": [
    "通知",
    "手機",
    "網路"
  ],
  "needs": [
    "網路",
    "Android 手機"
  ],
  "categories": [
    "iot"
  ],
  "color": {
    "primary": "#202020",
    "secondary": "#FFFFFF",
    "tertiary": "#FFFFFF"
  },
  "card": "images/pushnotifyapi/card.svg",
  "icon": "images/pushnotifyapi/small.png",
  "blockIcon": "images/pushnotifyapi/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_pushnotifyapi",
  "tagline": "透過 Push Notify API（xdroid.net）的 App，把通知傳到 Android 手機。",
  "overview": "讓 Scratch 把通知推到手機上，不用申請機器人，只要一組金鑰。\n\n### 先準備\n1. 在手機安裝 [xdroid.net](https://xdroid.net/) 介紹的 Push Notification API App\n2. 打開 App 並登入，複製裡面的 **API 金鑰**\n\n### 步驟\n[[setapikey]] → [[settitle]] → [[seturl]] → [[sendmessage]]\n\n**每傳送一則，前三項就要重新設定一次**（金鑰也是），所以建議把四塊積木排在一起用。\n\n> ! 通知內容會經過 xdroid.net 的伺服器，不要放個人資料。金鑰等於密碼，分享專案前請先清掉。",
  "highlights": [],
  "groups": [
    {
      "name": "傳送通知",
      "intro": "",
      "blocks": [
        {
          "opcode": "setapikey",
          "type": "command",
          "text": "API金鑰[KEY]",
          "textEn": "Set API key [KEY]",
          "args": {
            "KEY": {
              "type": "string",
              "value": " ",
              "desc": "手機 App 裡顯示的金鑰。"
            }
          },
          "summary": "設定自己的 API 金鑰。",
          "detail": ""
        },
        {
          "opcode": "settitle",
          "type": "command",
          "text": "設定標題[TITLE]",
          "textEn": "Set title text [TITLE]",
          "args": {
            "TITLE": {
              "type": "string",
              "value": " ",
              "desc": "標題文字。"
            }
          },
          "summary": "設定通知的標題。",
          "detail": ""
        },
        {
          "opcode": "seturl",
          "type": "command",
          "text": "設定超連結[URL]",
          "textEn": "Set url [URL] ",
          "args": {
            "URL": {
              "type": "string",
              "value": " ",
              "desc": "網址，可以不設定。"
            }
          },
          "summary": "設定點通知時要開啟的網址。",
          "detail": ""
        },
        {
          "opcode": "sendmessage",
          "type": "command",
          "text": "設定送出內容[CONTENT]",
          "textEn": "Set content text [CONTENT]",
          "args": {
            "CONTENT": {
              "type": "string",
              "value": " ",
              "desc": "通知內容。"
            }
          },
          "summary": "設定內容並馬上傳送通知。",
          "detail": "",
          "tips": [
            "內容裡不要用 `&`、`#`，後面的文字會不見。"
          ]
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "倒數完通知我",
      "intro": "10 秒後傳通知到手機，把秒數改長就是讀書計時器。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "t": "等待 [S] 秒",
          "cat": "control",
          "args": {
            "S": {
              "num": "10"
            }
          }
        },
        {
          "use": "setapikey",
          "args": {
            "KEY": "貼上金鑰"
          }
        },
        {
          "use": "settitle",
          "args": {
            "TITLE": "時間到"
          }
        },
        {
          "use": "seturl",
          "args": {
            "URL": "https://scratch.mit.edu/"
          }
        },
        {
          "use": "sendmessage",
          "args": {
            "CONTENT": "休息一下吧！"
          }
        }
      ],
      "explain": "先換成自己的金鑰。"
    }
  ],
  "faq": [
    {
      "q": "第二次傳送就失敗？",
      "a": "傳送後金鑰會清空，每次都要重新執行 [[setapikey]]。"
    },
    {
      "q": "iPhone 可以用嗎？",
      "a": "這個服務的 App 以 Android 為主，iPhone 建議改用 Telegram Bot 擴充功能。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
