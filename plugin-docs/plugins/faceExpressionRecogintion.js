/*
 * 臉部表情辨識 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "faceExpressionRecogintion",
  "name": "臉部表情辨識",
  "nameEn": "Face Expression Recogintion",
  "author": "TYiC",
  "updated": "2026-12-20",
  "tags": [
    "影像",
    "臉部",
    "情緒",
    "攝影機"
  ],
  "needs": [
    "攝影機"
  ],
  "categories": [
    "perception"
  ],
  "color": {
    "primary": "#3AACFD",
    "secondary": "#3AACFD",
    "tertiary": "#3AACFD"
  },
  "card": "images/faceExpressionRecogintion/card.png",
  "icon": "images/faceExpressionRecogintion/small.png",
  "blockIcon": "images/faceExpressionRecogintion/block-icon.png",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_faceExpressionRecogintion",
  "tagline": "用攝影機看臉，判斷是開心、生氣、難過等哪一種情緒。",
  "overview": "用 face-api.js 的表情模型判斷臉上的情緒：平靜、開心、難過、生氣、害怕、厭惡、驚訝。\n\n### 步驟\n1. [[startFaceRecognition]] 開始，會自動開啟攝影機\n2. [[getFacialEmotion]] 是目前的情緒，[[getConfidence]] 是把握程度\n3. [[stopFaceRecognition]] 停止\n\n### 和「臉部表情辨識 (MediaPipe)」有什麼不同？\n這個擴充功能只有情緒，積木少、最好上手。想要偵測眨眼、張嘴或頭的角度，請用 MediaPipe 版。\n\n> 影像在自己的瀏覽器裡辨識，不會上傳。電腦看的是「表情的樣子」，不一定等於真正的心情。",
  "highlights": [],
  "groups": [
    {
      "name": "表情辨識",
      "intro": "",
      "blocks": [
        {
          "opcode": "videoToggle",
          "type": "command",
          "text": "視訊設為[VIDEO_STATE]",
          "textEn": "Set video to [VIDEO_STATE]",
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
                "Off",
                "On",
                "Flipped"
              ],
              "valueEn": "Off",
              "desc": "開啟、關閉或左右翻轉。"
            }
          },
          "summary": "開啟或關閉攝影機。",
          "detail": "「翻轉」會讓畫面左右相反，和「開啟」的鏡像方向不同。"
        },
        {
          "opcode": "startFaceRecognition",
          "type": "command",
          "text": "開始臉部表情辨識",
          "textEn": "Start Facial Expression Recognition",
          "summary": "載入模型、打開攝影機，開始辨識。",
          "detail": "",
          "tips": [
            "第一次要等模型載入，積木會等到開始辨識才往下執行。"
          ]
        },
        {
          "opcode": "stopFaceRecognition",
          "type": "command",
          "text": "停止臉部表情辨識",
          "textEn": "Stop Facial Expression Recognition",
          "summary": "停止辨識。",
          "detail": "攝影機如果是由開始積木打開的，也會一起關閉。"
        },
        {
          "opcode": "getFacialEmotion",
          "type": "reporter",
          "text": "臉部情緒",
          "textEn": "Facial Emotion",
          "summary": "目前臉上的情緒。",
          "detail": "好幾張臉時只看其中一張。",
          "returns": "情緒名稱；看不到臉時會顯示沒有偵測到臉。"
        },
        {
          "opcode": "getConfidence",
          "type": "reporter",
          "text": "臉部表情置信度",
          "textEn": "Facial Expression Confidence",
          "summary": "對這個情緒有多少把握。",
          "detail": "",
          "returns": "0 到 1 的數字，越大越有把握。"
        },
        {
          "opcode": "getStatus",
          "type": "reporter",
          "text": "辨識狀態",
          "textEn": "Recognition Status",
          "summary": "目前進行到哪裡，或出了什麼錯。",
          "detail": "",
          "returns": "文字，例如載入中、辨識中、攝影機錯誤。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "心情鏡子",
      "intro": "角色說出你的表情和把握程度。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "startFaceRecognition"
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
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "args": {
                    "A": {
                      "use": "getFacialEmotion"
                    },
                    "B": {
                      "t": "字串組合 [A] [B]",
                      "cat": "operators",
                      "args": {
                        "A": " ",
                        "B": {
                          "use": "getConfidence"
                        }
                      },
                      "type": "reporter"
                    }
                  },
                  "type": "reporter"
                }
              }
            }
          ]
        }
      ],
      "explain": "對著鏡頭做出誇張一點的表情，比較容易辨識。"
    },
    {
      "title": "笑一個才拍照",
      "intro": "等到辨識出開心，而且把握大於 0.8。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "startFaceRecognition"
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": "笑一個！"
          }
        },
        {
          "t": "等待直到 [C]",
          "cat": "control",
          "args": {
            "C": {
              "t": "[A] 包含 [B] ?",
              "cat": "operators",
              "args": {
                "A": {
                  "use": "getFacialEmotion"
                },
                "B": "開心"
              },
              "type": "boolean"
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
                  "use": "getConfidence"
                },
                "B": {
                  "num": "0.8"
                }
              }
            }
          }
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": "喀嚓！"
          }
        },
        {
          "use": "stopFaceRecognition"
        }
      ],
      "explain": "加上把握程度的條件，可以避免一閃而過的誤判。"
    }
  ],
  "faq": [
    {
      "q": "沒有反應？",
      "a": "看 [[getStatus]] 顯示什麼：攝影機錯誤就檢查權限和是否被其他程式使用；WebGL 錯誤表示電腦的顯示卡不支援。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
