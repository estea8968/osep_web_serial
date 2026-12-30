/*
 * ML2Scratch extension: English descriptions.
 * Block text, menus and defaults come from plugins/ml2scratch.js (synced from the extension source).
 */
OSEP.addText('ml2scratch', 'en', {
  tagline: "Teach the computer to recognize things with your camera, right inside Scratch.",
  tags: [
    "Machine learning",
    "Images",
    "Camera",
    "Classification"
  ],
  needs: [
    "Camera",
    "Internet"
  ],
  overview: "Train your own image recognition without leaving Scratch: teach \"rock\" as label 1 and \"paper\" as label 2, and the computer keeps telling you which one it sees.\n\n### Steps\n1. Hold a pose and click [[addExample1]] about 20 times (one picture each)\n2. Change the pose and click [[addExample2]] about 20 times\n3. Make sprites react with [[whenReceived]] or [[getLabel]]\n\n**Also teach a label for \"nothing\"**, such as the empty background. Otherwise the computer always picks one of the labels it knows.\n\n### How it works\nMobileNet turns the picture into a list of feature numbers, and KNN (finding the most similar examples) decides. Compare it with the text classification (KNN) extension.\n\n> ! Learning data is not stored in the Scratch project. Save it with [[download]] before closing the page, and bring it back with [[upload]].\n\n> The camera turns on as soon as the extension loads. Recognition runs in your own browser and the video is not uploaded. The model is downloaded the first time, so please wait a moment.",
  groups: [
    {
      name: "Learn, recognize and set up"
    }
  ],
  blocks: {
    addExample1: {
      summary: "Learns the current picture as label 1.",
      tips: [
        "Learn about 20 pictures per label, with slightly different angles and distances."
      ]
    },
    addExample2: {
      summary: "Learns the current picture as label 2.",
      tips: [
        "Learn about 20 pictures per label, with slightly different angles and distances."
      ]
    },
    addExample3: {
      summary: "Learns the current picture as label 3.",
      tips: [
        "Learn about 20 pictures per label, with slightly different angles and distances."
      ]
    },
    train: {
      args: {
        LABEL: "The label number."
      },
      summary: "Learns the current picture as label 4 to 10."
    },
    trainAny: {
      args: {
        LABEL: "The label name, a number or text such as \"cat\"."
      },
      summary: "Learns the current picture as a label you name yourself."
    },
    getLabel: {
      summary: "Which label it sees now.",
      returns: "The label name; empty before any learning."
    },
    whenReceived: {
      args: {
        LABEL: "The label number, or any."
      },
      summary: "Runs the script when this label is recognized."
    },
    whenReceivedAny: {
      args: {
        LABEL: "The label name."
      },
      summary: "Runs the script when a label you named is recognized."
    },
    getCountByLabel1: {
      summary: "How many pictures label 1 has learned.",
      returns: "A number."
    },
    getCountByLabel2: {
      summary: "How many pictures label 2 has learned.",
      returns: "A number."
    },
    getCountByLabel3: {
      summary: "How many pictures label 3 has learned.",
      returns: "A number."
    },
    getCountByLabel4: {
      summary: "How many pictures label 4 has learned.",
      returns: "A number."
    },
    getCountByLabel5: {
      summary: "How many pictures label 5 has learned.",
      returns: "A number."
    },
    getCountByLabel6: {
      summary: "How many pictures label 6 has learned.",
      returns: "A number."
    },
    getCountByLabel7: {
      summary: "How many pictures label 7 has learned.",
      returns: "A number."
    },
    getCountByLabel8: {
      summary: "How many pictures label 8 has learned.",
      returns: "A number."
    },
    getCountByLabel9: {
      summary: "How many pictures label 9 has learned.",
      returns: "A number."
    },
    getCountByLabel10: {
      summary: "How many pictures label 10 has learned.",
      returns: "A number."
    },
    getCountByLabel: {
      args: {
        LABEL: "The label name."
      },
      summary: "How many pictures this label has learned.",
      returns: "A number."
    },
    reset: {
      args: {
        LABEL: "The label number, or all."
      },
      summary: "Forgets what a label has learned.",
      detail: "A window asks you to confirm first."
    },
    resetAny: {
      args: {
        LABEL: "The label name."
      },
      summary: "Forgets a label you named."
    },
    download: {
      summary: "Saves what it learned to a file."
    },
    upload: {
      summary: "Opens a small window to load a saved file.",
      tips: [
        "It replaces what has been learned so far."
      ]
    },
    downloadImages: {
      summary: "Downloads the pictures used for learning as a ZIP.",
      detail: "There is one folder per label, handy for spotting bad pictures.",
      tips: [
        "The pictures may show faces; keep them safe."
      ]
    },
    toggleClassification: {
      args: {
        CLASSIFICATION_STATE: "On or off."
      },
      summary: "Starts or stops recognition."
    },
    setClassificationInterval: {
      args: {
        CLASSIFICATION_INTERVAL: "Seconds."
      },
      summary: "Sets how often it recognizes.",
      detail: "Smaller numbers react faster but work the computer harder."
    },
    videoToggle: {
      args: {
        VIDEO_STATE: "On, off or flipped."
      },
      summary: "Turns the camera on or off.",
      detail: "\"on flipped\" mirrors the picture the other way from \"on\"."
    },
    setVideoTransparency: {
      args: {
        TRANSPARENCY: "0 to 100."
      },
      summary: "Sets how transparent the camera picture on the stage is.",
      detail: "0 is fully visible and 100 invisible; recognition continues either way."
    },
    setInput: {
      args: {
        INPUT: "Webcam or stage."
      },
      summary: "Chooses between the camera and the stage as input.",
      detail: "Choose the stage to recognize drawings made with the pen, such as handwritten digits."
    }
  },
  examples: [
    {
      title: "Rock, paper, scissors",
      intro: "Teach with the arrow keys: left = rock, up = scissors, right = paper.",
      script: [
        [
          {
            t: "when [K] key pressed",
            cat: "events",
            args: {
              K: {
                v: "left arrow",
                menu: true
              }
            },
            type: "hat"
          },
          {
            use: "addExample1"
          }
        ],
        [
          {
            t: "when [K] key pressed",
            cat: "events",
            args: {
              K: {
                v: "up arrow",
                menu: true
              }
            },
            type: "hat"
          },
          {
            use: "addExample2"
          }
        ],
        [
          {
            t: "when [K] key pressed",
            cat: "events",
            args: {
              K: {
                v: "right arrow",
                menu: true
              }
            },
            type: "hat"
          },
          {
            use: "addExample3"
          }
        ],
        [
          {
            use: "whenReceived",
            args: {
              LABEL: {
                v: "1",
                menu: true
              }
            }
          },
          {
            t: "say [M]",
            cat: "looks",
            args: {
              M: "Rock"
            }
          }
        ],
        [
          {
            use: "whenReceived",
            args: {
              LABEL: {
                v: "2",
                menu: true
              }
            }
          },
          {
            t: "say [M]",
            cat: "looks",
            args: {
              M: "Scissors"
            }
          }
        ],
        [
          {
            use: "whenReceived",
            args: {
              LABEL: {
                v: "3",
                menu: true
              }
            }
          },
          {
            t: "say [M]",
            cat: "looks",
            args: {
              M: "Paper"
            }
          }
        ]
      ],
      explain: "Hold the pose and keep the arrow key down to learn many pictures, 20 or more each. Teaching \"no hand\" as well makes it more accurate."
    },
    {
      title: "Tilt to move",
      intro: "Label 1 moves left and label 2 moves right.",
      script: [
        [
          {
            t: "when [K] key pressed",
            cat: "events",
            args: {
              K: {
                v: "left arrow",
                menu: true
              }
            },
            type: "hat"
          },
          {
            use: "addExample1"
          }
        ],
        [
          {
            t: "when [K] key pressed",
            cat: "events",
            args: {
              K: {
                v: "right arrow",
                menu: true
              }
            },
            type: "hat"
          },
          {
            use: "addExample2"
          }
        ],
        [
          {
            t: "when 🏁 clicked",
            cat: "events",
            type: "hat"
          },
          {
            use: "setClassificationInterval",
            args: {
              CLASSIFICATION_INTERVAL: {
                v: "0.2",
                menu: true
              }
            }
          },
          {
            t: "forever",
            cat: "control",
            type: "c",
            body: [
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
                        use: "getLabel"
                      },
                      B: "1"
                    }
                  }
                },
                type: "c",
                body: [
                  {
                    t: "go to x: [X] y: [Y]",
                    cat: "motion",
                    args: {
                      X: {
                        num: "-120"
                      },
                      Y: {
                        num: "0"
                      }
                    }
                  }
                ]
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
                        use: "getLabel"
                      },
                      B: "2"
                    }
                  }
                },
                type: "c",
                body: [
                  {
                    t: "go to x: [X] y: [Y]",
                    cat: "motion",
                    args: {
                      X: {
                        num: "120"
                      },
                      Y: {
                        num: "0"
                      }
                    }
                  }
                ]
              }
            ]
          }
        ]
      ],
      explain: "Teach head-left and head-right first, then click the flag. Recognizing every 0.2 seconds feels quicker."
    }
  ],
  faq: [
    {
      q: "Recognition is often wrong?",
      a: "Give each label a similar number of pictures from several angles. A plain background and good light help."
    },
    {
      q: "The first click takes long?",
      a: "The model has to warm up, and the page may freeze for a few seconds. Later clicks are fast."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
