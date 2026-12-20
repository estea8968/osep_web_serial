// Copyright (c) 2026 Andrew Yang
// SPDX-License-Identifier: BSD-3-Clause
/*
 * OSEP「Arduino Uno 燒錄」直譯韌體（ATmega328P、16 MHz）
 *
 * 只用 avr-libc（不用 Arduino 核心、Servo 函式庫），整個擴充功能維持 BSD-3-Clause。
 * 學生的積木程式由瀏覽器編成指令碼，和這個韌體合成一個 .hex，經 Uno 的 Optiboot 燒進快閃記憶體：
 *   0x0000 ～ 0x37FF  這個韌體
 *   0x3800 ～ 0x7DFF  指令碼（PROG_ADDR，格式見 uno-bytecode.js）
 *   0x7E00 ～         Optiboot（不動）
 * 燒完拔掉電腦也能獨立運行。各指令的行為必須和 uno-cgen.js 產生的 Arduino C 程式一致。
 *
 * 編譯：node build-fw.js（產生 ../fw-hex.js）
 */
#include <avr/io.h>
#include <avr/interrupt.h>
#include <avr/pgmspace.h>
#include <util/delay.h>
#include <math.h>
#include <string.h>
#include <stdint.h>

#define PROG_ADDR 0x3800u
#define HEADER_LEN 10u
#define FW_VERSION 1
#define STACK_MAX 32
#define VAR_MAX 100
#define SERVO_MAX 8

/* ---------- 指令（和 uno-bytecode.js 的 OP 一致） ---------- */
enum {
    OP_HALT = 0x00, OP_PUSH = 0x01, OP_LOAD = 0x02, OP_STORE = 0x03, OP_POP = 0x04,
    OP_ADD = 0x10, OP_SUB, OP_MUL, OP_DIV, OP_MOD, OP_NEG, OP_LT, OP_GT, OP_EQ,
    OP_AND, OP_OR, OP_NOT, OP_RANDOM, OP_ROUND, OP_MATH,
    OP_JMP = 0x20, OP_JZ = 0x21,
    OP_DELAY = 0x30, OP_DWRITE, OP_PWM, OP_DREAD, OP_AREAD, OP_BUTTON, OP_SERVO, OP_ULTRA,
    OP_TONE = 0x38, OP_NOTONE, OP_NEO_SETUP, OP_NEO_PIXEL, OP_NEO_FILL, OP_NEO_CLEAR, OP_NEO_BRIGHT, OP_DHT,
    OP_PNUM = 0x40, OP_PSTR, OP_PNL,
    OP_LCD_INIT = 0x43, OP_LCD_AT, OP_LCD_STR, OP_LCD_NUM, OP_LCD_CLEAR, OP_LCD_LIGHT
};

/* ---------- 時間（Timer0，和 Arduino 一樣：快速 PWM、除頻 64，每 4 us 一格、1.024 ms 溢位一次） ---------- */
static volatile uint32_t t0_ovf = 0;

ISR(TIMER0_OVF_vect) {
    t0_ovf++;
}

static uint32_t micros(void) {
    uint8_t s = SREG;
    cli();
    uint32_t m = t0_ovf;
    uint8_t t = TCNT0;
    if ((TIFR0 & _BV(TOV0)) && (t < 255)) m++;
    SREG = s;
    return ((m << 8) + t) * 4;
}

static void delay_ms(uint32_t ms) {
    uint32_t start = micros();
    while (ms > 0) {
        while (ms > 0 && (micros() - start) >= 1000) {
            ms--;
            start += 1000;
        }
    }
}

/* ---------- 腳位 ---------- */
/* 0～7 = PORTD、8～13 = PORTB、14～19（A0～A5）= PORTC */
static volatile uint8_t *pin_port(uint8_t p) {
    if (p < 8) return &PORTD;
    if (p < 14) return &PORTB;
    return &PORTC;
}
static volatile uint8_t *pin_ddr(uint8_t p) {
    if (p < 8) return &DDRD;
    if (p < 14) return &DDRB;
    return &DDRC;
}
static volatile uint8_t *pin_in(uint8_t p) {
    if (p < 8) return &PIND;
    if (p < 14) return &PINB;
    return &PINC;
}
static uint8_t pin_mask(uint8_t p) {
    if (p < 8) return _BV(p);
    if (p < 14) return _BV(p - 8);
    return _BV(p - 14);
}

static uint8_t servo_mode = 0; /* Timer1 用在伺服馬達時，腳位 9、10 不能 PWM（和 Arduino Servo 一樣） */

