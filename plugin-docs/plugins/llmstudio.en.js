/*
 * LLMStudio extension: English descriptions.
 * Block text, menus and defaults come from plugins/llmstudio.js (synced from the extension source).
 */
OSEP.addText('llmstudio', 'en', {
  tagline: "Chat with an AI running in LM Studio on your own computer, with no key and no cost.",
  tags: [
    "AI",
    "Chat",
    "Local"
  ],
  needs: [
    "LM Studio app"
  ],
  overview: "[LM Studio](https://lmstudio.ai/) is a free app that runs AI models on your own computer. Questions never go online, which suits classrooms that care about privacy or have no API key.\n\n### Set up\n1. Install LM Studio and download a model (choose a small one for computers with little memory)\n2. Load the model and start the **local server** on the Developer page\n3. Turn on **CORS** in the server settings so the browser can connect\n\n### Steps\n1. Enter the model name with [[set_ai_modle]] (copy it from LM Studio)\n2. If the server is on another computer, set its address with [[set_ai_server]]\n3. Ask with [[do_question]] and read [[aianswer]]\n\n> Speed and quality depend on your computer and the model.",
  groups: [
    {
      name: "Set up and ask"
    },
    {
      name: "Answer"
    }
  ],
  blocks: {
    set_ai_modle: {
      args: {
        MODLE: "The model name shown in LM Studio, e.g. google/gemma-3-4b."
      },
      summary: "Sets the model name. Required."
    },
    set_ai_server: {
      args: {
        URL: "The server address, ending in /v1."
      },
      summary: "Sets the address of the LM Studio server.",
      detail: "No change is needed if LM Studio runs on the same computer."
    },
    do_question: {
      args: {
        QUESTION: "The question."
      },
      summary: "Sends a question to the model and waits for the answer.",
      tips: [
        "Every question stands alone; the AI does not remember the previous one."
      ]
    },
    aianswer: {
      summary: "The latest answer from the AI.",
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
      title: "Offline AI chat",
      intro: "Talk to a model on your own computer, no key needed.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "set_ai_modle",
          args: {
            MODLE: "google/gemma-3-4b"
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
                Q: "What shall we talk about?"
              }
            },
            {
              t: "say [M]",
              cat: "looks",
              args: {
                M: "Thinking…"
              }
            },
            {
              use: "do_question",
              args: {
                QUESTION: {
                  t: "join [A] [B]",
                  cat: "operators",
                  args: {
                    A: "Answer in one or two sentences: ",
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
      explain: "Use the name of the model you downloaded."
    }
  ],
  faq: [
    {
      q: "No answer?",
      a: "Check in order: is the server running, is CORS on, is the model name right? The first answer is usually slow."
    },
    {
      q: "The website cannot reach my computer?",
      a: "The browser may ask for permission to access your local network; choose Allow."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
