---
updated: 2026-12-01
reviewed: 2026-12-01
---

## The idea in one sentence

When a robot misbehaves, **don't guess**: watch what it actually does, make it happen again, pick one likely cause, test it by changing **one thing at a time**, starting with power, and write down every test and its result, so you always know what fixed it and never repeat a test.

## Guessing feels fast and is slow

Pip stops working. The tempting move is to change three things at once: reseat a wire, edit the code, swap the battery. If it then works, you do not know which change fixed it, and if it still fails, you do not know whether one change helped and another made it worse.

Debugging is a method, not a talent. It has five steps:

1. **Observe.** Describe exactly what happens, not what you think the cause is. "The left wheel spins, the right wheel twitches once and stops" is useful. "The motor is broken" is a guess.
2. **Reproduce.** Make it happen again on purpose. Does it fail every time, only on the floor, only after a minute? A fault you can trigger is a fault you can test.
3. **Hypothesise.** Pick the most likely cause, and the cheapest to check.
4. **Test one thing.** Change a single wire, number or part, then run the same test again.
5. **Record.** Write down what you changed and what happened, then go back to step 3.

Step 4 is the one people skip. Change one thing between tests and the result tells you something: if the fault goes away, that change was the cause; if nothing changes, you can cross it off.

## Power first

Many "weird" problems in small robots are power problems, so check power before anything else. Adafruit's motor guide puts it strongly: motors "can cause 'brownouts' that reset the Arduino", and "99% of 'weird motor problems'" come from noise on a shared supply or a supply that is not powerful enough ([Adafruit](https://learn.adafruit.com/adafruit-motor-shield-v2-for-arduino/powering-motors?view=all)). Pololu explains why: motor noise can cause "voltage dips on your regulated power line", and "large enough voltage dips can corrupt the data in microcontroller registers or cause the microcontroller to reset" ([Pololu](https://www.pololu.com/docs/0J15/9)).

### Using a multimeter

A multimeter is the one tool worth buying for this lesson. SparkFun calls it "your first defense when troubleshooting a system" ([SparkFun](https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter/all)).

- **Voltage.** Plug the black probe into **COM** and the red into the socket marked **V**, and set the dial to **DC volts** (the V with a straight line). Many meters are not autoranging, so pick a range above the voltage you expect, such as 20 V. Touch black to − and red to +; if you swap them, the reading simply turns negative and no harm is done. Voltage is measured *across* two points, in parallel with the circuit, so nothing needs disconnecting (same source).
- **Continuity.** With the power **off**, set the dial to continuity (look for a diode symbol with sound waves beside it, "like sound coming from a speaker"). If the resistance between the two probes is very low, "less than a few Ωs", the meter beeps: the two points are connected. No beep means the path is open (same source). SparkFun's warning: "turn OFF the system before checking for continuity."

### The power checklist

Work down this list in order: the quickest checks come first.