static void pwm_off(uint8_t p) {
    switch (p) {
    case 3: TCCR2A &= ~_BV(COM2B1); break;
    case 5: TCCR0A &= ~_BV(COM0B1); break;
    case 6: TCCR0A &= ~_BV(COM0A1); break;
    case 9: if (!servo_mode) TCCR1A &= ~_BV(COM1A1); break;
    case 10: if (!servo_mode) TCCR1A &= ~_BV(COM1B1); break;
    case 11: TCCR2A &= ~_BV(COM2A1); break;
    }
}

static void pin_write(uint8_t p, uint8_t v) {
    volatile uint8_t *port = pin_port(p);
    uint8_t m = pin_mask(p);
    uint8_t s = SREG;
    cli();
    if (v) *port |= m; else *port &= ~m;
    SREG = s;
}

static void set_output(uint8_t p) {
    uint8_t s = SREG;
    cli();
    *pin_ddr(p) |= pin_mask(p);
    SREG = s;
}

static void set_input(uint8_t p, uint8_t pullup) {
    uint8_t s = SREG;
    cli();
    *pin_ddr(p) &= ~pin_mask(p);
    if (pullup) *pin_port(p) |= pin_mask(p); else *pin_port(p) &= ~pin_mask(p);
    SREG = s;
}

static uint8_t pin_read(uint8_t p) {
    return (*pin_in(p) & pin_mask(p)) ? 1 : 0;
}

static void digital_write(uint8_t p, uint8_t v) {
    set_output(p);
    pwm_off(p);
    pin_write(p, v);
}

static void analog_write(uint8_t p, int16_t v) {
    if (v < 0) v = 0;
    if (v > 255) v = 255;
    set_output(p);
    if (v == 0) { digital_write(p, 0); return; }
    if (v == 255) { digital_write(p, 1); return; }
    switch (p) {
    case 3: TCCR2A |= _BV(COM2B1); OCR2B = v; return;
    case 5: TCCR0A |= _BV(COM0B1); OCR0B = v; return;
    case 6: TCCR0A |= _BV(COM0A1); OCR0A = v; return;
    case 9: if (!servo_mode) { TCCR1A |= _BV(COM1A1); OCR1A = v; return; } break;
    case 10: if (!servo_mode) { TCCR1A |= _BV(COM1B1); OCR1B = v; return; } break;
    case 11: TCCR2A |= _BV(COM2A1); OCR2A = v; return;
    }
    digital_write(p, v >= 128); /* 不是 PWM 腳位：和 Arduino 的 analogWrite 一樣 */
}

static uint16_t analog_read(uint8_t ch) {
    ADMUX = _BV(REFS0) | (ch & 0x07);
    ADCSRA = _BV(ADEN) | _BV(ADPS2) | _BV(ADPS1) | _BV(ADPS0);
    ADCSRA |= _BV(ADSC);
    while (ADCSRA & _BV(ADSC)) {}
    return ADC;
}

/* ---------- 伺服馬達（Timer1，0.5 us 一格，20 ms 一個週期，和 Arduino Servo 的作法相同） ---------- */
typedef struct {
    volatile uint8_t *port;
    uint8_t mask;
    uint8_t pin;
    volatile uint16_t ticks;
} servo_t;
static servo_t servos[SERVO_MAX];
static volatile uint8_t servo_count = 0;
static volatile int8_t servo_ch = -1;

ISR(TIMER1_COMPA_vect) {
    if (servo_ch < 0) {
        TCNT1 = 0;
    } else if (servo_ch < servo_count) {
        *servos[servo_ch].port &= ~servos[servo_ch].mask;
    }
    servo_ch++;
    if (servo_ch < servo_count) {
        *servos[servo_ch].port |= servos[servo_ch].mask;
        OCR1A = TCNT1 + servos[servo_ch].ticks;
    } else {
        uint16_t now = TCNT1;
        OCR1A = (now + 4 < 40000u) ? 40000u : now + 4;
        servo_ch = -1;
    }
}

