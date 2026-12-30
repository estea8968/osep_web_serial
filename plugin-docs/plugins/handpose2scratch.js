/*
 * Handpose2Scratch 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "handpose2scratch",
  "name": "Handpose2Scratch",
  "nameEn": "Handpose2Scratch",
  "author": "champierre",
  "updated": "2026-12-20",
  "tags": [
    "影像",
    "手勢",
    "攝影機"
  ],
  "needs": [
    "攝影機",
    "網路"
  ],
  "categories": [
    "perception"
  ],
  "color": {
    "primary": "#4C97FF",
    "secondary": "#4C97FF",
    "tertiary": "#3373CC"
  },
  "card": "images/handpose2scratch/card.png",
  "icon": "images/handpose2scratch/small.png",
  "blockIcon": "images/handpose2scratch/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_handpose2scratch",
  "tagline": "找出手上 21 個關節的位置，用手指畫圖、抓東西或控制角色。",
  "overview": "用 HandPose 模型找出**一隻手**的 21 個點：手腕，以及每根手指的根部、關節和指尖。角色可以跟著食指尖移動，也能判斷手指有沒有捏在一起。\n\n座標已經換成舞台座標，可以直接放進「定位到」。\n\n> ! 加入擴充功能時會跳出「請稍候」的提示，按確定後等模型載入。手離開畫面後，積木會**停在最後的位置**，不會變成空白。\n\n> 加入擴充功能時會打開攝影機。影像在自己的瀏覽器裡辨識，不會上傳。模型要從網路下載，第一次請等一下。",
  "highlights": [],
  "groups": [
    {
      "name": "手部的點與設定",
      "intro": "",
      "blocks": [
        {
          "opcode": "getX",
          "type": "reporter",
          "text": "[LANDMARK]的x",
          "textEn": "x of [LANDMARK]",
          "args": {
            "LANDMARK": {
              "type": "menu",
              "options": [
                "手腕 (1)",
                "拇指根部 (2)",
                "拇指第二關節 (3)",
                "拇指第一關節 (4)",
                "拇指尖 (5)",
                "食指第三關節 (6)",
                "食指第二關節 (7)",
                "食指第一關節 (8)",
                "食指尖 (9)",
                "中指第三關節 (10)",
                "中指第二關節 (11)",
                "中指第一關節 (12)",
                "中指尖 (13)",
                "無名指第三關節 (14)",
                "無名指第二關節 (15)",
                "無名指第一關節 (16)",
                "無名指尖 (17)",
                "小指第三關節 (18)",
                "小指第二關節 (19)",
                "小指第一關節 (20)",
                "小指尖 (21)"
              ],
              "value": "手腕 (1)",
              "values": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21"
              ],
              "optionsEn": [
                "wrist (1)",
                "the base of thumb (2)",
                "the 2nd joint of thumb (3)",
                "the 1st joint of thumb (4)",
                "thumb (5)",
                "the 3rd joint of index finger (6)",
                "the 2nd joint of index finger (7)",
                "the 1st joint of index finger (8)",
                "index finger (9)",
                "the 3rd joint of middle finger (10)",
                "the 2nd joint of middle finger (11)",
                "the 1st joint of middle finger (12)",
                "middle finger (13)",
                "the 3rd joint of ring finger (14)",
                "the 2nd joint of ring finger (15)",
                "the 1st joint of ring finger (16)",
                "ring finger (17)",
                "the 3rd joint of little finger (18)",
                "the 2nd joint of little finger (19)",
                "the 1st joint of little finger (20)",
                "little finger (21)"
              ],
              "valueEn": "wrist (1)",
              "acceptReporters": true,
              "desc": "手上的位置，括號裡是編號。"
            }
          },
          "summary": "手上某個點的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getY",
          "type": "reporter",
          "text": "[LANDMARK]的y",
          "textEn": "y of [LANDMARK]",
          "args": {
            "LANDMARK": {
              "type": "menu",
              "options": [
                "手腕 (1)",
                "拇指根部 (2)",
                "拇指第二關節 (3)",
                "拇指第一關節 (4)",
                "拇指尖 (5)",
                "食指第三關節 (6)",
                "食指第二關節 (7)",
                "食指第一關節 (8)",
                "食指尖 (9)",
                "中指第三關節 (10)",
                "中指第二關節 (11)",
                "中指第一關節 (12)",
                "中指尖 (13)",
                "無名指第三關節 (14)",
                "無名指第二關節 (15)",
                "無名指第一關節 (16)",
                "無名指尖 (17)",
                "小指第三關節 (18)",
                "小指第二關節 (19)",
                "小指第一關節 (20)",
                "小指尖 (21)"
              ],
              "value": "手腕 (1)",
              "values": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21"
              ],
              "optionsEn": [
                "wrist (1)",
                "the base of thumb (2)",
                "the 2nd joint of thumb (3)",
                "the 1st joint of thumb (4)",
                "thumb (5)",
                "the 3rd joint of index finger (6)",
                "the 2nd joint of index finger (7)",
                "the 1st joint of index finger (8)",
                "index finger (9)",
                "the 3rd joint of middle finger (10)",
                "the 2nd joint of middle finger (11)",
                "the 1st joint of middle finger (12)",
                "middle finger (13)",
                "the 3rd joint of ring finger (14)",
                "the 2nd joint of ring finger (15)",
                "the 1st joint of ring finger (16)",
                "ring finger (17)",
                "the 3rd joint of little finger (18)",
                "the 2nd joint of little finger (19)",
                "the 1st joint of little finger (20)",
                "little finger (21)"
              ],
              "valueEn": "wrist (1)",
              "acceptReporters": true,
              "desc": "手上的位置，括號裡是編號。"
            }
          },
          "summary": "手上某個點的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getZ",
          "type": "reporter",
          "text": "[LANDMARK]的z",
          "textEn": "z of [LANDMARK]",
          "args": {
            "LANDMARK": {
              "type": "menu",
              "options": [
                "手腕 (1)",
                "拇指根部 (2)",
                "拇指第二關節 (3)",
                "拇指第一關節 (4)",
                "拇指尖 (5)",
                "食指第三關節 (6)",
                "食指第二關節 (7)",
                "食指第一關節 (8)",
                "食指尖 (9)",
                "中指第三關節 (10)",
                "中指第二關節 (11)",
                "中指第一關節 (12)",
                "中指尖 (13)",
                "無名指第三關節 (14)",
                "無名指第二關節 (15)",
                "無名指第一關節 (16)",
                "無名指尖 (17)",
                "小指第三關節 (18)",
                "小指第二關節 (19)",
                "小指第一關節 (20)",
                "小指尖 (21)"
              ],
              "value": "手腕 (1)",
              "values": [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
                "13",
                "14",
                "15",
                "16",
                "17",
                "18",
                "19",
                "20",
                "21"
              ],
              "optionsEn": [
                "wrist (1)",
                "the base of thumb (2)",
                "the 2nd joint of thumb (3)",
                "the 1st joint of thumb (4)",
                "thumb (5)",
                "the 3rd joint of index finger (6)",
                "the 2nd joint of index finger (7)",
                "the 1st joint of index finger (8)",
                "index finger (9)",
                "the 3rd joint of middle finger (10)",
                "the 2nd joint of middle finger (11)",
                "the 1st joint of middle finger (12)",
                "middle finger (13)",
                "the 3rd joint of ring finger (14)",
                "the 2nd joint of ring finger (15)",
                "the 1st joint of ring finger (16)",
                "ring finger (17)",
                "the 3rd joint of little finger (18)",
                "the 2nd joint of little finger (19)",
                "the 1st joint of little finger (20)",
                "little finger (21)"
              ],
              "valueEn": "wrist (1)",
              "acceptReporters": true,
              "desc": "手上的位置，括號裡是編號。"
            }
          },
          "summary": "手上某個點相對於手腕的前後位置。",
          "detail": "用來比較哪根手指比較靠近鏡頭，不是和鏡頭的真正距離。",
          "returns": "數字；越小越靠近鏡頭。"
        },
        {
          "opcode": "videoToggle",
          "type": "command",
          "text": "切換影像[VIDEO_STATE]",
          "textEn": "turn video [VIDEO_STATE]",
          "args": {
            "VIDEO_STATE": {
              "type": "menu",
              "options": [
                "關",
                "開",
                "左右反轉"
              ],
              "value": "關",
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
              "acceptReporters": true,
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
          "opcode": "setRatio",
          "type": "command",
          "text": "比值設置為 [RATIO]",
          "textEn": "set ratio to [RATIO]",
          "args": {
            "RATIO": {
              "type": "menu",
              "options": [
                "0.5",
                "0.75",
                "1",
                "1.5",
                "2.0"
              ],
              "value": "0.75",
              "values": [
                "0.5",
                "0.75",
                "1",
                "1.5",
                "2.0"
              ],
              "optionsEn": [
                "0.5",
                "0.75",
                "1",
                "1.5",
                "2.0"
              ],
              "acceptReporters": true,
              "desc": "比例，一般用 0.75。"
            }
          },
          "summary": "調整座標的比例。",
          "detail": "角色和臉或手的位置對不準時才需要改。攝影機畫面寬 640 時，0.75 剛好對到舞台。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "角色跟著食指",
      "intro": "角色會移到食指尖。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "setVideoTransparency",
          "args": {
            "TRANSPARENCY": {
              "num": "30"
            }
          }
        },
        {
          "t": "重複無限次",
          "cat": "control",
          "type": "c",
          "body": [
            {
              "t": "定位到 x: [X] y: [Y]",
              "cat": "motion",
              "args": {
                "X": {
                  "use": "getX",
                  "args": {
                    "LANDMARK": {
                      "v": "食指尖 (9)",
                      "menu": true
                    }
                  }
                },
                "Y": {
                  "use": "getY",
                  "args": {
                    "LANDMARK": {
                      "v": "食指尖 (9)",
                      "menu": true
                    }
                  }
                }
              }
            }
          ]
        }
      ],
      "explain": "加上「畫筆」擴充功能的「下筆」，就能在空中畫圖。"
    },
    {
      "title": "捏一下",
      "intro": "拇指尖和食指尖靠近時說「抓到了」。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "t": "重複無限次",
          "cat": "control",
          "type": "c",
          "body": [
            {
              "t": "變數 [V] 設為 [N]",
              "cat": "data",
              "args": {
                "V": {
                  "v": "dx",
                  "menu": true
                },
                "N": {
                  "t": "[A] - [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "use": "getX",
                      "args": {
                        "LANDMARK": {
                          "v": "拇指尖 (5)",
                          "menu": true
                        }
                      }
                    },
                    "B": {
                      "use": "getX",
                      "args": {
                        "LANDMARK": {
                          "v": "食指尖 (9)",
                          "menu": true
                        }
                      }
                    }
                  }
                }
              }
            },
            {
              "t": "變數 [V] 設為 [N]",
              "cat": "data",
              "args": {
                "V": {
                  "v": "dy",
                  "menu": true
                },
                "N": {
                  "t": "[A] - [B]",
                  "cat": "operators",
                  "type": "reporter",
                  "args": {
                    "A": {
                      "use": "getY",
                      "args": {
                        "LANDMARK": {
                          "v": "拇指尖 (5)",
                          "menu": true
                        }
                      }
                    },
                    "B": {
                      "use": "getY",
                      "args": {
                        "LANDMARK": {
                          "v": "食指尖 (9)",
                          "menu": true
                        }
                      }
                    }
                  }
                }
              }
            },
            {
              "t": "如果 [C] 那麼",
              "cat": "control",
              "args": {
                "C": {
                  "t": "[A] < [B]",
                  "cat": "operators",
                  "type": "boolean",
                  "args": {
                    "A": {
                      "t": "[A] + [B]",
                      "cat": "operators",
                      "type": "reporter",
                      "args": {
                        "A": {
                          "t": "[A] * [B]",
                          "cat": "operators",
                          "type": "reporter",
                          "args": {
                            "A": {
                              "t": "dx",
                              "cat": "data",
                              "type": "reporter"
                            },
                            "B": {
                              "t": "dx",
                              "cat": "data",
                              "type": "reporter"
                            }
                          }
                        },
                        "B": {
                          "t": "[A] * [B]",
                          "cat": "operators",
                          "type": "reporter",
                          "args": {
                            "A": {
                              "t": "dy",
                              "cat": "data",
                              "type": "reporter"
                            },
                            "B": {
                              "t": "dy",
                              "cat": "data",
                              "type": "reporter"
                            }
                          }
                        }
                      }
                    },
                    "B": {
                      "num": "900"
                    }
                  }
                }
              },
              "type": "c",
              "body": [
                {
                  "t": "說出 [M]",
                  "cat": "looks",
                  "args": {
                    "M": "抓到了！"
                  }
                }
              ],
              "else": [
                {
                  "t": "說出 [M]",
                  "cat": "looks",
                  "args": {
                    "M": "把手指捏起來"
                  }
                }
              ]
            }
          ]
        }
      ],
      "explain": "用兩個點的 x 差和 y 差算距離的平方。900 就是距離 30；越大越容易觸發。"
    }
  ],
  "faq": [
    {
      "q": "可以偵測兩隻手嗎？",
      "a": "不行，一次只有一隻手。"
    },
    {
      "q": "手指位置不準？",
      "a": "手掌面對鏡頭、背景單純、光線足夠會比較準。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