1. **Is it switched on, and the right way round?** Check the power switch from [lesson 2](/courses/build-your-first-robot-pip/02-power), and the **+** and **−** marks at every battery, holder and board.
2. **Motor battery at rest.** Measure the 4 × NiMH pack across the DRV8833 board's power input (VIN and GND). Four 1.2 V cells give a nominal **4.8 V** (lesson 2). The board accepts **2.7 V to 10.8 V** ([Pololu](https://www.pololu.com/product/2130)).
3. **Motor battery under load.** Prop Pip up so the wheels spin in the air, run the motors, and measure again. A small dip is normal. A big drop, compared with the reading at rest, points at weak or empty cells or a poor connection in the holder.
4. **Board supply.** If the board runs from its own battery, the voltage at VIN should be within **7–12 V** ([Arduino](https://docs.arduino.cc/learn/electronics/power-pins/)). Then measure between the board's **5V** and **GND** pins: you are looking for about 5 V. SparkFun's example of a bad sign is a 5 V system "running at 4.2V": check the regulator, because if it is very hot the system is pulling too much current ([SparkFun](https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter/all)).
5. **One ground.** With power off, check continuity between the board's GND and the driver's GND. Lesson 2's rule: two batteries still need one ground, because the board's signals are measured against − ([Pololu](https://www.pololu.com/product/2130)). A missing ground link gives a robot that half-works, which is the hardest kind of fault to read.
6. **No short.** With power off and the batteries unplugged, check continuity between the + and − wires of each supply. SparkFun: "If there is continuity (if you hear a beep), then you've got a short somewhere."

**If anything is hot, stop.** Switch off and find out why before trying again: a stalled motor can be damaged "potentially on the order of seconds" ([Pololu](https://www.pololu.com/product/1093)), and the driver board "can get hot enough to burn you" ([Pololu](https://www.pololu.com/product/2130)).

## Finding a loose wire

A loose wire gives an **intermittent** fault: it works, then it doesn't, then it does again when you pick the robot up. Do not yank wires to find it; that is how you loosen the next one.

- **Look** at every connection, one at a time: jumper pins fully seated, screw terminals tight, no stray strands of wire.
- **Wiggle gently**, one connection at a time, while the fault is happening (motors running, wheels in the air). If the fault comes and goes as you touch one wire, you have found it.
- **Confirm with continuity**, power off: probe from one end of the wire to the other. If there is no beep, there is a break in "the line, wire, breadboard, or PCB" ([SparkFun](https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter/all)).

## Split the problem in half

When the robot is a chain of parts, choose a test that rules out a big piece of the chain at once. For "the right wheel does not turn", the chain is: code → board pin → DRV8833 input → DRV8833 output → motor wires → motor.

- **Test the motor on its own.** Take the motor off the driver and touch its two wires straight to the motor battery for a moment. If it spins, the motor and its wires are fine, and the fault is upstream: board, code or driver. If it does not, the fault is in the motor or its wires. Either way, one test has ruled out a large part of the chain.
- **Swap left and right.** Swap the two motors' wires between the driver's A and B outputs. If the fault moves with the motor, it is the motor. If it stays with the channel, it is the driver channel, its input wires or the code for that side.

Each test shrinks what is left to search, ideally by half. This "binary search" idea is general enough that programmers use it on code history too: Git's `bisect` command uses "binary search to find the commit that introduced a bug" ([Git documentation](https://github.com/git/git/blob/master/Documentation/git-bisect.adoc)).

## Ask the robot what it thinks

Wires you can check with a meter. What the code *believes* is invisible, unless you make the board tell you. `Serial.println()` sends text down the USB cable to the Serial Monitor in the Arduino IDE ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Communication/Serial/println.adoc)). Here is a test sketch that prints, every time round the loop, what Pip measured and what it decided to do. It uses the HC-SR04 wiring from [First Eyes](/courses/build-your-first-robot-pip/05-first-eyes) and the motor pins from [First Moves](/courses/build-your-first-robot-pip/04-first-moves). Unlike those sketches, it starts the motors straight away, with no pause, so **prop Pip up with the wheels in the air** before you upload it and keep it there while the USB cable is plugged in.

```cpp
const int AIN1 = 9, AIN2 = 10;    // left motor (DRV8833)
const int BIN1 = 3, BIN2 = 11;    // right motor
const int TRIG = 7, ECHO = 8;     // HC-SR04
const int TOO_CLOSE_CM = 20;      // same 20 cm rule as Decisions; change it and watch the log

void drive(int left, int right) { // forwards only in this test
  analogWrite(AIN1, left);  analogWrite(AIN2, 0);
  analogWrite(BIN1, right); analogWrite(BIN2, 0);
}

long readCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH, 30000);
  if (echo == 0) return -1;       // no echo: say so, don't pretend it's 0 cm
  return echo / 58;
}

void setup() {
  Serial.begin(115200);           // set the Serial Monitor to the same rate
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.println("Pip starting");  // see this again mid-run? the board has reset
}

void loop() {
  long cm = readCm();
  bool tooClose = (cm >= 0 && cm < TOO_CLOSE_CM);
  if (tooClose) drive(0, 0); else drive(120, 120);

  Serial.print(millis());   Serial.print(" ms  ");
  Serial.print(cm);         Serial.print(" cm  ");
  Serial.println(tooClose ? "STOP" : "GO");
  delay(60);                      // HC-SR04: over 60 ms between readings
}
```

Three things this log tells you:

- **Resets.** `millis()` counts the milliseconds since the program started ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Time/millis.adoc)). If the time suddenly drops back near zero and "Pip starting" appears again in the middle of a run, the board reset. (One "Pip starting" just as you open the Serial Monitor is not the worry.) If the reset happens just as the motors start, suspect a brownout (see the power section).
- **Sensor versus decision.** If the distance is right but the word is wrong, the bug is in your rule, the decision from [Decisions](/courses/build-your-first-robot-pip/06-decisions). If the distance itself is wrong, look at the sensor, its wiring or what it is pointed at.
- **No echo.** `pulseIn()` returns 0 when no complete pulse arrives before the timeout ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Advanced%20IO/pulseIn.adoc)). The sketch turns that into −1, so "nothing heard" can never be mistaken for "a wall at 0 cm".