static void servo_write(uint8_t p, float angle) {
    if (angle < 0) angle = 0;
    if (angle > 180) angle = 180;
    uint16_t us = (uint16_t)(544 + (long)(angle) * (2400 - 544) / 180);
    uint16_t ticks = us * 2;
    uint8_t i;
    for (i = 0; i < servo_count; i++) {
        if (servos[i].pin == p) break;
    }
    if (i == servo_count) {
        if (servo_count >= SERVO_MAX) return;
        pwm_off(p);
        set_output(p);
        pin_write(p, 0);
        servos[i].port = pin_port(p);
        servos[i].mask = pin_mask(p);
        servos[i].pin = p;
        servos[i].ticks = ticks;
        uint8_t s = SREG;
        cli();
        servo_count++;
        if (!servo_mode) {
            servo_mode = 1;
            TCCR1A = 0;
            TCCR1B = _BV(CS11); /* 除頻 8 → 0.5 us */
            TCNT1 = 0;
            servo_ch = -1;
            OCR1A = 100;
            TIFR1 = _BV(OCF1A);
            TIMSK1 |= _BV(OCIE1A);
        }
        SREG = s;
        return;
    }
    uint8_t s = SREG;
    cli();
    servos[i].ticks = ticks;
    SREG = s;
}

/* ---------- 超音波（HC-SR04）：和 pulseIn(echo, HIGH, 30000) / 58.0 一樣，逾時回傳 0 ---------- */
static float ultrasonic_cm(uint8_t trig, uint8_t echo) {
    pwm_off(trig);
    set_output(trig);
    set_input(echo, 0);
    pin_write(trig, 0);
    _delay_us(2);
    pin_write(trig, 1);
    _delay_us(10);
    pin_write(trig, 0);
    uint32_t start = micros();
    while (pin_read(echo)) {           /* 等上一個脈衝結束 */
        if (micros() - start >= 30000) return 0;
    }
    while (!pin_read(echo)) {          /* 等脈衝開始 */
        if (micros() - start >= 30000) return 0;
    }
    uint32_t t0 = micros();
    while (pin_read(echo)) {           /* 量脈衝長度 */
        if (micros() - start >= 30000) return 0;
    }
    return (float)(micros() - t0) / 58.0f;
}

/* ---------- 序列埠（9600 bps，和產生的 C 程式的 Serial.begin(9600) 一樣） ---------- */
static void uart_init(void) {
    UCSR0A = _BV(U2X0);
    UBRR0 = 207;
    UCSR0B = _BV(TXEN0);
    UCSR0C = _BV(UCSZ01) | _BV(UCSZ00);
}
static void uart_put(char c) {
    while (!(UCSR0A & _BV(UDRE0))) {}
    UDR0 = c;
}
typedef void (*put_fn)(char);
static void ulong_out(uint32_t v, put_fn put) {
    char buf[11];
    uint8_t n = 0;
    do { buf[n++] = '0' + (v % 10); v /= 10; } while (v);
    while (n) put(buf[--n]);
}
/* 數字格式：整數不帶小數點；否則最多 4 位小數、去掉尾端的 0（和 C 程式的 osepPrint 一樣） */
static void print_num(float x, put_fn put) {
    if (isnan(x)) { put('N'); put('a'); put('N'); return; }
    if (x < 0) { put('-'); x = -x; }
    if (isinf(x) || x >= 4.0e9f) {
        const char *s = "Infinity";
        while (*s) put(*s++);
        return;
    }
    uint32_t ip = (uint32_t)x;
    uint32_t fr = (uint32_t)((x - (float)ip) * 10000.0f + 0.5f);
    if (fr >= 10000) { ip++; fr -= 10000; }
    ulong_out(ip, put);
    if (fr) {
        char d[4];
        uint8_t i, n = 4;
        for (i = 0; i < 4; i++) { d[3 - i] = '0' + (fr % 10); fr /= 10; }
        while (n > 0 && d[n - 1] == '0') n--;
        put('.');
        for (i = 0; i < n; i++) put(d[i]);
    }
}

/* ---------- 蜂鳴器：和 Arduino 的 tone()／noTone() 一樣用 Timer2（CTC、中斷切換腳位）；響的時候腳位 3、11 不能 PWM ---------- */
static volatile uint8_t *tone_port;
static volatile uint8_t tone_mask;
static int8_t tone_pin = -1;

ISR(TIMER2_COMPA_vect) {
    *tone_port ^= tone_mask;
}

static void no_tone(uint8_t p) {
    if (tone_pin == (int8_t)p) {
        TIMSK2 &= ~_BV(OCIE2A);
        TCCR2A = _BV(WGM20);                      /* 還原 PWM 設定（和 Arduino 的 noTone 一樣） */
        TCCR2B = (TCCR2B & 0xF8) | _BV(CS22);
        OCR2A = 0;
        tone_pin = -1;
    }
    pwm_off(p);
    pin_write(p, 0);
}

