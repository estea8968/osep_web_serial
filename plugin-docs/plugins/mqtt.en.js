/*
 * MQTT extension: English descriptions.
 * Block text, menus and defaults come from plugins/mqtt.js (synced from the extension source).
 */
OSEP.addText('mqtt', 'en', {
  tagline: "Send live messages between computers, phones and boards with MQTT.",
  tags: [
    "IoT",
    "Network",
    "Messaging"
  ],
  needs: [
    "Internet"
  ],
  overview: "**MQTT** is a messaging system widely used in the Internet of Things. Think of a group chat:\n\n- **Broker**: the server that passes messages on\n- **Topic**: the name of the group, e.g. `osep/classroom1`\n- **Publish**: send a message to a topic\n- **Subscribe**: receive the messages of a topic\n\nTwo computers on the same broker using the same topic can talk to each other, and to boards such as the ESP32.\n\n### Steps\n1. Connect with [[connect_mqtt]] and wait until [[mqtt_msg]] shows that you are connected\n2. Subscribe with [[subscribe_topic]]\n3. Send with [[publish_topic]]; [[mqtt_msg]] holds the latest message\n\n> ! The default broker.emqx.io is a public test server, so **anyone can read your messages**. Never send personal data, and choose an unusual topic name that nobody else uses.",
  groups: [
    {
      name: "Connect, send and receive"
    }
  ],
  blocks: {
    connect_mqtt: {
      args: {
        URL: "Broker address starting with wss://.",
        USR: "Username. If there is none, leave one space; do not empty it.",
        PWS: "Password. Leave one space if there is none."
      },
      summary: "Connects to an MQTT broker.",
      detail: "Public test brokers need no username or password; leave the single space as it is.",
      tips: [
        "Browsers can only use WebSocket, so the address must start with wss://. Connecting takes a moment; wait 2–3 seconds before the next step."
      ]
    },
    connect_off: {
      summary: "Closes the connection."
    },
    subscribe_topic: {
      args: {
        TOPIC: "The topic name; upper and lower case matter."
      },
      summary: "Starts receiving the messages of a topic.",
      tips: [
        "Connect first, or a message pops up."
      ]
    },
    publish_topic: {
      args: {
        TOPIC: "The topic name.",
        PUBLISH: "The message to send."
      },
      summary: "Sends a message to a topic.",
      tips: [
        "Your own message also appears in your [[mqtt_msg]]."
      ]
    },
    mqtt_msg: {
      summary: "The latest message.",
      detail: "It also shows the connection status when you connect or disconnect.",
      returns: "Text."
    },
    mqtt_tpc: {
      summary: "Which topic the latest message came from.",
      returns: "Text.",
      tips: [
        "Useful when you subscribe to several topics."
      ]
    }
  },
  examples: [
    {
      title: "Chat between two computers",
      intro: "Open this project on two computers to send messages to each other.",
      script: [
        [
          {
            t: "when 🏁 clicked",
            cat: "events",
            type: "hat"
          },
          {
            use: "connect_mqtt",
            args: {
              URL: "wss://broker.emqx.io:8084/mqtt",
              USR: " ",
              PWS: " "
            }
          },
          {
            t: "wait [S] seconds",
            cat: "control",
            args: {
              S: {
                num: "3"
              }
            }
          },
          {
            use: "subscribe_topic",
            args: {
              TOPIC: "osep/chat-5281"
            }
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
                    use: "mqtt_msg"
                  }
                }
              }
            ]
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
            t: "ask [Q] and wait",
            cat: "sensing",
            args: {
              Q: "What do you want to say?"
            }
          },
          {
            use: "publish_topic",
            args: {
              TOPIC: "osep/chat-5281",
              PUBLISH: {
                t: "answer",
                cat: "sensing",
                type: "reporter"
              }
            }
          }
        ]
      ],
      explain: "Press space to type. Change the number in the topic to your own, the same on both computers."
    },
    {
      title: "Remote-control a sprite",
      intro: "Press arrow keys on one computer to move the sprite on another.",
      script: [
        [
          {
            t: "when 🏁 clicked",
            cat: "events",
            type: "hat"
          },
          {
            use: "connect_mqtt",
            args: {
              URL: "wss://broker.emqx.io:8084/mqtt",
              USR: " ",
              PWS: " "
            }
          },
          {
            t: "wait [S] seconds",
            cat: "control",
            args: {
              S: {
                num: "3"
              }
            }
          },
          {
            use: "subscribe_topic",
            args: {
              TOPIC: "osep/move-5281"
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
                        use: "mqtt_msg"
                      },
                      B: "right"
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
                        use: "mqtt_msg"
                      },
                      B: "left"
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
              }
            ]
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
            use: "publish_topic",
            args: {
              TOPIC: "osep/move-5281",
              PUBLISH: "right"
            }
          }
        ],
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
            use: "publish_topic",
            args: {
              TOPIC: "osep/move-5281",
              PUBLISH: "left"
            }
          }
        ]
      ],
      explain: "\"right\" moves the sprite right and \"left\" moves it left. Let an ESP32 send the messages and it becomes an IoT project."
    }
  ],
  faq: [
    {
      q: "A message says \"not connect!\"?",
      a: "You subscribed or published before connecting. Add \"wait 3 seconds\" after the connect block."
    },
    {
      q: "Why does nothing happen when the same message arrives twice?",
      a: "The content did not change, so [[mqtt_msg]] looks the same. Add a number or the time to each message."
    },
    {
      q: "Strange messages arrive?",
      a: "Someone else uses the same topic on the public broker. Choose a more unusual name."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
