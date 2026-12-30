# 第三方套件與模型授權（OSEP 自製插件）

本檔列出 Andrew Yang 製作的 OSEP 插件（`claude`、`textSentiment`、`faceExpressionMediapipe`、
`decisionTree`、`yoloDetection`、`arduinoUno`，以及改寫的 `qrcode`、`text2speech` 等）與插件說明網站 `plugin-docs/` 用到的第三方套件、資料與模型。

## 本 repo 的授權

- **整個專案**：GNU Affero General Public License v3.0（AGPL-3.0-only，見 `LICENSE`）。原作者 2026-12-13 上傳新版原始碼（以 Scratch 5.x 為基礎）時，由 BSD-3-Clause 改成這個授權。
- **Andrew Yang 製作的檔案**：開頭標有 `Copyright (c) 2026 Andrew Yang` 與 `SPDX-License-Identifier: BSD-3-Clause` 的檔案，單獨取用時可依 BSD-3-Clause（條文見 `LICENSE-BSD-3-Clause.txt`）。BSD-3-Clause 與 AGPL-3.0 相容；和本專案其他程式合在一起散布時（例如打包好的 `new/gui.js`），整體依 AGPL-3.0。
- **較早版本的 Scratch 程式**：以 BSD-3-Clause 釋出，著作權聲明與條文保留在 `LICENSE-BSD-3-Clause.txt`。
- Scratch 的商標（名稱、標誌、角色圖案）見 `TRADEMARK`。

以下第三方項目的授權資訊於 2026-11-21 依各專案的 GitHub／Hugging Face 頁面核對。

## 包含在本 repo 內的第三方資料

| 名稱 | 用在 | 授權 | 來源 |
|---|---|---|---|
| OpenCC 字典（TSCharacters、TWVariantsRev） | `textSentiment/t2s.js`：繁體轉簡體對照表，由 opencc-js 1.4.2 產生 | Apache License 2.0 | https://github.com/BYVoid/OpenCC |
| YOLOX-Nano、YOLOX-Tiny ONNX 模型（Megvii，release 0.1.1rc0，未修改） | `yoloDetection`：`static/osep/yolox/`（同資料夾附 LICENSE 與 NOTICE.txt） | Apache License 2.0 | https://github.com/Megvii-BaseDetection/YOLOX |
| AVR-LibC（含數學函式庫 libm）、libgcc | `arduinoUno/fw-hex.js`：直譯韌體 `firmware/osep_uno_fw.c` 用 avr-gcc 7.3.0（Arduino 的 `7.3.0-atmel3.6.1-arduino7` 工具鏈）編譯時連結進去，以編譯後的 Intel HEX 形式散布，也會燒進學生的 Arduino Uno | AVR-LibC：Modified BSD License（條文見 `source/scratch-vm/src/extensions/scratch3_arduinoUno/firmware/LICENSE-avr-libc.txt`）；libgcc：GPL v3 加 GCC Runtime Library Exception（編譯產物不受 GPL 限制） | https://github.com/avrdudes/avr-libc<br>https://gcc.gnu.org/onlinedocs/libstdc++/manual/license.html |
| scratch-blocks 的積木文字與參數定義（`blocks_vertical/*.js`、`msg/messages.js`、`msg/scratch_msgs.js` 的 en／zh-tw／zh-cn） | `claude/core-blocks.js`：由 `scratch3_claude/tools/make-core-blocks.js` 從 node_modules 的 scratch-blocks 產生，「讓 Claude 看程式」把內建積木轉成文字時用 | Apache License 2.0（Copyright Massachusetts Institute of Technology；翻譯來自 Scratch 的 Transifex 社群） | https://github.com/scratchfoundation/scratch-blocks |
| scratchblocks 3.6.4（`build/scratchblocks.min.js` 與 `locales/zh-tw.json`，未修改） | 積木小幫手（`static/osep/block-helper/`）：把回答裡的積木程式畫成積木圖；放在 `static/osep/block-helper/vendor/`，同資料夾附 `scratchblocks-LICENSE.txt` | MIT License | https://github.com/scratchblocks/scratchblocks |

