---
updated: 2026-11-30
reviewed: 2026-11-30
---

## The idea in one sentence

The control board is Pip's brain: give it power and a light comes on, give it a program and it runs the instructions **one step at a time, in order**, and the classic first program, **Blink**, flashes a light to prove that the board, the cable and your code all work.

## What is on the board

In [Robotics Foundations](/courses/robotics-foundations/10-future-and-your-first-robot) you compared control boards. Now we open one up. We will use the Arduino Uno R3 as the example; other boards work the same way.

The board's main chip is a [microcontroller](/atlas/concept/microcontroller), a small computer on a single chip. The Uno's chip, an ATmega328P, holds everything a computer needs ([Arduino datasheet](https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf)):

- a **CPU** that carries out instructions, at up to 16 MHz on the Uno;
- **32 kB of flash memory**, where your program is stored; flash is non-volatile, so the program stays when the power is off ([Microchip datasheet](https://www.microchip.com/en-us/product/atmega328p));
- **2 kB of SRAM**, the working memory for numbers that change while the program runs;
- **pins**, the metal legs that connect the chip to lights, switches, sensors and motor drivers.

That is a tiny computer: 2 kB is about two thousand letters of text. It is enough, because a microcontroller does one job, over and over. A second, smaller chip on the Uno, an ATmega16U2, acts as a bridge between the USB cable and the main chip (same source). See [embedded system](/atlas/concept/embedded-system) for the bigger picture.

## Power: the first sign of life

The Uno can be powered in two main ways ([Arduino datasheet](https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf)):

- **USB.** The USB-B cable that connects the board to your computer "also provides power to the board, as indicated by the LED." The USB input is rated at up to 5.5 V.
- **The barrel jack (VIN).** A round DC socket for a battery or adapter, with a range of 7–12 V. Arduino notes that VIN can take up to 20 V as an absolute maximum but does "not recommend" working near it.

When power arrives, the board's power LED lights. **That light is the first sign of life.** It tells you the board has power; it does not yet tell you your program works. For that, you need a light that your program controls.

Power came first in this course for a reason: in [lesson 2](/courses/build-your-first-robot-pip/02-power) you saw why polarity matters before anything is connected.

## Uploading a program

A program for an Arduino is called a **sketch**. You write it on a computer in the Arduino IDE (or the browser-based Arduino Cloud Editor), then **upload** it down the USB cable to the board ([Arduino datasheet](https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf)), where it is stored in the chip's flash.

Before uploading, choose your **board** and its **port** in the IDE, so the software knows what it is talking to and where ([Arduino Help Center](https://support.arduino.cc/hc/en-us/articles/4412955149586-If-your-board-does-not-appear-on-a-port-in-Arduino-IDE)).

## Blink: the first program

Blink is "the simplest thing you can do with an Arduino to see physical output: it blinks the on-board LED" ([Arduino, Blink](https://docs.arduino.cc/built-in-examples/basics/Blink/)). Most Arduino boards have a built-in LED, and the constant `LED_BUILTIN`, defined for every board, points at it; on the Uno it is digital pin 13 (same source).

```cpp
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);    // runs once: make the LED pin an output
}

void loop() {                      // runs again and again
  digitalWrite(LED_BUILTIN, HIGH); // LED on
  delay(1000);                     // wait 1000 ms (one second)
  digitalWrite(LED_BUILTIN, LOW);  // LED off
  delay(1000);                     // wait one second
}
```

You can also open it from **File → Examples → 01.Basics → Blink**. If the LED stays on for one second, then off for one second, over and over, the board has power, the upload worked and the chip is running your code.

**On a MicroPython board.** Some boards, such as ESP32 boards and the Raspberry Pi Pico, can run [MicroPython](https://docs.micropython.org/en/latest/rp2/quickref.html) instead. The same program in Python uses the `machine.Pin` class ([MicroPython docs](https://docs.micropython.org/en/latest/library/machine.Pin.html)) and `time.sleep_ms()` ([MicroPython docs](https://docs.micropython.org/en/latest/library/time.html)):

```python
from machine import Pin
import time

led = Pin(2, Pin.OUT)   # replace 2 with the pin your LED is on
while True:
    led.on()
    time.sleep_ms(1000)
    led.off()
    time.sleep_ms(1000)
```

## setup(), loop() and "one step at a time"

Every Arduino sketch has two parts:

- **`setup()`** runs **once**, "after each powerup or reset of the Arduino board". Use it to set pin modes and starting values ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Structure/Sketch/setup.adoc)).
- **`loop()`** then "loops consecutively, allowing your program to change and respond" ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Structure/Sketch/loop.adoc)).

Inside `loop()`, the board runs your instructions **in order, top to bottom**: LED on, wait, LED off, wait, then back to the top. It never skips ahead or guesses. That is why the order of lines matters, and why reading a program line by line, as the board does, is the best way to find a mistake. Blink only acts, but in a robot `loop()` is where the [sense–think–act loop](/atlas/concept/sense-think-act-loop) from [lesson 5 of Foundations](/courses/robotics-foundations/05-how-a-robot-thinks) lives: read the sensors, decide, drive the motors, then back to the top.

## Digital pins: HIGH and LOW

A digital pin has two states. `pinMode(pin, OUTPUT)` makes a pin an output ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Digital%20IO/pinMode.adoc)). Then `digitalWrite(pin, HIGH)` sets it to 5 V (3.3 V on 3.3 V boards) and `digitalWrite(pin, LOW)` to 0 V ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Digital%20IO/digitalWrite.adoc)). The same page warns that if you forget `pinMode(..., OUTPUT)`, an LED on that pin "may appear dim", because `digitalWrite()` has turned on a weak internal pull-up resistor instead.

