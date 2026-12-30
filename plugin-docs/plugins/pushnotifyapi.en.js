/*
 * Push Notify API extension: English descriptions.
 * Block text, menus and defaults come from plugins/pushnotifyapi.js (synced from the extension source).
 */
OSEP.addText('pushnotifyapi', 'en', {
  tagline: "Send notifications to an Android phone through the Push Notify API app (xdroid.net).",
  tags: [
    "Notification",
    "Phone",
    "Network"
  ],
  needs: [
    "Internet",
    "Android phone"
  ],
  overview: "Push notifications from Scratch to your phone. No bot is needed, only a key.\n\n### Set up\n1. Install the Push Notification API app described at [xdroid.net](https://xdroid.net/)\n2. Open the app, sign in, and copy your **API key**\n\n### Steps\n[[setapikey]] → [[settitle]] → [[seturl]] → [[sendmessage]]\n\n**Set the first three again for every notification** (the key too), so keep the four blocks together.\n\n> ! Notifications pass through the servers of xdroid.net, so leave out personal data. The key works like a password; remove it before sharing your project.",
  groups: [
    {
      name: "Send a notification"
    }
  ],
  blocks: {
    setapikey: {
      args: {
        KEY: "The key shown in the phone app."
      },
      summary: "Sets your API key."
    },
    settitle: {
      args: {
        TITLE: "The title."
      },
      summary: "Sets the title of the notification."
    },
    seturl: {
      args: {
        URL: "The address; optional."
      },
      summary: "Sets the address opened when the notification is tapped."
    },
    sendmessage: {
      args: {
        CONTENT: "The content."
      },
      summary: "Sets the content and sends the notification right away.",
      tips: [
        "Avoid `&` and `#`; the text after them gets lost."
      ]
    }
  },
  examples: [
    {
      title: "Tell me when time is up",
      intro: "Send a notification after 10 seconds. Use a longer time for a study timer.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          t: "wait [S] seconds",
          cat: "control",
          args: {
            S: {
              num: "10"
            }
          }
        },
        {
          use: "setapikey",
          args: {
            KEY: "paste your key"
          }
        },
        {
          use: "settitle",
          args: {
            TITLE: "Time is up"
          }
        },
        {
          use: "seturl",
          args: {
            URL: "https://scratch.mit.edu/"
          }
        },
        {
          use: "sendmessage",
          args: {
            CONTENT: "Take a break!"
          }
        }
      ],
      explain: "Use your own key first."
    }
  ],
  faq: [
    {
      q: "The second notification fails?",
      a: "The key may be cleared after sending. Run [[setapikey]] every time."
    },
    {
      q: "Does it work on iPhone?",
      a: "The app is mainly for Android. On iPhone, try the Telegram Bot extension."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
