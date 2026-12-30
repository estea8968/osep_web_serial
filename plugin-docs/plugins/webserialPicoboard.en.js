/*
 * Picoboard extension: English descriptions.
 * Block text, menus and defaults come from plugins/webserialPicoboard.js (synced from the extension source).
 */
OSEP.addText('webserialPicoboard', 'en', {
  tagline: "Connect a PicoBoard by USB and use its slider, light sensor, sound sensor and button.",
  tags: [
    "Hardware",
    "PicoBoard",
    "Sensors"
  ],
  needs: [
    "PicoBoard",
    "Chrome or Edge",
    "USB cable"
  ],
  overview: "The PicoBoard is a sensor board from the early days of Scratch. Its slider, light sensor, sound sensor and button are built in, so **no wiring** is needed. Sockets A to D take other resistive sensors with alligator clips.\n\nYou can also build a compatible board from an Arduino with sensors by flashing the picoboard firmware.\n\n### First time\n1. **Flash the firmware**: the board needs the OSEP firmware once. Follow the [flashing guide](https://sites.google.com/view/scratch-web-serial-api/%E7%A1%AC%E9%AB%94%E7%87%92%E9%8C%84/picoboard) (in Chinese)\n2. Connect the board with a USB data cable (some cables only charge)\n3. Open Scratch in **Chrome or Edge**, add the extension and pick the board in the window\n\n> ! Only one program can use the port at a time. If it will not connect, close the serial monitor of the Arduino IDE and any other Scratch tabs.",
  groups: [
    {
      name: "Sensors"
    }
  ],
  blocks: {
    connect: {
      summary: "Choose the port and connect to the board.",
      detail: "The browser lists the ports. Pick the board (often called USB Serial, CH340 or CP210x) and press Connect.",
      tips: [
        "You are usually asked once when the extension loads. Use this block to reconnect after unplugging."
      ]
    },
    current_sensor_value: {
      args: {
        SENSOR: "The sensor; A to D are the sockets."
      },
      summary: "Reads one sensor.",
      returns: "A number from 0 to 1023."
    },
    range_convert: {
      args: {
        SENSOR: "The sensor.",
        RANGE1: "Start of the new range.",
        RANGE2: "End of the new range."
      },
      summary: "Reads a sensor, rescaled to the range you want.",
      detail: "Rescale to -240 to 240 to use it directly as an x position.",
      returns: "A number."
    },
    is_button_pressed: {
      summary: "Whether the button on the board is held down.",
      returns: "`true` or `false`."
    }
  },
  examples: [
    {
      title: "Slider control",
      intro: "Push the slider to move the sprite.",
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
              t: "go to x: [X] y: [Y]",
              cat: "motion",
              args: {
                X: {
                  use: "range_convert",
                  args: {
                    SENSOR: {
                      v: "Slider",
                      menu: true
                    },
                    RANGE1: "-240",
                    RANGE2: "240"
                  }
                },
                Y: {
                  num: "0"
                }
              }
            }
          ]
        }
      ],
      explain: "The rescaled value goes straight into \"go to\"."
    },
    {
      title: "Night light",
      intro: "Cover the light sensor and the sprite says it is dark.",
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
              t: "if [C] then",
              cat: "control",
              args: {
                C: {
                  t: "[A] < [B]",
                  cat: "operators",
                  type: "boolean",
                  args: {
                    A: {
                      use: "current_sensor_value",
                      args: {
                        SENSOR: {
                          v: "Light",
                          menu: true
                        }
                      }
                    },
                    B: {
                      num: "200"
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
                    M: "It is dark. Lights on!"
                  }
                }
              ],
              else: [
                {
                  t: "say [M]",
                  cat: "looks",
                  args: {
                    M: "So bright"
                  }
                }
              ]
            }
          ]
        }
      ],
      explain: "Check the values with and without your hand first, then adjust the 200."
    }
  ],
  faq: [
    {
      q: "The board is not in the list?",
      a: "Try a USB cable that carries data, then check the driver; many boards use a CH340 or CP210x chip that needs one."
    },
    {
      q: "It connects but the blocks do nothing?",
      a: "The OSEP firmware is probably missing or meant for another board. Flash it again and press the reset button."
    },
    {
      q: "Does it work on phones or tablets?",
      a: "No. Web Serial needs Chrome or Edge on a computer."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