/* 頻率小於 31 Hz 當作休止（停止發聲） */
static void tone_start(uint8_t p, float hz) {
    if (!(hz >= 31)) { no_tone(p); return; }
    if (tone_pin >= 0 && tone_pin != (int8_t)p) return; /* 和 Arduino 一樣：同時只能一個腳位發聲 */
    uint16_t f = hz > 65535 ? 65535 : (uint16_t)hz;
    if (tone_pin < 0) {
        uint8_t s = SREG;
        cli();
        TCCR2A = _BV(WGM21);
        TCCR2B = _BV(CS20);
        tone_port = pin_port(p);
        tone_mask = pin_mask(p);
        tone_pin = (int8_t)p;
        SREG = s;
    }
    pwm_off(p);
    set_output(p);
    /* 除頻的選法和 Arduino 的 tone() 相同，頻率才會一樣 */
    uint32_t ocr = F_CPU / f / 2 - 1;
    uint8_t ps = 1;
    if (ocr > 255) {
        ocr = F_CPU / f / 2 / 8 - 1; ps = 2;
        if (ocr > 255) { ocr = F_CPU / f / 2 / 32 - 1; ps = 3; }
        if (ocr > 255) {
            ocr = F_CPU / f / 2 / 64 - 1; ps = 4;
            if (ocr > 255) { ocr = F_CPU / f / 2 / 128 - 1; ps = 5; }
            if (ocr > 255) {
                ocr = F_CPU / f / 2 / 256 - 1; ps = 6;
                if (ocr > 255) { ocr = F_CPU / f / 2 / 1024 - 1; ps = 7; }
            }
        }
    }
    TCCR2B = (TCCR2B & 0xF8) | ps;
    OCR2A = (uint8_t)ocr;
    TIMSK2 |= _BV(OCIE2A);
}

/* ---------- WS2812（NeoPixel）燈條：GRB、800 kHz；亮度的算法和 Adafruit NeoPixel 函式庫一樣 ---------- */
#define NEO_MAX 100
static uint8_t neo_buf[NEO_MAX * 3];
static uint16_t neo_n = 0;
static uint8_t neo_pin = 0xFF;
static uint8_t neo_bright = 0;  /* 亮度 + 1；0 表示最亮（不縮放） */
static uint32_t neo_end = 0;

static uint8_t color255(float v) {
    return v <= 0 ? 0 : (v >= 255 ? 255 : (uint8_t)v);
}

/* 每個位元 20 個時脈（1.25 us）：0 = 高 5 個時脈（0.31 us）、1 = 高 11 個時脈（0.69 us） */
static void neo_show(void) {
    if (neo_pin > 19 || !neo_n) return;
    while (micros() - neo_end < 300) {} /* 兩次送出之間至少 300 us（重設訊號） */
    volatile uint8_t *port = pin_port(neo_pin);
    uint8_t mask = pin_mask(neo_pin);
    uint8_t *p = neo_buf;
    uint16_t i = neo_n * 3;
    uint8_t s = SREG;
    cli();
    uint8_t hi = *port | mask;
    uint8_t lo = *port & ~mask;
    while (i--) {
        uint8_t b = *p++;
        uint8_t n;
        __asm__ volatile(
            "ldi %[n], 8"           "\n\t"
            "1:"                    "\n\t"
            "st %a[port], %[hi]"    "\n\t"
            "nop"                   "\n\t"
            "nop"                   "\n\t"
            "sbrs %[b], 7"          "\n\t"
            "st %a[port], %[lo]"    "\n\t"
            "nop"                   "\n\t"
            "nop"                   "\n\t"
            "nop"                   "\n\t"
            "nop"                   "\n\t"
            "nop"                   "\n\t"
            "st %a[port], %[lo]"    "\n\t"
            "lsl %[b]"              "\n\t"
            "nop"                   "\n\t"
            "nop"                   "\n\t"
            "dec %[n]"              "\n\t"
            "brne 1b"               "\n\t"
            : [b] "+r" (b), [n] "=&d" (n)
            : [port] "e" (port), [hi] "r" (hi), [lo] "r" (lo)
            : "memory");
    }
    SREG = s;
    neo_end = micros();
}

static void neo_setup(uint8_t p, uint16_t count) {
    neo_pin = p;
    neo_n = count > NEO_MAX ? NEO_MAX : count;
    neo_bright = 0;
    memset(neo_buf, 0, sizeof(neo_buf));
    pwm_off(p);
    set_output(p);
    pin_write(p, 0);
    neo_show();
}

