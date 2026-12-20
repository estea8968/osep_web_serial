// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/*
 * 編譯直譯韌體 osep_uno_fw.c → ../fw-hex.js（開發用，學生不需要）
 *
 * 需要 avr-gcc：裝 arduino-cli 後執行 `arduino-cli core install arduino:avr`，
 * 工具鏈會在 %LOCALAPPDATA%\Arduino15\packages\arduino\tools\avr-gcc\<版本>\bin。
 * 用法：node build-fw.js [avr-gcc 的 bin 資料夾]
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const {execFileSync} = require('child_process');

const PROG_ADDR = 0x3800;

const findBin = () => {
    if (process.argv[2]) return process.argv[2];
    const base = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), '.arduino15'),
        process.env.LOCALAPPDATA ? 'Arduino15' : '', 'packages', 'arduino', 'tools', 'avr-gcc');
    const vers = fs.readdirSync(base).sort();
    return path.join(base, vers[vers.length - 1], 'bin');
};

const bin = findBin();
const exe = name => path.join(bin, name + (process.platform === 'win32' ? '.exe' : ''));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'osepfw-'));
const elf = path.join(tmp, 'fw.elf');
const hexFile = path.join(tmp, 'fw.hex');

execFileSync(exe('avr-gcc'), ['-mmcu=atmega328p', '-DF_CPU=16000000UL', '-Os', '-Wall', '-std=gnu11',
    '-ffunction-sections', '-fdata-sections', '-Wl,--gc-sections',
    '-o', elf, path.join(__dirname, 'osep_uno_fw.c'), '-lm'], {stdio: 'inherit'});
execFileSync(exe('avr-objcopy'), ['-O', 'ihex', '-R', '.eeprom', elf, hexFile]);
const size = execFileSync(exe('avr-size'), [elf]).toString();
console.log(size);

const hex = fs.readFileSync(hexFile, 'utf8').replace(/\r/g, '').trim();
// 檢查韌體沒有超過指令碼的起點
let maxAddr = 0;
let base = 0;
hex.split('\n').forEach(line => {
    const n = parseInt(line.substr(1, 2), 16);
    const addr = parseInt(line.substr(3, 4), 16);
    const type = parseInt(line.substr(7, 2), 16);
    if (type === 0) maxAddr = Math.max(maxAddr, base + addr + n);
    if (type === 2) base = parseInt(line.substr(9, 4), 16) << 4;
});
if (maxAddr > PROG_ADDR) throw new Error('韌體太大：0x' + maxAddr.toString(16) + ' 超過 0x' + PROG_ADDR.toString(16) + '');
console.log('韌體大小 ' + maxAddr + ' bytes（上限 ' + PROG_ADDR + '）');

const out = '// Copyright (c) 2026 Andrew Yang\n// SPDX-License-Identifier: BSD-3-Clause\n' +
    '/* 直譯韌體（firmware/osep_uno_fw.c 用 avr-gcc 編譯，firmware/build-fw.js 產生，不要手改）。\n' +
    ' * 韌體連結了 avr-libc（含數學函式庫），授權見 repo 根目錄的 THIRD_PARTY_NOTICES.md */\n' +
    'module.exports = {\n    version: 1,\n    progAddr: 0x' + PROG_ADDR.toString(16) + ',\n    hex: [\n' +
    hex.split('\n').map(l => "        '" + l + "'").join(',\n') + '\n    ].join(\'\\n\')\n};\n';
fs.writeFileSync(path.join(__dirname, '..', 'fw-hex.js'), out);
console.log('已寫入 fw-hex.js');
