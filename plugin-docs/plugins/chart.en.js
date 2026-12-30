/*
 * Chart extension: English descriptions.
 * Block text, menus and defaults come from plugins/chart.js (synced from the extension source).
 */
OSEP.addText('chart', 'en', {
  tagline: "Turn data into line, bar, pie, donut, radar and Gantt charts in a new window, and download them as images.",
  tags: [
    "Chart",
    "Data",
    "Visualization"
  ],
  needs: [
    "Internet"
  ],
  overview: "Turns table data into charts. The show-chart blocks open a new window; hover over the chart to see values, and click the download button to save a PNG.\n\n### Data format\nThe data is a **table in JSON format**. The easiest way is to read a sheet with the Google Sheets extension and drop its \"Google data\" block into the chart block:\n\n| month | rain | temp |\n|---|---|---|\n| Jan | 83 | 16 |\n| Feb | 170 | 17 |\n\n- Row 1 holds the column names, which become the legend\n- Column 1 holds the labels for the x axis (or the pie slices)\n- Columns 2 onward hold numbers; each column becomes one series\n\n### Steps\n1. Set the text with [[showChartTitle]] and [[showAxisTitle]] (optional)\n2. Pick a chart type in [[showChart]] to show it\n\n> ! Charts open in a new window. If nothing appears, check the address bar for a blocked pop-up and allow it.",
  groups: [
    {
      name: "Titles",
      intro: "Set the text before showing a chart."
    },
    {
      name: "Show a chart"
    },
    {
      name: "Gantt chart",
      intro: "Bars show which day each task starts and ends."
    },
    {
      name: "Radar chart settings"
    }
  ],
  blocks: {
    showChartTitle: {
      args: {
        title: "The title. Also used as the file name of the downloaded image."
      },
      summary: "Sets the big title at the top of the chart window.",
      tips: [
        "Place it before the show-chart block. Later charts keep this title until you change it."
      ]
    },
    showAxisTitle: {
      args: {
        X_axis: "Name of the x axis, e.g. \"month\".",
        Y_axis: "Name of the y axis, e.g. \"rain (mm)\"."
      },
      summary: "Sets the names of the x and y axes.",
      detail: "Only line and bar charts use this; the others have no axes."
    },
    showChart2: {
      args: {
        n: "Which column holds the labels, counting from 1.",
        data: "Table data in JSON format, usually the \"Google data\" block from Google Sheets.",
        chart: "The chart type."
      },
      summary: "Draws a chart starting from the column you choose.",
      detail: "Column n holds the labels and the columns after it hold the numbers. If column 1 is an ID, column 2 a name and column 3 a score, enter 2 to use names as labels and scores as numbers.",
      tips: [
        "There must be at least one number column after the label column, or a message pops up."
      ]
    },
    showChart: {
      args: {
        data: "Table data in JSON format, usually the \"Google data\" block from Google Sheets.",
        chart: "The chart type."
      },
      summary: "Draws a chart using column 1 as the labels.",
      detail: "Choosing a type:\n- **line chart**: change over time\n- **bar chart**: comparing amounts\n- **pie / donut chart**: shares of a whole; best with a single number column\n- **radar chart**: several abilities of the same subject"
    },
    setDate: {
      args: {
        start: "First day, formatted like 2026-12-01.",
        end: "Last day, formatted like 2026-12-31."
      },
      summary: "Sets the date range shown on the Gantt chart.",
      tips: [
        "Defaults to the current month. Tasks outside the range are not shown."
      ]
    },
    showGanttChart: {
      args: {
        data: "Table data in JSON format, usually the \"Google data\" block from Google Sheets."
      },
      summary: "Draws a task list as a Gantt chart.",
      detail: "The data needs three columns: **name, start date, end date**, with dates like 2026-12-01. Each row is one task."
    },
    setRadarChartRange: {
      args: {
        min: "Minimum.",
        max: "Maximum."
      },
      summary: "Sets the values of the innermost and outermost rings of the radar chart.",
      detail: "For a 5-point scale use 0 to 5. Without it, the range is chosen from the data."
    }
  },
  examples: [
    {
      title: "Monthly rainfall",
      intro: "The data is inside the block, so you can try it without a sheet.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "showChartTitle",
          args: {
            title: "Rain and temperature, Jan–Jun"
          }
        },
        {
          use: "showAxisTitle",
          args: {
            X_axis: "month",
            Y_axis: "value"
          }
        },
        {
          use: "showChart",
          args: {
            data: "[{\"month\":\"Jan\",\"rain\":83,\"temp\":16},{\"month\":\"Feb\",\"rain\":170,\"temp\":17},{\"month\":\"Mar\",\"rain\":180,\"temp\":19},{\"month\":\"Apr\",\"rain\":178,\"temp\":22},{\"month\":\"May\",\"rain\":235,\"temp\":25},{\"month\":\"Jun\",\"rain\":326,\"temp\":28}]",
            chart: {
              v: "bar chart",
              menu: true
            }
          }
        }
      ],
      explain: "There are two number columns, so each month gets two bars. Change \"bar chart\" to \"line chart\" and run it again to compare."
    },
    {
      title: "Chart a Google Sheet",
      intro: "Read heights, weights and running times from a Google Sheet and draw a line chart.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          t: "get data from Google Sheet URL [U]",
          color: "#08086E",
          args: {
            U: "https://docs.google.com/spreadsheets/d/1TbgXWfonTP6TDh3sQW-RCwvXab9Vznnj6fkV_XNAOu0/edit?usp=sharing"
          }
        },
        {
          use: "showChartTitle",
          args: {
            title: "Height, weight and running time"
          }
        },
        {
          use: "showChart",
          args: {
            data: {
              t: "Google data",
              color: "#08086E",
              type: "reporter"
            },
            chart: {
              v: "line chart",
              menu: true
            }
          }
        }
      ],
      explain: "When you use your own sheet, share it as viewable by \"Anyone with the link\"."
    },
    {
      title: "Compare two players",
      intro: "A radar chart shows several abilities at once.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "showChartTitle",
          args: {
            title: "Character stats"
          }
        },
        {
          use: "setRadarChartRange",
          args: {
            min: "0",
            max: "5"
          }
        },
        {
          use: "showChart",
          args: {
            data: "[{\"skill\":\"power\",\"Max\":4,\"Amy\":2},{\"skill\":\"speed\",\"Max\":3,\"Amy\":5},{\"skill\":\"wisdom\",\"Max\":2,\"Amy\":4},{\"skill\":\"defense\",\"Max\":5,\"Amy\":3},{\"skill\":\"luck\",\"Max\":3,\"Amy\":4}]",
            chart: {
              v: "radar chart",
              menu: true
            }
          }
        }
      ],
      explain: "Setting the range to 0–5 first makes the two shapes easy to compare."
    },
    {
      title: "Project schedule",
      intro: "Put each project task on a calendar.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "showChartTitle",
          args: {
            title: "Project schedule"
          }
        },
        {
          use: "setDate",
          args: {
            start: "2027-03-01",
            end: "2027-03-31"
          }
        },
        {
          use: "showGanttChart",
          args: {
            data: "[{\"name\":\"pick a topic\",\"start date\":\"2027-03-01\",\"end date\":\"2027-03-05\"},{\"name\":\"collect data\",\"start date\":\"2027-03-04\",\"end date\":\"2027-03-14\"},{\"name\":\"write code\",\"start date\":\"2027-03-12\",\"end date\":\"2027-03-25\"},{\"name\":\"make slides\",\"start date\":\"2027-03-24\",\"end date\":\"2027-03-30\"}]"
          }
        }
      ],
      explain: "Where the bars overlap, two tasks run at the same time."
    }
  ],
  faq: [
    {
      q: "No chart window appears?",
      a: "The browser blocked the pop-up. Click the icon at the right of the address bar, choose to always allow, and run it again."
    },
    {
      q: "A message says the data format is wrong?",
      a: "The data is not a valid JSON table. Make sure the Google Sheet block has finished first, and that row 1 of the sheet holds column names."
    },
    {
      q: "Does it work offline?",
      a: "No. Chart.js, which draws the charts, is loaded from the internet."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
