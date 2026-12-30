/*
 * WebSerial ESP-8266 extension: English descriptions.
 * Block text, menus and defaults come from plugins/webserialEsp.js (synced from the extension source).
 */
OSEP.addText('webserialEsp', 'en', {
  tagline: "Connect a NodeMCU (ESP8266) by USB to control LEDs, OLED displays, LED strips and matrices.",
  tags: [
    "Hardware",
    "ESP8266",
    "NodeMCU",
    "Sensors"
  ],
  needs: [
    "NodeMCU (ESP8266) board",
    "Chrome or Edge",
    "USB cable"
  ],
  overview: "The NodeMCU is a small, low-cost board with an ESP8266 chip and Wi-Fi. Its pins are printed as D0 to D8, and it has a single analog input, A0.\n\n### First time\n1. **Flash the firmware**: the board needs the OSEP firmware once. Follow the [flashing guide](https://sites.google.com/view/scratch-web-serial-api/%E7%A1%AC%E9%AB%94%E7%87%92%E9%8C%84/esp-8266) (in Chinese)\n2. Connect the board with a USB data cable (some cables only charge)\n3. Open Scratch in **Chrome or Edge**, add the extension and pick the board in the window\n\n> ! Only one program can use the port at a time. If it will not connect, close the serial monitor of the Arduino IDE and any other Scratch tabs.\n\n> ESP8266 pins work at **3.3 V**; do not connect 5 V signals.",
  groups: [
    {
      name: "Connection, pins and sensors"
    },
    {
      name: "Displays and LED strips"
    },
    {
      name: "LED matrix (MAX7219)"
    },
    {
      name: "Wi-Fi"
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
    digital_write: {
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
      returns: "A number in centimeters.",
      tips: [
        "The current version does not send the Trig pin to the board, so the distance may be wrong."
      ]
    },
    oled_show: {
      args: {
        VALUE: "The text.",
        ROW: "The row, starting from 0."
      },
      summary: "Shows text on the OLED display.",
      tips: [
        "Letters and digits only, up to 16 characters."
      ]
    },
    oled_qrcode: {
      args: {
        VALUE: "The content of the QR code."
      },
      summary: "Shows a QR code on the OLED display.",
      detail: "Scan it with a phone to read the content, such as a web address.",
      tips: [
        "Up to 32 letters or digits; no Chinese."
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
    ws2812_write: {
      args: {
        PIN: "The pin connected to DIN on the strip.",
        NUM: "Which LED; you can enter several at once.",
        RED: "Red brightness, 0–255.",
        GREEN: "Green brightness, 0–255.",
        BLUE: "Blue brightness, 0–255."
      },
      summary: "Lights certain LEDs on a WS2812 strip right away.",
      detail: "Numbers start at 0: 0–9, then a and b for numbers 10 and 11. `024` lights LEDs 0, 2 and 4, and `*` lights them all. Up to 12 LEDs."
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
    max7219_max: {
      summary: "Shows text on 8×8 LED matrices (MAX7219); several can be chained."
    },
    max7219_set: {
      summary: "Sets the pins and number of LED matrices (MAX7219).",
      tips: [
        "Run this once before controlling single LEDs."
      ]
    },
    max7219_show: {
      summary: "Turns one LED of the matrix on or off."
    },
    max7219_row: {
      summary: "Sets a whole row of 8 LEDs at once.",
      detail: "Enter 0–255, or write it in binary as `B10101010`, where 1 is on and 0 is off."
    },
    max7219_clear: {
      summary: "Turns off every LED of the matrix."
    },
    content_ap: {
      args: {
        SSID: "The network name.",
        PASSWORD: "The network password."
      },
      summary: "Connects the board to a Wi-Fi network.",
      returns: "Text with the result.",
      tips: [
        "Only 2.4 GHz networks work. Remove the password before sharing your project."
      ]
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
              use: "digital_write",
              args: {
                PIN: {
                  v: "D2",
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
              use: "digital_write",
              args: {
                PIN: {
                  v: "D2",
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
            PIN: {
              v: "D2",
              menu: true
            },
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
            PIN: {
              v: "D2",
              menu: true
            },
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
            PIN: {
              v: "D2",
              menu: true
            },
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
              v: "D4",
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
                          v: "Temperature",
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
                                  v: "Humidity",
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
      title: "QR code on an OLED",
      intro: "Scan a web address from the OLED with your phone.",
      script: [
        {
          t: "when 🏁 clicked",
          cat: "events",
          type: "hat"
        },
        {
          use: "oled_qrcode",
          args: {
            VALUE: "https://scratch.mit.edu"
          }
        }
      ],
      explain: "Up to 32 characters; use a short link for longer addresses."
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
