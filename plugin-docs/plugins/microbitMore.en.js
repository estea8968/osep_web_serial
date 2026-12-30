/*
 * Microbit More extension: English descriptions.
 * Block text, menus and defaults come from plugins/microbitMore.js (synced from the extension source).
 */
OSEP.addText('microbitMore', 'en', {
  tagline: "Connect a micro:bit over Bluetooth and use every sensor: buttons, touch, sound, compass and more.",
  tags: [
    "Hardware",
    "micro:bit",
    "Bluetooth",
    "Sensors"
  ],
  needs: [
    "micro:bit",
    "Bluetooth",
    "Scratch Link"
  ],
  overview: "This adds many blocks missing from the official micro:bit extension: logo touch, light, temperature, sound level, compass, pin output and servos, plus data exchange with MakeCode programs. With a battery the micro:bit works **wirelessly**.\n\n### First time\n1. Install and open [Scratch Link](https://scratch.mit.edu/microbit) and turn on Bluetooth\n2. Download the .hex file from the [Microbit More site](https://microbit-more.github.io/) and drag it onto the MICROBIT drive\n3. When the micro:bit asks, tilt it around to calibrate; its name then appears\n4. In Scratch, click the **orange \"!\"** next to the category name and choose your micro:bit\n\n> Sound level, logo touch and the speaker need a **micro:bit V2**. If you prefer a USB cable, use [w_micro:bit](#/p/webserialmicrobit).",
  groups: [
    {
      name: "Connection"
    },
    {
      name: "Buttons and touch"
    },
    {
      name: "Gestures"
    },
    {
      name: "LED display"
    },
    {
      name: "Sensors"
    },
    {
      name: "Read pins"
    },
    {
      name: "Output and sound"
    },
    {
      name: "Pin events",
      intro: "Advanced: run a script the moment a pin changes. Turn it on with [[listenPinEventType]] first."
    },
    {
      name: "Exchange data",
      intro: "Advanced: exchange data with a MakeCode program that uses the Microbit More extension."
    }
  ],
  blocks: {
    whenConnectionChanged: {
      args: {
        STATE: "Connected or disconnected."
      },
      summary: "Runs when the micro:bit connects or disconnects."
    },
    whenButtonEvent: {
      args: {
        NAME: "Button A or B.",
        EVENT: "The moment it goes down, the moment it goes up, or a full click."
      },
      summary: "Runs when a button is pressed, released or clicked."
    },
    isButtonPressed: {
      args: {
        NAME: "Button A or B."
      },
      summary: "Whether a button is held down.",
      returns: "`true` or `false`."
    },
    whenTouchEvent: {
      args: {
        NAME: "The logo (V2 only) or a pin.",
        EVENT: "Touched, released or tapped."
      },
      summary: "Runs when the logo or a pin is touched.",
      tips: [
        "For pins P0–P2, also touch GND with your other hand."
      ]
    },
    isPinTouched: {
      args: {
        NAME: "The logo (V2 only) or a pin."
      },
      summary: "Whether the logo or a pin is being touched.",
      returns: "`true` or `false`."
    },
    whenGesture: {
      args: {
        GESTURE: "The gesture; 3G, 6G and 8G are how hard it is moved."
      },
      summary: "Runs when a gesture such as shaking is detected."
    },
    displayMatrix: {
      args: {
        MATRIX: "Click the squares to draw; lit ones are 1."
      },
      summary: "Shows your own pattern on the 5×5 LEDs."
    },
    displayText: {
      args: {
        TEXT: "The text.",
        DELAY: "Scroll speed; larger is slower."
      },
      summary: "Scrolls text across the LEDs.",
      tips: [
        "Letters and digits only; long text is cut off."
      ]
    },
    displayClear: {
      summary: "Turns off all the LEDs."
    },
    getLightLevel: {
      summary: "How bright the surroundings are.",
      returns: "A number from 0 to 255; larger is brighter."
    },
    getTemperature: {
      summary: "The temperature of the micro:bit chip.",
      returns: "A number in °C.",
      tips: [
        "It reads a little above room temperature."
      ]
    },
    getCompassHeading: {
      summary: "The angle between the micro:bit and north.",
      detail: "0 is north, 90 east, 180 south and 270 west.",
      returns: "A number from 0 to 359.",
      tips: [
        "Magnets and speakers nearby make it inaccurate."
      ]
    },
    getPitch: {
      summary: "The forward or backward tilt.",
      returns: "A number in degrees; 0 when flat."
    },
    getRoll: {
      summary: "The left or right tilt.",
      returns: "A number in degrees; 0 when flat."
    },
    getSoundLevel: {
      summary: "How loud the surroundings are.",
      detail: "Only works on a micro:bit V2.",
      returns: "A number from 0 to 255."
    },
    getMagneticForce: {
      args: {
        AXIS: "The direction; absolute is the total strength."
      },
      summary: "The strength of the magnetic field.",
      returns: "A number."
    },
    getAcceleration: {
      args: {
        AXIS: "The direction; absolute is the total."
      },
      summary: "The acceleration.",
      detail: "Lying flat, the z value is about the strength of gravity.",
      returns: "A number."
    },
    getAnalogValue: {
      args: {
        PIN: "The pin."
      },
      summary: "Reads an analog pin.",
      returns: "A number; a higher voltage gives a larger value."
    },
    setPullMode: {
      args: {
        PIN: "The pin.",
        MODE: "None, up or down."
      },
      summary: "Sets whether an unconnected pin rests high or low.",
      detail: "For buttons: choose up if the other side goes to GND, or down if it goes to 3V."
    },
    isPinHigh: {
      args: {
        PIN: "The pin."
      },
      summary: "Whether a pin is high.",
      returns: "`true` or `false`."
    },
    setDigitalOut: {
      args: {
        PIN: "The pin.",
        LEVEL: "High or low."
      },
      summary: "Sets a pin high or low."
    },
    setAnalogOut: {
      args: {
        PIN: "The pin.",
        LEVEL: "Strength, 0–100 (%)."
      },
      summary: "Outputs different strengths with PWM, for example to dim an LED."
    },
    setServo: {
      args: {
        PIN: "The pin.",
        ANGLE: "The angle, 0–180."
      },
      summary: "Turns a servo motor to an angle."
    },
    playTone: {
      args: {
        FREQ: "The frequency; 440 is A and 262 is middle C.",
        VOL: "The volume, 0–100."
      },
      summary: "Plays a sound continuously.",
      tips: [
        "It keeps sounding until [[stopTone]]. On V1, connect a buzzer to P0."
      ]
    },
    stopTone: {
      summary: "Stops the sound."
    },
    listenPinEventType: {
      args: {
        EVENT_TYPE: "None, pulse or edge.",
        PIN: "The pin."
      },
      summary: "Sets whether to watch a pin for changes."
    },
    whenPinEvent: {
      args: {
        EVENT: "A pulse is a short change that returns; fall and rise are the moment the level changes.",
        PIN: "The pin."
      },
      summary: "Runs when the chosen change happens on a pin."
    },
    getPinEventValue: {
      args: {
        EVENT: "A pulse is a short change that returns; fall and rise are the moment the level changes.",
        PIN: "The pin."
      },
      summary: "The timing of the last change on a pin.",
      detail: "A pulse gives its length and an edge the time it happened, both in microseconds.",
      returns: "A number."
    },
    whenDataReceived: {
      args: {
        LABEL: "The data label, the same as in the micro:bit program."
      },
      summary: "Runs when the micro:bit sends data."
    },
    getDataLabeled: {
      args: {
        LABEL: "The data label."
      },
      summary: "The latest data with a label.",
      returns: "Text or a number."
    },
    sendData: {
      args: {
        LABEL: "The data label.",
        DATA: "The text or number to send."
      },
      summary: "Sends data to the micro:bit."
    }
  },
  examples: [
    {
      title: "Say hello",
      intro: "Press A to make the sprite speak and show text on the micro:bit.",
      script: [
        {
          use: "whenButtonEvent",
          args: {
            NAME: {
              v: "A",
              menu: true
            },
            EVENT: {
              v: "down",
              menu: true
            }
          }
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: "Hello!"
          }
        },
        {
          use: "displayText",
          args: {
            TEXT: "Hi!",
            DELAY: "120"
          }
        }
      ],
      explain: "One button event can control both the stage and the micro:bit."
    },
    {
      title: "Tilt to move",
      intro: "Tilt the micro:bit left and right to move the sprite.",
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
                      use: "getRoll"
                    },
                    B: {
                      num: "3"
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
      explain: "Multiplying by 3 reaches the edge of the stage at about 80 degrees."
    },
    {
      title: "Shake to draw",
      intro: "Shake the micro:bit to show a heart and your fortune.",
      script: [
        {
          use: "whenGesture",
          args: {
            GESTURE: {
              v: "shake",
              menu: true
            }
          }
        },
        {
          use: "displayMatrix",
          args: {
            MATRIX: "0101011111111110111000100"
          }
        },
        {
          t: "say [M]",
          cat: "looks",
          args: {
            M: "Something good will happen today!"
          }
        },
        {
          t: "wait [S] seconds",
          cat: "control",
          args: {
            S: {
              num: "2"
            }
          }
        },
        {
          use: "displayClear"
        }
      ],
      explain: "Pick the message at random from a list to make a real fortune teller."
    }
  ],
  faq: [
    {
      q: "The micro:bit is not found?",
      a: "Check that Scratch Link is running, Bluetooth is on, the micro:bit has the Microbit More firmware, and it is not connected to another computer."
    },
    {
      q: "It disconnects quickly?",
      a: "The battery may be low or the distance too great. Change the battery and move closer."
    }
  ],
  changelog: [
    {
      date: "2026-12-20",
      text: "Documentation page created"
    }
  ]
});
