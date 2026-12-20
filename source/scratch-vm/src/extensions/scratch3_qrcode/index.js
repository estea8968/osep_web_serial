const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const TargetType = require('../../extension-support/target-type');
const Cast = require('../../util/cast.js');
const formatMessage = require('format-message');
const Video = require('../../io/video');
const StageLayering = require('../../engine/stage-layering');

const jsQR = require('jsqr'); //https://github.com/cozmo/jsQR
const encoding = require('encoding-japanese'); //https://github.com/polygonplanet/encoding.js
// 2026-11-29 Andrew Yang 修正（原作者 Sugiura Lab，切換鏡頭積木 estea chen）：
// 不用 async（不再 require('ml5')）、切換鏡頭改成自己取得攝影機畫面、舞台模式先重畫再讀畫面、
// 停止時只關自己開的攝影機、選單值不分語言、補日文積木文字；相機改用高解析度（1280×960）掃描；
// 新增「條碼數量」「第[N]個條碼內容」。輔助函式在 qr-core.js。
const qrCore = require('./qr-core');
// 2026-11-29 改用 zxing-wasm（CDN 載入，讀得到發票這類小又密、好幾個並排的 QR Code）；載入失敗時用 jsQR
const qrLoader = require('./qr-loader');

const blockIconURI = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4KPHN2ZyB2ZXJzaW9uPSIxLjEiIGlkPSJMYXllcl8xIiB4PSIwcHgiIHk9IjBweCIgdmlld0JveD0iMCAwIDQwIDQwIiBzdHlsZT0iZW5hYmxlLWJhY2tncm91bmQ6bmV3IDAgMCA1MTIgNTEyOyIgd2lkdGg9IjQwcHgiIGhlaWdodD0iNDBweCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzgiIGhlaWdodD0iMzgiIHN0eWxlPSJmaWxsOiByZ2IoMjU1LCAyNTUsIDI1NSk7IiB4PSIxIiB5PSIxIi8+CiAgPGcgdHJhbnNmb3JtPSJtYXRyaXgoMC4wNjQ0NTMsIDAsIDAsIDAuMDY0NDUzLCAzLjUwMDAzMSwgMy41MDAwMzEpIj4KICAgIDxnPgogICAgICA8Zz4KICAgICAgICA8cGF0aCBkPSJNMCwwdjIzMy43MzloMjMzLjczOVYwSDB6IE0yMDAuMzQ4LDIwMC4zNDhIMzMuMzkxVjMzLjM5MWgxNjYuOTU3VjIwMC4zNDh6IiBzdHlsZT0ic3Ryb2tlOiByZ2IoMCwgMCwgMCk7IHN0cm9rZS1vcGFjaXR5OiAwLjE1OyBmaWxsOiByZ2IoNzcsIDc3LCA3Nyk7IHN0cm9rZS13aWR0aDogNi44MjY2OHB4OyIvPgogICAgICA8L2c+CiAgICA8L2c+CiAgICA8Zz4KICAgICAgPGc+CiAgICAgICAgPHJlY3QgeD0iNjYuNzgzIiB5PSI2Ni43ODMiIHdpZHRoPSIxMDAuMTc0IiBoZWlnaHQ9IjEwMC4xNzQiIHN0eWxlPSJzdHJva2U6IHJnYigwLCAwLCAwKTsgc3Ryb2tlLW9wYWNpdHk6IDAuMTU7IGZpbGw6IHJnYig3NywgNzcsIDc3KTsgc3Ryb2tlLXdpZHRoOiA2LjgyNjY4cHg7Ii8+CiAgICAgIDwvZz4KICAgIDwvZz4KICAgIDxnPgogICAgICA8Zz4KICAgICAgICA8cGF0aCBkPSJNMjc4LjI2MSwwdjIzMy43MzlINTEyVjBIMjc4LjI2MXogTTQ3OC42MDksMjAwLjM0OEgzMTEuNjUyVjMzLjM5MWgxNjYuOTU3VjIwMC4zNDh6IiBzdHlsZT0ic3Ryb2tlOiByZ2IoMCwgMCwgMCk7IHN0cm9rZS1vcGFjaXR5OiAwLjE1OyBmaWxsOiByZ2IoNzcsIDc3LCA3Nyk7IHN0cm9rZS13aWR0aDogNi44MjY2OHB4OyIvPgogICAgICA8L2c+CiAgICA8L2c+CiAgICA8Zz4KICAgICAgPGc+CiAgICAgICAgPHJlY3QgeD0iMzQ1LjA0MyIgeT0iNjYuNzgzIiB3aWR0aD0iMTAwLjE3NCIgaGVpZ2h0PSIxMDAuMTc0IiBzdHlsZT0ic3Ryb2tlOiByZ2IoMCwgMCwgMCk7IHN0cm9rZS1vcGFjaXR5OiAwLjE1OyBmaWxsOiByZ2IoNzcsIDc3LCA3Nyk7IHN0cm9rZS13aWR0aDogNi44MjY2OHB4OyIvPgogICAgICA8L2c+CiAgICA8L2c+CiAgICA8Zz4KICAgICAgPGc+CiAgICAgICAgPHBhdGggZD0iTTAsMjc4LjI2MVY1MTJoMjMzLjczOVYyNzguMjYxSDB6IE0yMDAuMzQ4LDQ3OC42MDlIMzMuMzkxVjMxMS42NTJoMTY2Ljk1N1Y0NzguNjA5eiIgc3R5bGU9InN0cm9rZTogcmdiKDAsIDAsIDApOyBzdHJva2Utb3BhY2l0eTogMC4xNTsgZmlsbDogcmdiKDc3LCA3NywgNzcpOyBzdHJva2Utd2lkdGg6IDYuODI2NjhweDsiLz4KICAgICAgPC9nPgogICAgPC9nPgogICAgPGc+CiAgICAgIDxnPgogICAgICAgIDxyZWN0IHg9IjY2Ljc4MyIgeT0iMzQ1LjA0MyIgd2lkdGg9IjEwMC4xNzQiIGhlaWdodD0iMTAwLjE3NCIgc3R5bGU9InN0cm9rZTogcmdiKDAsIDAsIDApOyBzdHJva2Utb3BhY2l0eTogMC4xNTsgZmlsbDogcmdiKDc3LCA3NywgNzcpOyBzdHJva2Utd2lkdGg6IDYuODI2NjhweDsiLz4KICAgICAgPC9nPgogICAgPC9nPgogICAgPGc+CiAgICAgIDxnPgogICAgICAgIDxwb2x5Z29uIHBvaW50cz0iMzQ1LjA0MywzMTEuNjUyIDM0NS4wNDMsMjc4LjI2MSAyNzguMjYxLDI3OC4yNjEgMjc4LjI2MSw1MTIgMzQ1LjA0Myw1MTIgMzQ1LjA0Myw0NzguNjA5IDMxMS42NTIsNDc4LjYwOSAmIzEwOyYjOTsmIzk7JiM5OzMxMS42NTIsNDExLjgyNiAzNDUuMDQzLDQxMS44MjYgMzQ1LjA0MywzNzguNDM1IDMxMS42NTIsMzc4LjQzNSAzMTEuNjUyLDMxMS42NTIgJiM5OyYjOTsiIHN0eWxlPSJzdHJva2U6IHJnYigwLCAwLCAwKTsgc3Ryb2tlLW9wYWNpdHk6IDAuMTU7IGZpbGw6IHJnYig3NywgNzcsIDc3KTsgc3Ryb2tlLXdpZHRoOiA2LjgyNjY4cHg7Ii8+CiAgICAgIDwvZz4KICAgIDwvZz4KICAgIDxnPgogICAgICA8Zz4KICAgICAgICA8cmVjdCB4PSI0NzguNjA5IiB5PSIyNzguMjYxIiB3aWR0aD0iMzMuMzkxIiBoZWlnaHQ9IjMzLjM5MSIgc3R5bGU9InN0cm9rZTogcmdiKDAsIDAsIDApOyBzdHJva2Utb3BhY2l0eTogMC4xNTsgZmlsbDogcmdiKDc3LCA3NywgNzcpOyBzdHJva2Utd2lkdGg6IDYuODI2NjhweDsiLz4KICAgICAgPC9nPgogICAgPC9nPgogICAgPGc+CiAgICAgIDxnPgogICAgICAgIDxwb2x5Z29uIHBvaW50cz0iNDc4LjYwOSwzNTYuMTc0IDQ3OC42MDksNDc4LjYwOSA0NDUuMjE3LDQ3OC42MDkgNDQ1LjIxNyw1MTIgNTEyLDUxMiA1MTIsMzU2LjE3NCAmIzk7JiM5OyIgc3R5bGU9InN0cm9rZTogcmdiKDAsIDAsIDApOyBzdHJva2Utb3BhY2l0eTogMC4xNTsgZmlsbDogcmdiKDc3LCA3NywgNzcpOyBzdHJva2Utd2lkdGg6IDYuODI2NjhweDsiLz4KICAgICAgPC9nPgogICAgPC9nPgogICAgPGc+CiAgICAgIDxnPgogICAgICAgIDxyZWN0IHg9IjM3OC40MzUiIHk9IjI3OC4yNjEiIHdpZHRoPSI2Ni43ODMiIGhlaWdodD0iMzMuMzkxIiBzdHlsZT0ic3Ryb2tlOiByZ2IoMCwgMCwgMCk7IHN0cm9rZS1vcGFjaXR5OiAwLjE1OyBmaWxsOiByZ2IoNzcsIDc3LCA3Nyk7IHN0cm9rZS13aWR0aDogNi44MjY2OHB4OyIvPgogICAgICA8L2c+CiAgICA8L2c+CiAgICA8Zz4KICAgICAgPGc+CiAgICAgICAgPHBvbHlnb24gcG9pbnRzPSI0NDUuMjE3LDM3OC40MzUgNDQ1LjIxNywzNDUuMDQzIDM3OC40MzUsMzQ1LjA0MyAzNzguNDM1LDQ0NS4yMTcgNDQ1LjIxNyw0NDUuMjE3IDQ0NS4yMTcsNDExLjgyNiAmIzEwOyYjOTsmIzk7JiM5OzQxMS44MjYsNDExLjgyNiA0MTEuODI2LDM3OC40MzUgJiM5OyYjOTsiIHN0eWxlPSJzdHJva2U6IHJnYigwLCAwLCAwKTsgc3Ryb2tlLW9wYWNpdHk6IDAuMTU7IGZpbGw6IHJnYig3NywgNzcsIDc3KTsgc3Ryb2tlLXdpZHRoOiA2LjgyNjY4cHg7Ii8+CiAgICAgIDwvZz4KICAgIDwvZz4KICAgIDxnPgogICAgICA8Zz4KICAgICAgICA8cmVjdCB4PSIzNzguNDM1IiB5PSI0NzguNjA5IiB3aWR0aD0iMzMuMzkxIiBoZWlnaHQ9IjMzLjM5MSIgc3R5bGU9InN0cm9rZTogcmdiKDAsIDAsIDApOyBzdHJva2Utb3BhY2l0eTogMC4xNTsgZmlsbDogcmdiKDc3LCA3NywgNzcpOyBzdHJva2Utd2lkdGg6IDYuODI2NjhweDsiLz4KICAgICAgPC9nPgogICAgPC9nPgogICAgPGcvPgogICAgPGcvPgogICAgPGcvPgogICAgPGcvPgogICAgPGcvPgogICAgPGcvPgogICAgPGcvPgogICAgPGcvPgogICAgPGcvPgogICAgPGcvPgogICAgPGcvPgogICAgPGcvPgogICAgPGcvPgogICAgPGcvPgogICAgPGcvPgogIDwvZz4KPC9zdmc+';

