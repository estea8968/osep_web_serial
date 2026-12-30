/*
 * OpenAI extension: English descriptions.
 * Block text, menus and defaults come from plugins/openai.js (synced from the extension source).
 */
OSEP.addText('openai', 'en', {
  tagline: "Ask questions with your own OpenAI API key, or have AI draw pictures from text.",
  tags: [
    "AI",
    "Chat",
    "Images"
  ],
  needs: [
    "Internet",
    "OpenAI API key (paid)"
  ],
  overview: "Connect OpenAI's models to Scratch to build Q&A bots, story makers or AI drawing tools.\n\n### Get a key first\nSign in to the [OpenAI platform](https://platform.openai.com/api-keys) and create an API key. The API is **paid** and billed separately from a ChatGPT subscription; add credit before using it.\n\n### Steps\n1. Enter the key with [[openai_apikey]]\n2. Ask with [[do_question]]\n3. Read the answer from [[aianswer]]\n\n> ! The key works like a password, and others could spend your money with it. **Remove it before sharing or saving your project.** AI answers can be wrong; check anything important.",
  groups: [
    {
      name: "Key and drawing"
    },
    {
      name: "Ask"
    },
    {
      name: "Answer"
    }
  ],
  blocks: {
    openai_apikey: {
      args: {
        KEY: "The key, starting with sk-."
      },
      summary: "Sets the OpenAI key. Run this first.",
      tips: [
        "The key is saved inside the project file."
      ]
    },
    drawimage_d3: {
      args: {
        MODEL: "The drawing model.",
        TEXT: "A description of the picture.",
        NUM: "How many pictures.",
        SIZE: "Size and orientation."
      },
      summary: "Draws pictures from a description and shows them in new windows.",
      detail: "Clearer descriptions give better pictures: mention the subject, action, background and style. One picture often takes tens of seconds.",
      tips: [
        "Pictures cost more than chat, and each one is charged. Allow pop-ups in the browser."
      ]
    },
    set_ai_modle: {
      args: {
        MODLE: "The model name."
      },
      summary: "Chooses the model that answers.",
      tips: [
        "Older models in the menu may no longer be available; pick another if you get an error."
      ]
    },
    set_assistant: {
      args: {
        ASSISTANT: "Instructions for the AI."
      },
      summary: "Tells the AI what role, tone or length to use.",
      detail: "For example, \"You are a primary science teacher. Answer in under 50 words.\" It applies to all later questions."
    },
    do_question: {
      args: {
        QUESTION: "The question."
      },
      summary: "Sends a question to the AI and waits for the answer.",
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
      title: "AI teacher",
      intro: "Give the AI a role, then keep asking questions.",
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
          use: "set_assistant",
          args: {
            ASSISTANT: "You are a primary school science teacher. Answer simply in under 40 words."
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
                QUESTION: {
                  t: "answer",
                  cat: "sensing",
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
      explain: "Change the role to \"a pirate captain\" and compare the answers."
    },
    {
      title: "Draw my idea",
      intro: "Describe a scene and have the AI draw it.",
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
          t: "ask [Q] and wait",
          cat: "sensing",
          args: {
            Q: "What should I draw?"
          }
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: "Drawing, please wait…"
          }
        },
        {
          use: "drawimage_d3",
          args: {
            MODEL: {
              v: "gpt-image-2.6-flare",
              menu: true
            },
            TEXT: {
              t: "join [A] [B]",
              cat: "operators",
              args: {
                A: {
                  t: "answer",
                  cat: "sensing",
                  type: "reporter"
                },
                B: ", storybook style"
              },
              type: "reporter"
            },
            NUM: {
              v: "1",
              menu: true
            },
            SIZE: {
              v: "auto",
              menu: true
            }
          }
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: "Done!"
          }
        }
      ],
      explain: "Adding a style changes the picture a lot."
    }
  ],
  faq: [
    {
      q: "No answer?",
      a: "Check the key, your account balance, and whether the model is still available. Press F12 to see errors in the browser console."
    },
    {
      q: "Is there a free option?",
      a: "Gemini keys come with a free quota, and LLMStudio runs on your own computer at no cost."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