To get "in between" levels, such as half speed for a motor, boards switch a pin on and off very fast: that is [PWM](/atlas/concept/pwm-signal), which you will use with motors.

## Why an LED needs a resistor

A pin can only supply a little current. The ATmega328P datasheet tests its pins at **20 mA at 5 V** and says they are "not guaranteed to source current greater than" that; its **absolute maximum is 40 mA per pin**, and going beyond the absolute maximum "may cause permanent damage" ([Microchip ATmega328P datasheet](https://www.microchip.com/en-us/product/atmega328p), §32.1–32.2).

An LED, on its own, does not limit its current. So you put a **resistor** in series. Arduino's Blink page calls it "essential for safe operation", because it limits the current, "preventing damage to both the LED and the Arduino's output pin" ([Arduino, Blink](https://docs.arduino.cc/built-in-examples/basics/Blink/)). Wire it: pin → resistor → the LED's long leg (anode); short leg (cathode) → GND.

**Worked example (Ohm's law, I = V ÷ R).** Take a Kingbright L-7113SEC-J3, a 5 mm red LED. Its forward voltage, the voltage the LED itself takes, is 2.2 V typical at 20 mA, and its absolute maximum DC forward current is 30 mA ([Kingbright datasheet](https://www.farnell.com/datasheets/2046853.pdf)). On a 5 V Uno pin, the resistor takes what is left:

- voltage across the resistor = 5 V − 2.2 V = **2.8 V**
- with Arduino's suggested 220 Ω: I = 2.8 V ÷ 220 Ω ≈ 0.0127 A = **12.7 mA**

That is under the pin's 20 mA test current and the LED's 30 mA limit. Want about 10 mA instead? R = 2.8 V ÷ 0.010 A = **280 Ω**. A bigger resistor is always the safe direction: the LED gets dimmer, and Arduino says it stays visible up to about 1 kΩ on 5 V boards (same source).

## Troubleshooting: no light, or no upload

**No light at all? Check power first.** No light almost always means no power.

1. Is the cable firmly in at both ends? Unplug it and plug it back in.
2. Try another USB port, plugged straight into the computer, not through a hub.
3. Try another cable.
4. On a battery or adapter: is it within 7–12 V, and connected the right way round?

**Power light on, but the upload fails?**

1. Check that the right **board** and **port** are selected.
2. Check the cable. Some USB cables are **charge-only**: they light the board but carry no data, so nothing can upload. Arduino says to use a data cable, plugged straight into the computer rather than through a hub ([Arduino Help Center](https://support.arduino.cc/hc/en-us/articles/4412955149586-If-your-board-does-not-appear-on-a-port-in-Arduino-IDE)).
3. Remove any wires plugged into the pins and try again (same source).
4. If the port does not appear at all, check your computer's device list; some boards need a driver (same source).

**Uploaded, but the LED does not blink?** Read your program step by step, as the board does. Is `pinMode` in `setup()`? Is there a `delay()` after **both** `digitalWrite` lines? Without the second one, the LED turns off and straight back on, too fast to see, so it looks as if it never turns off.

## Going further

- **millis() instead of delay().** `delay()` stops everything: "No other reading of sensors, mathematical calculations, or pin manipulation can go on" ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Time/delay.adoc)). For a robot that is dangerous: during a one-second wait it cannot notice a bump. Arduino's [Blink Without Delay](https://docs.arduino.cc/built-in-examples/digital/BlinkWithoutDelay/) example explains: "If the button is pressed while Arduino is paused waiting for the `delay()` to pass, your program will miss the button press." The fix is `millis()`, which returns the milliseconds since the program started, as an `unsigned long` ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Time/millis.adoc)). Instead of waiting, check the clock on every pass:

  ```cpp
  const unsigned long interval = 1000; // ms between changes
  unsigned long lastChange = 0;
  bool ledOn = false;

  void setup() {
    pinMode(LED_BUILTIN, OUTPUT);
  }

  void loop() {
    unsigned long now = millis();
    if (now - lastChange >= interval) { // has a second passed?
      lastChange = now;
      ledOn = !ledOn;
      digitalWrite(LED_BUILTIN, ledOn ? HIGH : LOW);
    }
    // free to read sensors here, on every pass
  }
  ```

- **The bootloader.** How does a USB cable write to the chip's flash? "The bootloader is a small piece of software that allows uploading of sketches onto the Arduino board" ([Arduino Help Center](https://support.arduino.cc/hc/en-us/articles/4841602539164-Burn-the-bootloader-on-UNO-Mega-and-classic-Nano-using-another-Arduino)). The ATmega328P can set aside a boot loader section of flash for exactly this (its size is set by fuses): code there can receive a new program and write it into the rest of flash ([Microchip datasheet](https://www.microchip.com/en-us/product/atmega328p), §30). If the bootloader is damaged or erased, it can be restored ("burned") with a second Arduino (same Help Center source).
- **Clock speed.** The CPU does its work in time with a clock. The ATmega328P runs most instructions in a single clock cycle, giving "close to 1 MIPS per MHz" (one million instructions per second for each megahertz), and is rated up to 20 MHz ([Microchip datasheet](https://www.microchip.com/en-us/product/atmega328p)). The Uno runs it at 16 MHz, so up to roughly 16 million simple instructions a second: plenty for Blink, and for most small robots.
- **Interrupts.** Sometimes a signal cannot wait for the next pass of `loop()`, such as a wheel encoder ticking fast. An **interrupt** makes the chip pause, run a short function, then carry on. On the Uno, pins 2 and 3 support `attachInterrupt(digitalPinToInterrupt(pin), ISR, mode)`. The function should be "as short and fast as possible"; inside it `delay()` does not work and `millis()` does not advance, and shared variables should be `volatile` ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/External%20Interrupts/attachInterrupt.adoc)).
- **The watchdog.** What if a program gets stuck? The ATmega328P has a **watchdog timer** on its own 128 kHz oscillator. The program must restart it regularly; if it does not, within a time-out you choose from 16 ms to 8 s, the watchdog can reset the chip, "to prevent system hang-up in case of runaway code" ([Microchip datasheet](https://www.microchip.com/en-us/product/atmega328p), §15.8). In a robot, that turns a frozen brain into a restart, not a runaway.

Real-time behaviour like this is a field of its own: see [real-time computing](/atlas/concept/real-time-computing).

## Try it

- Practise thinking one step at a time in the browser: the [Code Playground](/visualizer/playground) runs robot commands line by line, so you can watch the order matter.
- Break one stage of the loop and see what happens: [Sense–Think–Act demo](/visualizer/sense-think-act).
- Read more in the Atlas: [microcontroller](/atlas/concept/microcontroller), [Arduino](/atlas/concept/arduino), [ESP32](/atlas/concept/esp32-robotics), [C++ for robotics](/atlas/concept/c-plus-plus-robotics) and [Python for robotics](/atlas/concept/python-robotics).

## What's next

The brain is awake and blinking. In [First Moves](/courses/build-your-first-robot-pip/04-first-moves) you fit Pip's motors and wheels and see how two wheels steer.

## Sources

1. Arduino, [Blink](https://docs.arduino.cc/built-in-examples/basics/Blink/), built-in example (sketch, `LED_BUILTIN` on pin 13 of the UNO, 220 Ω resistor, Ohm's law, red LED forward voltage, visible up to 1 kΩ).
2. Arduino, [Blink Without Delay](https://docs.arduino.cc/built-in-examples/digital/BlinkWithoutDelay/), built-in example.
3. Arduino Language Reference: [setup()](https://github.com/arduino/reference-en/blob/master/Language/Structure/Sketch/setup.adoc), [loop()](https://github.com/arduino/reference-en/blob/master/Language/Structure/Sketch/loop.adoc), [pinMode()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Digital%20IO/pinMode.adoc) and [digitalWrite()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Digital%20IO/digitalWrite.adoc).
4. Arduino Language Reference: [delay()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Time/delay.adoc), [millis()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Time/millis.adoc) and [attachInterrupt()](https://github.com/arduino/reference-en/blob/master/Language/Functions/External%20Interrupts/attachInterrupt.adoc).
5. Arduino, [UNO R3 datasheet (A000066)](https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf) (memory, 16 MHz, ATmega16U2 USB bridge, USB and barrel-jack power, power LED).
6. Microchip (Atmel), [ATmega328P](https://www.microchip.com/en-us/product/atmega328p) — *ATmega328/P Datasheet Complete*, Atmel-42735B, 11/2016 (§32.1 absolute maximum ratings, §32.2 DC characteristics, §30 boot loader support, §15.8 watchdog timer).
7. Arduino Help Center, [If your board does not appear on a port in Arduino IDE](https://support.arduino.cc/hc/en-us/articles/4412955149586-If-your-board-does-not-appear-on-a-port-in-Arduino-IDE).
8. Arduino Help Center, [Burn the bootloader on UNO, Mega and classic Nano using another Arduino](https://support.arduino.cc/hc/en-us/articles/4841602539164-Burn-the-bootloader-on-UNO-Mega-and-classic-Nano-using-another-Arduino).
9. MicroPython documentation: [class Pin](https://docs.micropython.org/en/latest/library/machine.Pin.html), [time](https://docs.micropython.org/en/latest/library/time.html), and the quick references for [ESP32](https://docs.micropython.org/en/latest/esp32/quickref.html) and [RP2 (Raspberry Pi Pico)](https://docs.micropython.org/en/latest/rp2/quickref.html).
10. Kingbright, [L-7113SEC-J3 T-1 3/4 (5 mm) Hyper Red LED datasheet](https://www.farnell.com/datasheets/2046853.pdf), spec DSAI9693 rev. V.9A, 2015.