const menuIconURI = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4KPHN2ZyB2ZXJzaW9uPSIxLjEiIGlkPSJMYXllcl8xIiB4PSIwcHgiIHk9IjBweCIgdmlld0JveD0iMCAwIDIwIDIwIiBzdHlsZT0iZW5hYmxlLWJhY2tncm91bmQ6bmV3IDAgMCA1MTIgNTEyOyIgd2lkdGg9IjIwcHgiIGhlaWdodD0iMjBweCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8Zz4KICAgIDxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgc3R5bGU9InN0cm9rZS13aWR0aDogMHB4OyBmaWxsOiByZ2IoMjU1LCAyNTUsIDI1NSk7Ii8+CiAgICA8ZyB0cmFuc2Zvcm09Im1hdHJpeCgwLjAzNTE1NiwgMCwgMCwgMC4wMzUxNTYsIDEuMDAwMDYzLCAxLjAwMDA2MykiPgogICAgICA8Zz4KICAgICAgICA8Zz4KICAgICAgICAgIDxwYXRoIGQ9Ik0wLDB2MjMzLjczOWgyMzMuNzM5VjBIMHogTTIwMC4zNDgsMjAwLjM0OEgzMy4zOTFWMzMuMzkxaDE2Ni45NTdWMjAwLjM0OHoiIHN0eWxlPSJzdHJva2Utb3BhY2l0eTogMC4xNTsgZmlsbDogcmdiKDc3LCA3NywgNzcpOyBzdHJva2Utd2lkdGg6IDYuODI2NjhweDsiLz4KICAgICAgICA8L2c+CiAgICAgIDwvZz4KICAgICAgPGc+CiAgICAgICAgPGc+CiAgICAgICAgICA8cmVjdCB4PSI2Ni43ODMiIHk9IjY2Ljc4MyIgd2lkdGg9IjEwMC4xNzQiIGhlaWdodD0iMTAwLjE3NCIgc3R5bGU9InN0cm9rZS1vcGFjaXR5OiAwLjE1OyBmaWxsOiByZ2IoNzcsIDc3LCA3Nyk7IHN0cm9rZS13aWR0aDogNi44MjY2OHB4OyIvPgogICAgICAgIDwvZz4KICAgICAgPC9nPgogICAgICA8Zz4KICAgICAgICA8Zz4KICAgICAgICAgIDxwYXRoIGQ9Ik0yNzguMjYxLDB2MjMzLjczOUg1MTJWMEgyNzguMjYxeiBNNDc4LjYwOSwyMDAuMzQ4SDMxMS42NTJWMzMuMzkxaDE2Ni45NTdWMjAwLjM0OHoiIHN0eWxlPSJzdHJva2Utb3BhY2l0eTogMC4xNTsgZmlsbDogcmdiKDc3LCA3NywgNzcpOyBzdHJva2Utd2lkdGg6IDYuODI2NjhweDsiLz4KICAgICAgICA8L2c+CiAgICAgIDwvZz4KICAgICAgPGc+CiAgICAgICAgPGc+CiAgICAgICAgICA8cmVjdCB4PSIzNDUuMDQzIiB5PSI2Ni43ODMiIHdpZHRoPSIxMDAuMTc0IiBoZWlnaHQ9IjEwMC4xNzQiIHN0eWxlPSJzdHJva2Utb3BhY2l0eTogMC4xNTsgZmlsbDogcmdiKDc3LCA3NywgNzcpOyBzdHJva2Utd2lkdGg6IDYuODI2NjhweDsiLz4KICAgICAgICA8L2c+CiAgICAgIDwvZz4KICAgICAgPGc+CiAgICAgICAgPGc+CiAgICAgICAgICA8cGF0aCBkPSJNMCwyNzguMjYxVjUxMmgyMzMuNzM5VjI3OC4yNjFIMHogTTIwMC4zNDgsNDc4LjYwOUgzMy4zOTFWMzExLjY1MmgxNjYuOTU3VjQ3OC42MDl6IiBzdHlsZT0ic3Ryb2tlLW9wYWNpdHk6IDAuMTU7IGZpbGw6IHJnYig3NywgNzcsIDc3KTsgc3Ryb2tlLXdpZHRoOiA2LjgyNjY4cHg7Ii8+CiAgICAgICAgPC9nPgogICAgICA8L2c+CiAgICAgIDxnPgogICAgICAgIDxnPgogICAgICAgICAgPHJlY3QgeD0iNjYuNzgzIiB5PSIzNDUuMDQzIiB3aWR0aD0iMTAwLjE3NCIgaGVpZ2h0PSIxMDAuMTc0IiBzdHlsZT0ic3Ryb2tlLW9wYWNpdHk6IDAuMTU7IGZpbGw6IHJnYig3NywgNzcsIDc3KTsgc3Ryb2tlLXdpZHRoOiA2LjgyNjY4cHg7Ii8+CiAgICAgICAgPC9nPgogICAgICA8L2c+CiAgICAgIDxnPgogICAgICAgIDxnPgogICAgICAgICAgPHBvbHlnb24gcG9pbnRzPSIzNDUuMDQzLDMxMS42NTIgMzQ1LjA0MywyNzguMjYxIDI3OC4yNjEsMjc4LjI2MSAyNzguMjYxLDUxMiAzNDUuMDQzLDUxMiAzNDUuMDQzLDQ3OC42MDkgMzExLjY1Miw0NzguNjA5ICYjMTA7JiM5OyYjOTsmIzk7MzExLjY1Miw0MTEuODI2IDM0NS4wNDMsNDExLjgyNiAzNDUuMDQzLDM3OC40MzUgMzExLjY1MiwzNzguNDM1IDMxMS42NTIsMzExLjY1MiAmIzk7JiM5OyIgc3R5bGU9InN0cm9rZS1vcGFjaXR5OiAwLjE1OyBmaWxsOiByZ2IoNzcsIDc3LCA3Nyk7IHN0cm9rZS13aWR0aDogNi44MjY2OHB4OyIvPgogICAgICAgIDwvZz4KICAgICAgPC9nPgogICAgICA8Zz4KICAgICAgICA8Zz4KICAgICAgICAgIDxyZWN0IHg9IjQ3OC42MDkiIHk9IjI3OC4yNjEiIHdpZHRoPSIzMy4zOTEiIGhlaWdodD0iMzMuMzkxIiBzdHlsZT0ic3Ryb2tlLW9wYWNpdHk6IDAuMTU7IGZpbGw6IHJnYig3NywgNzcsIDc3KTsgc3Ryb2tlLXdpZHRoOiA2LjgyNjY4cHg7Ii8+CiAgICAgICAgPC9nPgogICAgICA8L2c+CiAgICAgIDxnPgogICAgICAgIDxnPgogICAgICAgICAgPHBvbHlnb24gcG9pbnRzPSI0NzguNjA5LDM1Ni4xNzQgNDc4LjYwOSw0NzguNjA5IDQ0NS4yMTcsNDc4LjYwOSA0NDUuMjE3LDUxMiA1MTIsNTEyIDUxMiwzNTYuMTc0ICYjOTsmIzk7IiBzdHlsZT0ic3Ryb2tlLW9wYWNpdHk6IDAuMTU7IGZpbGw6IHJnYig3NywgNzcsIDc3KTsgc3Ryb2tlLXdpZHRoOiA2LjgyNjY4cHg7Ii8+CiAgICAgICAgPC9nPgogICAgICA8L2c+CiAgICAgIDxnPgogICAgICAgIDxnPgogICAgICAgICAgPHJlY3QgeD0iMzc4LjQzNSIgeT0iMjc4LjI2MSIgd2lkdGg9IjY2Ljc4MyIgaGVpZ2h0PSIzMy4zOTEiIHN0eWxlPSJzdHJva2Utb3BhY2l0eTogMC4xNTsgZmlsbDogcmdiKDc3LCA3NywgNzcpOyBzdHJva2Utd2lkdGg6IDYuODI2NjhweDsiLz4KICAgICAgICA8L2c+CiAgICAgIDwvZz4KICAgICAgPGc+CiAgICAgICAgPGc+CiAgICAgICAgICA8cG9seWdvbiBwb2ludHM9IjQ0NS4yMTcsMzc4LjQzNSA0NDUuMjE3LDM0NS4wNDMgMzc4LjQzNSwzNDUuMDQzIDM3OC40MzUsNDQ1LjIxNyA0NDUuMjE3LDQ0NS4yMTcgNDQ1LjIxNyw0MTEuODI2ICYjMTA7JiM5OyYjOTsmIzk7NDExLjgyNiw0MTEuODI2IDQxMS44MjYsMzc4LjQzNSAmIzk7JiM5OyIgc3R5bGU9InN0cm9rZS1vcGFjaXR5OiAwLjE1OyBmaWxsOiByZ2IoNzcsIDc3LCA3Nyk7IHN0cm9rZS13aWR0aDogNi44MjY2OHB4OyIvPgogICAgICAgIDwvZz4KICAgICAgPC9nPgogICAgICA8Zz4KICAgICAgICA8Zz4KICAgICAgICAgIDxyZWN0IHg9IjM3OC40MzUiIHk9IjQ3OC42MDkiIHdpZHRoPSIzMy4zOTEiIGhlaWdodD0iMzMuMzkxIiBzdHlsZT0ic3Ryb2tlLW9wYWNpdHk6IDAuMTU7IGZpbGw6IHJnYig3NywgNzcsIDc3KTsgc3Ryb2tlLXdpZHRoOiA2LjgyNjY4cHg7Ii8+CiAgICAgICAgPC9nPgogICAgICA8L2c+CiAgICAgIDxnLz4KICAgICAgPGcvPgogICAgICA8Zy8+CiAgICAgIDxnLz4KICAgICAgPGcvPgogICAgICA8Zy8+CiAgICAgIDxnLz4KICAgICAgPGcvPgogICAgICA8Zy8+CiAgICAgIDxnLz4KICAgICAgPGcvPgogICAgICA8Zy8+CiAgICAgIDxnLz4KICAgICAgPGcvPgogICAgICA8Zy8+CiAgICA8L2c+CiAgPC9nPgo8L3N2Zz4=';

