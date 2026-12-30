/*
 * Face Expression Recogintion extension: English descriptions.
 * Block text, menus and defaults come from plugins/faceExpressionRecogintion.js (synced from the extension source).
 */
OSEP.addText('faceExpressionRecogintion', 'en', {
  tagline: "Look at a face with the camera and tell whether it is happy, angry, sad and so on.",
  tags: [
    "Vision",
    "Face",
    "Emotion",
    "Camera"
  ],
  needs: [
    "Camera"
  ],
  overview: "The expression model of face-api.js sorts faces into neutral, happy, sad, angry, fearful, disgusted and surprised.\n\n### Steps\n1. Start with [[startFaceRecognition]]; the camera turns on by itself\n2. [[getFacialEmotion]] is the current emotion and [[getConfidence]] how sure it is\n3. Stop with [[stopFaceRecognition]]\n\n### How is it different from the MediaPipe version?\nThis one only does emotions, with few blocks, so it is the easiest to start with. For blinking, an open mouth or head angles, use the MediaPipe extension.\n\n> Recognition runs in your own browser and the video is not uploaded. The computer sees what an expression looks like, which is not always how someone feels.",
  groups: [
    {
      name: "Expression recognition"
    }
  ],
  blocks: {
    videoToggle: {
      args: {
        VIDEO_STATE: "On, off or flipped."
      },
      summary: "Turns the camera on or off.",
      detail: "\"on flipped\" mirrors the picture the other way from \"on\"."
    },
    startFaceRecognition: {
      summary: "Loads the model, turns on the camera and starts.",
      tips: [
        "The first time it waits for the model; the next block runs once recognition has started."
      ]
    },
    stopFaceRecognition: {
      summary: "Stops recognition.",
      detail: "The camera is turned off too if the start block turned it on."
    },
    getFacialEmotion: {
      summary: "The emotion on the face now.",
      detail: "With several faces, only one is used.",
      returns: "The name of the emotion, or a message that no face is found."
    },
    getConfidence: {
      summary: "How sure it is about the emotion.",
      returns: "A number from 0 to 1; higher is surer."
    },
    getStatus: {
      summary: "What it is doing now, or what went wrong.",
      returns: "Text such as loading, running or a camera error."
    }
  },
  examples: [
    {
      title: "Mood mirror",
      intro: "The sprite says your expression and how sure it is.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "startFaceRecognition"
        },
        {
          t: "forever",
          cat: "control",
          type: "c",
          body: [
            {
              t: "say [M]",
              cat: "looks",
              args: {
                M: {
                  t: "join [A] [B]",
                  cat: "operators",
                  args: {
                    A: {
                      use: "getFacialEmotion"
                    },
                    B: {
                      t: "join [A] [B]",
                      cat: "operators",
                      args: {
                        A: " ",
                        B: {
                          use: "getConfidence"
                        }
                      },
                      type: "reporter"
                    }
                  },
                  type: "reporter"
                }
              }
            }
          ]
        }
      ],
      explain: "Exaggerated expressions are easier to recognize."
    },
    {
      title: "Smile for the camera",
      intro: "Wait until it sees a happy face with confidence above 0.8.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "startFaceRecognition"
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: "Smile!"
          }
        },
        {
          t: "wait until [C]",
          cat: "control",
          args: {
            C: {
              t: "[A] contains [B] ?",
              cat: "operators",
              args: {
                A: {
                  use: "getFacialEmotion"
                },
                B: "appy"
              },
              type: "boolean"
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
                  use: "getConfidence"
                },
                B: {
                  num: "0.8"
                }
              }
            }
          }
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: "Click!"
          }
        },
        {
          use: "stopFaceRecognition"
        }
      ],
      explain: "Checking the confidence avoids brief mistakes."
    }
  ],
  faq: [
    {
      q: "Nothing happens?",
      a: "Read [[getStatus]]. For a camera error, check the permission and close other apps using it; a WebGL error means the graphics card is not supported."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
