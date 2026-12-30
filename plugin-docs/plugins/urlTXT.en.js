/*
 * URL Text file extension: English descriptions.
 * Block text, menus and defaults come from plugins/urlTXT.js (synced from the extension source).
 */
OSEP.addText('urlTXT', 'en', {
  tagline: "Read a text file from the web line by line, save text as a downloaded file, or open a web address.",
  tags: [
    "File",
    "Web",
    "Data"
  ],
  needs: [
    "Internet"
  ],
  overview: "Good for quizzes, dialogue scripts and word lists: keep the content in a plain text file (.txt) on the web, and Scratch can read it line by line.\n\n### Reading a file\n1. Load it with [[readtextFILE]]\n2. [[readFromTEXT]] is the whole content\n3. [[readtxtDATA]] gives line n\n\n> ! The website must **allow other sites to read the file (CORS)**. GitHub raw addresses (raw.githubusercontent.com) and GitHub Pages work; ordinary websites and Google Drive share links usually do not.",
  groups: [
    {
      name: "Read, save and open"
    }
  ],
  blocks: {
    readtextFILE: {
      args: {
        url: "Address of the plain text file, usually ending in .txt."
      },
      summary: "Loads a plain text file from a web address.",
      tips: [
        "The content goes into [[readFromTEXT]]."
      ]
    },
    writetextFILE: {
      args: {
        url: "The file name, e.g. a.txt.",
        textdata1: "Line 1.",
        textdata2: "Line 2; leave blank if unused.",
        textdata3: "Line 3.",
        textdata4: "Line 4.",
        textdata5: "Line 5."
      },
      summary: "Saves up to five pieces of text as a file downloaded to the computer.",
      detail: "Each piece goes on its own line. The file lands in the browser's Downloads folder.",
      tips: [
        "It cannot write to a file on the web or add to an existing file; every run makes a new one."
      ]
    },
    readFromTEXT: {
      summary: "The full content of the loaded file.",
      returns: "Text. A hint message if nothing has been loaded."
    },
    textLENGHT: {
      summary: "How many lines the file has.",
      returns: "A number.",
      tips: [
        "Use [[readtxtDATA]] once first, or there is no number yet. It counts line breaks, so end the last line with Enter to get the right count."
      ]
    },
    readtxtDATA: {
      args: {
        variable: "The text to split; drop in [[readFromTEXT]].",
        n: "Which line, starting from 1."
      },
      summary: "Gives line n of the text file.",
      returns: "The text of that line."
    },
    openURL: {
      args: {
        url: "The address to open, including https://."
      },
      summary: "Opens the address in a new tab.",
      tips: [
        "If nothing opens, the browser blocked the pop-up; allow it."
      ]
    }
  },
  examples: [
    {
      title: "Read the first lines of a file",
      intro: "Load a license file from GitHub and show its first 3 lines.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "readtextFILE",
          args: {
            url: "https://raw.githubusercontent.com/scratchfoundation/scratch-gui/develop/LICENSE"
          }
        },
        {
          t: "set [V] to [N]",
          cat: "data",
          args: {
            V: {
              v: "line",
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
              num: "3"
            }
          },
          type: "c",
          body: [
            {
              t: "say [M] for [S] seconds",
              cat: "looks",
              args: {
                M: {
                  use: "readtxtDATA",
                  args: {
                    variable: {
                      use: "readFromTEXT"
                    },
                    n: {
                      t: "line",
                      cat: "data",
                      type: "reporter"
                    }
                  }
                },
                S: {
                  num: "2"
                }
              }
            },
            {
              t: "change [V] by [N]",
              cat: "data",
              args: {
                V: {
                  v: "line",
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
      explain: "Replace the address with your own .txt to build a dialogue or quiz. Blank lines show an empty bubble."
    },
    {
      title: "Save a game record",
      intro: "Ask for a name and a comment, then save record.txt.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          t: "ask [Q] and wait",
          cat: "sensing",
          args: {
            Q: "What is your name?"
          }
        },
        {
          t: "set [V] to [N]",
          cat: "data",
          args: {
            V: {
              v: "name",
              menu: true
            },
            N: {
              t: "answer",
              cat: "sensing",
              type: "reporter"
            }
          }
        },
        {
          t: "ask [Q] and wait",
          cat: "sensing",
          args: {
            Q: "What do you think of the game?"
          }
        },
        {
          use: "writetextFILE",
          args: {
            url: "record.txt",
            textdata1: {
              t: "join [A] [B]",
              cat: "operators",
              args: {
                A: "Name: ",
                B: {
                  t: "name",
                  cat: "data",
                  type: "reporter"
                }
              },
              type: "reporter"
            },
            textdata2: {
              t: "join [A] [B]",
              cat: "operators",
              args: {
                A: "Comment: ",
                B: {
                  t: "answer",
                  cat: "sensing",
                  type: "reporter"
                }
              },
              type: "reporter"
            },
            textdata3: " ",
            textdata4: " ",
            textdata5: " "
          }
        }
      ],
      explain: "The file appears in the browser's Downloads folder."
    },
    {
      title: "Click to open a page",
      intro: "An \"About\" button for your project.",
      script: [
        {
          t: "when this sprite clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "openURL",
          args: {
            url: "https://scratch.mit.edu/"
          }
        }
      ],
      explain: "Opening a page from a click is less likely to be blocked."
    }
  ],
  faq: [
    {
      q: "The file will not load?",
      a: "Paste the address into the browser and check that it shows plain text. If it does, the site probably blocks other sites (CORS); put the file on GitHub and use the Raw address."
    },
    {
      q: "Chinese text is garbled?",
      a: "Save the file with UTF-8 encoding."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