Two cautions. Pick the **same baud rate** in the Serial Monitor as in `Serial.begin()` ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Communication/Serial.adoc)), or you will see garbage. And keep pins **0 and 1** free: on the Uno they carry this serial link to the computer, and "connecting anything to these pins can interfere with that communication, including causing failed uploads" (same source).

## Pip's troubleshooting table

| What you see | Likely causes | Test |
|---|---|---|
| Nothing at all, no lights | No power: switch, flat battery, reversed or loose connector | Power checklist, steps 1–4 |
| Board resets (log restarts) when the motors start | Supply dips below what the board needs: shared or weak battery, missing motor capacitors | Measure under load; run the board from its own battery (lesson 2); see Going further |
| Board fine, both motors silent | No motor battery at the driver, no common ground, nSLEEP pulled low | Measure the driver's input; GND continuity; the Pololu board holds nSLEEP high if you leave it unconnected ([Pololu](https://www.pololu.com/product/2130)) |
| Motors run, then cut out; driver hot | Driver protection: over-current, over-temperature or under-voltage, often from a stalled wheel | Switch off, free the wheel, let it cool; see nFAULT below |
| One wheel turns backwards | That motor's two wires are the other way round | Swap them at the driver output, or flip that motor's sign in code ([lesson 4](/courses/build-your-first-robot-pip/04-first-moves)) |
| One wheel never turns | Motor, its wires, or one driver channel | Split in half: motor straight to battery, then swap channels |
| Pip curves when it should go straight | Two motors that differ slightly; loose wheel | Check the wheels, then trim ([lesson 5](/courses/build-your-first-robot-pip/05-first-eyes)) |
| Distance always −1 ("no reading") | Trig/Echo swapped or loose, no 5 V or GND to the sensor, nothing in range | Continuity on each sensor wire; point it at a flat wall 30 cm away |
| Distance jumps around | Soft or angled target, motor noise | Test against a hard wall with motors off, then on |
| Upload fails | Wrong board or port selected, charge-only USB cable, something on pins 0 and 1 | Arduino's checklist in [lesson 3](/courses/build-your-first-robot-pip/03-the-brain) ([Arduino Help Center](https://support.arduino.cc/hc/en-us/articles/4412955149586-If-your-board-does-not-appear-on-a-port-in-Arduino-IDE)) |

## Keep a debugging log

A paper notebook is enough. One line per test. Here is an **example** log; the times and readings are made up, to show the format:

| Time | What I saw | What I changed (one thing) | Result |
|---|---|---|---|
| 14:02 | Right wheel twitches, stops | Nothing: reran to reproduce | Same, every time |
| 14:05 | – | Measured motor pack under load | 4.7 V (example): battery fine |
| 14:09 | – | Swapped motors between channels | Fault moved with the motor |
| 14:12 | – | Continuity on right motor wires | No beep on one wire: broken at the solder joint |

