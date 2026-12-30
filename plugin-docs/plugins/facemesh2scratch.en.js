/*
 * Facemesh2Scratch extension: English descriptions.
 * Block text, menus and defaults come from plugins/facemesh2scratch.js (synced from the extension source).
 */
OSEP.addText('facemesh2scratch', 'en', {
  tagline: "Find 468 points on a face to add hats and glasses or detect an open mouth.",
  tags: [
    "Vision",
    "Face",
    "Camera"
  ],
  needs: [
    "Camera",
    "Internet"
  ],
  overview: "The FaceMesh model marks 468 numbered points on a face. Move a sprite to a point and you get face effects like those in camera apps.\n\n### Two ways to choose a point\n- Common points: pick from the menu of [[getPartX]] and [[getPartY]]. The menu is in Chinese, with the point number in brackets: 鼻尖 (2) is the nose tip, 上唇中央 (1) the middle of the upper lip\n- Any point: use a number from 1 to 468 with [[getX]] and [[getY]]\n\n> ! A \"please wait\" message appears when the extension loads. Click OK and wait for the model; it is ready when coordinates appear.\n\n> The camera turns on as soon as the extension loads. Recognition runs in your own browser and the video is not uploaded. The model is downloaded the first time, so please wait a moment.",
  groups: [
    {
      name: "Face points and settings"
    }
  ],
  blocks: {
    getPartX: {
      args: {
        PERSON_NUMBER: "Which face.",
        KEYPOINT: "The face point; the number is in brackets."
      },
      summary: "The x position of a common face point.",
      returns: "A number in stage coordinates; empty if the point is not found.",
      tips: [
        "Use it only when [[getPeopleCount]] is above 0; it may fail when there is no face."
      ]
    },
    getPartY: {
      args: {
        PERSON_NUMBER: "Which face.",
        KEYPOINT: "The face point; the number is in brackets."
      },
      summary: "The y position of a common face point.",
      returns: "A number in stage coordinates; empty if the point is not found.",
      tips: [
        "Use it only when [[getPeopleCount]] is above 0; it may fail when there is no face."
      ]
    },
    getX: {
      args: {
        PERSON_NUMBER: "Which face.",
        KEYPOINT: "The point number, 1 to 468."
      },
      summary: "The x position of a point by number.",
      returns: "A number in stage coordinates; empty if the point is not found.",
      tips: [
        "Use it only when [[getPeopleCount]] is above 0; it may fail when there is no face."
      ]
    },
    getY: {
      args: {
        PERSON_NUMBER: "Which face.",
        KEYPOINT: "The point number, 1 to 468."
      },
      summary: "The y position of a point by number.",
      returns: "A number in stage coordinates; empty if the point is not found.",
      tips: [
        "Use it only when [[getPeopleCount]] is above 0; it may fail when there is no face."
      ]
    },
    getPeopleCount: {
      summary: "How many faces are in view.",
      returns: "A number."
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
    setRatio: {
      args: {
        RATIO: "The scale; normally 0.75."
      },
      summary: "Adjusts the scale of the coordinates.",
      detail: "Only needed if sprites do not line up with the face or hand. 0.75 fits a camera picture 640 pixels wide."
    }
  },
  examples: [
    {
      title: "Clown nose",
      intro: "The sprite sticks to the tip of your nose.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "setVideoTransparency",
          args: {
            TRANSPARENCY: {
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
                  use: "getPeopleCount"
                },
                B: {
                  num: "0"
                }
              }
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
                  t: "[A] > [B]",
                  cat: "operators",
                  type: "boolean",
                  args: {
                    A: {
                      use: "getPeopleCount"
                    },
                    B: {
                      num: "0"
                    }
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
                      use: "getPartX",
                      args: {
                        PERSON_NUMBER: {
                          v: "1",
                          menu: true
                        },
                        KEYPOINT: {
                          v: "鼻尖 (2)",
                          menu: true
                        }
                      }
                    },
                    Y: {
                      use: "getPartY",
                      args: {
                        PERSON_NUMBER: {
                          v: "1",
                          menu: true
                        },
                        KEYPOINT: {
                          v: "鼻尖 (2)",
                          menu: true
                        }
                      }
                    }
                  }
                }
              ]
            }
          ]
        }
      ],
      explain: "Draw a red circle as the costume and you are a clown."
    },
    {
      title: "Open your mouth",
      intro: "Compare the positions of the upper and lower lips.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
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
                  use: "getPeopleCount"
                },
                B: {
                  num: "0"
                }
              }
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
                  t: "[A] > [B]",
                  cat: "operators",
                  type: "boolean",
                  args: {
                    A: {
                      use: "getPeopleCount"
                    },
                    B: {
                      num: "0"
                    }
                  }
                }
              },
              type: "c",
              body: [
                {
                  t: "if [C] then",
                  cat: "control",
                  args: {
                    C: {
                      t: "[A] > [B]",
                      cat: "operators",
                      type: "boolean",
                      args: {
                        A: {
                          t: "[A] - [B]",
                          cat: "operators",
                          type: "reporter",
                          args: {
                            A: {
                              use: "getY",
                              args: {
                                PERSON_NUMBER: {
                                  v: "1",
                                  menu: true
                                },
                                KEYPOINT: {
                                  v: "14",
                                  menu: true
                                }
                              }
                            },
                            B: {
                              use: "getY",
                              args: {
                                PERSON_NUMBER: {
                                  v: "1",
                                  menu: true
                                },
                                KEYPOINT: {
                                  v: "15",
                                  menu: true
                                }
                              }
                            }
                          }
                        },
                        B: {
                          num: "8"
                        }
                      }
                    }
                  },
                  type: "c",
                  body: [
                    {
                      t: "say [M]",
                      cat: "looks",
                      args: {
                        M: "Aah!"
                      }
                    }
                  ],
                  else: [
                    {
                      t: "say [M]",
                      cat: "looks",
                      args: {
                        M: "Mouth closed"
                      }
                    }
                  ]
                }
              ]
            }
          ]
        }
      ],
      explain: "Point 14 is the inner upper lip and 15 the inner lower lip. The distance grows as you move closer, so adjust the 8."
    }
  ],
  faq: [
    {
      q: "No coordinates appear?",
      a: "Loading takes time, and your whole face must be in view with good light."
    },
    {
      q: "The script stops or the sprite does not react?",
      a: "Reading a position with no face in view fails. Check the count first, as in the examples."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
