/*
 * Speech to Text extension: English descriptions.
 * Block text, menus and defaults come from plugins/voicetoTEXT.js (synced from the extension source).
 */
OSEP.addText('voicetoTEXT', 'en', {
  tagline: "Speak into the microphone to turn speech into text, or run scripts when a word is heard.",
  tags: [
    "Speech",
    "Text",
    "Microphone"
  ],
  needs: [
    "Chrome or Edge",
    "Microphone",
    "Internet"
  ],
  overview: "Control Scratch with your voice. It understands Traditional Chinese, English, Japanese, Korean, Simplified Chinese and Cantonese.\n\n### Three ways to use it\n- **One question, one answer**: [[listenAndWait]] stops after one sentence; the result is in [[voicetoTEXT]]\n- **React to keywords**: run [[beginVoice]], then use [[whenHeard]]\n- **Keep a transcript**: run [[beginVoice]], then read [[allText]]\n\n> ! It only works in **Chrome or Edge**, and you must allow the microphone the first time. Sound is sent to the browser maker's servers for recognition (Google for Chrome), so do not say personal information.\n\n> The newer blocks (such as [[listenAndWait]] and [[whenHeard]]) exist only in the **new** OSEP. The old version has 5 blocks: start, pause, language, text and clear.",
  groups: [
    {
      name: "Start and pause"
    },
    {
      name: "When something is heard",
      intro: "Run [[beginVoice]] first."
    },
    {
      name: "Results"
    },
    {
      name: "Status"
    }
  ],
  blocks: {
    setLang: {
      args: {
        LANG: "The language."
      },
      summary: "Sets which language to listen for.",
      tips: [
        "It listens for one language at a time."
      ]
    },
    beginVoice: {
      summary: "Starts listening until you pause.",
      detail: "The browser stops by itself after a silence; the extension starts it again."
    },
    pauseVoice: {
      summary: "Stops listening.",
      detail: "A half-finished sentence is still recognized."
    },
    listenAndWait: {
      summary: "Listens for one sentence, then moves on.",
      detail: "Like \"ask and wait\", but spoken. The result is in [[voicetoTEXT]]."
    },
    whenSentence: {
      summary: "Runs the script after each recognized sentence."
    },
    whenHeard: {
      args: {
        TEXT: "The word to wait for."
      },
      summary: "Runs the script when the sentence contains this word.",
      detail: "A partial match counts; case and punctuation are ignored. With \"lights on\", saying \"please turn the lights on\" also works."
    },
    voicetoTEXT: {
      summary: "The text of the latest sentence.",
      returns: "Text."
    },
    interimText: {
      summary: "The text of the sentence still being spoken.",
      returns: "Text."
    },
    allText: {
      summary: "All the sentences so far.",
      detail: "Keeps up to 200 sentences.",
      returns: "Text."
    },
    nullTEXT: {
      summary: "Clears the recognized text."
    },
    isListening: {
      summary: "Whether it is listening now.",
      returns: "`true` or `false`."
    },
    errorText: {
      summary: "What went wrong, if anything.",
      returns: "Text; empty if all is well."
    }
  },
  examples: [
    {
      title: "Talk to the cat",
      intro: "The sprite asks for your name and you answer by voice.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "setLang",
          args: {
            LANG: {
              v: "English",
              menu: true
            }
          }
        },
        {
          t: "say [M] for [S] seconds",
          cat: "looks",
          args: {
            M: "What is your name?",
            S: {
              num: "2"
            }
          }
        },
        {
          use: "listenAndWait"
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: {
              t: "join [A] [B]",
              cat: "operators",
              args: {
                A: "Hello, ",
                B: {
                  use: "voicetoTEXT"
                }
              },
              type: "reporter"
            }
          }
        }
      ],
      explain: "Choose Allow when the browser asks for the microphone."
    },
    {
      title: "Voice control",
      intro: "Say \"left\" or \"right\" to move the sprite.",
      script: [
        [
          {
            t: "when 🏁 clicked",
            cat: "events",
            type: "hat"
          },
          {
            use: "setLang",
            args: {
              LANG: {
                v: "English",
                menu: true
              }
            }
          },
          {
            use: "beginVoice"
          }
        ],
        [
          {
            use: "whenHeard",
            args: {
              TEXT: "left"
            }
          },
          {
            t: "go to x: [X] y: [Y]",
            cat: "motion",
            args: {
              X: {
                num: "-150"
              },
              Y: {
                num: "0"
              }
            }
          }
        ],
        [
          {
            use: "whenHeard",
            args: {
              TEXT: "right"
            }
          },
          {
            t: "go to x: [X] y: [Y]",
            cat: "motion",
            args: {
              X: {
                num: "150"
              },
              Y: {
                num: "0"
              }
            }
          }
        ]
      ],
      explain: "Pause briefly after speaking so the sentence can finish."
    },
    {
      title: "Live captions",
      intro: "Show each sentence next to the sprite.",
      script: [
        [
          {
            t: "when 🏁 clicked",
            cat: "events",
            type: "hat"
          },
          {
            use: "nullTEXT"
          },
          {
            use: "beginVoice"
          }
        ],
        [
          {
            use: "whenSentence"
          },
          {
            t: "say [M]",
            cat: "looks",
            args: {
              M: {
                use: "voicetoTEXT"
              }
            }
          }
        ],
        [
          {
            t: "when this sprite clicked",
            cat: "events",
            type: "hat"
          },
          {
            use: "pauseVoice"
          },
          {
            t: "say [M]",
            cat: "looks",
            args: {
              M: {
                use: "allText"
              }
            }
          }
        ]
      ],
      explain: "Click the sprite to stop and see everything that was said."
    }
  ],
  faq: [
    {
      q: "Does it understand Taiwanese?",
      a: "Use the \"Taiwanese Speech Recognition (Breeze)\" extension instead."
    },
    {
      q: "Nothing happens?",
      a: "Check that you use Chrome or Edge, the microphone is allowed, and you are online. [[errorText]] shows the reason."
    },
    {
      q: "You blocked the microphone by mistake?",
      a: "Click the icon at the left of the address bar, allow the microphone and reload the page."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
