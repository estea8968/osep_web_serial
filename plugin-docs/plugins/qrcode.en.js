/*
 * QR Code plugin: English descriptions.
 * Block text, menus and defaults come from plugins/qrcode.js (synced from the plugin source).
 */
OSEP.addText('qrcode', 'en', {
  tagline: 'Scan QR codes with the camera or from the stage and read the text or URL inside. It can read several at once, such as the two on a Taiwanese e-invoice.',
  tags: ['Vision', 'Camera'],
  needs: ['Camera (to scan with it)'],

  overview: `Hold a QR code up to the camera and the plugin reads what is inside (text, a URL, numbers), drawing an orange frame around the code on the stage. It can also scan QR codes shown on the stage. When there are several QR codes in view (such as the two on an e-invoice), it reads all of them at once.

Ideas: a treasure hunt (one QR code per level), library check-in and check-out, taking attendance, controlling a sprite with cards, reading e-invoices.

### Which card should I use?
The original author's version cannot read small, dense QR codes such as those on e-invoices (the camera image is too low-resolution, and two codes side by side are not read at all). Its camera-switching blocks do nothing in the new OSEP, and stage scanning often fails. OSEP fixed these and put the fixed version on a separate card in the new OSEP:

| OSEP version | Extension card | Status |
|---|---|---|
| New | **QR Code 掃描 / QR Code Scanner** (block category "QR Code Scanner") | Fixed version; the 12 blocks on this page |
| New | QR Code (original author, block category "QR Code") | 10 blocks; cannot read e-invoices, camera switching does nothing |
| Old | QR Code | Original author's version (the old version has not been updated) |

> ! To scan e-invoices or small QR codes, add the "**QR Code Scanner**" card in the **new** OSEP. The original 10 blocks work the same way; when moving an old project to the new card, drag the blocks in again.

> Scanning happens in your browser; images are not uploaded. The first time you start scanning, the reader (about 1 MB) is downloaded. Without internet, a simpler reader is used instead: it reads one code at a time and may miss small codes.

> QR Code is a registered trademark of DENSO WAVE INCORPORATED.

Original plugin author: Sugiura Lab; the two camera-switching blocks were added by estea chen; the "QR Code Scanner" fixed version was modified by Andrew Yang. QR decoding uses [zxing-wasm](https://github.com/Sec-ant/zxing-wasm) (ZXing-C++), or [jsQR](https://github.com/cozmo/jsQR) without internet.`,

  groups: [
    {name: 'Scan', intro: 'Start with [[qrStart]]. The plugin scans again and again until [[qrStop]] or the stop button.'},
    {name: 'Read the content', intro: ''},
    {name: 'Display', intro: ''}
  ],

  blocks: {
    qrStart: {
      args: {INPUT: '"camera" scans the camera image; "stage" scans what is shown on the stage.'},
      summary: 'Start scanning for QR codes.',
      detail: `- **camera**: turns on the camera (not mirrored, so the code reads the right way round) and starts scanning once the camera is ready. The "QR Code Scanner" card switches the camera to high resolution (1280×960, or the closest the camera supports), so smaller codes can be read
- **stage**: scans the whole stage, for example a QR code in a costume or backdrop

The block does not wait for the camera before moving on. Running it again with the same choice while scanning does nothing; switching between camera and stage stops the current scan first.`,
      tips: 'The browser asks for permission to use the camera. Click "Allow". The first run downloads the reader (about 1 MB); a simpler reader is used until it is ready.'
    },
    changewebcam: {
      summary: 'Switch to the next camera on the computer.',
      detail: `Use it when several cameras are connected (for example a built-in laptop camera and a USB camera). Each run moves to the next camera, wrapping back to the first after the last. If the camera is not on yet, it switches once camera scanning starts.

The original author's version does nothing in the new OSEP; use the "QR Code Scanner" card.`
    },
    ue_cam: {
      args: {WEBCAM: '"back" is the camera on the back of a phone or tablet; "front" is the one on the screen side.'},
      summary: 'Choose the front or back camera on a phone or tablet.',
      detail: 'The back camera is usually easier for scanning. On a computer with one camera it makes no difference.'
    },
    qrStop: {
      summary: 'Stop scanning and clear the frame on the stage; turns off the camera when scanning with it.',
      detail: 'It also stops automatically when you click the red stop button. The content already read is kept; clear it with [[qrReset]]. Stage scanning does not touch the camera.'
    },
    qrSetInterval: {
      args: {INTERVAL: '0.3, 0.5 or 1 second.'},
      summary: 'Set how often to scan.',
      detail: 'Default 0.3 seconds. A longer interval is lighter on the computer but reacts more slowly. On a slow computer, when one scan takes a long time, the plugin lengthens the interval automatically so the screen does not freeze.'
    },
    qrScanning: {
      summary: 'Whether it is scanning.',
      returns: '`true` while scanning, otherwise `false`.'
    },
    qrData: {
      summary: 'The content of the most recently read QR code (the first one when there are several).',
      detail: `The content is **not** cleared when the code leaves the view; it stays as the last one read. To detect a new code, clear it with [[qrReset]] after reading and wait for the next one.

When several QR codes are in view, this is the first one (top to bottom, left to right within a row); use [[qrDataAt]] for the others.`,
      returns: 'Text (Chinese and Japanese work too). Empty before anything is read.',
      example: [
        {t: 'wait until [C]', cat: 'control', args: {C: {t: '[A] > [B]', cat: 'operators', type: 'boolean', args: {A: {t: 'length of [S]', cat: 'operators', type: 'reporter', args: {S: {use: 'qrData'}}}, B: {num: '0'}}}}},
        {t: 'say [M]', cat: 'looks', args: {M: {use: 'qrData'}}},
        {use: 'qrReset'}
      ]
    },
    qrASCII: {
      args: {INDEX: 'Which letter, starting from 1.'},
      summary: 'The ASCII code of letter n of the content.',
      returns: 'A number from 0 to 127. 0 if it is not an English letter, digit or symbol (Chinese, for example), or out of range.',
      tips: 'You can use QR codes as "coded cards": for example read the ASCII code of letter 1; A is 65, B is 66.'
    },
    qrCount: {
      summary: 'How many QR codes were read last time.',
      detail: 'Updated every time QR codes are read, up to 8. It does not go back to 0 when the codes leave the view; like [[qrData]], clear it with [[qrReset]].',
      returns: 'A number. 0 before anything is read or after clearing.'
    },
    qrDataAt: {
      args: {INDEX: 'Which code, starting from 1. The order is top to bottom, left to right within a row.'},
      summary: 'The content of the n-th QR code read last time.',
      detail: 'A Taiwanese e-invoice has two QR codes: code 1 is the left one (invoice number, date, amounts, items) and code 2 is the right one (starts with `**`, more items).',
      returns: 'Text. Empty if there is no such code.'
    },
    qrReset: {
      summary: 'Clear the content that was read.',
      detail: 'Afterwards [[qrData]] and [[qrDataAt]] are empty and [[qrCount]] is 0 until the next QR code is read.'
    },
    qrSetCameraTransparency: {
      args: {TRANSPARENCY: '0 to 100. 0 is fully visible, 100 is invisible.'},
      summary: 'Set the transparency of the camera image on the stage.',
      detail: 'A higher value makes sprites and backdrops easier to see; scanning still works.'
    }
  },

  examples: [
    {
      title: 'Treasure hunt',
      intro: 'Put a QR code at each spot containing "chest1", "chest2"… The sprite says which one was found.',
      script: [
        {t: 'when 🏁 clicked', cat: 'events', type: 'hat'},
        {use: 'qrStart', args: {INPUT: {v: 'camera', menu: true}}},
        {t: 'forever', cat: 'control', type: 'c', body: [
          {t: 'if [C] then', cat: 'control', type: 'c', args: {C: {t: '[A] contains [B] ?', cat: 'operators', type: 'boolean', args: {A: {use: 'qrData'}, B: 'chest'}}}, body: [
            {t: 'say [M] for [S] seconds', cat: 'looks', args: {M: {t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: 'Found: ', B: {use: 'qrData'}}}, S: {num: '2'}}},
            {t: 'start sound [S]', cat: 'sound', args: {S: {v: 'Win', menu: true}}},
            {use: 'qrReset'}
          ]}
        ]}
      ],
      explain: 'After "reset data", the same card has to be taken away and scanned again to count again.'
    },
    {
      title: 'Control a sprite with cards',
      intro: 'Make QR codes that say "left" and "right" and show them to the camera; the sprite moves accordingly.',
      script: [
        {t: 'when 🏁 clicked', cat: 'events', type: 'hat'},
        {use: 'qrStart', args: {INPUT: {v: 'camera', menu: true}}},
        {use: 'qrSetCameraTransparency', args: {TRANSPARENCY: {num: '50'}}},
        {t: 'forever', cat: 'control', type: 'c', body: [
          {t: 'if [C] then', cat: 'control', type: 'c', args: {C: {t: '[A] = [B]', cat: 'operators', type: 'boolean', args: {A: {use: 'qrData'}, B: 'left'}}}, body: [
            {t: 'change x by [N]', cat: 'motion', args: {N: {num: '-10'}}}
          ]},
          {t: 'if [C] then', cat: 'control', type: 'c', args: {C: {t: '[A] = [B]', cat: 'operators', type: 'boolean', args: {A: {use: 'qrData'}, B: 'right'}}}, body: [
            {t: 'change x by [N]', cat: 'motion', args: {N: {num: '10'}}}
          ]}
        ]}
      ],
      explain: 'Make the QR codes with any free QR code generator website.'
    },
    {
      title: 'Read an e-invoice',
      intro: 'Show both QR codes of a Taiwanese e-invoice to the camera. Once two codes are read, the sprite says the left one and then the right one.',
      script: [
        {t: 'when 🏁 clicked', cat: 'events', type: 'hat'},
        {use: 'qrStart', args: {INPUT: {v: 'camera', menu: true}}},
        {t: 'wait until [C]', cat: 'control', args: {C: {t: '[A] > [B]', cat: 'operators', type: 'boolean', args: {A: {use: 'qrCount'}, B: {num: '1'}}}}},
        {t: 'say [M] for [S] seconds', cat: 'looks', args: {M: {t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: 'Left: ', B: {use: 'qrDataAt', args: {INDEX: {num: '1'}}}}}, S: {num: '3'}}},
        {t: 'say [M] for [S] seconds', cat: 'looks', args: {M: {t: 'join [A] [B]', cat: 'operators', type: 'reporter', args: {A: 'Right: ', B: {use: 'qrDataAt', args: {INDEX: {num: '2'}}}}}, S: {num: '3'}}},
        {use: 'qrStop'}
      ],
      explain: 'The first 10 characters of the left code are the invoice number, followed by 7 digits for the date (ROC year, month, day). "number of codes" and "data of code [N]" are only on the "QR Code Scanner" card in the new OSEP. A laptop camera blurs when too close; hold the invoice about 10 to 20 cm away.'
    }
  ],

  faq: [
    {q: 'The camera is on but nothing is scanned?', a: `- Use the "QR Code Scanner" card in the new OSEP; the original version cannot read smaller codes (such as e-invoices)
- Face the code to the camera, avoid glare and use good lighting
- Most laptop cameras cannot autofocus and blur when too close; keep about 10 to 20 cm away
- Inverted (light-on-dark) QR codes are only read by the "QR Code Scanner" card`},
    {q: 'Can both QR codes on an e-invoice be read?', a: 'Yes, with [[qrCount]] and [[qrDataAt]] on the "QR Code Scanner" card; code 1 is the left one. The original version reads neither when they are side by side; you would have to cover one.'},
    {q: 'Does it work without internet?', a: 'Yes. If the reader cannot be downloaded, a simpler reader (jsQR) is used: it reads one code at a time and may miss small codes.'},
    {q: 'Why is the camera image not mirrored?', a: 'When scanning with the camera, the plugin turns mirroring off so the QR code is the right way round and easier to aim. The "QR Code Scanner" card restores the previous setting when scanning stops.'},
    {q: '"data" still shows the code after I take it away?', a: 'The plugin keeps the last content it read. Clear it with "reset data" when needed.'},
    {q: 'How do I use the back camera on a phone?', a: 'Use the "use the back camera" block.'}
  ],

  changelog: [
    {date: '2026-11-22', text: 'Documentation page created'},
    {date: '2026-11-29', text: 'Updated for the OSEP fixed version "QR Code Scanner": high resolution, zxing-wasm, reading several codes at once (number of codes, data of code N), e-invoice example'}
  ]
});