static void neo_set(uint16_t i, uint8_t r, uint8_t g, uint8_t b) {
    if (i >= neo_n) return;
    if (neo_bright) {
        r = (r * neo_bright) >> 8;
        g = (g * neo_bright) >> 8;
        b = (b * neo_bright) >> 8;
    }
    uint8_t *p = &neo_buf[i * 3];
    p[0] = g;
    p[1] = r;
    p[2] = b;
}

static void neo_brightness(uint8_t b) {
    uint8_t nb = b + 1;
    if (nb != neo_bright) {
        uint8_t ob = neo_bright - 1;
        uint16_t scale, i;
        if (ob == 0) scale = 0;
        else if (b == 255) scale = 65535 / ob;
        else scale = (((uint16_t)nb << 8) - 1) / ob;
        for (i = 0; i < neo_n * 3; i++) neo_buf[i] = (neo_buf[i] * scale) >> 8;
        neo_bright = nb;
    }
}

/* ---------- DHT11 溫濕度：讀法和 Adafruit DHT 函式庫一樣（兩秒內重複讀用上一次的結果，失敗是 NaN） ---------- */
#define DHT_MAX 4
typedef struct {
    uint8_t pin;
    uint8_t ok;
    uint8_t fresh;
    uint32_t last;
    uint8_t d[5];
} dht_t;
static dht_t dhts[DHT_MAX];
static uint8_t dht_count = 0;
static uint16_t dht_cycles[80];

static uint16_t dht_pulse(volatile uint8_t *in, uint8_t mask, uint8_t level) {
    uint16_t n = 0;
    while (((*in & mask) ? 1 : 0) == level) {
        if (++n >= 4000) return 0xFFFF; /* 約 2 ms 沒變化：逾時 */
    }
    return n;
}

static uint8_t dht_read(dht_t *s) {
    uint32_t now = micros() / 1000;
    if (!s->fresh && now - s->last < 2000) return s->ok;
    s->fresh = 0;
    s->last = now;
    memset(s->d, 0, 5);
    uint8_t p = s->pin;
    volatile uint8_t *in = pin_in(p);
    uint8_t m = pin_mask(p);
    uint8_t i, ok = 1;
    pwm_off(p);
    set_input(p, 1);
    delay_ms(1);
    set_output(p);
    pin_write(p, 0);
    delay_ms(20);
    set_input(p, 1);
    _delay_us(55);
    uint8_t sreg = SREG;
    cli();
    if (dht_pulse(in, m, 0) == 0xFFFF || dht_pulse(in, m, 1) == 0xFFFF) {
        ok = 0;
    } else {
        for (i = 0; i < 80; i += 2) {
            dht_cycles[i] = dht_pulse(in, m, 0);
            dht_cycles[i + 1] = dht_pulse(in, m, 1);
        }
    }
    SREG = sreg;
    for (i = 0; ok && i < 40; i++) {
        uint16_t lo = dht_cycles[2 * i], hi = dht_cycles[2 * i + 1];
        if (lo == 0xFFFF || hi == 0xFFFF) { ok = 0; break; }
        s->d[i / 8] <<= 1;
        if (hi > lo) s->d[i / 8] |= 1;
    }
    if (ok && s->d[4] != ((s->d[0] + s->d[1] + s->d[2] + s->d[3]) & 0xFF)) ok = 0;
    s->ok = ok;
    return ok;
}

/* kind 0 = 溫度（°C）、1 = 濕度（%） */
static float dht_value(uint8_t p, uint8_t kind) {
    uint8_t i;
    dht_t *s = 0;
    for (i = 0; i < dht_count; i++) if (dhts[i].pin == p) s = &dhts[i];
    if (!s) {
        if (dht_count >= DHT_MAX) return NAN;
        s = &dhts[dht_count++];
        s->pin = p;
        s->fresh = 1;
    }
    if (!dht_read(s)) return NAN;
    if (kind == 0) {
        float f = s->d[2];
        if (s->d[3] & 0x80) f = -1 - f;
        f += (s->d[3] & 0x0f) * 0.1f;
        return f;
    }
    return s->d[0] + s->d[1] * 0.1f;
}

/* ---------- I2C LCD（1602 + PCF8574 轉接板）：送的指令和 LiquidCrystal_I2C 函式庫一樣 ---------- */
/* PCF8574：P0 = RS、P1 = RW、P2 = EN、P3 = 背光、P4～P7 = D4～D7 */
static uint8_t lcd_addr = 0; /* 0 = 沒有用 LCD */
static uint8_t lcd_light = 0;

