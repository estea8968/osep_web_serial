/*
 * Telegram Bot extension: English descriptions.
 * Block text, menus and defaults come from plugins/telegrambot.js (synced from the extension source).
 */
OSEP.addText('telegrambot', 'en', {
  tagline: "Send text, emoji and pictures to your phone with a Telegram bot.",
  tags: [
    "Notification",
    "Message",
    "Network"
  ],
  needs: [
    "Internet",
    "Telegram account"
  ],
  overview: "Let your Scratch project message your phone through Telegram: when it gets too hot, when someone walks by, or when a game record is broken.\n\n### Set up a bot (once)\n1. In Telegram, search for **@BotFather**, send `/newbot` and follow the steps\n2. BotFather gives you a **token** that looks like `123456789:AAExxxx…`\n3. Open your bot and press Start, or send it any message\n4. Run [[checkchatid]]. A new tab shows some data; the number after `\"chat\":{\"id\":` is your **chat ID**\n\n### Steps\n[[gettoken]] → [[get_chat_id]] → [[setsendtext]] → [[sendmessage]]\n\n> ! The token is your bot's password; anyone who has it can use your bot. **Remove the token before sharing your project.** If it leaks, get a new one from BotFather with `/revoke`.",
  groups: [
    {
      name: "Set up and send"
    }
  ],
  blocks: {
    checkOut: {
      summary: "Opens a web page listing emoji.",
      detail: "To use emoji that are not in the menu, copy them from the page into [[setsendtext]]."
    },
    checkchatid: {
      args: {
        TOKEN: "The bot token."
      },
      summary: "Opens a web page where you can find the chat ID.",
      detail: "Send your bot a message first, or the page is empty. Look for the number after `\"chat\":{\"id\":`; group IDs are negative."
    },
    gettoken: {
      args: {
        TOKEN: "The token from BotFather, without spaces around it."
      },
      summary: "Sets which bot to use."
    },
    get_chat_id: {
      args: {
        ID: "The chat ID."
      },
      summary: "Sets who gets the messages."
    },
    sendimagefile: {
      args: {
        URL: "Address of the picture; opening it should show just the image."
      },
      summary: "Sends a picture from the web right away.",
      tips: [
        "The caption 圖片來自Scratch (\"picture from Scratch\") is added."
      ]
    },
    sendsticker: {
      args: {
        STICKER: "The emoji to add."
      },
      summary: "Adds an emoji to the message being prepared."
    },
    setsendtext: {
      args: {
        TEXT: "The text to add."
      },
      summary: "Adds text to the message being prepared.",
      tips: [
        "Using it several times joins the text, until [[sendmessage]] sends and clears it."
      ]
    },
    sendmessage: {
      summary: "Sends the prepared message.",
      tips: [
        "There is no warning if it fails. If nothing arrives, check the token and the chat ID."
      ]
    }
  },
  examples: [
    {
      title: "Message your phone",
      intro: "Type a sentence and send it to Telegram.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "gettoken",
          args: {
            TOKEN: "paste your token"
          }
        },
        {
          use: "get_chat_id",
          args: {
            ID: "paste your chat ID"
          }
        },
        {
          t: "ask [Q] and wait",
          cat: "sensing",
          args: {
            Q: "What should I send?"
          }
        },
        {
          use: "setsendtext",
          args: {
            TEXT: {
              t: "answer",
              cat: "sensing",
              type: "reporter"
            }
          }
        },
        {
          use: "sendsticker",
          args: {
            STICKER: {
              v: "😀",
              menu: true
            }
          }
        },
        {
          use: "sendmessage"
        }
      ],
      explain: "Replace the token and the chat ID with your own first."
    },
    {
      title: "High-score alert",
      intro: "Send one alert when the score passes 100.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "gettoken",
          args: {
            TOKEN: "paste your token"
          }
        },
        {
          use: "get_chat_id",
          args: {
            ID: "paste your chat ID"
          }
        },
        {
          t: "set [V] to [N]",
          cat: "data",
          args: {
            V: {
              v: "score",
              menu: true
            },
            N: {
              num: "0"
            }
          }
        },
        {
          t: "wait until [C]",
          cat: "control",
          args: {
            C: {
              t: "[A] > [B]",
              cat: "operators",
              type: "boolean",
              args: {
                A: {
                  t: "score",
                  cat: "data",
                  type: "reporter"
                },
                B: {
                  num: "100"
                }
              }
            }
          }
        },
        {
          use: "setsendtext",
          args: {
            TEXT: "New record!"
          }
        },
        {
          use: "sendmessage"
        }
      ],
      explain: "\"wait until\" sends only once, unlike a forever loop. Change the score variable in your game to trigger it."
    }
  ],
  faq: [
    {
      q: "The chat ID page is empty?",
      a: "Open your bot in Telegram, send it a message, then refresh the page."
    },
    {
      q: "Can it post to a group?",
      a: "Yes. Add the bot to the group, send a message there, then look up the chat ID. It is negative; include the minus sign."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
