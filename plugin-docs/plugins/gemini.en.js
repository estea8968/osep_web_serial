/*
 * Gemini extension: English descriptions.
 * Block text, menus and defaults come from plugins/gemini.js (synced from the extension source).
 */
OSEP.addText('gemini', 'en', {
  tagline: "Ask Google Gemini questions, let it look at a picture, or have it draw from text.",
  tags: [
    "AI",
    "Chat",
    "Image input",
    "Images"
  ],
  needs: [
    "Internet",
    "Gemini API key"
  ],
  overview: "Connect Google's Gemini to Scratch. Besides answering questions, it can look at a picture or text file you upload.\n\n### Get a key first\n[[gmeini_api_key_url]] opens Google AI Studio; sign in with a Google account and create a key. Chat models have a free quota; drawing may need a paid plan.\n\n### Steps\n1. Enter the key with [[openai_apikey]]\n2. Pick a model and ask with [[do_question]]\n3. Read the answer from [[aianswer]]\n\n> ! The key works like a password; **remove it before sharing your project**. Uploaded files go to Google, so do not upload personal data or photos of other people. Google accounts have age limits; students should get help from a teacher or parent.",
  groups: [
    {
      name: "Set up, ask and draw"
    },
    {
      name: "Answer"
    }
  ],
  blocks: {
    gmeini_api_key_url: {
      summary: "Opens the page where you get a Gemini key."
    },
    openai_apikey: {
      args: {
        KEY: "The key copied from Google AI Studio."
      },
      summary: "Sets the Gemini key. Run this first.",
      tips: [
        "The key is saved inside the project file."
      ]
    },
    drawimage: {
      args: {
        MODLE: "This menu has no effect at the moment.",
        TEXT: "A description of the picture."
      },
      summary: "Draws a picture from a description and shows it in a new window.",
      detail: "If you uploaded a picture, it is used as a reference, e.g. \"turn this cat into an astronaut\". It always uses gemini-2.5-flash-image, whichever model you pick.",
      tips: [
        "Allow pop-ups in the browser."
      ]
    },
    set_temperature: {
      args: {
        TEMP: "A number from 0 to 1."
      },
      summary: "Sets whether answers are steady or creative.",
      detail: "0 is the most steady and 1 the most creative; other values are limited to this range."
    },
    upload_file: {
      summary: "Opens a small window to choose a file for the AI.",
      detail: "Use a png or jpeg picture or a txt file. Press the button in the window and wait for the message.",
      tips: [
        "Only one file is kept, and it is sent with every later question and drawing."
      ]
    },
    clear_upload_file: {
      summary: "Stops sending the uploaded file."
    },
    do_question: {
      args: {
        MODLE: "The model that answers.",
        QUESTION: "The question."
      },
      summary: "Sends a question to Gemini and waits for the answer.",
      tips: [
        "Every question stands alone; the AI does not remember the previous one."
      ]
    },
    aianswer: {
      summary: "The latest answer from the AI.",
      detail: "If the call fails, this holds the error message.",
      returns: "Text."
    },
    copyTEXT_memory: {
      args: {
        TEXT: "The text to copy, usually [[aianswer]]."
      },
      summary: "Copies text to the clipboard so you can paste it elsewhere."
    }
  },
  examples: [
    {
      title: "Ask Gemini",
      intro: "Basic questions and answers.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "openai_apikey",
          args: {
            KEY: "paste your key"
          }
        },
        {
          t: "forever",
          cat: "control",
          type: "c",
          body: [
            {
              t: "ask [Q] and wait",
              cat: "sensing",
              args: {
                Q: "What would you like to know?"
              }
            },
            {
              use: "do_question",
              args: {
                MODLE: {
                  v: "gemini-3.1-flash-lite",
                  menu: true
                },
                QUESTION: {
                  t: "join [A] [B]",
                  cat: "operators",
                  args: {
                    A: "Answer in under 40 words: ",
                    B: {
                      t: "answer",
                      cat: "sensing",
                      type: "reporter"
                    }
                  },
                  type: "reporter"
                }
              }
            },
            {
              t: "say [M] for [S] seconds",
              cat: "looks",
              args: {
                M: {
                  use: "aianswer"
                },
                S: {
                  num: "8"
                }
              }
            }
          ]
        }
      ],
      explain: "Asking for a short answer keeps it inside the speech bubble."
    },
    {
      title: "Describe my picture",
      intro: "Upload a picture and let Gemini describe it.",
      script: [
        [
          {
            t: "when 🏁 clicked",
            cat: "events",
            type: "hat"
          },
          {
            use: "openai_apikey",
            args: {
              KEY: "paste your key"
            }
          },
          {
            use: "upload_file"
          },
          {
            t: "say [M]",
            cat: "looks",
            args: {
              M: "After uploading, press space"
            }
          }
        ],
        [
          {
            t: "when [K] key pressed",
            cat: "events",
            args: {
              K: {
                v: "space",
                menu: true
              }
            },
            type: "hat"
          },
          {
            t: "say [M]",
            cat: "looks",
            args: {
              M: "Let me see…"
            }
          },
          {
            use: "do_question",
            args: {
              MODLE: {
                v: "gemini-3.1-flash-lite",
                menu: true
              },
              QUESTION: "Describe this picture in one sentence"
            }
          },
          {
            t: "say [M]",
            cat: "looks",
            args: {
              M: {
                use: "aianswer"
              }
            }
          }
        ]
      ],
      explain: "Uploading needs your click, so the program is split into two scripts."
    }
  ],
  faq: [
    {
      q: "The AI still talks about a file I cleared?",
      a: "Upload a different file, or reload the page and open the project again."
    },
    {
      q: "It says the API call failed (API 呼叫失敗)?",
      a: "Read the rest of the message. Usually the key is wrong, the free quota is used up, or the model is no longer available."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