static uint8_t twi_wait(void) {
    uint16_t n = 0;
    while (!(TWCR & _BV(TWINT))) {
        if (++n == 0) return 0;
    }
    return 1;
}

static void lcd_expander(uint8_t v) {
    if (!lcd_addr) return;
    TWCR = _BV(TWINT) | _BV(TWSTA) | _BV(TWEN);
    if (twi_wait()) {
        TWDR = lcd_addr << 1;
        TWCR = _BV(TWINT) | _BV(TWEN);
        if (twi_wait() && (TWSR & 0xF8) == 0x18) { /* 有回應（ACK）才送資料 */
            TWDR = v | lcd_light;
            TWCR = _BV(TWINT) | _BV(TWEN);
            twi_wait();
        }
    }
    TWCR = _BV(TWINT) | _BV(TWSTO) | _BV(TWEN);
    uint16_t n = 0;
    while ((TWCR & _BV(TWSTO)) && ++n) {}
}

static void lcd_nibble(uint8_t v) {
    lcd_expander(v);
    lcd_expander(v | 0x04);
    _delay_us(1);
    lcd_expander(v & ~0x04);
    _delay_us(50);
}

static void lcd_send(uint8_t v, uint8_t mode) {
    lcd_nibble((v & 0xF0) | mode);
    lcd_nibble(((v << 4) & 0xF0) | mode);
}

static void lcd_cmd(uint8_t v) {
    lcd_send(v, 0);
}

static void lcd_put(char c) {
    lcd_send((uint8_t)c, 1);
}

static void lcd_init(uint8_t addr) {
    PORTC |= _BV(4) | _BV(5); /* SDA（A4）、SCL（A5）用內建上拉，和 Wire 函式庫一樣 */
    TWSR = 0;
    TWBR = 72;                /* 100 kHz */
    TWCR = _BV(TWEN);
    lcd_addr = addr;
    lcd_light = 0;
    delay_ms(50);
    lcd_expander(0);
    delay_ms(50);
    lcd_nibble(0x30);
    _delay_us(4500);
    lcd_nibble(0x30);
    _delay_us(4500);
    lcd_nibble(0x30);
    _delay_us(150);
    lcd_nibble(0x20);         /* 4 位元模式 */
    lcd_cmd(0x28);            /* 2 行、5x8 */
    lcd_cmd(0x0C);            /* 顯示開、游標關 */
    lcd_cmd(0x01);            /* 清除 */
    _delay_us(2000);
    lcd_cmd(0x06);            /* 寫入後往右 */
    lcd_cmd(0x02);            /* 回到左上 */
    _delay_us(2000);
    lcd_light = 0x08;         /* 開背光 */
    lcd_expander(0);
}

/* 第 row 列（1～2）、第 col 格（1～16），超出範圍就用最近的 */
static void lcd_at(float row, float col) {
    int16_t r = (int16_t)row, c = (int16_t)col;
    if (r < 1) r = 1;
    if (r > 2) r = 2;
    if (c < 1) c = 1;
    if (c > 16) c = 16;
    lcd_cmd(0x80 | ((c - 1) + (r == 2 ? 0x40 : 0)));
}

static void lcd_clear(void) {
    lcd_cmd(0x01);
    _delay_us(2000);
}

static void lcd_backlight(uint8_t on) {
    lcd_light = on ? 0x08 : 0;
    lcd_expander(0);
}

/* ---------- 亂數（xorshift32） ---------- */
static uint32_t rng = 2463534242u;
static uint32_t rand32(void) {
    rng ^= rng << 13;
    rng ^= rng >> 17;
    rng ^= rng << 5;
    return rng;
}
/* 和 Scratch 一樣：兩個都是整數時取整數（含兩端），否則取小數 */
static float random_between(float a, float b) {
    if (a > b) { float t = a; a = b; b = t; }
    if (floor(a) == a && floor(b) == b) {
        uint32_t span = (uint32_t)(b - a) + 1;
        return a + (float)(rand32() % span);
    }
    return a + (b - a) * ((float)(rand32() >> 8) / 16777216.0f);
}

/* Scratch 的餘數：結果的正負號跟除數一樣 */
static float scratch_mod(float a, float b) {
    float r = fmod(a, b);
    if (r != 0 && ((r < 0) != (b < 0))) r += b;
    return r;
}

static float round6(float r) {
    return floor(r * 1000000.0f + 0.5f) / 1000000.0f;
}

