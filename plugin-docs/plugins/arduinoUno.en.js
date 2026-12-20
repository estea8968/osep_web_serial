/*
 * Arduino Uno Upload plugin: English descriptions.
 * Block text, menus and defaults come from plugins/arduinoUno.js (synced from the plugin source).
 */
(function () {
const start = {use: 'whenStart'};
const forever = body => ({t: 'forever', cat: 'control', type: 'c', body});
const dw = (pin, lv) => ({use: 'digitalWrite', args: {PIN: {v: String(pin), menu: true}, LEVEL: {v: lv, menu: true}}});
const wait = ms => ({use: 'waitMs', args: {MS: {num: String(ms)}}});
const tone = (n, ms) => ({use: 'buzzerPlay', args: {PIN: {v: '8', menu: true}, FREQ: {use: 'note', args: {NOTE: {v: n, menu: true}}}, MS: {num: String(ms)}}});
const iVar = {t: 'i', cat: 'data', type: 'reporter'};
const join = (a, b) => ({t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: a, B: b}});

OSEP.addText('arduinoUno', 'en', {
  tagline: 'Write Arduino Uno programs with blocks, see the matching Arduino C code next to the stage, and upload it to the Uno over USB with one click. After uploading, the Uno runs on its own without the computer. No Arduino IDE needed.',
  tags: ['Hardware', 'Arduino', 'Programming language'],
  needs: ['Chrome or Edge (Web Serial)', 'Arduino Uno and a USB cable'],

  overview: `This plugin turns the blocks under "when Arduino starts" into a program for the Arduino Uno:

1. Build the program under "when Arduino starts" (LEDs, buttons, servos, buzzer, LED strip, LCD…, plus Scratch's own repeat, if, variables and operators)
2. Click "{ } Arduino" above the stage to open the code panel and see the matching Arduino C code; it updates as soon as the blocks change
3. Connect the Uno with a USB cable, click "Upload" in the panel (or click [[upload]]) and choose the Arduino's port
4. When the upload finishes, the Uno restarts and runs the program; it keeps working when you unplug USB and use a battery

### How the upload works
A web page cannot compile C, so what goes into the Uno is "an interpreter firmware + bytecode made from your blocks": the firmware reads the bytecode and runs it step by step, with the same result as the C code in the panel. The upload uses the Uno's own bootloader (the same way the Arduino IDE uploads) and replaces the program already on the board.

The C code in the panel can also be downloaded as .ino or copied, then compiled and uploaded with the Arduino IDE. For the LED strip, DHT11 and LCD, first install Adafruit NeoPixel, DHT sensor library (Adafruit) and LiquidCrystal I2C with the IDE's Library Manager; the comments at the top of the code say which.

### Scratch blocks you can use
- Control: forever, repeat N, repeat until, if, if else, wait seconds, wait until, stop all
- Operators: + − × ÷, mod, pick random (whole numbers when both ends are whole), comparisons, and / or / not, round, math functions (sin and cos use degrees), join (only inside [[serialPrint]] and [[lcdPrint]])
- Variables: set, change (numbers only)

Blocks that cannot run on the Arduino (say, move, lists…) are listed in red in the panel; click a message to highlight its block. You cannot upload while there are red messages.

### Pins
| Pin | Notes |
|---|---|
| 2~13 | Digital pins. 13 is the board's L LED |
| 3, 5, 6, 9, 10, 11 | Can set brightness (PWM). After using a servo, 9 and 10 cannot; while the buzzer sounds, 3 and 11 cannot |
| A0~A5 (14~19) | Analog inputs; also usable as digital pins (A0 = 14 … A5 = 19) |
| A4, A5 | SDA and SCL when an I2C LCD is connected |
| 0, 1 | Used by the serial port (USB); not available |

> This plugin is only in the **new** OSEP. Uploading needs desktop Chrome or Edge (Web Serial); Firefox, Safari and phones do not work.

> ! Uploading replaces the program on the Uno. Clicking hardware blocks in OSEP does nothing; they only run after uploading to the Arduino.

Plugin author: Andrew Yang.`,

  groups: [
    {name: 'Start', intro: 'Every program starts with [[whenStart]], and there can only be one.'},
    {name: 'LEDs and brightness', intro: 'Pin output: turn LEDs on and off, set brightness, RGB LEDs.'},
    {name: 'Buttons and sensors', intro: 'Read pins. In OSEP these blocks report 0 or false; they read real values after uploading to the Arduino.'},
    {name: 'Servo and ultrasonic', intro: ''},
    {name: 'Buzzer', intro: 'Connect a passive buzzer to any digital pin (other leg to GND). Only one pin can sound at a time.'},
    {name: 'WS2812 LED strip', intro: 'First set the strip\'s pin and number of LEDs with [[neoSetup]], then change colours with the other strip blocks. Only one strip is supported.'},
    {name: 'DHT11 temperature and humidity', intro: 'Connect the DHT11 module\'s S (DATA) to a digital pin, + to 5V and - to GND.'},
    {name: 'LCD', intro: '16×2 I2C LCD (with a PCF8574 board on the back): SDA to A4, SCL to A5, VCC to 5V, GND to GND. It can only show English letters, digits and symbols.'},
    {name: 'Serial port', intro: 'Send text back to the computer and read it in the code panel\'s serial monitor. Speed 9600.'},
    {name: 'Upload and code', intro: 'These blocks run in OSEP and are not uploaded to the Arduino.'}
  ],

  blocks: {
    whenStart: {
      summary: 'When the Arduino starts (after an upload, RESET or power-on), the blocks under this one run.',
      detail: 'When the last block is "forever", the blocks before it go into `setup()` in the C code and the inside of forever goes into `loop()`.\n\nThe program stops at the end and does not start again; wrap it in "forever" to keep it running.',
      tips: 'Only one "when Arduino starts" is allowed. Blocks of other sprites or under the green flag are not uploaded.'
    },
    digitalWrite: {
      args: {PIN: 'Choose pin 2~13 or A0~A5 from the menu; variables and operators also work (A0~A5 are 14~19).', LEVEL: 'high (5V, LED on) or low (0V, LED off).'},
      summary: 'Set a pin high or low.',
      detail: 'The pin becomes an output the first time it is used. Pin 13 is the board\'s L LED, so you can test without wiring.',
      example: [dw(13, 'high')]
    },
    pwmWrite: {
      args: {PIN: 'A pin that can set brightness: 3, 5, 6, 9, 10, 11.', VALUE: '0 (off) to 255 (brightest); values outside are changed to 0 or 255.'},
      summary: 'Set a pin\'s brightness with PWM, e.g. a half-bright LED or a breathing light.',
      detail: 'The pin switches on and off very fast; the share of on time is value ÷ 255.'
    },
    rgbLed: {
      args: {
        RPIN: 'Pin of the red leg (3, 5, 6, 9, 10, 11).', GPIN: 'Pin of the green leg.', BPIN: 'Pin of the blue leg.',
        R: 'Red brightness 0~255.', G: 'Green brightness 0~255.', B: 'Blue brightness 0~255.',
        TYPE: 'Kind of RGB LED: common anode (common leg V to 5V) or common cathode (common leg - to GND).'
      },
      summary: 'Set the brightness of all three colours of an RGB LED at once to mix colours.',
      detail: 'A common-anode LED lights when the pin is low; the block converts this for you (it outputs 255 minus the brightness), so just enter the brightness you want.\n\n| Colour | R | G | B |\n|---|---|---|---|\n| red | 255 | 0 | 0 |\n| yellow | 255 | 255 | 0 |\n| purple | 255 | 0 | 255 |\n| white | 255 | 255 | 255 |\n| off | 0 | 0 | 0 |',
      tips: 'If the colours are wrong, check that the three legs are on the pins in the block, then try the other type (common anode / common cathode).'
    },
    waitMs: {
      args: {MS: 'Milliseconds to wait (1000 ms = 1 second).'},
      summary: 'Pause before running the next block.',
      detail: 'Scratch\'s "wait () seconds" also works and is converted to milliseconds.'
    },
    buttonPressed: {
      args: {
        PIN: 'Pin the button is on.',
        MODE: 'pressed = low: the pin reads low (0V) when pressed and the built-in pull-up is on; use it for a button with one leg on the pin and one on GND. pressed = high: the pin reads high (5V) when pressed. Button modules come both ways; check the module or just try.'
      },
      summary: 'Whether the button is pressed (true or false).',
      detail: 'If you do not know whether your button module reads high or low when pressed, show [[digitalRead]] with [[serialPrint]] and press and release it.',
      returns: 'true or false.'
    },
    digitalRead: {
      args: {PIN: 'Choose pin 2~13 or A0~A5 from the menu; variables also work.'},
      summary: 'Read a digital pin.',
      returns: '1 (high) or 0 (low).'
    },
    analogRead: {
      args: {PIN: 'A0~A5.'},
      summary: 'Read the voltage of an analog pin, e.g. a potentiometer, light sensor or soil moisture sensor.',
      returns: 'A whole number from 0 (0V) to 1023 (5V).'
    },
    servoWrite: {
      args: {PIN: 'Pin of the servo\'s signal wire (usually orange or yellow). Choose it from the menu (no variables).', ANGLE: '0~180 degrees.'},
      summary: 'Turn a servo to an angle.',
      detail: 'Pulses of 544~2400 µs every 20 ms, the same as the Arduino Servo library; up to 8 servos. The servo\'s red wire goes to 5V and brown to GND.',
      tips: 'After using a servo, pins 9 and 10 cannot set brightness with [[pwmWrite]].'
    },
    ultrasonic: {
      args: {TRIG: 'Pin of the HC-SR04\'s Trig.', ECHO: 'Pin of Echo.'},
      summary: 'Measure distance with an ultrasonic sensor (HC-SR04).',
      detail: 'Reports 0 when nothing is measured (too far, beyond about 5 m, or not wired).',
      returns: 'Distance in cm, may have decimals.'
    },
    buzzerPlay: {
      args: {PIN: 'Pin of the buzzer.', FREQ: 'Frequency (Hz); you can put [[note]] here. Below 31 is a rest (silent).', MS: 'How many milliseconds to sound.'},
      summary: 'Play one tone on the buzzer and wait until it ends.',
      detail: 'Higher frequency, higher pitch: 262 is C4, 440 is A4. Two equal notes in a row sound joined; add "wait 50 milliseconds" between them.',
      tips: 'Use a **passive** buzzer to play different pitches; an active buzzer only beeps at one pitch.',
      example: [tone('C4 (262)', 500)]
    },
    buzzerStart: {
      args: {PIN: 'Pin of the buzzer.', FREQ: 'Frequency (Hz); you can put [[note]] here.'},
      summary: 'Start the buzzer and keep it sounding without waiting, until [[buzzerStop]] or another frequency.',
      detail: 'Good for alarms: start when something is too close, stop when it moves away.'
    },
    buzzerStop: {
      args: {PIN: 'Pin of the buzzer.'},
      summary: 'Stop the buzzer.'
    },
    note: {
      args: {NOTE: 'A note from G3 to B5, or rest.'},
      summary: 'The frequency of a note, for the frequency slot of the buzzer blocks.',
      detail: '| Note | C4 | D4 | E4 | F4 | G4 | A4 | B4 |\n|---|---|---|---|---|---|---|---|\n| Frequency (Hz) | 262 | 294 | 330 | 349 | 392 | 440 | 494 |\n\nOne octave up doubles the frequency (C5 523); one down halves it (G3 196). Rest is 0.',
      returns: 'Frequency (Hz). This block also reports the number in OSEP.'
    },
    neoSetup: {
      args: {PIN: 'Pin of the strip\'s DIN. Choose it from the menu (no variables).', COUNT: 'Number of LEDs on the strip, 1~100. Type a number.'},
      summary: 'Set which pin the WS2812 strip is on and how many LEDs it has.',
      detail: 'This is a setting and works anywhere in the program (put it first under "when Arduino starts"). At start-up the strip is turned off.\n\nThe strip\'s 5V goes to 5V and GND to GND. With many bright LEDs, USB may not give enough power; use a separate supply.',
      tips: 'If other strip blocks are used without this one, the panel shows a red message.'
    },
    neoPixel: {
      args: {N: 'Which LED, starting at 1. Out of range does nothing.', R: 'Red 0~255.', G: 'Green 0~255.', B: 'Blue 0~255.'},
      summary: 'Set the colour of one LED on the strip; it lights at once.'
    },
    neoFill: {
      args: {R: 'Red 0~255.', G: 'Green 0~255.', B: 'Blue 0~255.'},
      summary: 'Set every LED on the strip to the same colour.'
    },
    neoClear: {
      summary: 'Turn off every LED on the strip.'
    },
    neoBrightness: {
      args: {B: '0~255. Default 255 (brightest).'},
      summary: 'Set the brightness of the whole strip.',
      detail: 'Brightness is applied to every LED\'s colour (like setBrightness in Adafruit NeoPixel) and updates at once. WS2812 LEDs at full brightness are dazzling and use a lot of power; 30~80 is enough in a classroom.'
    },
    dhtTemp: {
      args: {PIN: 'Pin of the DHT11\'s S (DATA). Choose it from the menu (no variables).'},
      summary: 'Read the temperature from a DHT11.',
      detail: 'A DHT11 can only be read every two seconds; reading again within two seconds gives the last value. Up to 4 DHT11s (on different pins).',
      returns: 'Temperature (°C). NaN when it cannot be read (not wired, wrong pin).'
    },
    dhtHum: {
      args: {PIN: 'Pin of the DHT11\'s S (DATA). Choose it from the menu (no variables).'},
      summary: 'Read the relative humidity from a DHT11.',
      returns: 'Humidity (%). NaN when it cannot be read.'
    },
    lcdSetup: {
      args: {ADDR: 'I2C address of the LCD board: 0x27 or 0x3F.'},
      summary: 'Set the LCD\'s I2C address.',
      detail: 'This is a setting and works anywhere in the program. Without it, 0x27 is used.\n\nIf the backlight is on but there is no text: try the other address; if there is still no text, turn the blue potentiometer on the back to adjust the contrast.'
    },
    lcdPrint: {
      args: {
        ROW: 'Row: 1 or 2.',
        COL: 'Column: 1~16.',
        TEXT: 'Text or number to show; join, variables and sensor blocks are allowed. English letters, digits and symbols only.'
      },
      summary: 'Show text at a position on the LCD.',
      detail: 'Only the cells written are replaced; text after them stays. When a number gets shorter (100 to 99), add a few spaces after it to cover the old characters. Text beyond 16 columns is not shown.',
      tips: 'Chinese and full-width characters cannot be shown; the panel shows a red message.',
      example: [{use: 'lcdPrint', args: {ROW: {num: '1'}, COL: {num: '1'}, TEXT: 'Hello OSEP!'}}]
    },
    lcdClear: {
      summary: 'Clear all text on the LCD.',
      detail: 'Clearing takes a moment and makes the screen flicker inside "forever"; to update numbers, write over them with [[lcdPrint]] instead.'
    },
    lcdBacklight: {
      args: {ONOFF: 'on or off.'},
      summary: 'Turn the LCD backlight on or off.'
    },
    serialPrint: {
      args: {TEXT: 'Text or number to send; join, variables and sensor blocks are allowed.'},
      summary: 'Send a line of text back to the computer over the USB serial port.',
      detail: 'Click "Connect" in the code panel\'s serial monitor to see it (speed 9600). Connecting restarts the Arduino program. Numbers show up to 4 decimal places.',
      tips: 'The Arduino IDE\'s Serial Monitor also works; set the speed to 9600.'
    },
    upload: {
      summary: 'Upload the program under "when Arduino starts" to the Arduino Uno.',
      detail: 'Opens the code panel and a window to choose the port: pick the Arduino (its name usually has USB or CH340). The panel shows the progress; when it finishes, the Uno restarts.\n\nCommon messages:\n\n| Message | What to do |\n|---|---|\n| The port is in use | Close the Arduino IDE, the serial monitor, or other plugins using the port |\n| The Arduino bootloader did not answer | Check it is an Arduino Uno, try another USB cable (some only charge), or press RESET on the board and try again |\n| This board is not an Arduino Uno | Only the Uno (ATmega328P) is supported; Nano, Mega etc. are not |\n| There are errors in the blocks | See the red messages in the code panel |',
      tips: 'The "Upload" button in the panel does the same.'
    },
    showCode: {
      summary: 'Open the Arduino code panel on the stage.',
      detail: 'The same as clicking "{ } Arduino" above the stage. The panel can upload, download .ino, copy the code and open the serial monitor; the bottom line shows the program size (up to about 17.9 KB).'
    },
    uploadStatus: {
      summary: 'The status of the last upload.',
      returns: 'Text such as "not uploaded yet", "uploading 45%", "Done! You can unplug the USB cable and power the board by battery." or an error message.'
    }
  },

  examples: [
    {
      title: 'Blink the LED (no wiring)',
      intro: 'The board\'s L LED (pin 13) turns on and off every 0.5 seconds, and a line of text is sent over the serial port at start-up.',
      script: [start,
        {use: 'serialPrint', args: {TEXT: 'LED blink started'}},
        forever([dw(13, 'high'), wait(500), dw(13, 'low'), wait(500)])],
      explain: 'Click "{ } Arduino" above the stage to see the code, connect USB and click "Upload". The L LED starts blinking; click "Connect" in the serial monitor to see "LED blink started".'
    },
    {
      title: 'Button light',
      intro: 'Press the button and the L LED lights for 1 second.',
      script: [start,
        forever([
          {t: 'wait until [C]', cat: 'control', args: {C: {use: 'buttonPressed', args: {PIN: {v: '2', menu: true}, MODE: {v: 'pressed = low', menu: true}}}}},
          dw(13, 'high'), wait(1000), dw(13, 'low')])],
      explain: 'One leg of the button to pin 2, the other to GND: pressed = low. For a button module (S, +, - pins), connect S to 2; if the LED lights when released instead of when pressed, change it to "pressed = high".'
    },
    {
      title: 'Buzzer: Twinkle Twinkle',
      intro: 'Play the first line of "Twinkle Twinkle Little Star" with the note block.',
      script: [start,
        tone('C4 (262)', 350), wait(50), tone('C4 (262)', 350), wait(50),
        tone('G4 (392)', 350), wait(50), tone('G4 (392)', 350), wait(50),
        tone('A4 (440)', 350), wait(50), tone('A4 (440)', 350), wait(50),
        tone('G4 (392)', 700)],
      explain: 'Passive buzzer S (or +) to pin 8, - to GND. The 50 ms waits keep two equal notes apart.'
    },
    {
      title: 'WS2812 running light',
      intro: 'On an 8-LED strip, a blue dot runs along the strip one LED at a time.',
      script: [start,
        {use: 'neoSetup', args: {PIN: {v: '7', menu: true}, COUNT: {num: '8'}}},
        {use: 'neoBrightness', args: {B: {num: '40'}}},
        forever([
          {t: 'set [V] to [N]', cat: 'data', args: {V: {v: 'i', menu: true}, N: {num: '1'}}},
          {t: 'repeat [N]', cat: 'control', type: 'c', args: {N: {num: '8'}}, body: [
            {use: 'neoClear'},
            {use: 'neoPixel', args: {N: iVar, R: {num: '0'}, G: {num: '0'}, B: {num: '255'}}},
            wait(100),
            {t: 'change [V] by [N]', cat: 'data', args: {V: {v: 'i', menu: true}, N: {num: '1'}}}
          ]}
        ])],
      explain: 'Strip DIN to pin 7, 5V to 5V, GND to GND. Make a variable named "i" first.'
    },
    {
      title: 'Temperature and humidity display',
      intro: 'The LCD shows the DHT11\'s temperature and humidity, and the buzzer beeps above 28 °C.',
      script: [start,
        {use: 'lcdSetup', args: {ADDR: {v: '0x27', menu: true}}},
        forever([
          {use: 'lcdPrint', args: {ROW: {num: '1'}, COL: {num: '1'}, TEXT: join('Temp: ', join({use: 'dhtTemp', args: {PIN: {v: '4', menu: true}}}, ' C  '))}},
          {use: 'lcdPrint', args: {ROW: {num: '2'}, COL: {num: '1'}, TEXT: join('Humi: ', join({use: 'dhtHum', args: {PIN: {v: '4', menu: true}}}, ' %  '))}},
          {t: 'if [C] then', cat: 'control', type: 'c', args: {C: {t: '[A] > [B]', cat: 'operators', type: 'boolean', args: {A: {use: 'dhtTemp', args: {PIN: {v: '4', menu: true}}}, B: {num: '28'}}}}, body: [
            {use: 'buzzerPlay', args: {PIN: {v: '8', menu: true}, FREQ: {num: '880'}, MS: {num: '200'}}}
          ]},
          wait(2000)
        ])],
      explain: 'DHT11 S to 4; LCD SDA to A4, SCL to A5; buzzer to 8. The extra spaces after the text cover a longer number from last time. If the LCD shows nothing, change the address to 0x3F.'
    }
  ],

  faq: [
    {q: 'I clicked a block but the Arduino did nothing?', a: 'Hardware blocks do nothing in OSEP. Click [[upload]] (or "Upload" in the panel) to put the program on the Arduino. Only the blocks under "when Arduino starts" are uploaded.'},
    {q: 'The Arduino is not in the port list?', a: '- Try another USB cable (some only charge and cannot send data)\n- Boards with a CH340 chip may need the CH340 driver on Windows\n- Use desktop Chrome or Edge'},
    {q: 'Upload failed: the port is in use?', a: 'A port can only be used by one program at a time. Close the Arduino IDE, OSEP in other tabs, or the panel\'s serial monitor (uploading disconnects it automatically), then upload again.'},
    {q: 'Red messages in the panel and I cannot upload?', a: 'Red messages are blocks that cannot be converted; click one to highlight its block. Common causes: a block the Arduino cannot run (say, move, lists…), text in a number slot, Chinese text on the LCD.'},
    {q: 'After uploading the Arduino still runs the old program?', a: 'Check that the status in the panel is "Done". If it says the bootloader did not answer, press RESET on the board and upload again; make sure the board is an Arduino Uno.'},
    {q: 'Can I use the code in the Arduino IDE?', a: 'Yes: click "Download .ino" or "Copy" in the panel. For the LED strip, DHT11 and LCD, first install Adafruit NeoPixel, DHT sensor library and LiquidCrystal I2C with the Library Manager. Both ways give the same result.'},
    {q: 'The LCD backlight is on but there is no text?', a: 'Use [[lcdSetup]] to switch to the other address (0x27, 0x3F); if there is still no text, turn the blue potentiometer on the back to adjust the contrast.'},
    {q: 'The DHT11 reads NaN?', a: 'The DHT11 could not be read: check that S is on the pin in the block, + to 5V and - to GND. After power-on the DHT11 needs 1~2 seconds before it can be read.'},
    {q: 'I cannot find this plugin in the old version?', a: 'It is only in the new OSEP for now.'}
  ],

  changelog: [
    {date: '2026-12-06', text: 'Plugin created (LEDs, buttons, PWM, analog, servo, ultrasonic, serial port, code panel, Web Serial upload)'},
    {date: '2026-12-06', text: 'Added RGB LED (common anode / common cathode)'},
    {date: '2026-12-06', text: 'Added buzzer, WS2812 LED strip, DHT11 temperature and humidity, I2C LCD; documentation page created'},
    {date: '2026-12-08', text: 'Pin reading blocks start with "read"; button options are now "pressed = low / pressed = high"; pins are dropdown menus'}
  ]
});
})();