## 執行時從網路載入（不包含在本 repo 內）

這些檔案在使用者的瀏覽器執行插件時才從 CDN 或模型網站下載，本 repo 沒有重新散布。

| 名稱 | 用在 | 授權 | 來源 |
|---|---|---|---|
| Transformers.js 4.3.2（`@huggingface/transformers`） | textSentiment | Apache License 2.0 | https://github.com/huggingface/transformers.js |
| Erlangshen-Roberta-110M-Sentiment（中文情緒模型） | textSentiment | Apache License 2.0 | 原始模型：https://huggingface.co/IDEA-CCNL/Erlangshen-Roberta-110M-Sentiment<br>實際下載的 ONNX 轉換版：https://huggingface.co/onnx-community/Erlangshen-Roberta-110M-Sentiment-ONNX（頁面未標示授權，依原始模型） |
| DistilBERT base uncased fine-tuned SST-2（英文情緒模型） | textSentiment | Apache License 2.0 | 原始模型：https://huggingface.co/distilbert/distilbert-base-uncased-finetuned-sst-2-english<br>實際下載的 ONNX 轉換版：https://huggingface.co/Xenova/distilbert-base-uncased-finetuned-sst-2-english |
| MediaPipe Tasks Vision 1.2.2（`@mediapipe/tasks-vision`） | faceExpressionMediapipe | Apache License 2.0 | https://github.com/google-ai-edge/mediapipe |
| MediaPipe Face Landmarker 模型（`face_landmarker.task`） | faceExpressionMediapipe | Apache License 2.0 | https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker<br>模型卡：https://huggingface.co/litert-community/MediaPipe-FaceLandmarker |
| ONNX Runtime Web 1.24.3（`onnxruntime-web`） | yoloDetection | MIT License | https://github.com/microsoft/onnxruntime |
| zxing-wasm 3.1.7（讀取器 `zxing-wasm/reader` 與 `zxing_reader.wasm`） | QR Code 修正版（qrcode／new/ 的 qrScanner） | MIT License（zxing-wasm）；內含 zxing-cpp（Apache License 2.0）、zint（BSD 3-Clause License） | https://github.com/Sec-ant/zxing-wasm<br>https://github.com/zxing-cpp/zxing-cpp |
| Noto Sans TC 字型（Google Fonts） | plugin-docs 網站 | SIL Open Font License 1.1 | https://fonts.google.com/noto/specimen/Noto+Sans+TC |
| taiwan-atlas 2021.9.20（`towns-10t.json`，鄉鎮市區界線） | airbox 設備編號查詢網站的產生腳本 `airbox/tools/update-data.js`（執行腳本時下載；網頁裡只存判斷出的縣市、鄉鎮名稱） | MIT License（程式）；地理資料源自內政部「鄉鎮市區界線(TWD97經緯度)」，政府資料開放授權條款第 1 版 | https://github.com/dkaoster/taiwan-atlas<br>https://data.gov.tw/dataset/7441 |

## 其他說明

