/*
 * Taiwan Stock Info extension: English descriptions.
 * Block text, menus and defaults come from plugins/stockInfo.js (synced from the extension source).
 */
OSEP.addText('stockInfo', 'en', {
  tagline: "Look up names and prices of stocks listed in Taiwan by stock code.",
  tags: [
    "Stocks",
    "Data",
    "Taiwan"
  ],
  needs: [
    "Internet"
  ],
  overview: "Enter a stock code to look up a stock listed in Taiwan; 2330, for example, is TSMC. The data comes from a Google Sheet kept by the author. It is not a live quote: pick \"update time\" to see when it was last updated.\n\n### How to use it\nPick TSE (listed) or OTC, enter the stock code, then pick a field.\n\n### Old projects need the new block\nThe update of 2026-12-29 replaced the old \"Real-time query…\" block with this one. If a saved project uses the old block, delete it and put in the new one.\n\n> Use this for practicing with data, not as a basis for investing.",
  groups: [
    {
      name: "Look up a stock"
    }
  ],
  blocks: {
    stockData: {
      args: {
        option: "TSE (listed) or OTC. The wrong one finds nothing.",
        code: "The stock code, e.g. 2330. Leading zeros can be left out: 50 is read as 0050.",
        field: "The field to read. Pick one first."
      },
      summary: "Looks up one piece of information about a stock.",
      detail: "Fields you can pick: stock name, opening price, highest price, lowest price, closing price, change, trading volume, trading value, number of transactions, update time. Stock names are in Chinese.\n\nLooking up the same stock again within one minute reuses the data already fetched.",
      returns: "Text or a number. Returns \"Please select a field\" if no field is picked, \"Stock not found\" if the code or the TSE / OTC choice is wrong, and \"Unable to get stock data\" if the data cannot be reached.",
      tips: [
        "A lookup goes online and takes a moment. Store the result in a variable first, then use it."
      ]
    }
  },
  examples: [
    {
      title: "Stock helper",
      intro: "Enter a code to see the stock name and closing price.",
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
            Q: "Which listed stock? Enter its code"
          }
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: "Looking it up…"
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
              use: "stockData",
              args: {
                option: {
                  v: "TSE",
                  menu: true
                },
                code: {
                  t: "answer",
                  cat: "sensing",
                  type: "reporter"
                },
                field: {
                  v: "stock name",
                  menu: true
                }
              }
            }
          }
        },
        {
          t: "set [V] to [N]",
          cat: "data",
          args: {
            V: {
              v: "price",
              menu: true
            },
            N: {
              use: "stockData",
              args: {
                option: {
                  v: "TSE",
                  menu: true
                },
                code: {
                  t: "answer",
                  cat: "sensing",
                  type: "reporter"
                },
                field: {
                  v: "closing price",
                  menu: true
                }
              }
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
                A: {
                  t: "name",
                  cat: "data",
                  type: "reporter"
                },
                B: {
                  t: "join [A] [B]",
                  cat: "operators",
                  args: {
                    A: " closing price ",
                    B: {
                      t: "price",
                      cat: "data",
                      type: "reporter"
                    }
                  },
                  type: "reporter"
                }
              },
              type: "reporter"
            }
          }
        }
      ],
      explain: "Try 2330 or 0050. This example looks up TSE stocks, so an OTC code such as 5483 gives \"Stock not found\"; switch both lookup blocks to OTC to find it."
    }
  ],
  faq: [
    {
      q: "Why does it say \"Stock not found\"?",
      a: "Check that TSE / OTC is right, then check the code. It must not contain spaces or Chinese characters."
    },
    {
      q: "Why does the price differ from my trading app?",
      a: "This is not a live quote but the data from the last time the sheet was updated. Pick \"update time\" to see when that was."
    },
    {
      q: "Why did my old project stop working?",
      a: "The update of 2026-12-29 brought a new block and the old one no longer runs. Delete the old block and use \"look up … stock code … to obtain …\"."
    }
  ],
  changelog: [
    {
      date: "2026-12-30",
      text: "Updated for the new version of the extension: new lookup block, data from a Google Sheet, rewritten text and example"
    },
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