const Locales = ['ja', 'ja-Hira', 'en', 'zh-tw', 'zh-cn'];

const Message = {
    qrCode : {
        'ja': 'QRコード',
        'ja-Hira': 'QRコード',
        'en': 'QR Code',
        'zh-tw': '二維條碼',
        'zh-cn': '二维码'
    },
    qrStart : {
        'ja': '[INPUT]の読み取りを始める',
        'ja-Hira': '[INPUT]のよみとりをはじめる',
        'en': 'start scanning [INPUT]',
        'zh-tw': '開始掃瞄[INPUT]',
        'zh-cn': '开始扫描[INPUT]'
    },
    qrCameraInput : {
        'ja': 'カメラ',
        'ja-Hira': 'カメラ',
        'en': 'camera',
        'zh-tw': '相機',
        'zh-cn': '摄像头'
    },
    qrStageInput : {
        'ja': 'ステージ',
        'ja-Hira': 'ステージ',
        'en': 'stage',
        'zh-tw': '舞台',
        'zh-cn': '舞台'
    },
    qrStop : {
        'ja': '読み取りを止める',
        'ja-Hira': 'よみとりをとめる',
        'en': 'stop scanning',
        'zh-tw': '停止掃瞄',
        'zh-cn': '停止扫描'
    },
    qrScanning : {
        'ja': '読み取り中',
        'ja-Hira': 'よみとりちゅう',
        'en': 'scanning?',
        'zh-tw': '掃瞄中?',
        'zh-cn': '扫描中?'
    },
    qrSetInterval : {
        'ja': '読み取りの間隔を[INTERVAL]秒にする',
        'ja-Hira': 'よみとりのかんかくを[INTERVAL]びょうにする',
        'en': 'set scan interval [INTERVAL] sec',
        'zh-tw': '設定掃瞄間隔[INTERVAL]秒',
        'zh-cn': '设置扫描间隔[INTERVAL]秒'
    },
    qrData : {
        'ja': '読み取り結果',
        'ja-Hira': 'よみとりけっか',
        'en': 'data',
        'zh-tw': '條碼內容',
        'zh-cn': '条码内容'
    },
    qrASCII : {
        'ja': '読み取り結果の[INDEX]番目の文字のASCIIコード',
        'ja-Hira': 'よみとりけっかの[INDEX]ばんめのもじのASCIIコード',
        'en': 'letter [INDEX] ASCII code of data',
        'zh-tw': '文字[INDEX]的ASCII碼',
        'zh-cn': '文字[INDEX]的ASCII码'
    },
    qrCount : {
        'ja': '読み取ったコードの数',
        'ja-Hira': 'よみとったコードのかず',
        'en': 'number of codes',
        'zh-tw': '條碼數量',
        'zh-cn': '条码数量'
    },
    qrDataAt : {
        'ja': '[INDEX]番目のコードの読み取り結果',
        'ja-Hira': '[INDEX]ばんめのコードのよみとりけっか',
        'en': 'data of code [INDEX]',
        'zh-tw': '第[INDEX]個條碼內容',
        'zh-cn': '第[INDEX]个条码内容'
    },
    qrReset : {
        'ja': '読み取り結果を消す',
        'ja-Hira': 'よみとりけっかをけす',
        'en': 'reset data',
        'zh-tw': '清除資料',
        'zh-cn': '清除数据'
    },
    qrSetCameraTransparency : {
        'ja': 'カメラの透明度を[TRANSPARENCY]にする',
        'ja-Hira': 'カメラのとうめいどを[TRANSPARENCY]にする',
        'en': 'set camera transparency to [TRANSPARENCY]',
        'zh-tw': '相機透明度設定為[TRANSPARENCY]',
        'zh-cn': '摄像头透明度设为[TRANSPARENCY]'
    },
    changeUsbWebcam:{
        'ja': 'カメラを切り替える',
        'ja-Hira': 'カメラをきりかえる',
        'en': 'use another camera',
        'zh-tw': '切換鏡頭',
        'zh-cn': '切换镜头'
    },
    ue_cam:{
        'ja': '[WEBCAM]カメラを使う',
        'ja-Hira': '[WEBCAM]カメラをつかう',
        'en': 'use the [WEBCAM] camera',
        'zh-tw': '使用[WEBCAM]鏡頭',
        'zh-cn': '使用[WEBCAM]镜头',
    },
    ue_Webcam:{
        'ja': ['背面', '前面'],
        'ja-Hira': ['うしろ', 'まえ'],
        'en': ['back','front'],
        'zh-tw': ['後','前'],
        'zh-cn': ['后', '前']
    },
    // new/ 注入版（id qrScanner）的積木分類名稱，和原作者的「二維條碼」分開
    qrScanner : {
        'ja': 'QRコードスキャナー',
        'ja-Hira': 'QRコードスキャナー',
        'en': 'QR Code Scanner',
        'zh-tw': 'QR Code 掃描',
        'zh-cn': '二维码扫描'
    }
};

