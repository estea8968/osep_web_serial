/*
 * 圖表 擴充功能說明資料
 * 積木文字、參數、類型由 tools/extract-plugin.js 從擴充功能原始碼同步；說明文字是手寫的，重新同步時會保留。
 * 說明文字可用簡單格式：空一行=新段落、**粗體**、`程式碼`、開頭「- 」=清單、[[opcode]]=連到這個擴充功能的積木。
 */
OSEP.addPlugin({
  "id": "chart",
  "name": "圖表",
  "nameEn": "Chart",
  "author": "TYiC",
  "updated": "2026-12-20",
  "tags": [
    "圖表",
    "資料",
    "視覺化"
  ],
  "needs": [
    "網路"
  ],
  "categories": [
    "data"
  ],
  "color": {
    "primary": "#83251B",
    "secondary": "#83251B",
    "tertiary": "#83251B"
  },
  "card": "images/chart/card.png",
  "icon": "images/chart/small.png",
  "blockIcon": "",
  "source": "../node_modules/scratch-vm/src/extensions/scratch3_chart",
  "tagline": "把資料畫成折線圖、長條圖、圓餅圖、環形圖、雷達圖和甘特圖，開新視窗顯示，還能下載成圖片。",
  "overview": "把表格資料變成圖表。執行顯示圖表的積木後會跳出新視窗，滑鼠移到圖上可以看到數值，按「下載圖片」可以存成 PNG。\n\n### 資料的格式\n資料是 **JSON 格式的表格**，最方便的做法是用「Google 試算表」擴充功能讀取，再把「讀取的 Google 資料」放進圖表積木：\n\n| 月份 | 雨量 | 氣溫 |\n|---|---|---|\n| 1月 | 83 | 16 |\n| 2月 | 170 | 17 |\n\n- 第 1 列是欄位名稱，會變成圖例\n- 第 1 欄是標籤，會變成 X 軸（或圓餅圖每一塊）的名稱\n- 第 2 欄開始是數字，每一欄畫成一組資料\n\n### 步驟\n1. [[showChartTitle]]、[[showAxisTitle]] 設定文字（可以省略）\n2. [[showChart]] 選圖表種類並顯示\n\n> ! 圖表開在新視窗。如果沒有出現，請看瀏覽器網址列有沒有「已封鎖彈出式視窗」，改成允許。",
  "highlights": [],
  "groups": [
    {
      "name": "標題",
      "intro": "先設定文字，再顯示圖表。",
      "blocks": [
        {
          "opcode": "showChartTitle",
          "type": "command",
          "text": "圖表標題 [title]",
          "textEn": "chart title [title]",
          "args": {
            "title": {
              "type": "string",
              "value": "圖表標題",
              "valueEn": "chart title",
              "desc": "標題文字。也會當成下載圖片的檔名。"
            }
          },
          "summary": "設定圖表視窗最上面的大標題。",
          "detail": "",
          "tips": [
            "要放在顯示圖表的積木之前；之後每張圖都會用這個標題，直到再設定一次。"
          ]
        },
        {
          "opcode": "showAxisTitle",
          "type": "command",
          "text": "座標軸標題：X軸[X_axis]Y軸[Y_axis]",
          "textEn": "axis titles: x axis [X_axis] y axis [Y_axis]",
          "args": {
            "X_axis": {
              "type": "string",
              "value": "X軸標題",
              "valueEn": "x axis title",
              "desc": "X 軸（橫軸）的名稱，例如「月份」。"
            },
            "Y_axis": {
              "type": "string",
              "value": "Y軸標題",
              "valueEn": "y axis title",
              "desc": "Y 軸（直軸）的名稱，例如「雨量（毫米）」。"
            }
          },
          "summary": "設定 X 軸和 Y 軸的名稱。",
          "detail": "只用在折線圖和長條圖，其他圖表沒有座標軸。"
        }
      ]
    },
    {
      "name": "顯示圖表",
      "intro": "",
      "blocks": [
        {
          "opcode": "showChart2",
          "type": "command",
          "text": "從第[n]欄讀取資料[data]顯示[chart]",
          "textEn": "read data [data] from column [n] show [chart]",
          "args": {
            "n": {
              "type": "string",
              "value": "2",
              "desc": "標籤在第幾欄（從 1 開始數）。"
            },
            "data": {
              "type": "string",
              "value": "data",
              "desc": "JSON 格式的表格資料，通常放 Google 試算表的「讀取的 Google 資料」。"
            },
            "chart": {
              "type": "menu",
              "options": [
                "折線圖",
                "長條圖",
                "圓餅圖",
                "環形圖",
                "雷達圖"
              ],
              "value": "折線圖",
              "values": [
                "1",
                "2",
                "3",
                "4",
                "5"
              ],
              "optionsEn": [
                "line chart",
                "bar chart",
                "pie chart",
                "donut chart",
                "radar chart"
              ],
              "valueEn": "line chart",
              "acceptReporters": true,
              "desc": "圖表種類。"
            }
          },
          "summary": "從指定的欄位開始讀資料，畫成圖表。",
          "detail": "第 n 欄當標籤，第 n+1 欄開始當數字。例如資料第 1 欄是編號、第 2 欄是姓名、第 3 欄是分數，填 2 就會用姓名當標籤、分數當數字。",
          "tips": [
            "標籤欄後面至少要有一欄數字，否則會跳出提示。"
          ]
        },
        {
          "opcode": "showChart",
          "type": "command",
          "text": "讀取資料[data]顯示[chart]",
          "textEn": "read data [data] show [chart]",
          "args": {
            "data": {
              "type": "string",
              "value": "data",
              "desc": "JSON 格式的表格資料，通常放 Google 試算表的「讀取的 Google 資料」。"
            },
            "chart": {
              "type": "menu",
              "options": [
                "折線圖",
                "長條圖",
                "圓餅圖",
                "環形圖",
                "雷達圖"
              ],
              "value": "折線圖",
              "values": [
                "1",
                "2",
                "3",
                "4",
                "5"
              ],
              "optionsEn": [
                "line chart",
                "bar chart",
                "pie chart",
                "donut chart",
                "radar chart"
              ],
              "valueEn": "line chart",
              "acceptReporters": true,
              "desc": "圖表種類。"
            }
          },
          "summary": "用第 1 欄當標籤，把資料畫成圖表。",
          "detail": "圖表種類怎麼選：\n- **折線圖**：看隨時間的變化\n- **長條圖**：比較數量多少\n- **圓餅圖、環形圖**：看各部分佔整體的比例，適合只有一欄數字\n- **雷達圖**：比較同一個對象的好幾項能力"
        }
      ]
    },
    {
      "name": "甘特圖",
      "intro": "用橫條表示每項工作從哪天做到哪天。",
      "blocks": [
        {
          "opcode": "setDate",
          "type": "command",
          "text": "設定甘特圖的日期從[start]到[end]",
          "textEn": "Set the dates of the Gantt chart from [start] to [end]",
          "args": {
            "start": {
              "type": "string",
              "value": "2026-12-01",
              "desc": "第一天，格式 2026-12-01。"
            },
            "end": {
              "type": "string",
              "value": "2026-12-31",
              "desc": "最後一天，格式 2026-12-31。"
            }
          },
          "summary": "設定甘特圖橫軸顯示的日期範圍。",
          "detail": "",
          "tips": [
            "預設是這個月。工作的日期不在範圍內就不會顯示。"
          ]
        },
        {
          "opcode": "showGanttChart",
          "type": "command",
          "text": "讀取資料[data]顯示甘特圖",
          "textEn": "display gantt chart by reading data[data]",
          "args": {
            "data": {
              "type": "string",
              "value": "名稱,開始日期,結束日期",
              "valueEn": "name,start date,end date",
              "desc": "JSON 格式的表格資料，通常放 Google 試算表的「讀取的 Google 資料」。"
            }
          },
          "summary": "把工作清單畫成甘特圖。",
          "detail": "資料要有這三個欄位：**名稱、開始日期、結束日期**，日期寫成 2026-12-01 這種格式。每一列是一項工作。"
        }
      ]
    },
    {
      "name": "雷達圖設定",
      "intro": "",
      "blocks": [
        {
          "opcode": "setRadarChartRange",
          "type": "command",
          "text": "設定雷達圖數值範圍：[min]至[max]",
          "textEn": "set radar chart range: [min] to [max]",
          "args": {
            "min": {
              "type": "string",
              "value": "0",
              "desc": "最小值。"
            },
            "max": {
              "type": "string",
              "value": "5",
              "desc": "最大值。"
            }
          },
          "summary": "設定雷達圖最內圈和最外圈的數值。",
          "detail": "滿分是 5 分就設 0 到 5。沒設定時會依資料自動決定。"
        }
      ]
    }
  ],
  "examples": [
    {
      "title": "畫每月雨量圖",
      "intro": "資料直接寫在積木裡，不用準備試算表就能試。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "showChartTitle",
          "args": {
            "title": "上半年的雨量和氣溫"
          }
        },
        {
          "use": "showAxisTitle",
          "args": {
            "X_axis": "月份",
            "Y_axis": "數值"
          }
        },
        {
          "use": "showChart",
          "args": {
            "data": "[{\"月份\":\"1月\",\"雨量\":83,\"氣溫\":16},{\"月份\":\"2月\",\"雨量\":170,\"氣溫\":17},{\"月份\":\"3月\",\"雨量\":180,\"氣溫\":19},{\"月份\":\"4月\",\"雨量\":178,\"氣溫\":22},{\"月份\":\"5月\",\"雨量\":235,\"氣溫\":25},{\"月份\":\"6月\",\"雨量\":326,\"氣溫\":28}]",
            "chart": {
              "v": "長條圖",
              "menu": true
            }
          }
        }
      ],
      "explain": "資料有「雨量」和「氣溫」兩欄數字，所以每個月會有兩根長條。把「長條圖」改成「折線圖」再執行一次，比較看看。"
    },
    {
      "title": "用試算表的資料畫圖",
      "intro": "從 Google 試算表讀學生的身高、體重、跑步時間，畫成折線圖。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "t": "取得 Google 試算表共用連結 [U]",
          "color": "#08086E",
          "args": {
            "U": "https://docs.google.com/spreadsheets/d/1TbgXWfonTP6TDh3sQW-RCwvXab9Vznnj6fkV_XNAOu0/edit?usp=sharing"
          }
        },
        {
          "use": "showChartTitle",
          "args": {
            "title": "身高、體重和跑步時間"
          }
        },
        {
          "use": "showChart",
          "args": {
            "data": {
              "t": "讀取的 Google 資料",
              "color": "#08086E",
              "type": "reporter"
            },
            "chart": {
              "v": "折線圖",
              "menu": true
            }
          }
        }
      ],
      "explain": "換成自己的試算表時，記得把共用權限設成「知道連結的任何人」都能檢視。"
    },
    {
      "title": "比較兩個人的能力",
      "intro": "雷達圖適合同時看好幾項能力。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "showChartTitle",
          "args": {
            "title": "角色能力值"
          }
        },
        {
          "use": "setRadarChartRange",
          "args": {
            "min": "0",
            "max": "5"
          }
        },
        {
          "use": "showChart",
          "args": {
            "data": "[{\"能力\":\"力量\",\"小明\":4,\"小美\":2},{\"能力\":\"速度\",\"小明\":3,\"小美\":5},{\"能力\":\"智慧\",\"小明\":2,\"小美\":4},{\"能力\":\"防禦\",\"小明\":5,\"小美\":3},{\"能力\":\"運氣\",\"小明\":3,\"小美\":4}]",
            "chart": {
              "v": "雷達圖",
              "menu": true
            }
          }
        }
      ],
      "explain": "先把範圍設成 0 到 5，兩個人的形狀才好比較。"
    },
    {
      "title": "專題進度甘特圖",
      "intro": "把專題的每項工作畫在日期上。",
      "script": [
        {
          "t": "當 🏁 被點擊",
          "cat": "events",
          "type": "hat"
        },
        {
          "use": "showChartTitle",
          "args": {
            "title": "專題進度"
          }
        },
        {
          "use": "setDate",
          "args": {
            "start": "2027-03-01",
            "end": "2027-03-31"
          }
        },
        {
          "use": "showGanttChart",
          "args": {
            "data": "[{\"名稱\":\"找題目\",\"開始日期\":\"2027-03-01\",\"結束日期\":\"2027-03-05\"},{\"名稱\":\"收集資料\",\"開始日期\":\"2027-03-04\",\"結束日期\":\"2027-03-14\"},{\"名稱\":\"寫程式\",\"開始日期\":\"2027-03-12\",\"結束日期\":\"2027-03-25\"},{\"名稱\":\"做簡報\",\"開始日期\":\"2027-03-24\",\"結束日期\":\"2027-03-30\"}]"
          }
        }
      ],
      "explain": "橫條重疊的日期，就是兩項工作同時進行的時候。"
    }
  ],
  "faq": [
    {
      "q": "圖表視窗沒有出現？",
      "a": "瀏覽器把彈出式視窗擋住了。點網址列右邊的圖示，選「一律允許」，再執行一次。"
    },
    {
      "q": "跳出「資料格式錯誤」之類的提示？",
      "a": "資料不是正確的 JSON 表格。確認「取得 Google 試算表」的積木有先執行完，再顯示圖表；試算表的第 1 列要是欄位名稱。"
    },
    {
      "q": "沒有網路可以用嗎？",
      "a": "不行，畫圖用的 Chart.js 要從網路載入。"
    }
  ],
  "changelog": [
    {
      "date": "2026-12-20",
      "text": "建立說明頁"
    }
  ]
});
