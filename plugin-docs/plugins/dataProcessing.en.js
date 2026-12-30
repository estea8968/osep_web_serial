/*
 * Data Processing extension: English descriptions.
 * Block text, menus and defaults come from plugins/dataProcessing.js (synced from the extension source).
 */
OSEP.addText('dataProcessing', 'en', {
  tagline: "Convert number bases, cut and replace text, change case and character width, and rescale numbers.",
  tags: [
    "Text",
    "Data",
    "Math",
    "Offline"
  ],
  needs: [],
  overview: "Text and number tools missing from Scratch's built-in operators. Everything runs on the computer, with no internet needed.\n\n- **Computer science**: convert between binary, octal, decimal and hexadecimal\n- **Cleaning text**: trim spaces, unify case, turn full-width characters into half-width\n- **Sensors**: rescale a 0–1023 reading to 0–100",
  groups: [
    {
      name: "Number bases"
    },
    {
      name: "Cut text"
    },
    {
      name: "Check the start and end"
    },
    {
      name: "Change text and numbers"
    }
  ],
  blocks: {
    conversion: {
      args: {
        before: "The base the number is in.",
        data: "The number to convert.",
        after: "The base to convert to."
      },
      summary: "Converts a number from one base to another.",
      detail: "For example, binary `1010` is decimal `10`, and decimal `255` is hexadecimal `ff`.",
      returns: "The converted number. Hexadecimal letters are lower case.",
      tips: [
        "Whole numbers only; decimals are dropped. Digits that do not exist in the base (a 2 in binary) give NaN."
      ]
    },
    substring: {
      args: {
        data: "The text to work on.",
        start: "Position of the first character.",
        finish: "Position of the last character, included."
      },
      summary: "Cuts out the characters between two positions.",
      detail: "For example, characters 1 to 3 of \"weather\" are \"wea\".",
      returns: "Text."
    },
    startsWith: {
      args: {
        data: "The text to work on.",
        text: "The beginning to look for."
      },
      summary: "Whether the text starts with certain characters.",
      returns: "`true` or `false`.",
      tips: [
        "Upper and lower case count as different."
      ]
    },
    endsWith: {
      args: {
        data: "The text to work on.",
        text: "The ending to look for."
      },
      summary: "Whether the text ends with certain characters.",
      returns: "`true` or `false`."
    },
    replaceAll: {
      args: {
        data: "The text to work on.",
        originalText: "The text to replace.",
        replaceText: "The replacement; leave empty to delete."
      },
      summary: "Replaces every copy of a word with another.",
      returns: "The changed text."
    },
    repeat: {
      args: {
        data: "The text to repeat.",
        number: "How many times."
      },
      summary: "Repeats the text several times.",
      returns: "Text."
    },
    trim: {
      args: {
        data: "The text to work on."
      },
      summary: "Removes spaces at the start and end.",
      returns: "Text.",
      tips: [
        "Spaces in the middle stay. To remove them all, replace a space with nothing using [[replaceAll]]."
      ]
    },
    uppercase: {
      args: {
        data: "The text to work on."
      },
      summary: "Changes letters to upper case.",
      returns: "Text."
    },
    lowerCase: {
      args: {
        data: "The text to work on."
      },
      summary: "Changes letters to lower case.",
      returns: "Text.",
      tips: [
        "Convert answers to lower case before checking them, so Apple and apple match."
      ]
    },
    conver_num: {
      args: {
        VALUE: "The number to rescale.",
        F_BEGIN: "Start of the original range; use 0.",
        F_END: "End of the original range.",
        T_BEGIN: "Start of the new range.",
        T_END: "End of the new range."
      },
      summary: "Rescales a number from one range to another.",
      detail: "For example, to turn a 0–1023 sensor reading into 0–100: 512 becomes 50.",
      returns: "A whole number.",
      tips: [
        "The original range must start at 0 for the result to be right. The result is rounded to a whole number."
      ]
    },
    fullwidthToHalfwidth: {
      args: {
        data: "Text with full-width characters."
      },
      summary: "Turns full-width letters, digits and symbols into half-width.",
      detail: "For example, \"１２３\" becomes `123`, which can be used in math.",
      returns: "Text."
    },
    halfwidthToFullwidth: {
      args: {
        data: "Text with half-width characters."
      },
      summary: "Turns half-width letters, digits and symbols into full-width.",
      returns: "Text."
    },
    text_isUppercase: {
      args: {
        TEXT: "The text to check; only the first character counts."
      },
      summary: "Tells whether the first character is upper case, lower case, a digit or something else.",
      returns: "Text naming the kind."
    }
  },
  examples: [
    {
      title: "Binary practice",
      intro: "Enter a decimal number to see it in binary and hexadecimal.",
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
            Q: "Enter a whole number"
          }
        },
        {
          t: "say [M] for [S] seconds",
          cat: "looks",
          args: {
            M: {
              t: "join [A] [B]",
              cat: "operators",
              args: {
                A: "Binary: ",
                B: {
                  use: "conversion",
                  args: {
                    before: {
                      v: "decimal",
                      menu: true
                    },
                    data: {
                      t: "answer",
                      cat: "sensing",
                      type: "reporter"
                    },
                    after: {
                      v: "binary",
                      menu: true
                    }
                  }
                }
              },
              type: "reporter"
            },
            S: {
              num: "3"
            }
          }
        },
        {
          t: "say [M] for [S] seconds",
          cat: "looks",
          args: {
            M: {
              t: "join [A] [B]",
              cat: "operators",
              args: {
                A: "Hexadecimal: ",
                B: {
                  use: "conversion",
                  args: {
                    before: {
                      v: "decimal",
                      menu: true
                    },
                    data: {
                      t: "answer",
                      cat: "sensing",
                      type: "reporter"
                    },
                    after: {
                      v: "hexadecimal",
                      menu: true
                    }
                  }
                }
              },
              type: "reporter"
            },
            S: {
              num: "3"
            }
          }
        }
      ],
      explain: "Try 255: in binary it is eight 1s."
    },
    {
      title: "A case-insensitive quiz",
      intro: "Trim spaces and lower the case before checking the answer.",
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
            Q: "Spell the fruit that keeps the doctor away"
          }
        },
        {
          t: "if [C] then",
          cat: "control",
          args: {
            C: {
              t: "[A] = [B]",
              cat: "operators",
              type: "boolean",
              args: {
                A: {
                  use: "lowerCase",
                  args: {
                    data: {
                      use: "trim",
                      args: {
                        data: {
                          t: "answer",
                          cat: "sensing",
                          type: "reporter"
                        }
                      }
                    }
                  }
                },
                B: "apple"
              }
            }
          },
          type: "c",
          body: [
            {
              t: "say [M]",
              cat: "looks",
              args: {
                M: "Correct!"
              }
            }
          ],
          else: [
            {
              t: "say [M]",
              cat: "looks",
              args: {
                M: "Try again"
              }
            }
          ]
        }
      ],
      explain: "Entering \" Apple \" also counts as correct."
    },
    {
      title: "Hide a word",
      intro: "Replace a word in a sentence with stars.",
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
            Q: "Say something (try the word \"silly\")"
          }
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: {
              use: "replaceAll",
              args: {
                data: {
                  t: "answer",
                  cat: "sensing",
                  type: "reporter"
                },
                originalText: "silly",
                replaceText: "***"
              }
            }
          }
        }
      ],
      explain: "Nest several of these blocks to hide more words."
    }
  ],
  faq: [
    {
      q: "I get NaN when converting bases?",
      a: "NaN means \"not a number\". Check the original base; binary, for example, only has 0 and 1."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
