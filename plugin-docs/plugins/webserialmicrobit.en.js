/*
 * w_micro:bit extension: English descriptions.
 * Block text, menus and defaults come from plugins/webserialmicrobit.js (synced from the extension source).
 */
OSEP.addText('webserialmicrobit', 'en', {
  tagline: "Connect a micro:bit by USB cable, with no Bluetooth and no extra software.",
  tags: [
    "Hardware",
    "micro:bit",
    "Sensors"
  ],
  needs: [
    "micro:bit",
    "Chrome or Edge",
    "USB cable"
  ],
  overview: "With just a USB cable, Scratch can use the buttons, LEDs, accelerometer, temperature and pins of a micro:bit, plus LED strips, a DHT11 and displays.\n\n### How is it different from Microbit More?\n| | This extension | [Microbit More](#/p/microbitMore) |\n|---|---|---|\n| Connection | USB cable | Bluetooth (wireless) |\n| Install | Nothing | Scratch Link |\n| Extra parts | LED strips, DHT11, OLED, LCD | Pins, servos |\n\nBlocks starting with `v2_` only work on the **micro:bit V2** (the one with a speaker and microphone).\n\n### First time\n1. **Flash the firmware**: the board needs the OSEP firmware once. Follow the [flashing guide](https://sites.google.com/view/scratch-web-serial-api/%E7%A1%AC%E9%AB%94%E7%87%92%E9%8C%84/microbit/%E7%87%92%E9%8C%84%E9%9F%8C%E9%AB%94) (in Chinese)\n2. Connect the board with a USB data cable (some cables only charge)\n3. Open Scratch in **Chrome or Edge**, add the extension and pick the board in the window\n\n> ! Only one program can use the port at a time. If it will not connect, close the serial monitor of the Arduino IDE and any other Scratch tabs.",
  groups: [
    {
      name: "Connection and buttons"
    },
    {
      name: "LED display and motion"
    },
    {
      name: "Pins"
    },
    {
      name: "micro:bit V2 only"
    },
    {
      name: "Extra parts"
    }
  ],
  blocks: {
    w_content: {
      summary: "Choose the port and connect to the board.",
      detail: "The browser lists the ports. Pick the board (often called USB Serial, CH340 or CP210x) and press Connect.",
      tips: [
        "You are usually asked once when the extension loads. Use this block to reconnect after unplugging."
      ]
    },
    isButtonPressed: {
      args: {
        BTN: "A, B, both together, or any."
      },
      summary: "Whether a micro:bit button is held down.",
      returns: "`true` or `false`."
    },
    displaySymbol: {
      args: {
        MATRIX: "Click the squares to draw; lit ones are 1."
      },
      summary: "Shows your own pattern on the 5×5 LEDs.",
      tips: [
        "You can also drop in [[displayTextAry]] to show a ready-made picture."
      ]
    },
    displaydrawPixel: {
      args: {
        X: "Column, 0 (left) to 4 (right).",
        Y: "Row, 0 (top) to 4 (bottom).",
        ONOFF: "1 is on, 0 is off."
      },
      summary: "Turns one LED on or off."
    },
    displayTextAry: {
      args: {
        TEXT: "The picture name."
      },
      summary: "Data of a ready-made picture: smile, sad, all on, yes, no.",
      returns: "Picture data to use in [[displaySymbol]] or [[displayText]]."
    },
    displayText: {
      args: {
        TEXT: "The text."
      },
      summary: "Scrolls text across the LEDs.",
      tips: [
        "Up to 19 letters or digits."
      ]
    },
    displayLine: {
      args: {
        BX: "Start x, 0–4.",
        BY: "Start y, 0–4.",
        EX: "End x, 0–4.",
        EY: "End y, 0–4."
      },
      summary: "Lights a line between two points."
    },
    displayClear: {
      summary: "Turns off all the LEDs."
    },
    isTilted: {
      args: {
        DIRECTION: "Front, back, left, right or any."
      },
      summary: "Whether the micro:bit is tilted in a direction.",
      returns: "`true` or `false`."
    },
    getTiltAngle: {
      args: {
        DIRECTION: "Front, back, left or right."
      },
      summary: "How far it is tilted in a direction.",
      returns: "A number, about 0–90; 0 when flat."
    },
    mma8653_read: {
      args: {
        XYZ: "The direction."
      },
      summary: "The accelerometer value along x, y or z.",
      detail: "Lying flat, z has the largest value because of gravity.",
      returns: "A number."
    },
    mag3110_read: {
      args: {
        XYZ: "The direction."
      },
      summary: "The magnetometer value along x, y or z.",
      detail: "Bring a magnet close and the value changes.",
      returns: "A number."
    },
    analog_read: {
      args: {
        PIN: "The pin; use 0, 1 or 2."
      },
      summary: "Reads an analog pin.",
      returns: "A number from 0 to 1023.",
      tips: [
        "Only pins 0, 1 and 2 can be read."
      ]
    },
    digital_read: {
      args: {
        PIN: "The pin; use 0, 1 or 2."
      },
      summary: "Reads a digital pin.",
      returns: "1 or 0.",
      tips: [
        "Only pins 0, 1 and 2 can be read."
      ]
    },
    analog_write: {
      args: {
        PIN: "The pin.",
        VALUE: "Strength, 0–255."
      },
      summary: "Outputs different strengths with PWM, for example to dim an LED."
    },
    digital_write: {
      args: {
        PIN: "The pin.",
        VALUE: "1 is high, 0 is low."
      },
      summary: "Sets a pin high or low."
    },
    light_read: {
      summary: "How bright the surroundings are.",
      detail: "Only works on a micro:bit V2.",
      returns: "A number; larger is brighter."
    },
    temp_read: {
      summary: "The temperature of the micro:bit chip.",
      detail: "Only works on a micro:bit V2.",
      returns: "A number in °C.",
      tips: [
        "It reads a little above room temperature."
      ]
    },
    tone_on: {
      args: {
        FREQ: "A note number, not a frequency: 60 is middle C (about 262 Hz), 62 is D, 64 is E; add 12 for one octave higher.",
        DURATION: "Length of the sound; 1000 ms is 1 second."
      },
      summary: "Plays a note on the micro:bit speaker.",
      detail: "Only works on a micro:bit V2."
    },
    radio_read: {
      summary: "The latest radio message.",
      detail: "Only works on a micro:bit V2.",
      returns: "Text."
    },
    radio_groupid: {
      args: {
        TEXT: "The group number, 0–255."
      },
      summary: "Sets the radio group.",
      detail: "Only works on a micro:bit V2.",
      tips: [
        "Only micro:bits in the same group receive each other's messages."
      ]
    },
    radio_send: {
      args: {
        TEXT: "The text to send."
      },
      summary: "Sends text by radio.",
      detail: "Only works on a micro:bit V2."
    },
    servo_value: {
      args: {
        PIN: "The pin, 0, 1 or 2.",
        VALUE: "The angle, 0–180."
      },
      summary: "Turns a servo motor to an angle.",
      detail: "Only works on a micro:bit V2."
    },
    isg248: {
      args: {
        GXXX: "The range: 2G, 4G or 8G; larger suits stronger movement."
      },
      summary: "The acceleration measured when the micro:bit is moved or shaken.",
      detail: "Only works on a micro:bit V2.",
      returns: "A number.",
      tips: [
        "Compare the value at rest and while shaking, then choose a threshold."
      ]
    },
    FirmwareVersion: {
      summary: "The version of the firmware on the board.",
      detail: "Handy for checking that the connection and the firmware are right.",
      returns: "Text."
    },
    ws2812_write: {
      args: {
        PIN: "The pin connected to DIN on the strip.",
        NUM: "Which LED; you can enter several at once.",
        RED: "Red brightness, 0–255.",
        GREEN: "Green brightness, 0–255.",
        BLUE: "Blue brightness, 0–255."
      },
      summary: "Lights certain LEDs on a WS2812 strip right away.",
      detail: "Digits choose the LEDs: 1–9, then a, b, c for the 10th to 12th. `135` lights LEDs 1, 3 and 5, and `*` lights them all. Up to 12 LEDs."
    },
    dht11_read: {
      args: {
        PIN: "The pin connected to the DHT11 data pin."
      },
      summary: "Takes one reading from a DHT11 sensor.",
      tips: [
        "The result is in [[dht11_data]]; wait at least 2 seconds between readings."
      ]
    },
    dht11_data: {
      args: {
        TH: "Temperature or humidity."
      },
      summary: "The last temperature or humidity from the DHT11.",
      returns: "A number."
    },
    oled_show: {
      args: {
        VALUE: "The text.",
        ROWX: "Horizontal position, 0–120.",
        ROWY: "Vertical position, 0–60; start at 13 so the text is not cut off."
      },
      summary: "Shows text at a position on the OLED display.",
      tips: [
        "Letters and digits only, up to 32 characters."
      ]
    },
    ws2812_set_clear: {
      summary: "Clears the colors set so far so you can start over.",
      detail: "To set many LEDs at once: clear, set the pin, set the color of each LED, then show."
    },
    ws2812_set_pin: {
      args: {
        PIN: "The pin connected to DIN on the strip."
      },
      summary: "Sets which pin the strip is connected to."
    },
    ws2812_set_num: {
      args: {
        NUM: "Which LED.",
        RGB: "The color.",
        VALUE: "Brightness, 1–85 (28 at most for orange). High values are dazzling, so start small."
      },
      summary: "Sets the color of one LED without lighting it yet.",
      tips: [
        "They light together when you run [[ws2812_show]]."
      ]
    },
    ws2812_show: {
      summary: "Shows all the colors you have set."
    },
    lcd_show: {
      args: {
        VALUE: "The text, up to 16 characters.",
        ROW: "0 is the top row, 1 the bottom row."
      },
      summary: "Shows text on an I2C character display (LCD 1602).",
      detail: "For 16 × 2 displays at I2C address 0x27.",
      tips: [
        "Only letters, digits and symbols work; Chinese turns into garbage. If nothing shows, adjust the contrast knob on the back."
      ]
    }
  },
  examples: [
    {
      title: "Button faces",
      intro: "A shows a smile and B a sad face.",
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
                  use: "isButtonPressed",
                  args: {
                    BTN: {
                      v: "A",
                      menu: true
                    }
                  }
                }
              },
              type: "c",
              body: [
                {
                  use: "displaySymbol",
                  args: {
                    MATRIX: {
                      use: "displayTextAry",
                      args: {
                        TEXT: {
                          v: "smile",
                          menu: true
                        }
                      }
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
                  use: "isButtonPressed",
                  args: {
                    BTN: {
                      v: "B",
                      menu: true
                    }
                  }
                }
              },
              type: "c",
              body: [
                {
                  use: "displaySymbol",
                  args: {
                    MATRIX: {
                      use: "displayTextAry",
                      args: {
                        TEXT: {
                          v: "sad",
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
      explain: "Two separate checks let both buttons respond."
    },
    {
      title: "Tilt control",
      intro: "Tilt the micro:bit left or right to move the sprite.",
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
                  t: "[A] * [B]",
                  cat: "operators",
                  type: "reporter",
                  args: {
                    A: {
                      t: "[A] - [B]",
                      cat: "operators",
                      type: "reporter",
                      args: {
                        A: {
                          use: "getTiltAngle",
                          args: {
                            DIRECTION: {
                              v: "right",
                              menu: true
                            }
                          }
                        },
                        B: {
                          use: "getTiltAngle",
                          args: {
                            DIRECTION: {
                              v: "left",
                              menu: true
                            }
                          }
                        }
                      }
                    },
                    B: {
                      num: "2"
                    }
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
      explain: "Right minus left is positive when tilted right and negative when tilted left. Multiplying by 2 moves the sprite further."
    },
    {
      title: "Play do, re, mi",
      intro: "Play three notes on a buzzer.",
      script: [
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
          use: "tone_on",
          args: {
            FREQ: "60",
            DURATION: "300"
          }
        },
        {
          t: "wait [S] seconds",
          cat: "control",
          args: {
            S: {
              num: "0.35"
            }
          }
        },
        {
          use: "tone_on",
          args: {
            FREQ: "62",
            DURATION: "300"
          }
        },
        {
          t: "wait [S] seconds",
          cat: "control",
          args: {
            S: {
              num: "0.35"
            }
          }
        },
        {
          use: "tone_on",
          args: {
            FREQ: "64",
            DURATION: "300"
          }
        },
        {
          t: "wait [S] seconds",
          cat: "control",
          args: {
            S: {
              num: "0.35"
            }
          }
        }
      ],
      explain: "60, 62 and 64 are do, re and mi. Wait slightly longer than each note so they do not overlap."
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
    },
    {
      q: "I used the official Scratch micro:bit extension. Can I use this right away?",
      a: "The firmware is different. Flash the OSEP .hex file by dragging it onto the MICROBIT drive."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
