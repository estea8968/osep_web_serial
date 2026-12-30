/*
 * Taiwanese Speech Recognition (Breeze) extension: English descriptions.
 * Block text, menus and defaults come from plugins/taigiToText.js (synced from the extension source).
 */
OSEP.addText('taigiToText', 'en', {
  "tagline": "Speak Taiwanese (Hokkien) into the microphone to turn it into text, or run scripts when a word is heard.",
  "tags": [
    "Speech",
    "Taiwanese",
    "Text",
    "Microphone"
  ],
  "needs": [
    "Microphone",
    "Internet"
  ],
  "overview": "Control Scratch in Taiwanese (Hokkien). The result is written in **Mandarin words**, not in written Taiwanese.\n\n### Three ways to use it\n- **One question, one answer**: [[listenAndWait]] stops after one sentence; the result is in [[sentence]]\n- **React to a word**: run [[startListening]], then use [[whenHeard]]\n- **Keep a transcript**: run [[startListening]], then read [[allText]]\n\n### How to speak\n- Say one sentence at a time, under 9 seconds, then pause.\n- Each sentence takes about 6 to 20 seconds to recognize, depending on the server. It is slower when a whole class uses it.\n\n> ! You must allow the microphone the first time. Sound is sent to a recognition server on Hugging Face (running MediaTek Research's Breeze ASR 26 model), so do not say personal information.\n\n> This extension exists only in the **new** OSEP. For Mandarin, English and other languages, use \"Speech to Text\".",
  "groups": [
    {
      "name": "Start and stop"
    },
    {
      "name": "When something is heard",
      "intro": "Run [[startListening]] or [[listenAndWait]] first."
    },
    {
      "name": "Results"
    },
    {
      "name": "Status"
    }
  ],
  "blocks": {
    "startListening": {
      "summary": "Keeps listening until you stop.",
      "detail": "It keeps listening while earlier sentences are being recognized."
    },
    "stopListening": {
      "summary": "Stops listening and turns the microphone off.",
      "detail": "A half-finished sentence is still recognized."
    },
    "listenAndWait": {
      "summary": "Listens for one sentence and waits for its text.",
      "detail": "Like \"ask and wait\", but spoken. The result is in [[sentence]]."
    },
    "whenSentence": {
      "summary": "Runs the script after each recognized sentence."
    },
    "whenHeard": {
      "summary": "Runs the script when the text contains this word.",
      "detail": "Fill in **Mandarin words**, because the result is written in Mandarin. Check [[sentence]] first to see how your phrase is written. Case and punctuation are ignored.",
      "args": {
        "TEXT": "The word to wait for, in Mandarin."
      }
    },
    "sentence": {
      "summary": "The text of the latest sentence.",
      "returns": "Text."
    },
    "allText": {
      "summary": "All the sentences so far.",
      "detail": "Separated by commas, up to 200 sentences.",
      "returns": "Text."
    },
    "clearText": {
      "summary": "Clears the recognized text."
    },
    "isListening": {
      "summary": "Whether the microphone is listening now.",
      "returns": "`true` or `false`."
    },
    "isRecognizing": {
      "summary": "Whether it is waiting for the text of a sentence.",
      "detail": "Useful for showing \"Recognizing...\".",
      "returns": "`true` or `false`."
    },
    "errorText": {
      "summary": "What went wrong, if anything.",
      "returns": "Text; empty if all is well."
    }
  },
  "examples": [
    {
      "title": "What did you say?",
      "intro": "Say one sentence in Taiwanese and the cat shows it.",
      "script": [
        {
          "t": "when 🏁 clicked",
          "cat": "events",
          "type": "hat"
        },
        {
          "t": "say [M] for [S] seconds",
          "cat": "looks",
          "args": {
            "M": "Say something in Taiwanese",
            "S": {
              "num": "2"
            }
          }
        },
        {
          "use": "listenAndWait"
        },
        {
          "t": "say [M]",
          "cat": "looks",
          "args": {
            "M": {
              "use": "sentence"
            }
          }
        }
      ],
      "explain": "Choose Allow when the browser asks for the microphone. The text takes a few seconds to appear."
    },
    {
      "title": "Voice control in Taiwanese",
      "intro": "Say \"left\" or \"right\" in Taiwanese to move the sprite.",
      "script": [
        [
          {
            "t": "when 🏁 clicked",
            "cat": "events",
            "type": "hat"
          },
          {
            "use": "startListening"
          }
        ],
        [
          {
            "use": "whenHeard",
            "args": {
              "TEXT": "左"
            }
          },
          {
            "t": "go to x: [X] y: [Y]",
            "cat": "motion",
            "args": {
              "X": {
                "num": "-150"
              },
              "Y": {
                "num": "0"
              }
            }
          }
        ],
        [
          {
            "use": "whenHeard",
            "args": {
              "TEXT": "右"
            }
          },
          {
            "t": "go to x: [X] y: [Y]",
            "cat": "motion",
            "args": {
              "X": {
                "num": "150"
              },
              "Y": {
                "num": "0"
              }
            }
          }
        ]
      ],
      "explain": "左 means left and 右 means right. A single character is easier to match."
    },
    {
      "title": "Taiwanese captions",
      "intro": "Show every sentence next to the sprite.",
      "script": [
        [
          {
            "t": "when 🏁 clicked",
            "cat": "events",
            "type": "hat"
          },
          {
            "use": "clearText"
          },
          {
            "use": "startListening"
          }
        ],
        [
          {
            "use": "whenSentence"
          },
          {
            "t": "say [M]",
            "cat": "looks",
            "args": {
              "M": {
                "use": "sentence"
              }
            }
          }
        ],
        [
          {
            "t": "when this sprite clicked",
            "cat": "events",
            "type": "hat"
          },
          {
            "use": "stopListening"
          },
          {
            "t": "say [M]",
            "cat": "looks",
            "args": {
              "M": {
                "use": "allText"
              }
            }
          }
        ]
      ],
      "explain": "Click the sprite to stop and see everything that was said."
    }
  ],
  "faq": [
    {
      "q": "Nothing happens?",
      "a": "Wait about 20 seconds. The server sleeps when nobody uses it, so the first sentence may take a minute or two. If there is still nothing, [[errorText]] shows the reason."
    },
    {
      "q": "The words are different from what I said?",
      "a": "The result is in Mandarin, so only the meaning matches. If the meaning is wrong too, move closer to the microphone and speak slowly."
    },
    {
      "q": "You blocked the microphone by mistake?",
      "a": "Click the icon at the left of the address bar, allow the microphone and reload the page."
    }
  ],
  "changelog": [
    {
      "date": "2026-12-25",
      "text": "Documentation page created"
    }
  ]
});
