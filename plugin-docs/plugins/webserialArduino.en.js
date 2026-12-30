/*
 * Webserial Arduino extension: English descriptions.
 * Block text, menus and defaults come from plugins/webserialArduino.js (synced from the extension source).
 */
OSEP.addText('webserialArduino', 'en', {
  tagline: "Connect an Arduino by USB to read sensors and control LEDs, motors, displays and LED strips live.",
  tags: [
    "Hardware",
    "Arduino",
    "Sensors"
  ],
  needs: [
    "Arduino board",
    "Chrome or Edge",
    "USB cable"
  ],
  overview: "Scratch talks to an Arduino (Uno, Nano or Mega) live over USB, reading sensors and controlling parts so sprites can interact with the real world.\n\nThe board must **stay connected** while the project runs. To let an Arduino Uno work on its own after unplugging, see the [Arduino Uno extension](#/p/arduinoUno).\n\n### First time\n1. **Flash the firmware**: the board needs the OSEP firmware once. Follow the [flashing guide](https://sites.google.com/view/scratch-web-serial-api/%E7%A1%AC%E9%AB%94%E7%87%92%E9%8C%84/arduino) (in Chinese)\n2. Connect the board with a USB data cable (some cables only charge)\n3. Open Scratch in **Chrome or Edge**, add the extension and pick the board in the window\n\n> ! Only one program can use the port at a time. If it will not connect, close the serial monitor of the Arduino IDE and any other Scratch tabs.",
  groups: [
    {
      name: "Connection, pins and display"
    },
    {
      name: "Sensors"
    },
    {
      name: "LED strip (WS2812): set, then show",
      intro: "Use this group to update many LEDs at once."
    },
    {
      name: "LED matrix (MAX7219)"
    },
    {
      name: "Firmware"
    }
  ],
  blocks: {
    iscontent: {
      summary: "Whether the board is connected.",
      returns: "Text showing the connection status."
    },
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
      detail: "Gives a number from 0 to 1023; a higher voltage gives a larger number.",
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
    dht11_set: {
      args: {
        PIN: "The pin connected to the DHT11 data pin."
      },
      summary: "Sets which pin the DHT11 sensor uses.",
      tips: [
        "Run this before [[dht11_read]]."
      ]
    },
    dht11_read: {
      args: {
        TH: "Temperature or humidity."
      },
      summary: "Reads temperature or humidity from the DHT11.",
      detail: "Temperature is in °C and humidity in %.",
      returns: "A number.",
      tips: [
        "The sensor is slow; wait at least 2 seconds between readings."
      ]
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
    pms_read: {
      summary: "Takes one reading from the PMS5003 air quality sensor.",
      tips: [
        "The sensor's TX must go to pin 2. Wait about 30 seconds after power-up for steady values."
      ]
    },
    pms_value: {
      args: {
        PMS: "Which value; PM2.5 is fine particles."
      },
      summary: "A value from the last PMS5003 reading.",
      returns: "A number; PM values are in μg/m³.",
      tips: [
        "Run [[pms_read]] first. Temperature and humidity need a model such as the PMS5003T."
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
        VALUE: "Brightness, 1–9."
      },
      summary: "Sets the color of one LED without lighting it yet.",
      tips: [
        "They light together when you run [[ws2812_show]]."
      ]
    },
    ws2812_show: {
      summary: "Shows all the colors you have set."
    },
    max7219_set: {
      args: {
        DATA_PIN: "The pin connected to DIN.",
        CS_PIN: "The pin connected to CS.",
        CLK_PIN: "The pin connected to CLK."
      },
      summary: "Sets the pins and number of LED matrices (MAX7219).",
      tips: [
        "Run this once before controlling single LEDs."
      ]
    },
    max7219_show: {
      args: {
        TEXT: "16 hexadecimal digits, or a pattern name."
      },
      summary: "Shows a pattern on the 8×8 LED matrix.",
      detail: "Enter 16 hexadecimal digits (2 per row), or one of the built-in names: o, x, up, down, left, right, hart (a heart), smile, sad."
    },
    max7219_matrix: {
      args: {
        VALUE: "64 digits of 0 and 1; 1 is on."
      },
      summary: "Draw an 8×8 pattern by clicking and show it on the matrix."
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
      intro: "No wiring needed: pin 13 has an LED on the board.",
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
                          num: "0.469"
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
      explain: "The reading is 0–1023. Multiplying and subtracting 240 turns it into -240 to 240 on the stage."
    },
    {
      title: "Parking sensor",
      intro: "Warn when something is closer than 20 cm.",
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
                  v: "distance",
                  menu: true
                },
                N: {
                  use: "sonar_read",
                  args: {
                    ECHO_PIN: {
                      v: "11",
                      menu: true
                    },
                    TRIGGER_PIN: {
                      v: "12",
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
                  t: "[A] < [B]",
                  cat: "operators",
                  type: "boolean",
                  args: {
                    A: {
                      t: "distance",
                      cat: "data",
                      type: "reporter"
                    },
                    B: {
                      num: "20"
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
                    M: "Too close!"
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
                          t: "distance",
                          cat: "data",
                          type: "reporter"
                        },
                        B: " cm"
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
                  num: "0.2"
                }
              }
            }
          ]
        }
      ],
      explain: "Storing the distance in a variable avoids measuring twice."
    },
    {
      title: "Temperature and humidity",
      intro: "Say the temperature and humidity every 3 seconds.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "dht11_set",
          args: {
            PIN: {
              v: "8",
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
              t: "say [M]",
              cat: "looks",
              args: {
                M: {
                  t: "join [A] [B]",
                  cat: "operators",
                  args: {
                    A: {
                      use: "dht11_read",
                      args: {
                        TH: {
                          v: "temperature",
                          menu: true
                        }
                      }
                    },
                    B: {
                      t: "join [A] [B]",
                      cat: "operators",
                      args: {
                        A: "°C  ",
                        B: {
                          t: "join [A] [B]",
                          cat: "operators",
                          args: {
                            A: {
                              use: "dht11_read",
                              args: {
                                TH: {
                                  v: "humidity",
                                  menu: true
                                }
                              }
                            },
                            B: "%"
                          },
                          type: "reporter"
                        }
                      },
                      type: "reporter"
                    }
                  },
                  type: "reporter"
                }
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
            }
          ]
        }
      ],
      explain: "Breathe on the sensor and the humidity goes up."
    },
    {
      title: "Colorful LED strip",
      intro: "Set the colors of three LEDs, then show them together.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "ws2812_set_clear"
        },
        {
          use: "ws2812_set_pin",
          args: {
            PIN: {
              v: "6",
              menu: true
            }
          }
        },
        {
          use: "ws2812_set_num",
          args: {
            NUM: {
              v: "1",
              menu: true
            },
            RGB: {
              v: "red",
              menu: true
            },
            VALUE: "5"
          }
        },
        {
          use: "ws2812_set_num",
          args: {
            NUM: {
              v: "2",
              menu: true
            },
            RGB: {
              v: "green",
              menu: true
            },
            VALUE: "5"
          }
        },
        {
          use: "ws2812_set_num",
          args: {
            NUM: {
              v: "3",
              menu: true
            },
            RGB: {
              v: "blue",
              menu: true
            },
            VALUE: "5"
          }
        },
        {
          use: "ws2812_show"
        }
      ],
      explain: "Connect 5V, GND and the data pin (DIN). Use an external supply for long strips."
    },
    {
      title: "LED matrix faces",
      intro: "Switch between a smile and a sad face.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "max7219_set",
          args: {
            DATA_PIN: {
              v: "12",
              menu: true
            },
            CS_PIN: {
              v: "11",
              menu: true
            },
            CLK_PIN: {
              v: "10",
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
              use: "max7219_show",
              args: {
                TEXT: "smile"
              }
            },
            {
              t: "wait [S] seconds",
              cat: "control",
              args: {
                S: {
                  num: "1"
                }
              }
            },
            {
              use: "max7219_show",
              args: {
                TEXT: "sad"
              }
            },
            {
              t: "wait [S] seconds",
              cat: "control",
              args: {
                S: {
                  num: "1"
                }
              }
            }
          ]
        }
      ],
      explain: "Use [[max7219_matrix]] to draw your own."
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
