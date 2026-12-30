/*
 * 網址文字 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "urlTXT",
  "name": "網址文字",
  "nameEn": "URL Text file",
  "author": "estea chen",
  "updated": "2026-12-20",
  "tags": [
    "檔案",
    "網頁",
    "資料"
  ],
  "needs": [
    "網路"
  ],
  "categories": [
    "data"
  ],
  "color": {
    "primary": "#612505",
    "secondary": "#612505",
    "tertiary": "#612505"
  },
  "card": "images/urlTXT/card.png",
  "icon": "images/urlTXT/small.png",
  "blockIcon": "images/urlTXT/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_urltxt",
  "tagline": "讀取網路上的文字檔、一行一行取出內容，把文字存成檔案下載，或用瀏覽器開啟網址。",
  "overview": "適合做題庫、對話腳本、單字表：把內容寫在純文字檔（.txt）裡，放到網路上，Scratch 就能一行一行讀出來。\n\n### 讀檔的步驟\n1. [[readtextFILE]] 讀取檔案\n2. [[readFromTEXT]] 是整個檔案的內容\n3. [[readtxtDATA]] 取出第 n 行\n\n> ! 檔案所在的網站要**允許其他網站讀取（CORS）**才讀得到。GitHub 的 raw 網址（raw.githubusercontent.com）和 GitHub Pages 都可以；一般網站、Google 雲端硬碟的分享連結多半不行。",
  "highlights": [],
  "groups": [
    {
      "name": "讀檔、存檔與開網頁",
      "intro": "",
      "blocks": [
        {
          "opcode": "readtextFILE",
          "type": "command",
          "text": "讀取文字檔 [url] ",
          "textEn": "read TEXT file from [url]",
          "args": {
            "url": {
              "type": "string",
              "value": "http://127.0.0.0:8601/FILE.txt",
              "desc": "文字檔的網址，以 .txt 結尾的純文字檔。"
            }
          },
          "summary": "從網址讀取一個純文字檔。",
          "detail": "",
          "tips": [
            "讀到的內容放在 [[readFromTEXT]]。"
          ]
        },
        {
          "opcode": "writetextFILE",
          "type": "command",
          "text": "寫入文字檔 [url] 內容1 [textdata1] 內容2 [textdata2] 內容3 [textdata3] 內容4 [textdata4] 內容5 [textdata5]",
          "textEn": "write TEXT file [url] data1 [textdata1] data2 [textdata2] data3 [textdata3] data4 [textdata4] data5 [textdata5]",
          "args": {
            "url": {
              "type": "string",
              "value": "a.txt",
              "desc": "檔名，例如 a.txt。"
            },
            "textdata1": {
              "type": "string",
              "value": " ",
              "desc": "第 1 行。"
            },
            "textdata2": {
              "type": "string",
              "value": " ",
              "desc": "第 2 行，不用就留空白。"
            },
            "textdata3": {
              "type": "string",
              "value": " ",
              "desc": "第 3 行。"
            },
            "textdata4": {
              "type": "string",
              "value": " ",
              "desc": "第 4 行。"
            },
            "textdata5": {
              "type": "string",
              "value": " ",
              "desc": "第 5 行。"
            }
          },
          "summary": "把最多五段文字存成文字檔，下載到電腦。",
          "detail": "每段內容各佔一行。檔案會存到瀏覽器的「下載」資料夾。",
          "tips": [
            "不能寫到網路上的檔案，也不能加在原本檔案的後面；每次執行都是一個新檔案。"
          ]
        },
        {
          "opcode": "readFromTEXT",
          "type": "reporter",
          "text": "讀取的文字檔資料",
          "textEn": "TEXT file data",
          "args": {
            "id": {
              "type": "string",
              "value": "id",
              "desc": ""
            }
          },
          "summary": "讀到的文字檔全部內容。",
          "detail": "",
          "returns": "文字。還沒讀取時是提示訊息。"
        },
        {
          "opcode": "textLENGHT",
          "type": "reporter",
          "text": "文字檔資料筆數",
          "textEn": "length of TEXT file ",
          "args": {
            "id": {
              "type": "string",
              "value": "id",
              "desc": ""
            }
          },
          "summary": "文字檔有幾行。",
          "detail": "",
          "returns": "數字。",
          "tips": [
            "要先用過一次 [[readtxtDATA]] 才會有數字。它算的是換行的次數，所以檔案最後一行也要按 Enter 換行，數字才會對。"
          ]
        },
        {
          "opcode": "readtxtDATA",
          "type": "reporter",
          "text": "文字檔 [variable] 的第 [n] 筆資料",
          "textEn": "item [n] of the TEXT file [variable]",
          "args": {
            "variable": {
              "type": "string",
              "value": "data",
              "desc": "要拆的文字，放 [[readFromTEXT]]。"
            },
            "n": {
              "type": "number",
              "value": "1",
              "desc": "第幾行，從 1 開始。"
            }
          },
          "summary": "取出文字檔的第 n 行。",
          "detail": "",
          "returns": "那一行的文字。"
        },
        {
          "opcode": "openURL",
          "type": "command",
          "text": "瀏覽器開啟網址 [url] ",
          "textEn": "open a URL [url]",
          "args": {
            "url": {
              "type": "string",
              "value": "https://",
              "desc": "要開的網址，包含 https://。"
            }
          },
          "summary": "開一個新分頁，顯示這個網址。",
          "detail": "",
          "tips": [
            "沒有出現的話，是瀏覽器擋住彈出式視窗，請改成允許。"
          ]
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "讀出文字檔的前幾行",
      "intro": "讀 GitHub 上的 Scratch 授權檔，把前 3 行念出來。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "readtextFILE",
          "args": {
            "url": "https://raw.githubusercontent.com/scratchfoundation/scratch-gui/develop/LICENSE"
          }
        },
        {
          "t": "變數 [V] 設為 [N]",
          "cat": "data",
          "args": {
            "V": {
              "v": "行",
              "menu": true
            },
            "N": {
              "num": "1"
            }
          }
        },
        {
          "t": "重複 [N] 次",
          "cat": "control",
          "args": {
            "N": {
              "num": "3"
            }
          },
          "type": "c",
          "body": [
            {
              "t": "說出 [M] 持續 [S] 秒",
              "cat": "looks",
              "args": {
                "M": {
                  "use": "readtxtDATA",
                  "args": {
                    "variable": {
                      "use": "readFromTEXT"
                    },
                    "n": {
                      "t": "行",
                      "cat": "data",
                      "type": "reporter"
                    }
                  }
                },
                "S": {
                  "num": "2"
                }
              }
            },
            {
              "t": "變數 [V] 改變 [N]",
              "cat": "data",
              "args": {
                "V": {
                  "v": "行",
                  "menu": true
                },
                "N": {
                  "num": "1"
                }
              }
            }
          ]
        }
      ],
      "explain": "把網址換成自己的 .txt，就能做對話或題庫。空白行會說出空白。"
    },
    {
      "title": "把遊戲紀錄存成檔案",
      "intro": "問名字和感想，存成 record.txt。",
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
            "Q": "你叫什麼名字？"
          }
        },
        {
          "t": "變數 [V] 設為 [N]",
          "cat": "data",
          "args": {
            "V": {
              "v": "名字",
              "menu": true
            },
            "N": {
              "t": "詢問的答案",
              "cat": "sensing",
              "type": "reporter"
            }
          }
        },
        {
          "t": "詢問 [Q] 並等待",
          "cat": "sensing",
          "args": {
            "Q": "覺得這個遊戲怎麼樣？"
          }
        },
        {
          "use": "writetextFILE",
          "args": {
            "url": "record.txt",
            "textdata1": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "args": {
                "A": "名字：",
                "B": {
                  "t": "名字",
                  "cat": "data",
                  "type": "reporter"
                }
              },
              "type": "reporter"
            },
            "textdata2": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "args": {
                "A": "感想：",
                "B": {
                  "t": "詢問的答案",
                  "cat": "sensing",
                  "type": "reporter"
                }
              },
              "type": "reporter"
            },
            "textdata3": " ",
            "textdata4": " ",
            "textdata5": " "
          }
        }
      ],
      "explain": "檔案會出現在瀏覽器的下載資料夾。"
    },
    {
      "title": "點角色開網頁",
      "intro": "做作品的「關於」按鈕。",
      "script": [
        {
          "t": "當角色被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "openURL",
          "args": {
            "url": "https://scratch.mit.edu/"
          }
        }
      ],
      "explain": "由使用者點擊才開網頁，比較不會被瀏覽器擋住。"
    }
  ],
  "faq": [
    {
      "q": "讀不到檔案？",
      "a": "先把網址貼到瀏覽器，看是不是純文字。能看到卻讀不到，多半是網站不允許其他網站讀取（CORS），改放到 GitHub，用 Raw 按鈕的網址。"
    },
    {
      "q": "中文變成亂碼？",
      "a": "存檔時編碼要選 UTF-8。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