The log stops you going round in circles: once a test is written down, you never run it again by accident. It also makes asking for help far easier, because you can show what you have already ruled out.

**Explain it out loud.** Describing the problem line by line, to a friend or even a rubber duck on your desk, often reveals the fault before the listener says anything. Programmers call this "rubber duck debugging", a name that comes from a story in Andrew Hunt and David Thomas's book *The Pragmatic Programmer* (1999), in which a programmer explains code, line by line, to a rubber duck.

## Going further

- **Brown-out detection.** The Uno's ATmega328P has a built-in **brown-out detector**: it compares its supply voltage with a fixed trigger level and, when the supply falls below it, "the Brown-out Reset is immediately activated" ([Microchip datasheet](https://ww1.microchip.com/downloads/aemDocuments/documents/MCU08/ProductDocuments/DataSheets/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf), §11.5). The level is set by fuses: about **1.8 V, 2.7 V or 4.3 V**, or off (Table 29-12). Arduino's board definition for the Uno sets the extended fuse to `0xFD` ([Arduino AVR core](https://github.com/arduino/ArduinoCore-avr/blob/master/boards.txt)); its last three bits, 101, select the **2.7 V** level (Table 28-6 and Table 29-12). The reset is deliberate: it is meant to happen before the supply drops to a voltage where correct operation is no longer ensured (Table 29-12, note 1). On a 16 MHz Uno it is a safety net, not a guarantee: the datasheet's speed-grade graph allows 10 MHz at 2.7 V and 20 MHz at 4.5 V, rising in a straight line between (§29.3, Figure 29-1), which puts 16 MHz at roughly 3.8 V by our reading. A dip that stays above 2.7 V can still upset the chip without resetting it, which is Pololu's "corrupt the data" case above. The chip also records why it last reset, in the MCUSR register, with a brown-out bit, BORF (§11.9.1). Reading it on an Uno is tricky, because the bootloader runs first and clears the register (`MCUSR = 0;` in [Optiboot](https://github.com/arduino/ArduinoCore-avr/blob/master/bootloaders/optiboot/optiboot.c)).
- **Capacitors on the motors.** Brushed motors make electrical noise at their brushes. Pololu recommends soldering "one to three 0.1 µF ceramic capacitors" at each motor, as close to the case as possible, and never polarised ones for a motor that runs both ways. It also advises short, twisted motor leads routed away from signal wires, having seen spikes "as high as 20 V induced in completely separate circuits near a noisy motor", plus an electrolytic capacitor of "at least several hundred µF" across the supply near the electronics, rated for at least twice the supply voltage, with its − lead to ground ([Pololu](https://www.pololu.com/docs/0J15/9)).
- **Let the driver tell you.** The DRV8833's **nFAULT** pin is an open-drain output: the chip drives it low whenever an over-current, over-temperature or under-voltage condition occurs, and leaves it floating otherwise, so it needs a pull-up resistor or a microcontroller input with its built-in pull-up ([Pololu](https://www.pololu.com/product/2130)). Wire it to a spare pin set to `INPUT_PULLUP` and log it: a LOW reading turns "the motors cut out" into a named cause.
- **Printing has a cost.** The default serial setting is 8 data bits, no parity and one stop bit ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Communication/Serial/begin.adoc)); with the start bit that begins every character, that is 10 bits a character, so at 9,600 baud about 960 characters a second fit down the cable; a 25-character line every 60 ms is about 420 a second. At 115,200 baud there is far more room. If logging seems to change how the robot behaves, print less, or use a faster baud rate.
- **Seeing signals.** A multimeter shows one steady number. An **oscilloscope** graphs "an electrical signal as it varies over time" ([SparkFun](https://learn.sparkfun.com/tutorials/how-to-use-an-oscilloscope/all)), so it can show a brief dip in the supply as a motor starts, which a single steady number can hide. A **logic analyser** records several digital lines at once, such as Trig, Echo and a motor PWM pin, and software like sigrok PulseView can decode serial protocols from the recording ([SparkFun](https://learn.sparkfun.com/tutorials/using-the-usb-logic-analyzer-with-sigrok-pulseview/all)).

## Try it

- Break something on purpose, then find it: ask a friend to pull one jumper wire while you look away, and use the method above. Time yourself, and keep the log.
- Practise reading a program one step at a time in the [Code Playground](/visualizer/playground), and watch how PWM sets motor speed in the [motor control simulator](/visualizer/motor).
- Quick Lessons: [why robot motors get hot even when holding still](/shorts/motors-get-hot) and [why robots run out of battery so quickly](/shorts/robot-battery-life).
- Read more in the Atlas: [motor driver](/atlas/concept/motor-driver), [H-bridge](/atlas/concept/h-bridge), [voltage regulator](/atlas/concept/voltage-regulator), [UART](/atlas/concept/uart) and [battery and power systems](/atlas/concept/battery-power-systems).

## What's next

Pip can drive, sense and decide, and you can find out why when it doesn't. In [Follow the Line](/courses/build-your-first-robot-pip/08-follow-the-line) you point light sensors at the floor, and Pip follows a line.

## Sources

1. SparkFun, [How to Use a Multimeter](https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter/all) (probe sockets, DC range, reversed probes, measuring voltage in parallel, continuity mode and its "less than a few Ωs" threshold, power off before continuity, the troubleshooting steps), [How to Use an Oscilloscope](https://learn.sparkfun.com/tutorials/how-to-use-an-oscilloscope/all) and [Using the USB Logic Analyzer with sigrok PulseView](https://learn.sparkfun.com/tutorials/using-the-usb-logic-analyzer-with-sigrok-pulseview/all).
2. Pololu, [Dealing with Motor Noise](https://www.pololu.com/docs/0J15/9) (section 9 of Pololu's guide; brushes, capacitors, leads, voltage dips), [DRV8833 Dual Motor Driver Carrier](https://www.pololu.com/product/2130) (2.7–10.8 V, protections, nFAULT, nSLEEP, GND) and [30:1 Micro Metal Gearmotor HP 6V](https://www.pololu.com/product/1093) (stall damage).
3. Adafruit, ["Powering Motors"](https://learn.adafruit.com/adafruit-motor-shield-v2-for-arduino/powering-motors?view=all), Adafruit Motor Shield V2 guide.
4. Microchip, [ATmega48A/PA/88A/PA/168A/PA/328/P Data Sheet](https://ww1.microchip.com/downloads/aemDocuments/documents/MCU08/ProductDocuments/DataSheets/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf), DS40002061B, 2020 (§11.5 Brown-out Detection, §11.9.1 MCUSR, Table 28-6 extended fuse byte, §29.3 speed grades, Table 29-12 BODLEVEL fuse coding).
5. Arduino, [ArduinoCore-avr `boards.txt`](https://github.com/arduino/ArduinoCore-avr/blob/master/boards.txt) (UNO fuse settings) and [Optiboot bootloader source](https://github.com/arduino/ArduinoCore-avr/blob/master/bootloaders/optiboot/optiboot.c).
6. Arduino Language Reference: [Serial](https://github.com/arduino/reference-en/blob/master/Language/Functions/Communication/Serial.adoc), [Serial.begin()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Communication/Serial/begin.adoc), [Serial.println()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Communication/Serial/println.adoc), [millis()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Time/millis.adoc) and [pulseIn()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Advanced%20IO/pulseIn.adoc).
7. Arduino, [Powering Alternatives for Arduino Boards](https://docs.arduino.cc/learn/electronics/power-pins/), and Arduino Help Center, [If your board does not appear on a port in Arduino IDE](https://support.arduino.cc/hc/en-us/articles/4412955149586-If-your-board-does-not-appear-on-a-port-in-Arduino-IDE).
8. Git project, [git-bisect documentation](https://github.com/git/git/blob/master/Documentation/git-bisect.adoc).
9. A. Hunt and D. Thomas, *The Pragmatic Programmer: From Journeyman to Master*, Addison-Wesley, 1999 (the rubber-duck story).
