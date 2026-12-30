/*
 * Handpose2Scratch extension: English descriptions.
 * Block text, menus and defaults come from plugins/handpose2scratch.js (synced from the extension source).
 */
OSEP.addText('handpose2scratch', 'en', {
  tagline: "Find 21 joints of a hand to draw, grab or control sprites with your fingers.",
  tags: [
    "Vision",
    "Hand",
    "Camera"
  ],
  needs: [
    "Camera",
    "Internet"
  ],
  overview: "The HandPose model finds 21 points on **one hand**: the wrist, and the base, joints and tip of each finger. Sprites can follow your fingertip or tell when you pinch.\n\nPositions are already stage coordinates, so they fit straight into \"go to\".\n\n> ! A \"please wait\" message appears when the extension loads; click OK and wait for the model. When the hand leaves the picture, the blocks **keep the last position** instead of becoming empty.\n\n> The camera turns on as soon as the extension loads. Recognition runs in your own browser and the video is not uploaded. The model is downloaded the first time, so please wait a moment.",
  groups: [
    {
      name: "Hand points and settings"
    }
  ],
  blocks: {
    getX: {
      args: {
        LANDMARK: "The hand point; the number is in brackets."
      },
      summary: "The x position of a hand point.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getY: {
      args: {
        LANDMARK: "The hand point; the number is in brackets."
      },
      summary: "The y position of a hand point.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getZ: {
      args: {
        LANDMARK: "The hand point; the number is in brackets."
      },
      summary: "How far a point is in front of or behind the wrist.",
      detail: "Good for comparing which finger is closer to the camera; it is not the real distance.",
      returns: "A number; smaller means closer to the camera."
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
      title: "Follow my finger",
      intro: "The sprite moves to the tip of your index finger.",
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
              num: "30"
            }
          }
        },
        {
          t: "forever",
          cat: "control",
          type: "c",
          body: [
            {
              t: "go to x: [X] y: [Y]",
              cat: "motion",
              args: {
                X: {
                  use: "getX",
                  args: {
                    LANDMARK: {
                      v: "index finger (9)",
                      menu: true
                    }
                  }
                },
                Y: {
                  use: "getY",
                  args: {
                    LANDMARK: {
                      v: "index finger (9)",
                      menu: true
                    }
                  }
                }
              }
            }
          ]
        }
      ],
      explain: "Add \"pen down\" from the Pen extension to draw in the air."
    },
    {
      title: "Pinch",
      intro: "Say \"Got it\" when the thumb and index tips meet.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          t: "forever",
          cat: "control",
          type: "c",
          body: [
            {
              t: "set [V] to [N]",
              cat: "data",
              args: {
                V: {
                  v: "dx",
                  menu: true
                },
                N: {
                  t: "[A] - [B]",
                  cat: "operators",
                  type: "reporter",
                  args: {
                    A: {
                      use: "getX",
                      args: {
                        LANDMARK: {
                          v: "thumb (5)",
                          menu: true
                        }
                      }
                    },
                    B: {
                      use: "getX",
                      args: {
                        LANDMARK: {
                          v: "index finger (9)",
                          menu: true
                        }
                      }
                    }
                  }
                }
              }
            },
            {
              t: "set [V] to [N]",
              cat: "data",
              args: {
                V: {
                  v: "dy",
                  menu: true
                },
                N: {
                  t: "[A] - [B]",
                  cat: "operators",
                  type: "reporter",
                  args: {
                    A: {
                      use: "getY",
                      args: {
                        LANDMARK: {
                          v: "thumb (5)",
                          menu: true
                        }
                      }
                    },
                    B: {
                      use: "getY",
                      args: {
                        LANDMARK: {
                          v: "index finger (9)",
                          menu: true
                        }
                      }
                    }
                  }
                }
              }
            },
            {
              t: "if [C] then",
              cat: "control",
              args: {
                C: {
                  t: "[A] < [B]",
                  cat: "operators",
                  type: "boolean",
                  args: {
                    A: {
                      t: "[A] + [B]",
                      cat: "operators",
                      type: "reporter",
                      args: {
                        A: {
                          t: "[A] * [B]",
                          cat: "operators",
                          type: "reporter",
                          args: {
                            A: {
                              t: "dx",
                              cat: "data",
                              type: "reporter"
                            },
                            B: {
                              t: "dx",
                              cat: "data",
                              type: "reporter"
                            }
                          }
                        },
                        B: {
                          t: "[A] * [B]",
                          cat: "operators",
                          type: "reporter",
                          args: {
                            A: {
                              t: "dy",
                              cat: "data",
                              type: "reporter"
                            },
                            B: {
                              t: "dy",
                              cat: "data",
                              type: "reporter"
                            }
                          }
                        }
                      }
                    },
                    B: {
                      num: "900"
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
                    M: "Got it!"
                  }
                }
              ],
              else: [
                {
                  t: "say [M]",
                  cat: "looks",
                  args: {
                    M: "Pinch your fingers"
                  }
                }
              ]
            }
          ]
        }
      ],
      explain: "The squared distance comes from the x and y differences. 900 means a distance of 30; a larger number triggers more easily."
    }
  ],
  faq: [
    {
      q: "Can it find two hands?",
      a: "No, only one hand at a time."
    },
    {
      q: "Finger positions are off?",
      a: "Face your palm to the camera, with a plain background and good light."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