- **claude**：用使用者自己輸入的 API 金鑰直接連 Anthropic Messages API，沒有包含 Anthropic 的程式碼；使用時須遵守 Anthropic 的使用條款。
- **yoloDetection**：COCO 80 類的類別名稱（英文）依 YOLOX 原專案；中文名稱為自行翻譯。
- **decisionTree**：沒有使用第三方套件。範例資料「打網球」是 Quinlan 的經典決策樹教材資料。
- **LASS（gasoLASS／lassAirbox）與 airbox 網站**：空氣盒子資料由 `source/scratch-vm/src/extensions/scratch3_lass/gas/Code.gs` 從 Edimax 空氣盒子網站（airbox.edimaxcloud.com）的公開地圖資料轉存，Edimax 沒有公開這個資料介面的文件與授權條款。`airbox/index.html` 內嵌的設備清單（名稱、設備編號、經緯度）是某個時間點的快照。
- **QR Code（原作者 Sugiura Lab 的 `qrcode`；修正版在 new/ 叫 `qrScanner`）**：用 jsQR 1.4.0（Apache License 2.0，https://github.com/cozmo/jsQR）讀 QR Code、encoding-japanese 2.0.0（MIT License，https://github.com/polygonplanet/encoding.js）判斷文字編碼。兩者是 npm 套件，由原作者的版本打包進 `app/`、`new/gui.js`，修正版沿用同一份。修正版另外在執行時從 CDN 載入 zxing-wasm（見上表），載入失敗時改用 jsQR。QR Code 是 DENSO WAVE 的註冊商標。
- **文字轉語音（`text2speech`；new/ 的 `textToSpeech`，卡片「語音朗讀」）**：
  - `source/scratch-vm/src/extensions/scratch3_text2speech/index.js` 改寫自 Scratch 官方 scratch-vm 1.3.18 的 `scratch3_text2speech`（Copyright (c) 2016, Massachusetts Institute of Technology，BSD-3-Clause，條文見 `LICENSE-BSD-3-Clause.txt`，https://github.com/scratchfoundation/scratch-vm ）。保留原本的著作權聲明；改寫部分（瀏覽器聲音、切段、停止、語速音高音量等）與 `tts-core.js`、`translation.js` 為 Andrew Yang 所寫。依 BSD-3-Clause，未經許可不得以 MIT 或 Scratch 的名義為改寫版背書或推廣。積木文字沿用 Scratch 官方翻譯（scratch-l10n）。
  - 「Scratch 語音」連到 Scratch 基金會的語音服務 `synthesis-service.scratch.mit.edu`（背後是 Amazon Polly），在使用者的瀏覽器執行時才連線，本 repo 不含任何語音資料。這個服務沒有公開的使用條款，Scratch 基金會可能隨時變更或限制。
  - 「瀏覽器聲音」用瀏覽器內建的 Web Speech API（`speechSynthesis`），聲音由使用者的作業系統或瀏覽器提供（例如 Microsoft、Google、Apple），本 repo 不含也不散布這些聲音；聲音的使用範圍依各廠商的授權條款，把唸出的聲音錄下來做商業用途前請先確認。
- **Arduino Uno 燒錄（`arduinoUno`）**：直譯韌體只用 AVR-LibC，沒有使用 Arduino 核心程式（ArduinoCore-avr）和 Servo 函式庫（兩者是 LGPL 2.1），伺服馬達、超音波、PWM、序列埠、蜂鳴器、WS2812 燈條、DHT11、I2C LCD 都是自己寫的（只參照公開的通訊協定與函式庫的行為，沒有複製它們的程式碼），所以燒進板子的韌體不受 LGPL 限制。面板產生的 Arduino C 程式碼（給使用者自己貼到 Arduino IDE）會 `#include` Servo、Adafruit NeoPixel（LGPL 3.0）、Adafruit DHT sensor library（MIT）、LiquidCrystal I2C 等函式庫並使用 Arduino 核心，那是使用者自己安裝、編譯，本 repo 不散布。燒錄透過板子上原有的 Optiboot bootloader，本 repo 不包含也不修改它。Arduino 是 Arduino SA 的商標，本擴充功能與 Arduino SA 無關。
- **台語語音辨識（Breeze）（`taigiToText`）**：錄音送到 Hugging Face Space `justinahsu/taigi-asr`（https://huggingface.co/spaces/justinahsu/taigi-asr ，Apache License 2.0）辨識，本 repo 不含模型。模型是聯發創新基地（MediaTek Research）與陽明交大語音 AI 研究中心的 Breeze ASR 26（Apache License 2.0，https://huggingface.co/MediaTek-Research/Breeze-ASR-26 ），實際執行的是轉檔版 `phate334/Breeze-ASR-26-int8-CT2`（Apache License 2.0）。
- **卡片圖**：由 `osep_new_patch/card_art/` 的自製腳本產生，著作權屬 Andrew Yang，依 BSD-3-Clause（條文見 `LICENSE-BSD-3-Clause.txt`）。