static float math_op(uint8_t k, float x) {
    switch (k) {
    case 0: return fabs(x);
    case 1: return floor(x);
    case 2: return ceil(x);
    case 3: return sqrt(x);
    case 4: return round6(sin(x * (float)M_PI / 180.0f));
    case 5: return round6(cos(x * (float)M_PI / 180.0f));
    case 6: return tan(x * (float)M_PI / 180.0f);
    case 7: return asin(x) * 180.0f / (float)M_PI;
    case 8: return acos(x) * 180.0f / (float)M_PI;
    case 9: return atan(x) * 180.0f / (float)M_PI;
    case 10: return log(x);
    case 11: return log10(x);
    case 12: return exp(x);
    case 13: return pow(10.0f, x);
    }
    return 0;
}

/* ---------- 直譯器 ---------- */
static float stack[STACK_MAX];
static uint8_t sp = 0;
static float vars[VAR_MAX];

static void push(float v) { if (sp < STACK_MAX) stack[sp++] = v; }
static float pop(void) { return sp ? stack[--sp] : 0; }

static uint8_t code_u8(uint16_t pc) { return pgm_read_byte(PROG_ADDR + HEADER_LEN + pc); }
static uint16_t code_u16(uint16_t pc) { return code_u8(pc) | ((uint16_t)code_u8(pc + 1) << 8); }
static float code_f32(uint16_t pc) {
    float f;
    memcpy_P(&f, (const void *)(PROG_ADDR + HEADER_LEN + pc), 4);
    return f;
}

static uint8_t valid_pin(float p) { return p >= 0 && p <= 19; }

static void run(uint16_t len) {
    uint16_t pc = 0;
    while (pc < len) {
        uint8_t op = code_u8(pc++);
        float a, b;
        switch (op) {
        case OP_HALT: return;
        case OP_PUSH: push(code_f32(pc)); pc += 4; break;
        case OP_LOAD: push(vars[code_u8(pc++)]); break;
        case OP_STORE: vars[code_u8(pc++)] = pop(); break;
        case OP_POP: pop(); break;
        case OP_ADD: b = pop(); a = pop(); push(a + b); break;
        case OP_SUB: b = pop(); a = pop(); push(a - b); break;
        case OP_MUL: b = pop(); a = pop(); push(a * b); break;
        case OP_DIV: b = pop(); a = pop(); push(a / b); break;
        case OP_MOD: b = pop(); a = pop(); push(scratch_mod(a, b)); break;
        case OP_NEG: push(-pop()); break;
        case OP_LT: b = pop(); a = pop(); push(a < b); break;
        case OP_GT: b = pop(); a = pop(); push(a > b); break;
        case OP_EQ: b = pop(); a = pop(); push(a == b); break;
        case OP_AND: b = pop(); a = pop(); push(a != 0 && b != 0); break;
        case OP_OR: b = pop(); a = pop(); push(a != 0 || b != 0); break;
        case OP_NOT: push(pop() == 0); break;
        case OP_RANDOM: b = pop(); a = pop(); push(random_between(a, b)); break;
        case OP_ROUND: push(floor(pop() + 0.5f)); break;
        case OP_MATH: push(math_op(code_u8(pc++), pop())); break;
        case OP_JMP: pc = code_u16(pc); break;
        case OP_JZ: if (pop() == 0) pc = code_u16(pc); else pc += 2; break;
        case OP_DELAY: a = pop(); if (a > 0) delay_ms((uint32_t)a); break;
        case OP_DWRITE: b = pop(); a = pop(); if (valid_pin(a)) digital_write((uint8_t)a, b != 0); break;
        case OP_PWM: b = pop(); a = pop(); if (valid_pin(a)) analog_write((uint8_t)a, (int16_t)b); break;
        case OP_DREAD:
            a = pop();
            if (valid_pin(a)) { set_input((uint8_t)a, 0); push(pin_read((uint8_t)a)); } else push(0);
            break;
        case OP_AREAD:
            a = pop();
            push((a >= 0 && a <= 5) ? analog_read((uint8_t)a) : 0);
            break;
        case OP_BUTTON:
            b = pop(); a = pop();
            if (valid_pin(a)) {
                uint8_t pull = (b == 0);
                set_input((uint8_t)a, pull);
                if (pull) _delay_us(5);
                uint8_t v = pin_read((uint8_t)a);
                push(pull ? !v : v);
            } else push(0);
            break;
        case OP_SERVO: b = pop(); a = pop(); if (valid_pin(a)) servo_write((uint8_t)a, b); break;
        case OP_ULTRA:
            b = pop(); a = pop();
            push((valid_pin(a) && valid_pin(b)) ? ultrasonic_cm((uint8_t)a, (uint8_t)b) : 0);
            break;
        case OP_PNUM: print_num(pop(), uart_put); break;
        case OP_PSTR: {
            uint8_t n = code_u8(pc++);
            while (n--) uart_put((char)code_u8(pc++));
            break;
        }
        case OP_PNL: uart_put('\r'); uart_put('\n'); break;
        case OP_TONE: b = pop(); a = pop(); if (valid_pin(a)) tone_start((uint8_t)a, b); break;
        case OP_NOTONE: a = pop(); if (valid_pin(a)) no_tone((uint8_t)a); break;
        case OP_NEO_SETUP: b = pop(); a = pop(); if (valid_pin(a) && b >= 0) neo_setup((uint8_t)a, (uint16_t)b); break;
        case OP_NEO_PIXEL: {
            float bl = pop(), g = pop(), r = pop(), n = pop();
            neo_set((uint16_t)((int32_t)n - 1), color255(r), color255(g), color255(bl));
            neo_show();
            break;
        }
        case OP_NEO_FILL: {
            float bl = pop(), g = pop(), r = pop();
            uint16_t k;
            for (k = 0; k < neo_n; k++) neo_set(k, color255(r), color255(g), color255(bl));
            neo_show();
            break;
        }
        case OP_NEO_CLEAR: memset(neo_buf, 0, sizeof(neo_buf)); neo_show(); break;
        case OP_NEO_BRIGHT: neo_brightness(color255(pop())); neo_show(); break;
        case OP_DHT: b = pop(); a = pop(); push(valid_pin(a) ? dht_value((uint8_t)a, b != 0) : NAN); break;
        case OP_LCD_INIT: lcd_init((uint8_t)pop()); break;
        case OP_LCD_AT: b = pop(); a = pop(); lcd_at(a, b); break;
        case OP_LCD_STR: {
            uint8_t n = code_u8(pc++);
            while (n--) lcd_put((char)code_u8(pc++));
            break;
        }
        case OP_LCD_NUM: print_num(pop(), lcd_put); break;
        case OP_LCD_CLEAR: lcd_clear(); break;
        case OP_LCD_LIGHT: lcd_backlight(pop() != 0); break;
        default: return; /* 不認得的指令：停止 */
        }
    }
}