// ue_cam 選單：後鏡頭、前鏡頭對應的 facingMode
const FacingModes = ['environment', 'user'];

const DefaultInterval = 300;

// 掃描相機時要求的攝影機寬度（4:3），以及送去辨識的畫面最大寬度
const CameraWidth = 1280;
const MaxScanWidth = 1920;

// zxing-wasm 的讀取設定：QR Code（含 Micro QR），反色、旋轉、縮小都試，最多 8 個
const ZXingOptions = {
    formats: ['QRCode'],
    tryHarder: true,
    tryInvert: true,
    tryRotate: true,
    tryDownscale: true,
    maxNumberOfSymbols: 8
};

const DefaultStageWidth = 480;
const DefaultStageHeight = 360;

const MakerAttributes = {
    color4f: [0.9, 0.6, 0.2, 0.7],
    diameter: 5
};

const Mode = {
    CAMERA: 1,
    STAGE: 2
};

class Scratch3QRCodeBlocks {
    constructor (runtime) {
        this.runtime = runtime;
        this.locale = this._getViewerLanguageCode();
        this._scanning = false;
        this._waiting = false; // 開始掃描相機，正在等攝影機
        this._timer = null;
        this._mode = null;
        this._interval = DefaultInterval;
        this._data = '';
        this._binaryData = null;
        this._codes = []; // 最近一次讀到的所有條碼（由上到下、由左到右）：{text, bytes, corners}
        this._scanToken = 0; // 停止或重新開始後，還沒讀完的那一次結果不要用
        this._zxing = null; // zxing-wasm 模組（載入前用 jsQR）
        this._zxingLoading = null;
        this._camera = null; // 指定的鏡頭：{deviceId} 或 {facingMode}
        this._cameraTrack = null; // 已經換成指定鏡頭的畫面
        this._savedMirror = null; // 開始掃描相機前的鏡像設定，停止時還原
        this._applying = false; // 正在換攝影機畫面
        this._transparencyInited = false;

        this.runtime.on('PROJECT_STOP_ALL', this.qrStop.bind(this));

        this._penSkinId = this.runtime.renderer.createPenSkin();
        this._penDrawableId = this.runtime.renderer.createDrawable(StageLayering.SPRITE_LAYER);
        this.runtime.renderer.updateDrawableProperties(this._penDrawableId, {skinId: this._penSkinId});
    }

