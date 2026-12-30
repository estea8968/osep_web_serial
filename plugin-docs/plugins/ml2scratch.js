/*
 * ML2Scratch 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "ml2scratch",
  "name": "ML2Scratch",
  "nameEn": "ML2Scratch",
  "author": "champierre",
  "updated": "2026-12-20",
  "tags": [
    "機器學習",
    "影像",
    "攝影機",
    "分類"
  ],
  "needs": [
    "攝影機",
    "網路"
  ],
  "categories": [
    "ml"
  ],
  "color": {
    "primary": "#4C97FF",
    "secondary": "#4C97FF",
    "tertiary": "#3373CC"
  },
  "card": "images/ml2scratch/card.png",
  "icon": "images/ml2scratch/small.png",
  "blockIcon": "images/ml2scratch/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_ml2scratch",
  "tagline": "在 Scratch 裡直接用攝影機教電腦認東西，學完馬上就能辨識。",
  "overview": "不用離開 Scratch 就能訓練自己的影像辨識：把「石頭」的手勢教成標籤 1、「布」教成標籤 2，接著電腦就會一直告訴你看到的是哪一個。\n\n### 步驟\n1. 對著攝影機擺好姿勢，按 [[addExample1]] 約 20 次（每次學一張）\n2. 換下一種姿勢，按 [[addExample2]] 約 20 次\n3. 用 [[whenReceived]] 或 [[getLabel]] 讓角色反應\n\n**記得也教一個「什麼都沒有」的標籤**，例如只有背景。沒有教的話，電腦會從已經學過的標籤裡硬選一個。\n\n### 原理\n電腦先用 MobileNet 把影像變成一串特徵數字，再用 KNN（找最像的例子）判斷。可以和「文字分類（KNN）」擴充功能比較看看。\n\n> ! 學習資料不會存在 Scratch 專案裡。關掉網頁前，請用 [[download]] 下載，下次再用 [[upload]] 放回來。\n\n> 加入擴充功能時會打開攝影機。影像在自己的瀏覽器裡辨識，不會上傳。模型要從網路下載，第一次請等一下。",
  "highlights": [],
  "groups": [
    {
      "name": "學習、辨識與設定",
      "intro": "",
      "blocks": [
        {
          "opcode": "addExample1",
          "type": "command",
          "text": "學習標籤1",
          "textEn": "train label 1",
          "summary": "把現在的畫面學成標籤 1。",
          "detail": "",
          "tips": [
            "每種姿勢學 20 張左右，角度和距離要有一點變化。"
          ]
        },
        {
          "opcode": "addExample2",
          "type": "command",
          "text": "學習標籤2",
          "textEn": "train label 2",
          "summary": "把現在的畫面學成標籤 2。",
          "detail": "",
          "tips": [
            "每種姿勢學 20 張左右，角度和距離要有一點變化。"
          ]
        },
        {
          "opcode": "addExample3",
          "type": "command",
          "text": "學習標籤3",
          "textEn": "train label 3",
          "summary": "把現在的畫面學成標籤 3。",
          "detail": "",
          "tips": [
            "每種姿勢學 20 張左右，角度和距離要有一點變化。"
          ]
        },
        {
          "opcode": "train",
          "type": "command",
          "text": "學習標籤[LABEL]",
          "textEn": "train label [LABEL]",
          "args": {
            "LABEL": {
              "type": "menu",
              "options": [
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10"
              ],
              "value": "4",
              "values": [
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10"
              ],
              "optionsEn": [
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10"
              ],
              "desc": "標籤編號。"
            }
          },
          "summary": "把現在的畫面學成標籤 4～10。",
          "detail": ""
        },
        {
          "opcode": "trainAny",
          "type": "command",
          "text": "學習標籤[LABEL]",
          "textEn": "train label [LABEL]",
          "args": {
            "LABEL": {
              "type": "string",
              "value": "11",
              "desc": "標籤名稱，可以是數字或文字，例如「貓」。"
            }
          },
          "summary": "把現在的畫面學成自己取名的標籤。",
          "detail": ""
        },
        {
          "opcode": "getLabel",
          "type": "reporter",
          "text": "標籤",
          "textEn": "label",
          "summary": "現在看到的是哪個標籤。",
          "detail": "",
          "returns": "標籤名稱；還沒學習時是空的。"
        },
        {
          "opcode": "whenReceived",
          "type": "hat",
          "text": "接收到類別[LABEL]時",
          "textEn": "when received label:[LABEL]",
          "args": {
            "LABEL": {
              "type": "menu",
              "options": [
                "任何",
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10"
              ],
              "value": "任何",
              "values": [
                "any",
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10"
              ],
              "optionsEn": [
                "any",
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10"
              ],
              "valueEn": "any",
              "desc": "標籤編號，或「任一」。"
            }
          },
          "summary": "辨識到這個標籤時，執行下面的積木。",
          "detail": ""
        },
        {
          "opcode": "whenReceivedAny",
          "type": "hat",
          "text": "接收到類別[LABEL]時",
          "textEn": "when received label:[LABEL]",
          "args": {
            "LABEL": {
              "type": "string",
              "value": "11",
              "desc": "標籤名稱。"
            }
          },
          "summary": "辨識到自己取名的標籤時，執行下面的積木。",
          "detail": ""
        },
        {
          "opcode": "getCountByLabel1",
          "type": "reporter",
          "text": "標籤1數量",
          "textEn": "counts of label 1",
          "summary": "標籤 1 學了幾張影像。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "getCountByLabel2",
          "type": "reporter",
          "text": "標籤2數量",
          "textEn": "counts of label 2",
          "summary": "標籤 2 學了幾張影像。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "getCountByLabel3",
          "type": "reporter",
          "text": "標籤3數量",
          "textEn": "counts of label 3",
          "summary": "標籤 3 學了幾張影像。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "getCountByLabel4",
          "type": "reporter",
          "text": "標籤4數量",
          "textEn": "counts of label 4",
          "summary": "標籤 4 學了幾張影像。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "getCountByLabel5",
          "type": "reporter",
          "text": "標籤5數量",
          "textEn": "counts of label 5",
          "summary": "標籤 5 學了幾張影像。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "getCountByLabel6",
          "type": "reporter",
          "text": "標籤6數量",
          "textEn": "counts of label 6",
          "summary": "標籤 6 學了幾張影像。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "getCountByLabel7",
          "type": "reporter",
          "text": "標籤7數量",
          "textEn": "counts of label 7",
          "summary": "標籤 7 學了幾張影像。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "getCountByLabel8",
          "type": "reporter",
          "text": "標籤8數量",
          "textEn": "counts of label 8",
          "summary": "標籤 8 學了幾張影像。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "getCountByLabel9",
          "type": "reporter",
          "text": "標籤9數量",
          "textEn": "counts of label 9",
          "summary": "標籤 9 學了幾張影像。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "getCountByLabel10",
          "type": "reporter",
          "text": "標籤10數量",
          "textEn": "counts of label 10",
          "summary": "標籤 10 學了幾張影像。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "getCountByLabel",
          "type": "reporter",
          "text": "標籤[LABEL]數量",
          "textEn": "counts of label [LABEL]",
          "args": {
            "LABEL": {
              "type": "string",
              "value": "11",
              "desc": "標籤名稱。"
            }
          },
          "summary": "這個標籤學了幾張影像。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "reset",
          "type": "command",
          "text": "重置[LABEL]",
          "textEn": "reset label:[LABEL]",
          "args": {
            "LABEL": {
              "type": "menu",
              "options": [
                "所有量",
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10"
              ],
              "value": "所有量",
              "values": [
                "all",
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10"
              ],
              "optionsEn": [
                "all",
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10"
              ],
              "valueEn": "all",
              "desc": "標籤編號，或全部。"
            }
          },
          "summary": "忘掉某個標籤學過的內容。",
          "detail": "會先跳出視窗確認。"
        },
        {
          "opcode": "resetAny",
          "type": "command",
          "text": "重置[LABEL]",
          "textEn": "reset label:[LABEL]",
          "args": {
            "LABEL": {
              "type": "string",
              "value": "11",
              "desc": "標籤名稱。"
            }
          },
          "summary": "忘掉自己取名的標籤。",
          "detail": ""
        },
        {
          "opcode": "download",
          "type": "command",
          "text": "下載學習資料",
          "textEn": "download learning data",
          "summary": "把學到的內容存成檔案。",
          "detail": ""
        },
        {
          "opcode": "upload",
          "type": "command",
          "text": "上傳學習資料",
          "textEn": "upload learning data",
          "summary": "開小視窗，載入之前下載的檔案。",
          "detail": "",
          "tips": [
            "會取代現在學過的內容。"
          ]
        },
        {
          "opcode": "downloadImages",
          "type": "command",
          "text": "下載學習圖片",
          "textEn": "download learning images",
          "summary": "把學習時用的照片打包下載。",
          "detail": "每個標籤一個資料夾，可以檢查有沒有拍錯。",
          "tips": [
            "照片裡可能有人臉，請小心保管。"
          ]
        },
        {
          "opcode": "toggleClassification",
          "type": "command",
          "text": "[CLASSIFICATION_STATE]分類",
          "textEn": "turn classification [CLASSIFICATION_STATE]",
          "args": {
            "CLASSIFICATION_STATE": {
              "type": "menu",
              "options": [
                "關閉",
                "開啟"
              ],
              "value": "關閉",
              "values": [
                "off",
                "on"
              ],
              "optionsEn": [
                "off",
                "on"
              ],
              "valueEn": "off",
              "desc": "開啟或關閉。"
            }
          },
          "summary": "開始或停止辨識。",
          "detail": ""
        },
        {
          "opcode": "setClassificationInterval",
          "type": "command",
          "text": "每隔[CLASSIFICATION_INTERVAL]秒標記一次",
          "textEn": "Label once every [CLASSIFICATION_INTERVAL] seconds",
          "args": {
            "CLASSIFICATION_INTERVAL": {
              "type": "menu",
              "options": [
                "1",
                "0.5",
                "0.2",
                "0.1"
              ],
              "value": "1",
              "values": [
                "1",
                "0.5",
                "0.2",
                "0.1"
              ],
              "optionsEn": [
                "1",
                "0.5",
                "0.2",
                "0.1"
              ],
              "acceptReporters": true,
              "desc": "秒數。"
            }
          },
          "summary": "設定多久辨識一次。",
          "detail": "數字越小反應越快，但電腦負擔越大。"
        },
        {
          "opcode": "videoToggle",
          "type": "command",
          "text": "視訊設為[VIDEO_STATE]",
          "textEn": "turn video [VIDEO_STATE]",
          "args": {
            "VIDEO_STATE": {
              "type": "menu",
              "options": [
                "關閉",
                "開啟",
                "翻轉"
              ],
              "value": "關閉",
              "values": [
                "off",
                "on",
                "on-flipped"
              ],
              "optionsEn": [
                "off",
                "on",
                "on flipped"
              ],
              "valueEn": "off",
              "desc": "開啟、關閉或左右翻轉。"
            }
          },
          "summary": "開啟或關閉攝影機。",
          "detail": "「翻轉」會讓畫面左右相反，和「開啟」的鏡像方向不同。"
        },
        {
          "opcode": "setVideoTransparency",
          "type": "command",
          "text": "視訊透明度設為 [TRANSPARENCY]",
          "textEn": "set video transparency to [TRANSPARENCY]",
          "args": {
            "TRANSPARENCY": {
              "type": "number",
              "value": "50",
              "desc": "0 到 100。"
            }
          },
          "summary": "設定舞台上攝影機畫面的透明度。",
          "detail": "0 完全看得到，100 完全看不到；看不到時還是會繼續辨識。"
        },
        {
          "opcode": "setInput",
          "type": "command",
          "text": "學習/分類[INPUT]影像",
          "textEn": "Learn/Classify [INPUT] image",
          "args": {
            "INPUT": {
              "type": "menu",
              "options": [
                "網路攝影機",
                "舞台"
              ],
              "value": "網路攝影機",
              "values": [
                "webcam",
                "stage"
              ],
              "optionsEn": [
                "webcam",
                "stage"
              ],
              "valueEn": "webcam",
              "desc": "攝影機或舞台。"
            }
          },
          "summary": "選擇要學攝影機畫面還是舞台畫面。",
          "detail": "選「舞台」可以辨識用畫筆畫的圖，例如手寫數字。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "剪刀石頭布",
      "intro": "按 1、2、3 的位置用方向鍵代替：左＝石頭、上＝剪刀、右＝布。",
      "script": [
        [
          {
            "t": "當 [K] 鍵被按下",
            "cat": "events",
            "args": {
              "K": {
                "v": "左",
                "menu": true
              }
            },
            "type": "hat"
          },
          {
            "use": "addExample1"
          }
        ],
        [
          {
            "t": "當 [K] 鍵被按下",
            "cat": "events",
            "args": {
              "K": {
                "v": "上",
                "menu": true
              }
            },
            "type": "hat"
          },
          {
            "use": "addExample2"
          }
        ],
        [
          {
            "t": "當 [K] 鍵被按下",
            "cat": "events",
            "args": {
              "K": {
                "v": "右",
                "menu": true
              }
            },
            "type": "hat"
          },
          {
            "use": "addExample3"
          }
        ],
        [
          {
            "use": "whenReceived",
            "args": {
              "LABEL": {
                "v": "1",
                "menu": true
              }
            }
          },
          {
            "t": "說出 [M]",
            "cat": "looks",
            "args": {
              "M": "石頭"
            }
          }
        ],
        [
          {
            "use": "whenReceived",
            "args": {
              "LABEL": {
                "v": "2",
                "menu": true
              }
            }
          },
          {
            "t": "說出 [M]",
            "cat": "looks",
            "args": {
              "M": "剪刀"
            }
          }
        ],
        [
          {
            "use": "whenReceived",
            "args": {
              "LABEL": {
                "v": "3",
                "menu": true
              }
            }
          },
          {
            "t": "說出 [M]",
            "cat": "looks",
            "args": {
              "M": "布"
            }
          }
        ]
      ],
      "explain": "擺好手勢，按住方向鍵就會連續學習，每種學 20 張以上。再教一個「沒有手」會更準。"
    },
    {
      "title": "歪頭控制角色",
      "intro": "標籤 1 往左移，標籤 2 往右移。",
      "script": [
        [
          {
            "t": "當 [K] 鍵被按下",
            "cat": "events",
            "args": {
              "K": {
                "v": "左",
                "menu": true
              }
            },
            "type": "hat"
          },
          {
            "use": "addExample1"
          }
        ],
        [
          {
            "t": "當 [K] 鍵被按下",
            "cat": "events",
            "args": {
              "K": {
                "v": "右",
                "menu": true
              }
            },
            "type": "hat"
          },
          {
            "use": "addExample2"
          }
        ],
        [
          {
            "t": "當 🏁 被點擊",
            "cat": "events",
            "type": "hat"
          },
          {
            "use": "setClassificationInterval",
            "args": {
              "CLASSIFICATION_INTERVAL": {
                "v": "0.2",
                "menu": true
              }
            }
          },
          {
            "t": "重複無限次",
            "cat": "control",
            "type": "c",
            "body": [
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
                        "use": "getLabel"
                      },
                      "B": "1"
                    }
                  }
                },
                "type": "c",
                "body": [
                  {
                    "t": "定位到 x: [X] y: [Y]",
                    "cat": "motion",
                    "args": {
                      "X": {
                        "num": "-120"
                      },
                      "Y": {
                        "num": "0"
                      }
                    }
                  }
                ]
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
                        "use": "getLabel"
                      },
                      "B": "2"
                    }
                  }
                },
                "type": "c",
                "body": [
                  {
                    "t": "定位到 x: [X] y: [Y]",
                    "cat": "motion",
                    "args": {
                      "X": {
                        "num": "120"
                      },
                      "Y": {
                        "num": "0"
                      }
                    }
                  }
                ]
              }
            ]
          }
        ]
      ],
      "explain": "先教頭往左歪、往右歪，再按綠旗。每 0.2 秒辨識一次，反應比較快。"
    }
  ],
  "faq": [
    {
      "q": "辨識一直錯？",
      "a": "檢查每個標籤的張數是否差不多，多教幾種角度；背景單純、光線足夠會比較準。"
    },
    {
      "q": "第一次學習要等很久？",
      "a": "第一次要準備模型，畫面可能會停幾秒，之後就快了。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