int main(void) {
    /* Timer0：快速 PWM、除頻 64（millis、腳位 5、6 的 PWM） */
    TCCR0A = _BV(WGM01) | _BV(WGM00);
    TCCR0B = _BV(CS01) | _BV(CS00);
    TIMSK0 = _BV(TOIE0);
    /* Timer1：8 位元相位正確 PWM、除頻 64（腳位 9、10） */
    TCCR1A = _BV(WGM10);
    TCCR1B = _BV(CS11) | _BV(CS10);
    /* Timer2：相位正確 PWM、除頻 64（腳位 3、11） */
    TCCR2A = _BV(WGM20);
    TCCR2B = _BV(CS22);
    /* Optiboot 結束後 UART 可能還開著，重新設定 */
    UCSR0B = 0;
    uart_init();
    sei();

    /* 亂數種子：A5 的雜訊 */
    uint8_t i;
    for (i = 0; i < 16; i++) rng = (rng << 1) ^ analog_read(5) ^ (rng >> 31);
    if (!rng) rng = 2463534242u;

    for (i = 0; i < VAR_MAX; i++) vars[i] = 0;
    if (pgm_read_byte(PROG_ADDR) == 'O' && pgm_read_byte(PROG_ADDR + 1) == 'S' &&
        pgm_read_byte(PROG_ADDR + 2) == 'E' && pgm_read_byte(PROG_ADDR + 3) == 'P' &&
        pgm_read_byte(PROG_ADDR + 4) == FW_VERSION) {
        uint16_t len = pgm_read_byte(PROG_ADDR + 6) | ((uint16_t)pgm_read_byte(PROG_ADDR + 7) << 8);
        uint16_t sum = pgm_read_byte(PROG_ADDR + 8) | ((uint16_t)pgm_read_byte(PROG_ADDR + 9) << 8);
        uint16_t s = 0, k;
        for (k = 0; k < len; k++) s += code_u8(k);
        if (s == sum && len <= 0x7E00u - PROG_ADDR - HEADER_LEN) run(len);
    }
    for (;;) {}
    return 0;
}
