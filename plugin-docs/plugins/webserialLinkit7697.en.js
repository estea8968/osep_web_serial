/*
 * Webserial Linkit7697 extension: English descriptions.
 * Block text, menus and defaults come from plugins/webserialLinkit7697.js (synced from the extension source).
 */
OSEP.addText('webserialLinkit7697', 'en', {
  tagline: "Connect a LinkIt 7697 by USB to read temperature and distance sensors and control motors and displays.",
  tags: [
    "Hardware",
    "LinkIt 7697",
    "Sensors"
  ],
  needs: [
    "LinkIt 7697 board",
    "Chrome or Edge",
    "USB cable"
  ],
  overview: "The LinkIt 7697 by MediaTek is common in Taiwanese schools and has Wi-Fi and Bluetooth. Its analog inputs are finer than an Arduino's (0–4095).\n\n### First time\n1. **Flash the firmware**: the board needs the OSEP firmware once. Follow the [flashing guide](https://sites.google.com/view/scratch-web-serial-api/%E7%A1%AC%E9%AB%94%E7%87%92%E9%8C%84) (in Chinese)\n2. Connect the board with a USB data cable (some cables only charge)\n3. Open Scratch in **Chrome or Edge**, add the extension and pick the board in the window\n\n> ! Only one program can use the port at a time. If it will not connect, close the serial monitor of the Arduino IDE and any other Scratch tabs.\n\n> LinkIt 7697 pins work at **3.3 V**; do not connect 5 V signals.",
  groups: [
    {
      name: "Connection, pins and display"
    },
    {
      name: "Sensors and firmware"
    }
  ],
  blocks: {
    content_port: {
      summary: "Choose the port and connect to the board.",
      detail: "The browser lists the ports. Pick the board (often called USB Serial, CH340 or CP210x) and press Connect.",
      tips: [
        "You are usually asked once when the extension loads. Use this block to reconnect after unplugging."
      ]
    },
    analog_read: {
      args: {
        PIN: "The pin."
      },
      summary: "Reads the value of an analog pin.",
      detail: "Gives a number from 0 to 4095; a higher voltage gives a larger number.",
      returns: "A number."
    },
    digital_read: {
      args: {
        PIN: "The pin."
      },
      summary: "Reads whether a digital pin is high or low.",
      detail: "Use it for buttons, switches, infrared or motion sensors.",
      returns: "1 (high) or 0 (low)."
    },
    digitalWrite: {
      args: {
        PIN: "The pin.",
        ON_OFF: "1 is high (on), 0 is low (off)."
      },
      summary: "Sets a pin high or low, for example to light an LED."
    },
    pwm_write: {
      args: {
        PIN: "The pin.",
        VALUE: "Strength, 0–255."
      },
      summary: "Outputs different strengths with PWM, to dim an LED or change a motor's speed.",
      tips: [
        "The range is 0–255, not a percentage, even though the English block shows \"%\". 128 is about half."
      ]
    },
    tone_on: {
      args: {
        PIN: "The pin.",
        FREQ: "A note number, not a frequency: 60 is middle C (about 262 Hz), 62 is D, 64 is E; add 12 for one octave higher.",
        DURATION: "Length of the sound; 1000 ms is 1 second."
      },
      summary: "Plays a note on a passive buzzer.",
      detail: "Use a passive buzzer; an active one only makes one fixed sound."
    },
    servo: {
      args: {
        PIN: "The pin.",
        ANGLE: "The angle, 0–180."
      },
      summary: "Turns a servo motor to an angle.",
      detail: "Works with 180-degree servos such as the SG90.",
      tips: [
        "If the motor shakes or the board resets, it needs more power; use an external supply and connect the grounds."
      ]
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
    },
    lcd_clear: {
      summary: "Clears the text on the display."
    },
    conver_num: {
      args: {
        VALUE: "The number to rescale.",
        F_BEGIN: "Start of the original range; use 0.",
        F_END: "End of the original range.",
        T_BEGIN: "Start of the new range.",
        T_END: "End of the new range."
      },
      summary: "Rescales a number from one range to another.",
      detail: "For example, 0–1023 into 0–100: 512 becomes 50.",
      returns: "A whole number.",
      tips: [
        "The original range must start at 0 for the result to be right."
      ]
    },
    dht11_read: {
      args: {
        PIN: "The pin connected to the DHT11 data pin.",
        TH: "Temperature or humidity."
      },
      summary: "Reads temperature or humidity from the DHT11.",
      detail: "Temperature is in °C and humidity in %.",
      returns: "A number.",
      tips: [
        "The sensor is slow; wait at least 2 seconds between readings."
      ]
    },
    ntc_read: {
      args: {
        PIN: "The pin.",
        OM: "Resistance of the thermistor in Ω, from its specifications.",
        TYPE: "How the thermistor is wired; switch it if the temperature moves the wrong way.",
        VOLTE: "The circuit voltage; use 3.3 on the LinkIt 7697."
      },
      summary: "Measures temperature with an NTC thermistor.",
      detail: "Put the thermistor in series with a fixed resistor and connect the middle to the analog pin.",
      returns: "A number in °C."
    },
    sonar_read: {
      args: {
        TRIGGER_PIN: "The pin connected to Trig.",
        ECHO_PIN: "The pin connected to Echo."
      },
      summary: "Measures distance with an HC-SR04 ultrasonic sensor.",
      detail: "It works from about 2 to 400 cm.",
      returns: "A number in centimeters."
    },
    firmwareversion: {
      summary: "The version of the firmware on the board.",
      detail: "Handy for checking that the connection and the firmware are right.",
      returns: "Text."
    }
  },
  examples: [
    {
      title: "Blink an LED",
      intro: "Blink an LED once a second.",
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
              use: "digitalWrite",
              args: {
                PIN: {
                  v: "13",
                  menu: true
                },
                ON_OFF: {
                  v: "1",
                  menu: true
                }
              }
            },
            {
              t: "wait [S] seconds",
              cat: "control",
              args: {
                S: {
                  num: "0.5"
                }
              }
            },
            {
              use: "digitalWrite",
              args: {
                PIN: {
                  v: "13",
                  menu: true
                },
                ON_OFF: {
                  v: "0",
                  menu: true
                }
              }
            },
            {
              t: "wait [S] seconds",
              cat: "control",
              args: {
                S: {
                  num: "0.5"
                }
              }
            }
          ]
        }
      ],
      explain: "Connect the long leg to the pin and the short leg through a 220 Ω resistor to GND. Change the wait to blink faster or slower."
    },
    {
      title: "Knob control",
      intro: "Turn a potentiometer to move the sprite.",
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
                  t: "[A] - [B]",
                  cat: "operators",
                  type: "reporter",
                  args: {
                    A: {
                      t: "[A] * [B]",
                      cat: "operators",
                      type: "reporter",
                      args: {
                        A: {
                          use: "analog_read",
                          args: {
                            PIN: {
                              v: "A0",
                              menu: true
                            }
                          }
                        },
                        B: {
                          num: "0.117"
                        }
                      }
                    },
                    B: {
                      num: "240"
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
      explain: "The reading is 0–4095. Multiplying and subtracting 240 turns it into -240 to 240 on the stage."
    },
    {
      title: "Temperature alarm",
      intro: "Measure with a DHT11 and warn when it is hot.",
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
                  v: "temperature",
                  menu: true
                },
                N: {
                  use: "dht11_read",
                  args: {
                    PIN: {
                      v: "A0",
                      menu: true
                    },
                    TH: {
                      v: "temperature",
                      menu: true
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
                  t: "[A] > [B]",
                  cat: "operators",
                  type: "boolean",
                  args: {
                    A: {
                      t: "temperature",
                      cat: "data",
                      type: "reporter"
                    },
                    B: {
                      num: "30"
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
                    M: "Hot! Turn on the fan"
                  }
                }
              ],
              else: [
                {
                  t: "say [M]",
                  cat: "looks",
                  args: {
                    M: {
                      t: "join [A] [B]",
                      cat: "operators",
                      args: {
                        A: {
                          t: "temperature",
                          cat: "data",
                          type: "reporter"
                        },
                        B: "°C"
                      },
                      type: "reporter"
                    }
                  }
                }
              ]
            },
            {
              t: "wait [S] seconds",
              cat: "control",
              args: {
                S: {
                  num: "3"
                }
              }
            }
          ]
        }
      ],
      explain: "Replace the speech with a digital output to switch on a real fan module."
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
