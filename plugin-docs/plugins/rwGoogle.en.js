/*
 * Google Sheets extension: English descriptions.
 * Block text, menus and defaults come from plugins/rwGoogle.js (synced from the extension source).
 */
OSEP.addText('rwGoogle', 'en', {
  tagline: "Read and write Google Sheets, search and filter the data, and send answers to Google Forms.",
  tags: [
    "Google",
    "Sheets",
    "Data",
    "Forms"
  ],
  needs: [
    "Internet",
    "Google Sheets"
  ],
  overview: "Use a Google Sheet as a database for Scratch: quizzes, leaderboards or sensor logs. Many other extensions (charts, maps, decision trees, text classification…) read their data through it too.\n\n### Most common: read a sheet\n1. Put column names in row 1 and data from row 2 down\n2. Click Share, set general access to \"**Anyone with the link**\" as Viewer, and copy the link\n3. Paste the link into [[googleJSON]], then get the data from [[readFromJSON]]\n\n### Which way to write?\n| Method | What you need | Good for |\n|---|---|---|\n| Submit blocks using the share URL | A sheet open to Editors | The simplest way |\n| Deploy URL blocks | Your own deployed Apps Script | People who can code |\n| Google Forms | The form ID and field IDs | Many people sending data |\n\n> ! Once anyone with the link can edit, everyone who has the link can change the content. The share-URL blocks also pass through an Apps Script run by the author. **Do not store names, phone numbers or other personal data.**",
  groups: [
    {
      name: "Read a sheet",
      intro: "All you need is a share link. The most used group."
    },
    {
      name: "Write a sheet (deploy URL)",
      intro: "You need your own Apps Script deployed as a web app; the blocks send \"column=value\" to that address."
    },
    {
      name: "Read and write a sheet (share URL)",
      intro: "Set sharing to \"Anyone with the link\" as **Editor**. Set the URL and the worksheet name first, then read or write."
    },
    {
      name: "Search the data",
      intro: "Look things up in the data you loaded. The sheet itself is not changed."
    },
    {
      name: "Send a Google Form (one block)"
    },
    {
      name: "Send a Google Form (step by step)",
      intro: "Use this group for more than three fields."
    }
  ],
  blocks: {
    googleJSON: {
      args: {
        url: "The share link; access must be at least Viewer."
      },
      summary: "Loads a whole sheet from its share link.",
      tips: [
        "Only the first worksheet is read. Avoid commas and line breaks inside cells, or the columns will shift."
      ]
    },
    readFromJSON: {
      summary: "All the loaded data, in JSON format.",
      detail: "Drop it into search, chart or map blocks.",
      returns: "JSON text, or a hint message if nothing is loaded."
    },
    getJsonAllNum: {
      args: {
        variable: "The data to search; drop in [[readFromJSON]]."
      },
      summary: "How many rows the data has, not counting the header.",
      returns: "A number."
    },
    googlecolumnTEXT: {
      args: {
        variable: "The data to search; drop in [[readFromJSON]].",
        n: "Which row, starting from 1.",
        column: "The column name, exactly as in row 1."
      },
      summary: "Gives the value of one column in row n.",
      returns: "The content of that cell."
    },
    readGoogleSheetURL: {
      args: {
        url: "The web app address ending in /exec."
      },
      summary: "Sets the address of your own deployed Apps Script."
    },
    writeGoogleSheetCol: {
      args: {
        column: "The column name (the parameter your script receives).",
        value: "The value to write."
      },
      summary: "Prepares one column and its value.",
      tips: [
        "It is only remembered; nothing is sent until [[sendGoogleSheet]]."
      ]
    },
    sendGoogleSheet: {
      summary: "Sends the prepared columns to the deploy URL.",
      tips: [
        "It cannot tell you whether it worked; open the sheet to check."
      ]
    },
    readGoogleSheetURL_1: {
      args: {
        url: "The share link, with Editor access."
      },
      summary: "Sets the sheet to read and write."
    },
    readGoogleSheetTAG_1: {
      args: {
        tag: "The tab name at the bottom left. In Chinese sheets the default is 工作表1, in English Sheet1."
      },
      summary: "Sets which worksheet to use."
    },
    writeGoogleSheetCol_1: {
      args: {
        value1: "Cell 1.",
        value2: "Cell 2; clear it if unused.",
        value3: "Cell 3."
      },
      summary: "Prepares up to three cells of a row.",
      tips: [
        "Use the block again for more cells; they are added on. Avoid commas in the text."
      ]
    },
    readGoogleSheetCol_1: {
      args: {
        COL: "Column number: A is 1, B is 2.",
        ROW: "Row number."
      },
      summary: "Reads one cell.",
      returns: "The content of the cell."
    },
    readGoogleSheet_json: {
      args: {
        COL_b: "First column.",
        ROW_b: "First row (the column names).",
        COL_e: "Last column.",
        ROW_e: "Last row."
      },
      summary: "Reads a range of cells into [[readFromJSON]].",
      detail: "The first row of the range must hold column names.",
      tips: [
        "The block does not wait for the data; wait 2–3 seconds before using it."
      ]
    },
    sendGoogleSheet_1: {
      summary: "Adds the prepared cells as a new row at the end.",
      tips: [
        "Wait 1–2 seconds between rows when sending many."
      ]
    },
    sendGoogleSheet_2: {
      args: {
        COL_b: "First column.",
        ROW_b: "Row."
      },
      summary: "Writes the prepared cells at a given position.",
      detail: "Writes to the right from that cell and overwrites what was there."
    },
    clearworksheet: {
      summary: "Clears the whole worksheet.",
      tips: [
        "Everything is deleted. Check the worksheet name first; version history in Google Sheets can bring it back."
      ]
    },
    useTextSearchGetData2: {
      args: {
        data: "The data to search; drop in [[readFromJSON]].",
        column: "The column to search.",
        value: "The text to find; a partial match counts."
      },
      summary: "Finds every row whose column contains some text.",
      returns: "The matching rows as JSON, ready for other search or chart blocks."
    },
    queryTheNumber: {
      args: {
        data: "The data to search; drop in [[readFromJSON]].",
        field: "The column to search.",
        data2: "The value to find; it must match exactly."
      },
      summary: "Tells which row holds a value.",
      returns: "The row number of the first match, or 0 if not found."
    },
    useTextSearchGetData: {
      args: {
        data: "The data to search; drop in [[readFromJSON]].",
        column: "The column to search.",
        value: "The text to find.",
        column2: "The column to return."
      },
      summary: "Finds rows containing some text and gives another column's values.",
      detail: "For example: where name contains \"Max\", give the score.",
      returns: "The value; several values are separated by commas."
    },
    useNumberCompareGetData: {
      args: {
        data: "The data to search; drop in [[readFromJSON]].",
        column: "The column to compare.",
        symbol: "The comparison.",
        number: "The number to compare with.",
        column2: "The column to return."
      },
      summary: "Finds rows whose number fits a condition and gives another column's values.",
      detail: "For example: where score > 80, give the name.",
      returns: "The value; several values are separated by commas.",
      tips: [
        "Only the whole-number part of the number you enter is used."
      ]
    },
    selectData: {
      args: {
        data: "The data to search; drop in [[readFromJSON]].",
        field: "The column to compare.",
        symbol: "The comparison; `=` is the most common.",
        value: "The value to compare with."
      },
      summary: "Keeps only the rows that fit a condition.",
      returns: "The matching rows as JSON.",
      tips: [
        "Values from a sheet are text, so greater/less compares character by character and `9` counts as more than `70`. For numbers of different lengths use [[useNumberCompareGetData]]."
      ]
    },
    writeGoogleForm: {
      args: {
        googleID: "The form ID: the text between /d/e/ and /viewform in the form address.",
        column1_name: "Field ID, like entry.123456.",
        column1_value: "Answer 1.",
        column2_name: "Field ID 2.",
        column2_value: "Answer 2.",
        column3_name: "Field ID 3.",
        column3_value: "Answer 3."
      },
      summary: "Sends up to three answers to a Google Form.",
      tips: [
        "Check the Responses tab of the form to see whether it arrived."
      ]
    },
    readGoogleFormID: {
      args: {
        ID: "The form ID: the text between /d/e/ and /viewform in the form address."
      },
      summary: "Sets which Google Form to send to."
    },
    writeGoogleFormCol: {
      args: {
        column: "Field ID, like entry.123456.",
        value: "The answer."
      },
      summary: "Prepares the answer for one field.",
      detail: "To find field IDs: in the form editor menu choose \"Get pre-filled link\", fill in anything and copy the link. The entry.number parts are the field IDs."
    },
    sendGoogleForm: {
      summary: "Sends the prepared answers.",
      tips: [
        "The prepared answers are cleared afterwards."
      ]
    }
  },
  examples: [
    {
      title: "Read every row",
      intro: "Load a sample sheet and say each name and height.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "googleJSON",
          args: {
            url: "https://docs.google.com/spreadsheets/d/1TbgXWfonTP6TDh3sQW-RCwvXab9Vznnj6fkV_XNAOu0/edit?usp=sharing"
          }
        },
        {
          t: "set [V] to [N]",
          cat: "data",
          args: {
            V: {
              v: "n",
              menu: true
            },
            N: {
              num: "1"
            }
          }
        },
        {
          t: "repeat [N]",
          cat: "control",
          args: {
            N: {
              num: "5"
            }
          },
          type: "c",
          body: [
            {
              t: "say [M] for [S] seconds",
              cat: "looks",
              args: {
                M: {
                  t: "join [A] [B]",
                  cat: "operators",
                  args: {
                    A: {
                      use: "googlecolumnTEXT",
                      args: {
                        variable: {
                          use: "readFromJSON"
                        },
                        n: {
                          t: "n",
                          cat: "data",
                          type: "reporter"
                        },
                        column: "姓名"
                      }
                    },
                    B: {
                      t: "join [A] [B]",
                      cat: "operators",
                      args: {
                        A: ": ",
                        B: {
                          t: "join [A] [B]",
                          cat: "operators",
                          args: {
                            A: {
                              use: "googlecolumnTEXT",
                              args: {
                                variable: {
                                  use: "readFromJSON"
                                },
                                n: {
                                  t: "n",
                                  cat: "data",
                                  type: "reporter"
                                },
                                column: "身高(公分)"
                              }
                            },
                            B: " cm"
                          },
                          type: "reporter"
                        }
                      },
                      type: "reporter"
                    }
                  },
                  type: "reporter"
                },
                S: {
                  num: "1.5"
                }
              }
            },
            {
              t: "change [V] by [N]",
              cat: "data",
              args: {
                V: {
                  v: "n",
                  menu: true
                },
                N: {
                  num: "1"
                }
              }
            }
          ]
        }
      ],
      explain: "The sample sheet has Chinese column names (姓名 = name, 身高(公分) = height in cm). Column names must match row 1 exactly."
    },
    {
      title: "Look up a score",
      intro: "No sheet needed: the data is in a variable. Look up one score, then list the high scorers.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          t: "set [V] to [N]",
          cat: "data",
          args: {
            V: {
              v: "scores",
              menu: true
            },
            N: "[{\"name\":\"Max\",\"subject\":\"math\",\"score\":\"85\"},{\"name\":\"Amy\",\"subject\":\"math\",\"score\":\"92\"},{\"name\":\"Leo\",\"subject\":\"art\",\"score\":\"78\"},{\"name\":\"Zoe\",\"subject\":\"art\",\"score\":\"88\"}]"
          }
        },
        {
          t: "ask [Q] and wait",
          cat: "sensing",
          args: {
            Q: "Whose score?"
          }
        },
        {
          t: "say [M] for [S] seconds",
          cat: "looks",
          args: {
            M: {
              use: "useTextSearchGetData",
              args: {
                data: {
                  t: "scores",
                  cat: "data",
                  type: "reporter"
                },
                column: "name",
                value: {
                  t: "answer",
                  cat: "sensing",
                  type: "reporter"
                },
                column2: "score"
              }
            },
            S: {
              num: "3"
            }
          }
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: {
              t: "join [A] [B]",
              cat: "operators",
              args: {
                A: "Above 80: ",
                B: {
                  use: "useNumberCompareGetData",
                  args: {
                    data: {
                      t: "scores",
                      cat: "data",
                      type: "reporter"
                    },
                    column: "score",
                    symbol: {
                      v: ">=",
                      menu: true
                    },
                    number: "80",
                    column2: "name"
                  }
                }
              },
              type: "reporter"
            }
          }
        }
      ],
      explain: "Replace the variable with the \"Google data\" block to search your own sheet."
    },
    {
      title: "A simple leaderboard",
      intro: "Add a name and a score to the end of a sheet.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "readGoogleSheetURL_1",
          args: {
            url: "paste your own sheet link"
          }
        },
        {
          use: "readGoogleSheetTAG_1",
          args: {
            tag: "Sheet1"
          }
        },
        {
          t: "ask [Q] and wait",
          cat: "sensing",
          args: {
            Q: "Enter a nickname"
          }
        },
        {
          use: "writeGoogleSheetCol_1",
          args: {
            value1: {
              t: "answer",
              cat: "sensing",
              type: "reporter"
            },
            value2: {
              t: "score",
              cat: "data",
              type: "reporter"
            },
            value3: ""
          }
        },
        {
          use: "sendGoogleSheet_1"
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: "Sent!"
          }
        }
      ],
      explain: "Paste your own link first and share the sheet as Editor. Use nicknames, not real names."
    }
  ],
  faq: [
    {
      q: "The data is empty or shows an error?",
      a: "Check that access is \"Anyone with the link\". School accounts may limit sharing to the school; create the sheet with a personal account."
    },
    {
      q: "I changed the sheet but still get old data?",
      a: "Google takes a moment to update. Wait a little and run [[googleJSON]] again."
    },
    {
      q: "How do I read the second worksheet?",
      a: "[[googleJSON]] only reads the first one. Use the share URL group: set the worksheet name, then [[readGoogleSheet_json]]."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
