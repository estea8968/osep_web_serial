/*
 * Posenet2Scratch extension: English descriptions.
 * Block text, menus and defaults come from plugins/posenet2scratch.js (synced from the extension source).
 */
OSEP.addText('posenet2scratch', 'en', {
  tagline: "Find 17 body points with the camera and build motion games.",
  tags: [
    "Vision",
    "Pose",
    "Camera",
    "Motion"
  ],
  needs: [
    "Camera",
    "Internet"
  ],
  overview: "The PoseNet model finds where 17 body points such as the nose, shoulders, wrists and knees are on the stage, for up to 10 people. Sprites can follow a hand, or react when an arm is raised.\n\n### How to use it\n- One person: use blocks like [[getRightWristX]]\n- Several people: choose the person and the point with [[getX]] and [[getY]]\n\nPositions are already stage coordinates (x about -240 to 240, y about -180 to 180), so they fit straight into \"go to\".\n\n**Stand back** so your body is in view; points that cannot be seen jump around.\n\n> The camera turns on as soon as the extension loads. Recognition runs in your own browser and the video is not uploaded. The model is downloaded the first time, so please wait a moment.",
  groups: [
    {
      name: "Body positions"
    }
  ],
  blocks: {
    getX: {
      args: {
        PERSON_NUMBER: "Which person.",
        PART: "The body point."
      },
      summary: "The x position of a body point of a person.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getY: {
      args: {
        PERSON_NUMBER: "Which person.",
        PART: "The body point."
      },
      summary: "The y position of a body point of a person.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getPeopleCount: {
      summary: "How many people are in view.",
      returns: "A number."
    },
    getNoseX: {
      summary: "The x position of the first person's nose.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getNoseY: {
      summary: "The y position of the first person's nose.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftEyeX: {
      summary: "The x position of the first person's left eye.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftEyeY: {
      summary: "The y position of the first person's left eye.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightEyeX: {
      summary: "The x position of the first person's right eye.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightEyeY: {
      summary: "The y position of the first person's right eye.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftEarX: {
      summary: "The x position of the first person's left ear.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftEarY: {
      summary: "The y position of the first person's left ear.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightEarX: {
      summary: "The x position of the first person's right ear.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightEarY: {
      summary: "The y position of the first person's right ear.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftShoulderX: {
      summary: "The x position of the first person's left shoulder.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftShoulderY: {
      summary: "The y position of the first person's left shoulder.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightShoulderX: {
      summary: "The x position of the first person's right shoulder.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightShoulderY: {
      summary: "The y position of the first person's right shoulder.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftElbowX: {
      summary: "The x position of the first person's left elbow.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftElbowY: {
      summary: "The y position of the first person's left elbow.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightElbowX: {
      summary: "The x position of the first person's right elbow.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightElbowY: {
      summary: "The y position of the first person's right elbow.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftWristX: {
      summary: "The x position of the first person's left wrist.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftWristY: {
      summary: "The y position of the first person's left wrist.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightWristX: {
      summary: "The x position of the first person's right wrist.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightWristY: {
      summary: "The y position of the first person's right wrist.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftHipX: {
      summary: "The x position of the first person's left hip.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftHipY: {
      summary: "The y position of the first person's left hip.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightHipX: {
      summary: "The x position of the first person's right hip.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightHipY: {
      summary: "The y position of the first person's right hip.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftKneeX: {
      summary: "The x position of the first person's left knee.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftKneeY: {
      summary: "The y position of the first person's left knee.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightKneeX: {
      summary: "The x position of the first person's right knee.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightKneeY: {
      summary: "The y position of the first person's right knee.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftAnkleX: {
      summary: "The x position of the first person's left ankle.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getLeftAnkleY: {
      summary: "The y position of the first person's left ankle.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightAnkleX: {
      summary: "The x position of the first person's right ankle.",
      returns: "A number in stage coordinates; empty if not found."
    },
    getRightAnkleY: {
      summary: "The y position of the first person's right ankle.",
      returns: "A number in stage coordinates; empty if not found."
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
    }
  },
  examples: [
    {
      title: "Follow my hand",
      intro: "The sprite keeps moving to your right wrist.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "videoToggle",
          args: {
            VIDEO_STATE: {
              v: "on",
              menu: true
            }
          }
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
                  use: "getRightWristX"
                },
                Y: {
                  use: "getRightWristY"
                }
              }
            }
          ]
        }
      ],
      explain: "Use a balloon or butterfly sprite and score points when it touches others to make a motion game."
    },
    {
      title: "Raise your hand",
      intro: "A wrist above the nose counts as a raised hand.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "videoToggle",
          args: {
            VIDEO_STATE: {
              v: "on",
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
                  t: "[A] > [B]",
                  cat: "operators",
                  type: "boolean",
                  args: {
                    A: {
                      use: "getRightWristY"
                    },
                    B: {
                      use: "getNoseY"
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
                    M: "Yes, please!"
                  }
                }
              ],
              else: [
                {
                  t: "say [M]",
                  cat: "looks",
                  args: {
                    M: "Raise your hand to ask"
                  }
                }
              ]
            }
          ]
        }
      ],
      explain: "Comparing two y positions detects a pose. Try changing it to \"both hands up\"."
    }
  ],
  faq: [
    {
      q: "The position is empty?",
      a: "The model is still loading or nobody is in view. Wait a few seconds and step back."
    },
    {
      q: "The sprite moves the opposite way?",
      a: "Try setting the video to flipped."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
