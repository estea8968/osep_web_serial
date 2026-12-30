/*
 * MQTT 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "mqtt",
  "name": "MQTT",
  "nameEn": "MQTT",
  "author": "estea chen",
  "updated": "2026-12-20",
  "tags": [
    "物聯網",
    "網路",
    "通訊"
  ],
  "needs": [
    "網路"
  ],
  "categories": [
    "iot"
  ],
  "color": {
    "primary": "#003D79",
    "secondary": "#34B0F7",
    "tertiary": "#34B0F7"
  },
  "card": "images/mqtt/card.png",
  "icon": "images/mqtt/small.png",
  "blockIcon": "images/mqtt/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_mqtt",
  "tagline": "用 MQTT 讓不同電腦、手機、開發板互相傳送即時訊息。",
  "overview": "**MQTT** 是物聯網常用的傳訊息方式，就像聊天群組：\n\n- **伺服器（Broker）**：負責轉送訊息的地方\n- **主題（Topic）**：群組的名字，例如 `osep/classroom1`\n- **發佈（Publish）**：把訊息送到某個主題\n- **訂閱（Subscribe）**：接收某個主題的訊息\n\n兩台電腦連到同一個伺服器、用同一個主題，就能互相傳訊息，也能和 ESP32 這類開發板溝通。\n\n### 步驟\n1. [[connect_mqtt]] 連線，等 [[mqtt_msg]] 出現「已連線」之類的訊息\n2. [[subscribe_topic]] 訂閱主題\n3. [[publish_topic]] 發佈訊息，[[mqtt_msg]] 是最新收到的訊息\n\n> ! 預設的 broker.emqx.io 是公開的測試伺服器，**任何人都看得到你的訊息**。不要傳個人資料，主題取一個特別的名字，避免和別人相同。",
  "highlights": [],
  "groups": [
    {
      "name": "連線與收發訊息",
      "intro": "",
      "blocks": [
        {
          "opcode": "connect_mqtt",
          "type": "command",
          "text": "連線到 MQTT 伺服器 [URL] 帳號[USR] 密碼[PWS]",
          "textEn": "connect to MQTT server [URL] username [USR] password [PWS]",
          "args": {
            "URL": {
              "type": "string",
              "value": "wss://broker.emqx.io:8084/mqtt",
              "desc": "伺服器網址，以 wss:// 開頭。"
            },
            "USR": {
              "type": "string",
              "value": " ",
              "desc": "帳號；沒有就留一個空白，不要清空。"
            },
            "PWS": {
              "type": "string",
              "value": " ",
              "desc": "密碼；沒有就留一個空白。"
            }
          },
          "summary": "連線到 MQTT 伺服器。",
          "detail": "公開測試伺服器不需要帳號密碼，保留預設的一個空白就好。",
          "tips": [
            "瀏覽器只能用 WebSocket 連線，網址要以 wss:// 開頭。連線要花一點時間，後面請等 2～3 秒。"
          ]
        },
        {
          "opcode": "connect_off",
          "type": "command",
          "text": "中斷連線",
          "textEn": " close connection",
          "summary": "中斷和伺服器的連線。",
          "detail": ""
        },
        {
          "opcode": "subscribe_topic",
          "type": "command",
          "text": "訂閱主題 [TOPIC]",
          "textEn": "subscribe topic [TOPIC]",
          "args": {
            "TOPIC": {
              "type": "string",
              "value": "osep",
              "desc": "主題名稱，大小寫要一樣。"
            }
          },
          "summary": "開始接收某個主題的訊息。",
          "detail": "",
          "tips": [
            "要先連線，沒連線會跳出提示。"
          ]
        },
        {
          "opcode": "publish_topic",
          "type": "command",
          "text": "發佈主題 [TOPIC] 訊息 [PUBLISH]",
          "textEn": "publish topic [TOPIC] message [PUBLISH]",
          "args": {
            "TOPIC": {
              "type": "string",
              "value": "osep",
              "desc": "主題名稱。"
            },
            "PUBLISH": {
              "type": "string",
              "value": "Hello osep",
              "desc": "要送出的訊息。"
            }
          },
          "summary": "把訊息送到某個主題。",
          "detail": "",
          "tips": [
            "送出的訊息也會出現在自己的 [[mqtt_msg]]。"
          ]
        },
        {
          "opcode": "mqtt_msg",
          "type": "reporter",
          "text": "訊息",
          "textEn": "message",
          "args": {
            "id": {
              "type": "string",
              "value": "id",
              "desc": ""
            }
          },
          "summary": "最新的訊息。",
          "detail": "連線成功、斷線時，也會變成連線狀態的文字。",
          "returns": "文字。"
        },
        {
          "opcode": "mqtt_tpc",
          "type": "reporter",
          "text": "主題",
          "textEn": "topic",
          "args": {
            "TOPIC": {
              "type": "string",
              "value": "",
              "desc": ""
            }
          },
          "summary": "最新訊息來自哪個主題。",
          "detail": "",
          "returns": "文字。",
          "tips": [
            "訂閱好幾個主題時，用它分辨訊息是哪裡來的。"
          ]
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "兩台電腦聊天",
      "intro": "兩台電腦都打開這個專案，就能互相傳訊息。",
      "script": [
        [
          {
            "t": "當 🏁 被點擊",
            "cat": "events",
            "type": "hat"
          },
          {
            "use": "connect_mqtt",
            "args": {
              "URL": "wss://broker.emqx.io:8084/mqtt",
              "USR": " ",
              "PWS": " "
            }
          },
          {
            "t": "等待 [S] 秒",
            "cat": "control",
            "args": {
              "S": {
                "num": "3"
              }
            }
          },
          {
            "use": "subscribe_topic",
            "args": {
              "TOPIC": "osep/chat-5281"
            }
          },
          {
            "t": "重複無限次",
            "cat": "control",
            "type": "c",
            "body": [
              {
                "t": "說出 [M]",
                "cat": "looks",
                "args": {
                  "M": {
                    "use": "mqtt_msg"
                  }
                }
              }
            ]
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
            "t": "詢問 [Q] 並等待",
            "cat": "sensing",
            "args": {
              "Q": "想說什麼？"
            }
          },
          {
            "use": "publish_topic",
            "args": {
              "TOPIC": "osep/chat-5281",
              "PUBLISH": {
                "t": "詢問的答案",
                "cat": "sensing",
                "type": "reporter"
              }
            }
          }
        ]
      ],
      "explain": "按空白鍵輸入訊息。記得把主題的數字改成你們自己的，兩台電腦要一樣。"
    },
    {
      "title": "遙控另一台電腦的角色",
      "intro": "一台按方向鍵，另一台的角色會動。",
      "script": [
        [
          {
            "t": "當 🏁 被點擊",
            "cat": "events",
            "type": "hat"
          },
          {
            "use": "connect_mqtt",
            "args": {
              "URL": "wss://broker.emqx.io:8084/mqtt",
              "USR": " ",
              "PWS": " "
            }
          },
          {
            "t": "等待 [S] 秒",
            "cat": "control",
            "args": {
              "S": {
                "num": "3"
              }
            }
          },
          {
            "use": "subscribe_topic",
            "args": {
              "TOPIC": "osep/move-5281"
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
                        "use": "mqtt_msg"
                      },
                      "B": "right"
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
                        "use": "mqtt_msg"
                      },
                      "B": "left"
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
              }
            ]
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
            "use": "publish_topic",
            "args": {
              "TOPIC": "osep/move-5281",
              "PUBLISH": "right"
            }
          }
        ],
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
            "use": "publish_topic",
            "args": {
              "TOPIC": "osep/move-5281",
              "PUBLISH": "left"
            }
          }
        ]
      ],
      "explain": "訊息是 right 就移到右邊，是 left 就移到左邊。把訊息換成 ESP32 送來的，就是物聯網作品。"
    }
  ],
  "faq": [
    {
      "q": "跳出「not connect!」？",
      "a": "還沒連線就訂閱或發佈了。連線積木後面加「等待 3 秒」。"
    },
    {
      "q": "連續收到一樣的訊息，為什麼沒反應？",
      "a": "訊息內容沒變，[[mqtt_msg]] 就看不出差別。可以在訊息後面加上編號或時間。"
    },
    {
      "q": "收到不認識的訊息？",
      "a": "公開伺服器上有別人用同一個主題，換一個特別的名字。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
