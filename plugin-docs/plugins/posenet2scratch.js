/*
 * Posenet2Scratch 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "posenet2scratch",
  "name": "Posenet2Scratch",
  "nameEn": "Posenet2Scratch",
  "author": "champierre",
  "updated": "2026-12-20",
  "tags": [
    "影像",
    "姿勢",
    "攝影機",
    "體感"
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
  "card": "images/posenet2scratch/card.png",
  "icon": "images/posenet2scratch/small.png",
  "blockIcon": "images/posenet2scratch/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_posenet2scratch",
  "tagline": "用攝影機找出身體 17 個部位的位置，做體感遊戲。",
  "overview": "用 PoseNet 模型找出鼻子、肩膀、手腕、膝蓋等 17 個部位在舞台上的位置，最多 10 個人。角色可以跟著手移動，或判斷手有沒有舉高。\n\n### 怎麼用\n- 只有一個人：直接用 [[getRightWristX]] 這類積木\n- 好幾個人：用 [[getX]]、[[getY]] 指定第幾個人和部位\n\n座標已經換成舞台的座標（x 約 -240～240、y 約 -180～180），可以直接放進「定位到」。\n\n**要站遠一點**，讓身體進入畫面；看不到的部位位置會亂跳。\n\n> 加入擴充功能時會打開攝影機。影像在自己的瀏覽器裡辨識，不會上傳。模型要從網路下載，第一次請等一下。",
  "highlights": [],
  "groups": [
    {
      "name": "身體部位的位置",
      "intro": "",
      "blocks": [
        {
          "opcode": "getX",
          "type": "reporter",
          "text": "第[PERSON_NUMBER]人[PART]的x座標",
          "textEn": "[PART] x of person no. [PERSON_NUMBER]",
          "args": {
            "PERSON_NUMBER": {
              "type": "menu",
              "options": [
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
              "value": "1",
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
                "10"
              ],
              "optionsEn": [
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
              "acceptReporters": true,
              "desc": "第幾個人。"
            },
            "PART": {
              "type": "menu",
              "options": [
                "鼻",
                "左眼",
                "右眼",
                "左耳",
                "右耳",
                "左肩",
                "右肩",
                "左肘",
                "右肘",
                "左手腕",
                "右手腕",
                "左髖",
                "右髖",
                "左膝",
                "右膝",
                "左腳踝",
                "右腳踝"
              ],
              "value": "鼻",
              "values": [
                "0",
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
                "16"
              ],
              "optionsEn": [
                "nose",
                "left eye",
                "right eye",
                "left ear",
                "right ear",
                "left shoulder",
                "right shoulder",
                "left elbow",
                "right elbow",
                "left wrist",
                "right wrist",
                "left hip",
                "right hip",
                "left knee",
                "right knee",
                "left ankle",
                "right ankle"
              ],
              "valueEn": "nose",
              "acceptReporters": true,
              "desc": "身體部位。"
            }
          },
          "summary": "某個人某個部位的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getY",
          "type": "reporter",
          "text": "第[PERSON_NUMBER]人[PART]的y座標",
          "textEn": "[PART] y of person no. [PERSON_NUMBER]",
          "args": {
            "PERSON_NUMBER": {
              "type": "menu",
              "options": [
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
              "value": "1",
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
                "10"
              ],
              "optionsEn": [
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
              "acceptReporters": true,
              "desc": "第幾個人。"
            },
            "PART": {
              "type": "menu",
              "options": [
                "鼻",
                "左眼",
                "右眼",
                "左耳",
                "右耳",
                "左肩",
                "右肩",
                "左肘",
                "右肘",
                "左手腕",
                "右手腕",
                "左髖",
                "右髖",
                "左膝",
                "右膝",
                "左腳踝",
                "右腳踝"
              ],
              "value": "鼻",
              "values": [
                "0",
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
                "16"
              ],
              "optionsEn": [
                "nose",
                "left eye",
                "right eye",
                "left ear",
                "right ear",
                "left shoulder",
                "right shoulder",
                "left elbow",
                "right elbow",
                "left wrist",
                "right wrist",
                "left hip",
                "right hip",
                "left knee",
                "right knee",
                "left ankle",
                "right ankle"
              ],
              "valueEn": "nose",
              "acceptReporters": true,
              "desc": "身體部位。"
            }
          },
          "summary": "某個人某個部位的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getPeopleCount",
          "type": "reporter",
          "text": "人數",
          "textEn": "people count",
          "summary": "畫面裡有幾個人。",
          "detail": "",
          "returns": "數字。"
        },
        {
          "opcode": "getNoseX",
          "type": "reporter",
          "text": "鼻 x座標",
          "textEn": "nose x",
          "summary": "第 1 個人鼻子的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getNoseY",
          "type": "reporter",
          "text": "鼻 y座標",
          "textEn": "nose y",
          "summary": "第 1 個人鼻子的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftEyeX",
          "type": "reporter",
          "text": "左眼 x座標",
          "textEn": "left eye x",
          "summary": "第 1 個人左眼的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftEyeY",
          "type": "reporter",
          "text": "左眼 y座標",
          "textEn": "left eye y",
          "summary": "第 1 個人左眼的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightEyeX",
          "type": "reporter",
          "text": "右眼 x座標",
          "textEn": "right eye x",
          "summary": "第 1 個人右眼的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightEyeY",
          "type": "reporter",
          "text": "右眼 y座標",
          "textEn": "right eye y",
          "summary": "第 1 個人右眼的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftEarX",
          "type": "reporter",
          "text": "左耳 x座標",
          "textEn": "left ear x",
          "summary": "第 1 個人左耳的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftEarY",
          "type": "reporter",
          "text": "左耳 y座標",
          "textEn": "left ear y",
          "summary": "第 1 個人左耳的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightEarX",
          "type": "reporter",
          "text": "右耳 x座標",
          "textEn": "right ear x",
          "summary": "第 1 個人右耳的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightEarY",
          "type": "reporter",
          "text": "右耳 y座標",
          "textEn": "right ear y",
          "summary": "第 1 個人右耳的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftShoulderX",
          "type": "reporter",
          "text": "左肩 x座標",
          "textEn": "left shoulder x",
          "summary": "第 1 個人左肩的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftShoulderY",
          "type": "reporter",
          "text": "左肩 y座標",
          "textEn": "left shoulder y",
          "summary": "第 1 個人左肩的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightShoulderX",
          "type": "reporter",
          "text": "右肩 x座標",
          "textEn": "right shoulder x",
          "summary": "第 1 個人右肩的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightShoulderY",
          "type": "reporter",
          "text": "右肩 y座標",
          "textEn": "right shoulder y",
          "summary": "第 1 個人右肩的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftElbowX",
          "type": "reporter",
          "text": "左肘 x座標",
          "textEn": "left elbow x",
          "summary": "第 1 個人左手肘的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftElbowY",
          "type": "reporter",
          "text": "左肘 y座標",
          "textEn": "left elbow y",
          "summary": "第 1 個人左手肘的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightElbowX",
          "type": "reporter",
          "text": "右肘 x座標",
          "textEn": "right elbow x",
          "summary": "第 1 個人右手肘的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightElbowY",
          "type": "reporter",
          "text": "右肘 y座標",
          "textEn": "right elbow y",
          "summary": "第 1 個人右手肘的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftWristX",
          "type": "reporter",
          "text": "左手腕 x座標",
          "textEn": "left wrist x",
          "summary": "第 1 個人左手腕的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftWristY",
          "type": "reporter",
          "text": "左手腕 y座標",
          "textEn": "left wrist y",
          "summary": "第 1 個人左手腕的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightWristX",
          "type": "reporter",
          "text": "右手腕 x座標",
          "textEn": "right wrist x",
          "summary": "第 1 個人右手腕的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightWristY",
          "type": "reporter",
          "text": "右手腕 y座標",
          "textEn": "right wrist y",
          "summary": "第 1 個人右手腕的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftHipX",
          "type": "reporter",
          "text": "左髖 x座標",
          "textEn": "left hip x",
          "summary": "第 1 個人左髖部的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftHipY",
          "type": "reporter",
          "text": "左髖 y座標",
          "textEn": "left hip y",
          "summary": "第 1 個人左髖部的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightHipX",
          "type": "reporter",
          "text": "右髖 x座標",
          "textEn": "right hip x",
          "summary": "第 1 個人右髖部的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightHipY",
          "type": "reporter",
          "text": "右髖 y座標",
          "textEn": "right hip y",
          "summary": "第 1 個人右髖部的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftKneeX",
          "type": "reporter",
          "text": "左膝 x座標",
          "textEn": "left knee x",
          "summary": "第 1 個人左膝的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftKneeY",
          "type": "reporter",
          "text": "左膝 y座標",
          "textEn": "left knee y",
          "summary": "第 1 個人左膝的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightKneeX",
          "type": "reporter",
          "text": "右膝 x座標",
          "textEn": "right knee x",
          "summary": "第 1 個人右膝的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightKneeY",
          "type": "reporter",
          "text": "右膝 y座標",
          "textEn": "right knee y",
          "summary": "第 1 個人右膝的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftAnkleX",
          "type": "reporter",
          "text": "左腳踝 x座標",
          "textEn": "left ankle x",
          "summary": "第 1 個人左腳踝的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getLeftAnkleY",
          "type": "reporter",
          "text": "左腳踝 y座標",
          "textEn": "left ankle y",
          "summary": "第 1 個人左腳踝的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightAnkleX",
          "type": "reporter",
          "text": "右腳踝 x座標",
          "textEn": "right ankle x",
          "summary": "第 1 個人右腳踝的 x 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
        },
        {
          "opcode": "getRightAnkleY",
          "type": "reporter",
          "text": "右腳踝 y座標",
          "textEn": "right ankle y",
          "summary": "第 1 個人右腳踝的 y 座標。",
          "detail": "",
          "returns": "舞台座標的數字；偵測不到時是空白。"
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
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "角色跟著手走",
      "intro": "角色會一直移到你的右手腕。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "videoToggle",
          "args": {
            "VIDEO_STATE": {
              "v": "開啟",
              "menu": true
            }
          }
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
                  "use": "getRightWristX"
                },
                "Y": {
                  "use": "getRightWristY"
                }
              }
            }
          ]
        }
      ],
      "explain": "把角色換成氣球或蝴蝶，再加上碰到其他角色就得分，就是體感遊戲。"
    },
    {
      "title": "舉手偵測",
      "intro": "手腕比鼻子高，就算舉手。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "videoToggle",
          "args": {
            "VIDEO_STATE": {
              "v": "開啟",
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
                  "t": "[A] > [B]",
                  "cat": "operators",
                  "type": "boolean",
                  "args": {
                    "A": {
                      "use": "getRightWristY"
                    },
                    "B": {
                      "use": "getNoseY"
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
                    "M": "請說！"
                  }
                }
              ],
              "else": [
                {
                  "t": "說出 [M]",
                  "cat": "looks",
                  "args": {
                    "M": "有問題請舉手"
                  }
                }
              ]
            }
          ]
        }
      ],
      "explain": "比較兩個部位的 y 座標，就能判斷姿勢。試試看改成「兩手都舉高」。"
    }
  ],
  "faq": [
    {
      "q": "位置是空白？",
      "a": "模型還在下載，或畫面裡沒有人。等幾秒、站遠一點再試。"
    },
    {
      "q": "角色動的方向和我相反？",
      "a": "把視訊改成「翻轉」試試看。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