    getInfo () {
        // 原作者的設定：這個擴充功能的相機預設不透明（Scratch 預設 50）。
        // 只在第一次設定，切換語言時重新產生積木不會把使用者設的透明度改回 0
        const stage = this.runtime.getTargetForStage();
        if (stage && !this._transparencyInited) {
            stage.videoTransparency = 0;
            this._transparencyInited = true;
        }

        this.locale = this._getViewerLanguageCode();
        return {
            id: 'qrcode',
            name: Message.qrCode[this.locale],
            blockIconURI: blockIconURI,
            menuIconURI: menuIconURI,
            //docsURI: 'https://',
            blocks: [
                {
                    opcode: 'qrStart',
                    text: Message.qrStart[this.locale],
                    blockType: BlockType.COMMAND,
                    arguments: {
                        INPUT: {
                            type: ArgumentType.STRING,
                            menu: 'inputMenu',
                            defaultValue: Message.qrCameraInput[this.locale]
                        }
                    }
                },
                {
                    opcode:'changewebcam',
                    text:Message.changeUsbWebcam[this.locale],
                    blockType:BlockType.COMMAND,
                },
                {
                    opcode:'ue_cam',
                    text: Message.ue_cam[this.locale],
                    blockType:BlockType.COMMAND,
                    arguments: {
                        WEBCAM: {
                            menu: 'UE_WEBCAM',
                            type: ArgumentType.STRING,
                            defaultValue: Message.ue_Webcam[this.locale][0]
                        }
                    }
                },
                {
                    opcode: 'qrStop',
                    text: Message.qrStop[this.locale],
                    blockType: BlockType.COMMAND
                },
                {
                    opcode: 'qrSetInterval',
                    text: Message.qrSetInterval[this.locale],
                    blockType: BlockType.COMMAND,
                    arguments: {
                        INTERVAL: {
                            type: ArgumentType.NUMBER,
                            menu: 'intervalMenu',
                            defaultValue: 0.3
                        }
                    }
                },
                {
                    opcode: 'qrScanning',
                    text: Message.qrScanning[this.locale],
                    blockType: BlockType.BOOLEAN
                },
                '---',
                {
                    opcode: 'qrData',
                    text: Message.qrData[this.locale],
                    blockType: BlockType.REPORTER
                },
                {
                    opcode: 'qrASCII',
                    text: Message.qrASCII[this.locale],
                    blockType: BlockType.REPORTER,
                    arguments: {
                        INDEX: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 1
                        }
                    }
                },
                {
                    opcode: 'qrCount',
                    text: Message.qrCount[this.locale],
                    blockType: BlockType.REPORTER
                },
                {
                    opcode: 'qrDataAt',
                    text: Message.qrDataAt[this.locale],
                    blockType: BlockType.REPORTER,
                    arguments: {
                        INDEX: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 1
                        }
                    }
                },
                {
                    opcode: 'qrReset',
                    text: Message.qrReset[this.locale],
                    blockType: BlockType.COMMAND
                },
                '---',
                {
                    opcode: 'qrSetCameraTransparency',
                    text: Message.qrSetCameraTransparency[this.locale],
                    arguments: {
                        TRANSPARENCY: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        }
                    }
                }
            ],
            menus: {
                inputMenu: {
                    acceptReporters: false,
                    items: [Message.qrCameraInput[this.locale], Message.qrStageInput[this.locale]]
                },
                intervalMenu: {
                    acceptReporters: false,
                    items: ['0.3', '0.5', '1']
                },
                UE_WEBCAM: {
                    acceptReporters: false,
                    items: Message.ue_Webcam[this.locale]
                }
            }
        }
    };


    _getViewerLanguageCode () {
        const locale = formatMessage.setup().locale;
        if (Locales.includes(locale)) {
            return locale;
        }
        return 'en';
    }

    _video () {
        return this.runtime.ioDevices ? this.runtime.ioDevices.video : null;
    }

    /** 選單的值 → Mode（不分存檔時的語言） */
    _inputMode (value) {
        if (qrCore.matchText(value, Message.qrCameraInput)) return Mode.CAMERA;
        if (qrCore.matchText(value, Message.qrStageInput)) return Mode.STAGE;
        return null;
    }

    _schedule (fn, ms) {
        clearTimeout(this._timer);
        this._timer = setTimeout(fn, ms);
    }

    _scan(){
        this._timer = null;
        const video = this._video();
        if(!this._scanning || (this._mode == Mode.CAMERA && !(video && video.videoReady))){
            this._scanning = false;
            this._clearMark();
            return;
        }

        let image = null;
        if(this._mode == Mode.CAMERA){
            const provider = video.provider;
            // 攝影機換成別的畫面（例如其他擴充功能重新開了攝影機）→ 再換回高解析度
            if (provider && provider._track && provider._track !== this._cameraTrack && !this._applying) {
                this._applyCamera();
            }
            image = this._grabCameraFrame(provider);
        } else if (this._mode == Mode.STAGE){
            image = this._grabStageFrame();
        }

        const token = this._scanToken;
        const started = Date.now();
        this._detect(image).then(codes => {
            if (token !== this._scanToken || !this._scanning) return;
            this._clearMark();
            if (codes.length > 0) {
                this._codes = codes;
                this._data = codes[0].text;
                this._binaryData = codes[0].bytes;
                // 橘框移到最上層，免得被 QR Code 角色蓋住
                const renderer = this.runtime.renderer;
                if (renderer.setDrawableOrder) {
                    renderer.setDrawableOrder(this._penDrawableId, Infinity, StageLayering.SPRITE_LAYER);
                }
                codes.forEach(c => this._drawMark(c.corners, image.width, image.height));
            }
            if (this._mode == Mode.STAGE) {
                this.runtime.renderer.draw();
            }
            // 電腦比較慢、一次掃描花很久時，拉長間隔（至少是掃描時間的 2 倍），免得畫面卡住
            const spent = Date.now() - started;
            this._schedule(this._scan.bind(this), Math.max(this._interval, spent * 2));
        });
    }

    /**
     * 讀出畫面裡的條碼：有 zxing-wasm 就用它（一次可讀好幾個），否則用 jsQR（一次一個）
     * @return {Promise<Array<{text: string, bytes: Array<number>, corners: Array<{x, y}>}>>} 條碼（已排序）
     */
    _detect (image) {
        if (!image) return Promise.resolve([]);
        if (!this._zxing) return Promise.resolve(this._detectJsQR(image));
        let imageData = image;
        if (typeof ImageData !== 'undefined' && !(image instanceof ImageData)) {
            imageData = new ImageData(image.data, image.width, image.height);
        }
        return this._zxing.readBarcodes(imageData, ZXingOptions)
            .then(results => {
                const codes = results.filter(r => r.isValid !== false).map(r => {
                    const bytes = qrCore.cutAtNull(r.bytes);
                    const p = r.position;
                    return {
                        text: r.text || this._decodeBinaryData(bytes, ''),
                        bytes: bytes,
                        corners: [p.topLeft, p.topRight, p.bottomRight, p.bottomLeft]
                    };
                });
                return qrCore.orderCodes(codes);
            })
            .catch(err => {
                console.warn('QR Code: zxing-wasm 讀取失敗，改用 jsQR', err);
                return this._detectJsQR(image);
            });
    }

    _detectJsQR (image) {
        let code = null;
        try {
            // attemptBoth：白底黑碼、黑底白碼（反色）都讀得到
            code = jsQR(image.data, image.width, image.height, {
                inversionAttempts: 'attemptBoth',
            });
        } catch (e) {
            code = null;
        }
        if (!code) return [];
        const bytes = qrCore.cutAtNull(code.binaryData);
        const l = code.location;
        return [{
            text: this._decodeBinaryData(bytes, code.data),
            bytes: bytes,
            corners: [l.topLeftCorner, l.topRightCorner, l.bottomRightCorner, l.bottomLeftCorner]
        }];
    }

    /**
     * 舞台畫面（上下翻正）。
     * 舞台的 WebGL 不保留畫面（preserveDrawingBuffer: false），畫面送出後再讀會是全黑，
     * 所以先自己重畫一次（不畫橘框，免得框線擋住 QR Code）再立刻讀，讀完畫回有框的畫面
     * @return {{data: Uint8ClampedArray, width: number, height: number}} 畫面
     */
    _grabStageFrame () {
        const renderer = this.runtime.renderer;
        const webgl = renderer.gl;
        renderer.updateDrawableVisible(this._penDrawableId, false);
        renderer.draw();
        const width = webgl.drawingBufferWidth;
        const height = webgl.drawingBufferHeight;
        const raw = new Uint8Array(width * height * 4);
        webgl.readPixels(0, 0, width, height, webgl.RGBA, webgl.UNSIGNED_BYTE, raw);
        renderer.updateDrawableVisible(this._penDrawableId, true);
        // readPixels 是由下往上，翻成由上往下
        const data = new Uint8ClampedArray(raw.length);
        const row = width * 4;
        for (let y = 0; y < height; y++) {
            data.set(raw.subarray((height - 1 - y) * row, (height - y) * row), y * row);
        }
        return {data, width, height};
    }

    /**
     * 用攝影機原本的解析度取一張畫面（Scratch 的 getFrame 只有 480×360，發票這類小又密的 QR Code 讀不到）。
     * 寬度超過 MaxScanWidth 時等比例縮小。取不到時改用 getFrame。
     * @return {?{data: Uint8ClampedArray, width: number, height: number}} 畫面
     */
    _grabCameraFrame (provider) {
        const v = provider && provider._video;
        if (v && v.videoWidth > 0 && v.videoHeight > 0 && typeof document !== 'undefined') {
            const scale = Math.min(1, MaxScanWidth / v.videoWidth);
            const width = Math.round(v.videoWidth * scale);
            const height = Math.round(v.videoHeight * scale);
            if (!this._grabCanvas) {
                this._grabCanvas = document.createElement('canvas');
                this._grabContext = this._grabCanvas.getContext('2d', {willReadFrequently: true});
            }
            const canvas = this._grabCanvas;
            if (canvas.width !== width) canvas.width = width;
            if (canvas.height !== height) canvas.height = height;
            try {
                this._grabContext.drawImage(v, 0, 0, width, height);
                return this._grabContext.getImageData(0, 0, width, height);
            } catch (e) {
                // 改用 getFrame
            }
        }
        const image = this._video().getFrame({
            format: Video.FORMAT_IMAGE_DATA,
            dimensions: Video.DIMENSIONS
        });
        return image || null;
    }

    /** 在舞台上畫出條碼的框（corners：畫面座標的四個角，由上往下） */
    _drawMark(corners, width, height){
        const widthScale = DefaultStageWidth / width;
        const heightScale = DefaultStageHeight / height;
        const pts = corners.map(p => ({
            x: (p.x - width / 2) * widthScale,
            y: (height / 2 - p.y) * heightScale
        }));
        for (let i = 0; i < pts.length; i++) {
            const a = pts[i];
            const b = pts[(i + 1) % pts.length];
            this.runtime.renderer.penLine(this._penSkinId, MakerAttributes, a.x, a.y, b.x, b.y);
        }
    }

    _clearMark(){
        this.runtime.renderer.penClear(this._penSkinId);
    }

    _decodeBinaryData(binaryData, fallback){
        let detected = false;
        try {
            detected = encoding.detect(binaryData);
        } catch (e) {
            detected = false;
        }
        const decoder = typeof TextDecoder === 'undefined' ? null : TextDecoder;
        return qrCore.decodeText(binaryData, detected, fallback, decoder);
    }

    _getGlobalVideoTransparency () {
        const stage = this.runtime.getTargetForStage();
        if (stage) {
            return stage.videoTransparency;
        }
        return 0;
    }

    /**
     * 換成 this._camera 指定的鏡頭。
     * 新版 new/ 的攝影機程式不看 window.now_webcamId，所以這裡自己用 getUserMedia 取得畫面，
     * 換掉 GUI 攝影機（video provider）的畫面來源；攝影機還沒開時，等開始掃描相機時再換。
     * @return {Promise<boolean>} 是否換成功
     */
    _applyCamera () {
        const video = this._video();
        const provider = video && video.provider;
        if (this._camera) {
            // 舊版 app/ 的攝影機程式（src/lib/video/camera.js）下次開攝影機時會用這個值
            window.now_webcamId = this._camera.deviceId || this._camera.facingMode;
        }
        if (!provider || !provider.enabled || !provider._video ||
            !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            return Promise.resolve(false);
        }
        // Scratch 原本只開 640×480；改開高解析度（4:3，舞台上的預覽才不會變形），小又密的 QR Code 才讀得到。
        // 攝影機做不到時瀏覽器會給最接近的解析度
        const constraints = {
            width: {ideal: CameraWidth},
            height: {ideal: CameraWidth * 3 / 4},
            aspectRatio: {ideal: 4 / 3}
        };
        if (this._camera && this._camera.deviceId) {
            constraints.deviceId = {exact: this._camera.deviceId};
        } else if (this._camera) {
            constraints.facingMode = this._camera.facingMode;
        } else if (provider._track && provider._track.getSettings) {
            // 沒指定鏡頭時沿用目前這顆
            const now = provider._track.getSettings().deviceId;
            if (now) constraints.deviceId = {exact: now};
        }
        this._applying = true;
        return navigator.mediaDevices.getUserMedia({audio: false, video: constraints}).then(stream => {
            this._applying = false;
            const p = video.provider;
            if (!p || !p.enabled || !p._video) {
                stream.getTracks().forEach(t => t.stop());
                return false;
            }
            const oldTrack = p._track;
            p._video.srcObject = stream;
            const playing = p._video.play();
            if (playing && playing.catch) playing.catch(() => {});
            p._track = stream.getVideoTracks()[0];
            this._cameraTrack = p._track;
            if (oldTrack && oldTrack !== p._track) oldTrack.stop();
            return true;
        })
            .catch(err => {
                this._applying = false;
                // 換不成功就繼續用原本的畫面；記住這個畫面，免得每次掃描都重試
                const p = video.provider;
                if (p && p._track) this._cameraTrack = p._track;
                console.warn('QR Code: 無法切換鏡頭或解析度', err);
                return false;
            });
    }

    /** 開始掃描相機後，等攝影機準備好才開始讀（停止時取消） */
    _waitCamera () {
        this._timer = null;
        if (!this._waiting) return;
        const video = this._video();
        if (!video) {
            this._waiting = false;
            return;
        }
        if (video.videoReady) {
            this._waiting = false;
            this._scanning = true;
            const provider = video.provider;
            if (provider && provider._track !== this._cameraTrack && !this._applying) {
                this._applyCamera();
            }
            this._scan();
        } else {
            video.enableVideo();
            this._schedule(this._waitCamera.bind(this), 500);
        }
    }

    _stopScan () {
        this._scanToken++;
        clearTimeout(this._timer);
        this._timer = null;
        this._scanning = false;
        this._waiting = false;
        this._clearMark();
    }

    qrStart(args, util) {
        const mode = this._inputMode(args.INPUT);
        if (!mode) return;
        if (this._scanning || this._waiting) {
            if (mode == this._mode) return;
            // 相機 ↔ 舞台：先停掉目前的掃描
            this.qrStop();
        }
        this._mode = mode;
        // 第一次開始掃描時才下載 zxing-wasm（約 1MB）；下載好之前用 jsQR
        if (!this._zxingLoading) {
            this._zxingLoading = qrLoader.loadZXing().then(mod => {
                this._zxing = mod;
            });
        }

        if(this._mode == Mode.CAMERA){
            const video = this._video();
            if (!video) return;
            if (this._savedMirror === null) this._savedMirror = video.mirror;
            video.setPreviewGhost(this._getGlobalVideoTransparency());
            video.mirror = false;
            video.enableVideo();
            this._waiting = true;
            this._waitCamera();
        } else if (this._mode == Mode.STAGE){
            this._scanning = true;
            this._scan();
        }
    }

    qrStop(args, util) {
        if(!this._scanning && !this._waiting){
            return;
        }
        const wasCamera = this._mode == Mode.CAMERA;
        this._stopScan();
        // 只關掉掃描相機時開的攝影機（掃舞台時不動攝影機）
        const video = this._video();
        if (wasCamera && video) {
            video.disableVideo();
            if (this._savedMirror !== null) video.mirror = this._savedMirror;
            this._savedMirror = null;
        }
    }

    qrSetInterval(args, util){
        const sec = Cast.toNumber(args.INTERVAL);
        // 太短會讓畫面變卡，最短 0.05 秒
        this._interval = Math.max(50, (sec > 0 ? sec : DefaultInterval / 1000) * 1000);
    }

    qrScanning(args, util){
        return this._scanning;
    }

    qrData(args, util) {
        return this._data;
    }

    qrASCII(args, util) {
        if(this._data.length == 0 || !this._binaryData || this._binaryData.length == 0){
            return 0;
        }
        const index = Cast.toNumber(args.INDEX) - 1;
        if (index < 0 || index >= this._data.length) {
            return 0;
        }

        const encoder = new TextEncoder();
        const codes = encoder.encode(this._data.charAt(index));
        if(codes.length != 1 && codes[0] > 127){
            return 0;
        }
        return codes[0];
    }

    qrReset(args, util) {
        this._data = '';
        this._binaryData = null;
        this._codes = [];
    }

    qrCount(args, util) {
        return this._codes.length;
    }

    qrDataAt(args, util) {
        const index = Cast.toNumber(args.INDEX) - 1;
        const code = this._codes[index];
        return code ? code.text : '';
    }

    qrSetCameraTransparency(args, util) {
        const transparency = Cast.toNumber(args.TRANSPARENCY);
        const stage = this.runtime.getTargetForStage();
        if (stage) {
            stage.videoTransparency = transparency;
        }
        const video = this._video();
        if (video) video.setPreviewGhost(transparency);
    }

    /** 切換鏡頭（estea chen）：換成攝影機清單裡的下一顆 */
    changewebcam(){
        const video = this._video();
        const provider = video && video.provider;
        if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
        const track = provider && provider._track;
        const settings = track && track.getSettings ? track.getSettings() : {};
        // 攝影機清單要在取得攝影機權限後才有 deviceId 和名稱，所以每次切換時才讀
        return navigator.mediaDevices.enumerateDevices().then(devices => {
            const cameras = devices.filter(d => d.kind == 'videoinput');
            const current = settings.deviceId || (this._camera && this._camera.deviceId) || '';
            const next = qrCore.nextCamera(cameras, current, track ? track.label : '');
            if (!next) return false;
            this._camera = {deviceId: next.deviceId};
            this._cameraTrack = null;
            return this._applyCamera();
        })
            .then(() => {}, err => {
                console.warn('QR Code: 無法讀取攝影機清單', err);
            });
    }

    /** 使用[後／前]鏡頭（estea chen）：用 facingMode 指定 */
    ue_cam(args){
        let facingMode = null;
        for (let i = 0; i < FacingModes.length; i++) {
            if (qrCore.matchText(args.WEBCAM, Message.ue_Webcam, i)) {
                facingMode = FacingModes[i];
                break;
            }
        }
        if (!facingMode) return;
        this._camera = {facingMode: facingMode};
        this._cameraTrack = null;
        return this._applyCamera().then(() => {});
    }
}

module.exports = Scratch3QRCodeBlocks;
