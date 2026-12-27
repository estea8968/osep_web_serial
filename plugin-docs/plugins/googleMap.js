/*
 * Google Maps (實驗性) 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "googleMap",
  "name": "Google Maps (實驗性)",
  "nameEn": "Google Maps (Experimental)",
  "author": "Champierre、TYiC",
  "updated": "2026-12-20",
  "tags": [
    "地圖",
    "資料",
    "位置"
  ],
  "needs": [
    "網路"
  ],
  "categories": [
    "data"
  ],
  "color": {
    "primary": "#525252",
    "secondary": "#4C5B5C",
    "tertiary": "#4C5B5C"
  },
  "card": "images/googleMap/card.png",
  "icon": "images/googleMap/small.png",
  "blockIcon": "",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_googleMap",
  "tagline": "用經緯度在 Google 地圖上標記地點、放圖片，或計算兩地之間的交通距離。",
  "overview": "在 Google 地圖上標出你想介紹的地點，適合做校園地圖、旅遊地圖、家鄉景點介紹。地圖開在新視窗，左邊有地點清單，可以搜尋、點選，也能下載成圖片。\n\n### 兩種做法\n- **一個一個標記**：用「標記名稱…的座標」加地點，最後執行 [[showMarker1]]\n- **一次放很多地點**：把地點寫在 Google 試算表，用 [[showMarker2]]、[[showMarker3]]、[[showMarker4]] 匯入\n\n### 怎麼查經緯度\n在 Google 地圖對著地點按右鍵，最上面的兩個數字就是座標。**前面的是緯度、後面的是經度**，和積木的順序相反，填的時候要注意。",
  "highlights": [],
  "groups": [
    {
      "name": "一個一個標記",
      "intro": "先用標記積木把地點記下來，再用 [[showMarker1]] 一次顯示；顯示後清單會清空。",
      "blocks": [
        {
          "opcode": "recordMarker1",
          "type": "command",
          "text": "標記名稱[label]經度[lng]緯度[lat]的座標",
          "textEn": "mark location [label] at longitude [lng] and latitude [lat] coordinates",
          "args": {
            "label": {
              "type": "string",
              "value": "佛光大學",
              "valueEn": "Fo Guang University",
              "desc": "地點名稱。"
            },
            "lat": {
              "type": "string",
              "value": "24.8158753",
              "desc": "緯度，台灣大約 22～25。"
            },
            "lng": {
              "type": "string",
              "value": "121.7289251",
              "desc": "經度，台灣大約 120～122。"
            }
          },
          "summary": "用一般的紅色圖釘標記一個地點。",
          "detail": ""
        },
        {
          "opcode": "recordMarker2",
          "type": "command",
          "text": "標記名稱[label]經度[lng]緯度[lat]顏色色碼[color]的座標",
          "textEn": "The coordinates of the marker named [label] with longitude [lng], latitude [lat], and color code [color]",
          "args": {
            "label": {
              "type": "string",
              "value": "佛光大學",
              "valueEn": "Fo Guang University",
              "desc": "地點名稱。"
            },
            "lat": {
              "type": "string",
              "value": "24.8158753",
              "desc": "緯度，台灣大約 22～25。"
            },
            "lng": {
              "type": "string",
              "value": "121.7289251",
              "desc": "經度，台灣大約 120～122。"
            },
            "color": {
              "type": "string",
              "value": "FFFF00",
              "desc": "六位數色碼，例如 FFFF00 是黃色。"
            }
          },
          "summary": "標記地點，用色碼指定圖釘顏色。",
          "detail": ""
        },
        {
          "opcode": "recordMarker3",
          "type": "command",
          "text": "標記名稱[label]經度[lng]緯度[lat]顏色色碼[color]的座標",
          "textEn": "The coordinates of the marker named [label] with longitude [lng], latitude [lat], and color code [color]",
          "args": {
            "label": {
              "type": "string",
              "value": "佛光大學",
              "valueEn": "Fo Guang University",
              "desc": "地點名稱。"
            },
            "lat": {
              "type": "string",
              "value": "24.8158753",
              "desc": "緯度，台灣大約 22～25。"
            },
            "lng": {
              "type": "string",
              "value": "121.7289251",
              "desc": "經度，台灣大約 120～122。"
            },
            "color": {
              "type": "menu",
              "options": [
                "紅色",
                "黃色",
                "綠色",
                "藍色"
              ],
              "value": "紅色",
              "values": [
                "EA4335",
                "FFFF00",
                "00FF00",
                "4285F4"
              ],
              "optionsEn": [
                "red",
                "yellow",
                "green",
                "blue"
              ],
              "valueEn": "red",
              "acceptReporters": true,
              "desc": "紅、黃、綠、藍。"
            }
          },
          "summary": "標記地點，從選單挑圖釘顏色。",
          "detail": ""
        },
        {
          "opcode": "recordMarker4",
          "type": "command",
          "text": "標記名稱[label]經度[lng]緯度[lat]圖片連結[photo]的座標",
          "textEn": "The coordinates of labeled point [label] with longitude [lng], latitude [lat], and photo link [photo]",
          "args": {
            "label": {
              "type": "string",
              "value": "佛光大學",
              "valueEn": "Fo Guang University",
              "desc": "地點名稱。"
            },
            "lat": {
              "type": "string",
              "value": "24.8158753",
              "desc": "緯度，台灣大約 22～25。"
            },
            "lng": {
              "type": "string",
              "value": "121.7289251",
              "desc": "經度，台灣大約 120～122。"
            },
            "photo": {
              "type": "string",
              "value": "https://*",
              "desc": "圖片的網址，直接開啟要只看到圖片。"
            }
          },
          "summary": "標記地點，用圖片代替圖釘。",
          "detail": "",
          "tips": [
            "圖片大小用 [[setFieldNames2]] 設定。"
          ]
        },
        {
          "opcode": "showMarker1",
          "type": "command",
          "text": "顯示在 Google 地圖",
          "textEn": "show on google maps",
          "summary": "開新視窗，把前面標記的地點全部顯示在地圖上。",
          "detail": "",
          "tips": [
            "顯示後標記會清空，要再顯示一次就要重新標記。"
          ]
        },
        {
          "opcode": "calculateDistance",
          "type": "command",
          "text": "視窗[display]選擇[traffic]交通方式計算兩點的距離",
          "textEn": "window [display] selection [traffic] calculate the distance between two points",
          "args": {
            "display": {
              "type": "menu",
              "options": [
                "開啟",
                "關閉"
              ],
              "value": "關閉",
              "values": [
                "1",
                "0"
              ],
              "optionsEn": [
                "open",
                "close"
              ],
              "valueEn": "close",
              "acceptReporters": true,
              "desc": "「開啟」會開新視窗畫出路線，「關閉」只計算。"
            },
            "traffic": {
              "type": "menu",
              "options": [
                "開車",
                "大眾運輸",
                "步行"
              ],
              "value": "開車",
              "values": [
                "DRIVING",
                "TRANSIT",
                "WALKING"
              ],
              "optionsEn": [
                "driving",
                "transit",
                "walking"
              ],
              "valueEn": "driving",
              "acceptReporters": true,
              "desc": "開車、大眾運輸或步行。"
            }
          },
          "summary": "計算前兩個標記地點之間的交通距離。",
          "detail": "先標記起點，再標記終點，然後執行這塊積木；結果放在 [[distance]]。這是實際走的路線長度，不是直線距離。"
        },
        {
          "opcode": "distance",
          "type": "reporter",
          "text": "距離",
          "textEn": "distance",
          "summary": "上次計算的距離。",
          "detail": "",
          "returns": "數字，單位是公里。"
        }
      ]
    },
    {
      "name": "從資料匯入",
      "intro": "資料來自 Google 試算表，一列是一個地點。",
      "blocks": [
        {
          "opcode": "setFieldNames",
          "type": "command",
          "text": "設定名稱[name]經度[longitude]緯度[latitude]及備註[note]等欄位名稱",
          "textEn": "set Name [name], Longitude [longitude], Latitude [latitude], and Description [note] fields",
          "args": {
            "name": {
              "type": "string",
              "value": "名稱",
              "valueEn": "name",
              "desc": "地點名稱的欄位。"
            },
            "longitude": {
              "type": "string",
              "value": "經度",
              "valueEn": "longitude",
              "desc": "經度的欄位。"
            },
            "latitude": {
              "type": "string",
              "value": "緯度",
              "valueEn": "latitude",
              "desc": "緯度的欄位。"
            },
            "note": {
              "type": "string",
              "value": "備註",
              "valueEn": "note",
              "desc": "備註的欄位，點地點時會顯示。"
            }
          },
          "summary": "告訴積木，試算表裡的欄位叫什麼名字。",
          "detail": "欄位名稱就是「名稱、經度、緯度、備註」時不用設定。"
        },
        {
          "opcode": "setFieldNames2",
          "type": "command",
          "text": "設定圖片長度[length]px 寬度[width]px",
          "textEn": "set image length to [length]px, width to [width]px",
          "args": {
            "length": {
              "type": "string",
              "value": "45",
              "desc": "高度（像素）。"
            },
            "width": {
              "type": "string",
              "value": "30",
              "desc": "寬度（像素）。"
            }
          },
          "summary": "設定地圖上圖片標記的大小。",
          "detail": ""
        },
        {
          "opcode": "showMarker2",
          "type": "command",
          "text": "從資料[data]標記座標顯示在 Google 地圖",
          "textEn": "import data [data] and show on google maps",
          "args": {
            "data": {
              "type": "string",
              "value": "名稱,經度,緯度,備註",
              "valueEn": "name, longitude, latitude, note",
              "desc": "Google 試算表的資料，欄位要有：名稱、經度、緯度、備註。"
            }
          },
          "summary": "把資料裡的地點用一般圖釘顯示在地圖上。",
          "detail": "",
          "tips": [
            "經緯度空白或不是數字的列會略過。"
          ]
        },
        {
          "opcode": "showMarker3",
          "type": "command",
          "text": "從資料[data]標記座標顯示在 Google 地圖",
          "textEn": "import data [data] and show on google maps",
          "args": {
            "data": {
              "type": "string",
              "value": "名稱,經度,緯度,顏色,備註",
              "valueEn": "name, longitude, latitude, color, note",
              "desc": "Google 試算表的資料，欄位要有：名稱、經度、緯度、顏色（色碼）、備註。"
            }
          },
          "summary": "把資料裡的地點顯示在地圖上，圖釘顏色由資料決定。",
          "detail": ""
        },
        {
          "opcode": "showMarker4",
          "type": "command",
          "text": "從資料[data]標記座標顯示在 Google 地圖",
          "textEn": "import data [data] and show on google maps",
          "args": {
            "data": {
              "type": "string",
              "value": "名稱,經度,緯度,圖片連結,備註",
              "valueEn": "name, longitude, latitude, image link, note",
              "desc": "Google 試算表的資料，欄位要有：名稱、經度、緯度、圖片連結、備註。"
            }
          },
          "summary": "把資料裡的地點用圖片標記顯示在地圖上。",
          "detail": "",
          "tips": [
            "沒有圖片連結的地點會用一般圖釘。"
          ]
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "台北景點地圖",
      "intro": "標出三個地點，各用不同顏色。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "recordMarker3",
          "args": {
            "label": "台北 101",
            "lng": "121.5645",
            "lat": "25.0340",
            "color": {
              "v": "紅色",
              "menu": true
            }
          }
        },
        {
          "use": "recordMarker3",
          "args": {
            "label": "國立故宮博物院",
            "lng": "121.5485",
            "lat": "25.1024",
            "color": {
              "v": "藍色",
              "menu": true
            }
          }
        },
        {
          "use": "recordMarker3",
          "args": {
            "label": "台北車站",
            "lng": "121.5170",
            "lat": "25.0478",
            "color": {
              "v": "綠色",
              "menu": true
            }
          }
        },
        {
          "use": "showMarker1"
        }
      ],
      "explain": "換成你家附近的地點，做一張自己的地圖。"
    },
    {
      "title": "兩地距離有多遠",
      "intro": "計算台北車站到台北 101 開車的距離。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "recordMarker1",
          "args": {
            "label": "台北車站",
            "lng": "121.5170",
            "lat": "25.0478"
          }
        },
        {
          "use": "recordMarker1",
          "args": {
            "label": "台北 101",
            "lng": "121.5645",
            "lat": "25.0340"
          }
        },
        {
          "use": "calculateDistance",
          "args": {
            "display": {
              "v": "關閉",
              "menu": true
            },
            "traffic": {
              "v": "開車",
              "menu": true
            }
          }
        },
        {
          "t": "說出 [M]",
          "cat": "looks",
          "args": {
            "M": {
              "t": "字串組合 [A] [B]",
              "cat": "operators",
              "args": {
                "A": "距離 ",
                "B": {
                  "t": "字串組合 [A] [B]",
                  "cat": "operators",
                  "args": {
                    "A": {
                      "use": "distance"
                    },
                    "B": " 公里"
                  },
                  "type": "reporter"
                }
              },
              "type": "reporter"
            }
          }
        }
      ],
      "explain": "把「關閉」改成「開啟」，可以看到路線圖。"
    },
    {
      "title": "從資料匯入地點",
      "intro": "資料直接寫在積木裡；改用試算表時，放「讀取的 Google 資料」。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "setFieldNames",
          "args": {
            "name": "名稱",
            "longitude": "經度",
            "latitude": "緯度",
            "note": "備註"
          }
        },
        {
          "use": "showMarker2",
          "args": {
            "data": "[{\"名稱\":\"日月潭\",\"經度\":\"120.9159\",\"緯度\":\"23.8573\",\"備註\":\"台灣最大的天然湖泊\"},{\"名稱\":\"玉山\",\"經度\":\"120.9575\",\"緯度\":\"23.4700\",\"備註\":\"台灣最高峰\"}]"
          }
        }
      ],
      "explain": "點地圖上的標記會看到備註。"
    }
  ],
  "faq": [
    {
      "q": "地點跑到奇怪的地方？",
      "a": "多半是經度和緯度填反了。台灣的經度是 120 多，緯度是 20 多。"
    },
    {
      "q": "地圖視窗沒出現？",
      "a": "請允許瀏覽器開啟彈出式視窗。沒有任何標記時也不會開視窗。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
