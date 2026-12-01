---
updated: 2026-12-01
reviewed: 2026-12-01
---

## The idea in one sentence

A robot that works on your desk can fail somewhere new, because **sunlight adds infrared light its sensors did not expect**, **wheels grip differently on different floors**, and real places hold people, pets, cables and steps, so before every outing you **test Pip in the real place, adjust its settings there**, and give it a **safe stop** for whenever something goes wrong.

## Why the bench is not the world

On your desk, Pip has met one lamp, one floor and one strip of tape. Every number you tuned in lessons 5 to 8, the trim, the 20 cm stopping rule, the line threshold, quietly depends on them. Lesson 5 warned that a trim "holds for one speed, one floor and one battery charge", and the University of Michigan robot-positioning report lists errors that come from the place, not the robot: uneven floors, objects on the floor and wheel slip ([Borenstein et al.](https://courses.cs.duke.edu/spring06/cps296.1/handouts/robot%20positioning%2096.pdf), §5.1). The bigger version of this problem has a name: [sim-to-real](/atlas/concept/sim-to-real).

This lesson takes the three things that change most, **light, floors and surprises**, then builds a safe stop and a venue checklist.

## Light: sunlight is full of infrared

Pip's line sensors shine their own infrared LED at the floor and measure how much comes back ([Follow the Line](/courses/build-your-first-robot-pip/08-follow-the-line)). But a sensor cannot tell *its* infrared from anyone else's. Vishay, which makes the TCRT5000, puts it plainly: "any light that reaches the detector will cause unwanted current and falsify the results" ([Vishay application note](https://www.vishay.com/docs/80229/highresolutiondetection.pdf)).

And daylight carries infrared at the wavelengths these sensors use. The TCRT5000's emitter works at 950 nm ([Vishay datasheet](https://www.vishay.com/docs/83760/tcrt5000.pdf)); ST says the "outdoor overcast" condition it tests its 940 nm VL53L0X in corresponds to **1.2 W/m² at 940 nm**, equivalent to **5 klx daylight** ([ST datasheet](https://www.st.com/resource/en/datasheet/vl53l0x.pdf), Table 12, note 1). The TCRT5000 has a "daylight blocking filter" (Vishay datasheet), but it must pass infrared or it would block its own LED, and Vishay warns that "Daylight filters are insufficient" where "stable, accurate results" are needed.

### Which way do the readings move?

With Pip's QTR-1A sensors, "Lower output voltage is an indication of greater reflection" ([Pololu](https://www.pololu.com/product/2458)): more infrared on the phototransistor means a *lower* reading, which is why the pale floor reads low and the tape high. Sunlight adds infrared on top of the LED's, so it pulls readings **down**, towards "floor". The floor already reads near the bottom of the range, so it has little room to fall; the tape's reading can fall a long way, and once it drops below the threshold **the line vanishes** and Pip drives off the course.

### Worked example: one robot, two venues (example numbers: measure your own)

**Venue A, a classroom lit by ceiling lamps.** Calibrating as in lesson 8, the left sensor reads **70** at lowest on the floor and **880** at highest on the tape. Threshold: (70 + 880) ÷ 2 = **475**. Contrast: 880 − 70 = **810** counts.

**Venue B, a hall with sun coming through tall windows.** The same sensor now reads **40** on the floor and **430** on the tape.

- **Keep venue A's threshold** and the tape (430) reads *below* 475: Pip thinks the line is floor, because of extra light the sensor did not expect.
- **Recalibrate at venue B**: (40 + 430) ÷ 2 = **235**. Pip follows the line again, but the contrast has shrunk from 810 to **390** counts: less than half the room for readings to wobble.

So: **calibrate where you run**, in the light and at the time of day you will run, because the sun moves. **Shade the sensors**: keep them low (Pololu recommends 3 mm, and no more than 6 mm, for the QTR-1A, [Pololu](https://www.pololu.com/product/2458)) and close the gap around them with card. And **compare the printed calibration** with home: if the contrast has collapsed, find out why before the run.

### Step up: read with the LED off, then on, and subtract

Take two readings in quick succession: LED **off** (room light only), then LED **on** (room light plus the LED's reflection). The difference is the LED's reflection alone. Pololu's library has this built in: in its `OnAndOff` mode, "a reading is made in both the on and off states. The value returned is on + max − off", where max is the largest possible reading, and "This mode can reduce the amount of interference from uneven ambient lighting" ([Pololu QTRSensors reference](https://pololu.github.io/qtr-sensors-arduino/_q_t_r_sensors_8h.html)).

**Worked example** (example numbers, assuming the sensor responds in proportion to light and the sun falls evenly on floor and tape). In a dark room, one sensor reads **450** on the floor and **900** on the tape: a threshold of 675. Now the sun comes out:

| | LEDs off (sun only) | LEDs on (sun + LED) | on + 1023 − off |
|---|---|---|---|
| Floor | 623 | 50 | 50 + 1023 − 623 = **450** |
| Tape | 623 | 500 | 500 + 1023 − 623 = **900** |

The raw tape reading, 500, is below the 675 threshold: Pip would lose the line. The corrected readings are back to 450 and 900. (Off − on is the LED's light alone, 573 and 123; the formula turns that back into "dark reads high".) Two limits: if the sun pulls the "on" reading right down to 0, the sensor is **saturated** and nothing can be recovered; and real sensors are not perfectly proportional, so still calibrate at the venue.

Pip's QTR-1A cannot easily do this: its LED and its output's pull-up both run from the one VIN pin ([Pololu](https://www.pololu.com/product/2458)), so switching VIN off removes the reading too. The QTR-8A array from lesson 8's step-up can: its LEDs are switched by a transistor whose input is "normally pulled high, allowing the LEDs to be turned off by setting the MOSFET gate to a low voltage" ([Pololu](https://www.pololu.com/product/960)). Wire that LED control pin to a spare pin, here pin 4:

```cpp
const int EMITTERS = 4;   // QTR-8A LED control: HIGH (or unconnected) = on, LOW = off
// in setup(): pinMode(EMITTERS, OUTPUT);

int readCorrected(int pin) {
  digitalWrite(EMITTERS, LOW);            // LEDs off: room light only
  delayMicroseconds(500);                 // our choice: let the reading settle
  int off = analogRead(pin);
  digitalWrite(EMITTERS, HIGH);           // LEDs on: room light + reflection
  delayMicroseconds(500);
  int on = analogRead(pin);
  return constrain(on + 1023 - off, 0, 1023);   // Pololu's on + max − off
}
```

Use `readCorrected()` in place of `analogRead()` in lesson 8's six-sensor sketch, calibration included: Pololu says the calibration mode "should match the mode you plan to use when reading the sensors" ([Pololu QTRSensors usage notes](https://pololu.github.io/qtr-sensors-arduino/md_usage.html)). The 500 µs wait is our choice, not Pololu's: lengthen it if the printed readings look unsteady. Each call now takes about 1.2 ms (two waits and two readings of about 100 µs each, lesson 8), so six take about 7 ms, longer than lesson 8's 5 ms loop period: raise that period to 10 ms and retune `KD`.

## Floors: grip, slip and a tiring battery

A venue might have tiles, varnished wood, carpet, a rug with a raised edge and a strip at every doorway. **Wheels grip differently on each**, so the same commands produce different movement. The Michigan report lists uneven floors, unexpected objects, and wheel slip from slippery floors, hard acceleration and fast turns ([Borenstein et al.](https://courses.cs.duke.edu/spring06/cps296.1/handouts/robot%20positioning%2096.pdf), §5.1). It adds that "On most smooth indoor surfaces" the robot's own fixed errors, such as unequal wheels, matter more, but "on rough surfaces with significant irregularities, non-systematic errors are dominant" (same source).

### Why the same PWM gives a different speed

A PWM value does not set a speed. It sets the share of each cycle for which the driver connects the battery to the motor ([First Moves](/courses/build-your-first-robot-pip/04-first-moves)); how fast Pip goes depends on everything pushing back. So on a new floor, speed, stopping distance, timed turns and trim can all change. Lesson 6 noticed that a 400 ms spin "turns further on a fresh battery than on a tired one, and less on carpet than on wood" ([Decisions](/courses/build-your-first-robot-pip/06-decisions)).

The battery changes too. Reading Energizer's discharge graph for the NH15 cell from lesson 2 at 460 mA, close to Pip's estimated 500 mA, the voltage starts at about **1.4 V**, sits around **1.25 V** for most of the run, then drops below **1.1 V** near the end, at about five hours ([Energizer datasheet](https://data.energizer.com/pdfs/nh15-2300gl1220.pdf); values read off the graph, so approximate). For Pip's four cells:

- Mid-run: 4 × 1.25 = **5.0 V**. At lesson 8's `BASE` of 110, the motor gets 110 ÷ 255 × 5.0 ≈ **2.16 V** on average.
- Near the end: 4 × 1.1 = **4.4 V**, so the same 110 gives 110 ÷ 255 × 4.4 ≈ **1.90 V**, about **12% less** push.

Pololu notes such motors can run below their nominal voltage, but "lower voltages might not be practical" ([Pololu](https://www.pololu.com/product/1093)). Start on freshly charged cells, and redo the checks below if you swap packs.

### Check, don't assume

On each floor Pip will drive on (example numbers: measure your own):

- **Speed.** Time 1 m at your `BASE`: say 2.5 s on tiles (40 cm/s), 3.2 s on carpet (about 31 cm/s).
- **Straightness.** Drive 2 m; redo the trim from [First Eyes](/courses/build-your-first-robot-pip/05-first-eyes) if it drifts.
- **Stopping distance.** Brake at a mark (lesson 6). If the wheels skid, raise `STOP_CM`.
- **Line contrast.** A glossy or patterned floor changes the floor reading too (lesson 8 on gloss).

## Distance sensors outside the bench

### Ultrasonic: soft things, slanted walls and temperature

The HC-SR04 from lesson 5 needs an echo, and real rooms are full of things that echo badly. After striking a surface, much of the sound "reflects in scattered directions and can be absorbed by or pass through the target, depending on surface characteristics and the angle of incidence", and sometimes "no return signal is received at all" ([Borenstein et al.](https://courses.cs.duke.edu/spring06/cps296.1/handouts/robot%20positioning%2096.pdf), §4.1). Think curtains, sofas, coats, trouser legs and walls met at a slant: test against those, not just a box.

Temperature matters too: sound speed "is markedly influenced by temperature changes, and to a lesser extent by humidity" (same source, §4.1). HyperPhysics gives the approximation **v ≈ 331.4 + 0.6 × T** m/s for dry air near room temperature, with *T* in °C ([HyperPhysics](http://hyperphysics.phy-astr.gsu.edu/hbase/Sound/souspe.html)).

**Worked example.** Lesson 5's echo lasted **1,166 µs**. Distance = time × speed ÷ 2.

- In a cold hall at **10 °C**: v ≈ 331.4 + 6 = **337.4 m/s** (0.03374 cm/µs), so 1,166 × 0.03374 ÷ 2 ≈ **19.7 cm**.
- In a warm room at **30 °C**: v ≈ 331.4 + 18 = **349.4 m/s**, so 1,166 × 0.03494 ÷ 2 ≈ **20.4 cm**.

The same echo means distances 0.7 cm (about 3.5%) apart: lesson 5's "divide by 58" becomes 59.3 at 10 °C and 57.2 at 30 °C. For Pip's 20 cm rule, already doubled for safety in lesson 6, that is small; over longer distances it grows. The report quotes a 30 °F (about 17 °C) shift causing a 0.3 m error at 10 m (same source, §4.1), the same 3% or so.

### Laser time-of-flight: dark targets and daylight

If you fitted lesson 5's VL53L0X, dark targets and daylight both cut its reach. Indoors with no infrared, ST gives a typical maximum of 200 cm or more for a white target (88% reflectance, long-range profile) but 80 cm for a grey one (17%); in its overcast outdoor case, 80 cm and 50 cm ([ST datasheet](https://www.st.com/resource/en/datasheet/vl53l0x.pdf), Table 12). ST tests only those two targets, so check the darkest objects at your venue yourself.

## Surprises: people, pets, cables and steps

People and pets step into Pip's path; cables, bags and rug edges lie too low for a forward sensor; and a forward sensor looks straight past **steps and table edges**. For those, Pip needs a sensor that looks **down**.

### A cliff sensor

Robot vacuums such as the Roomba handle drops with **cliff sensors**. iRobot's interface specification for its Create 2 robot, based on the Roomba 600, lists four: cliff left, front left, front right and right. In its Safe mode, if the robot detects "a cliff while moving forward" or "a wheel drop (on any wheel)", it "stops all motors" ([iRobot Create 2 Open Interface specification](https://cdn-shop.adafruit.com/datasheets/create_2_Open_Interface_Spec.pdf)). See the [Roomba](/atlas/robot/roomba) entry.

Pip can use one more QTR-1A, pointing down at the front. Over a drop nothing lies within its few millimetres of range (Pololu recommends no more than 6 mm, [Pololu](https://www.pololu.com/product/2458)), so almost no light returns and the reading jumps towards its maximum. The trap: **it cannot tell "very dark" from "nothing there"**, so a black rug may look like a cliff. Calibrate it at the venue: read it over the **darkest floor** Pip will cross and over a real edge (by hand, carefully), and set the cliff level between them.

**Where to mount it** (example numbers: measure your own). Take lesson 6's example speed of 40 cm/s and its **4 cm** stopping slide. The reaction is far quicker than lesson 6's 90 ms, because the sketch below has no 60 ms wait and its four analog readings take well under a millisecond; allow a generous 10 ms, which at 40 cm/s is **0.4 cm**. Together that is about **4.4 cm**; doubled for safety, about **9 cm** ahead of whatever touches the floor first. Lesson 6's example Pip reaches only 6 cm ahead of its wheels, so mount the sensor further forward or slow down, then measure again, next to a box on the floor, not at the top of a stair.

## Plan a safe stop

You cannot list every surprise, but you can decide what Pip does when something is wrong: **it stops**, which limits the harm. (Larger machines have a dedicated [emergency stop](/atlas/concept/emergency-stop).) Pip stops when:

1. **The bump switch is pressed.** It has already touched something ([First Eyes](/courses/build-your-first-robot-pip/05-first-eyes)).
2. **The cliff sensor sees no floor.**
3. **The line is lost.** With lesson 8's two sensors, "both see floor" means centred *or* lost; a third sensor in the middle fixes that. If none has seen the line for 300 ms, Pip is lost.
4. **The run has gone on too long.**
5. **The program freezes.** The **watchdog timer** from [The Brain](/courses/build-your-first-robot-pip/03-the-brain) resets the chip if the program stops restarting it.

Two rules make the stop trustworthy. **It latches**, like lesson 6's STOPPED state. And **a person starts every run**: after any reset, including a watchdog reset or a brown-out ([When Things Go Wrong](/courses/build-your-first-robot-pip/07-when-things-go-wrong)), Pip brakes and waits for a press of the bump switch.

### The safe-stop sketch

Wiring is lessons 4 to 8 plus a **centre line sensor on A2**, a **cliff sensor on A3** and the **bump switch on pin 12**, wired to GND with `INPUT_PULLUP`, so a press reads LOW (lesson 5).

```cpp
// Pip follows a line, and stops safely when anything is wrong
#include <avr/wdt.h>

const int AIN1 = 9,  AIN2 = 10;          // left motor (DRV8833)
const int BIN1 = 3,  BIN2 = 11;          // right motor
const int LINE_PIN[3] = {A0, A2, A1};    // left, centre (new), right
const int CLIFF = A3;                    // QTR-1A pointing down, at the front
const int BUMP  = 12;                    // to GND; LOW = pressed

int threshold[3] = {235, 235, 235};      // from calibration AT THE VENUE
const int CLIFF_LEVEL = 900;             // between darkest floor and "no floor"
const int BASE = 110;
const unsigned long LOST_MS    = 300;    // no line for this long: stop
const unsigned long MAX_RUN_MS = 60000;  // a little over your longest run

const char* stopReason = 0;              // 0 means "still running"
unsigned long runStart, lastSawLine;

void drive(int left, int right) {        // forwards only
  analogWrite(AIN1, left);  analogWrite(AIN2, 0);
  analogWrite(BIN1, right); analogWrite(BIN2, 0);
}

void brake() {                           // both inputs high: brake (lesson 6)
  analogWrite(AIN1, 255); analogWrite(AIN2, 255);
  analogWrite(BIN1, 255); analogWrite(BIN2, 255);
}

void safeStop(const char* why) {
  brake();
  if (!stopReason) { stopReason = why; Serial.println(why); }
}

void setup() {
  brake();                               // first thing after ANY reset
  Serial.begin(115200);
  Serial.println("Pip ready: press the bumper to start");
  pinMode(BUMP, INPUT_PULLUP);
  while (digitalRead(BUMP) == HIGH) {}   // a person starts every run
  delay(1500);                           // hands clear
  runStart = lastSawLine = millis();
  wdt_enable(WDTO_250MS);                // no wdt_reset() for ~250 ms: reset
}

void loop() {
  wdt_reset();                           // "still alive"
  if (stopReason) { brake(); return; }   // latched until you press reset

  unsigned long now = millis();
  bool onLine[3];
  for (int i = 0; i < 3; i++) onLine[i] = analogRead(LINE_PIN[i]) > threshold[i];
  if (onLine[0] || onLine[1] || onLine[2]) lastSawLine = now;

  if (digitalRead(BUMP) == LOW)        { safeStop("STOP: bump");      return; }
  if (analogRead(CLIFF) > CLIFF_LEVEL) { safeStop("STOP: cliff");     return; }
  if (now - lastSawLine > LOST_MS)     { safeStop("STOP: lost line"); return; }
  if (now - runStart > MAX_RUN_MS)     { safeStop("STOP: time up");   return; }

  if (onLine[0] && !onLine[2])      drive(0, BASE);     // line drifted left
  else if (onLine[2] && !onLine[0]) drive(BASE, 0);     // line drifted right
  else                              drive(BASE, BASE);  // centred
}
```

- **Checks before driving.** Every pass, any failed check wins, like lesson 6's bump-switch override.
- **The watchdog.** `wdt_reset()` must come before the timeout, "otherwise a watchdog-initiated device reset will occur"; the timeouts run from 15 ms to 2 s, with 4 s and 8 s on some chips such as the Uno's (lesson 3), and are "approximate only" ([avr-libc `wdt.h`](https://github.com/avrdudes/avr-libc/blob/main/include/avr/wdt.h)). If `loop()` hangs, the chip resets and `setup()` brakes first thing.
- **Test it on your board.** avr-libc warns that on the ATmega88 and newer, which includes the Uno's ATmega328P, the watchdog "remains active even after a system reset", at about 15 ms, so it must be switched off early in start-up (same source). On an Uno the Optiboot bootloader does this: after any reset except the reset button it starts the sketch at once and switches the watchdog off first ([Optiboot source](https://github.com/arduino/ArduinoCore-avr/blob/master/bootloaders/optiboot/optiboot.c)). A board with a different bootloader may not, and then resets over and over. With the wheels in the air, add a deliberate `while (true) {}` behind a test condition and check that Pip brakes and prints "Pip ready" once, not over and over.
- **Thresholds are venue numbers**: 235 is venue B's; set `CLIFF_LEVEL` from your own readings, and add lesson 5's trims.

The last line of defence is not code: the **power switch** from [Power](/courses/build-your-first-robot-pip/02-power), within reach.

## The venue checklist

**Before you go**

- Charged cells, a charged spare set, a multimeter, a laptop and USB cable, tape, card and your debugging log (lesson 7).
- Energizer's guidelines for the NH15: discharge between **0 °C and 50 °C**, charge between **0 °C and 40 °C**, store between **−20 °C and 30 °C** ([Energizer datasheet](https://data.energizer.com/pdfs/nh15-2300gl1220.pdf)). A cold hall or a hot car can be outside that.

**At the venue, before the first real run**

1. **Walk the course**: sunny patches, rugs, doorway strips, cables, steps, edges.
2. **Measure the pack** at rest and under load (lesson 7).
3. **Recalibrate the line sensors** in the real light; compare the contrast with home.
4. **Calibrate the cliff sensor** over the darkest floor and a real edge.
5. **Check speed, straightness and stopping distance**; adjust `BASE`, trims and `STOP_CM`.
6. **Test every stop**: press the bumper, lift Pip, slide it off the line, wait out a short `MAX_RUN_MS`. Each should print its reason.
7. **Test the distance sensor** on real obstacles: a chair, a bag, a coat, a leg.
8. **Clear the area** of feet, pets and bags.
9. **Log** every setting you change, so you can undo it.

## Going further

- **Temperature and the sensor itself.** Vishay notes the "much stronger temperature behavior of the phototransistors" compared with photodiodes ([Vishay application note](https://www.vishay.com/docs/80229/highresolutiondetection.pdf)), and the TCRT5000 datasheet plots its relative current transfer ratio, the output current for a given LED current, against ambient temperature (Fig. 5) ([Vishay datasheet](https://www.vishay.com/docs/83760/tcrt5000.pdf)). Another reason to calibrate on site.
- **Battery sag under load.** Each NH15 cell has an internal resistance of about **30 mΩ** charged and **40 mΩ** half discharged, ±20% ([Energizer datasheet](https://data.energizer.com/pdfs/nh15-2300gl1220.pdf)). For four cells in series, 4 × 0.03 = 0.12 Ω: at Pip's 0.5 A that loses only 0.06 V, but with both motors stalled at lesson 2's extrapolated 3.2 A (a 6 V figure, so an upper bound on Pip's pack) it is about **0.38 V**, rising to about 0.51 V half discharged. A stall pulls down the voltage everything else runs on.
- **Measuring instead of trimming.** Wheel encoders (lesson 5) let Pip correct its own speed on any floor, but cannot see slip: if a wheel slips, "the associated encoder would register wheel revolutions even though these revolutions would not correspond to a linear displacement of the wheel" ([Borenstein et al.](https://courses.cs.duke.edu/spring06/cps296.1/handouts/robot%20positioning%2096.pdf), §5.1). See [odometry](/atlas/concept/odometry).
- **Sensors that disagree**, such as a "cliff" on a dark rug: combining them well is [sensor fusion](/atlas/concept/sensor-fusion).

## Try it

- **Watch it.** The Quick Lessons on [sim to real](/shorts/sim-to-real), [how a line follower follows a line](/shorts/line-follower) and [how an ultrasonic sensor measures distance](/shorts/ultrasonic-sensor).
- **On screen.** Break one stage in the [Sense–Think–Act demo](/visualizer/sense-think-act), and combine two noisy sensors in the [sensor fusion simulator](/visualizer/fusion).
- **At home.** Run the checklist in a sunny room and a dim one and compare the calibration printouts; then shine a torch at the line sensors from the side and watch the readings fall.
- **Read more in the Atlas:** [infrared sensor](/atlas/concept/infrared-sensor), [ultrasonic sensor](/atlas/concept/ultrasonic-sensor), [time-of-flight sensor](/atlas/concept/time-of-flight-sensor), [emergency stop](/atlas/concept/emergency-stop), [robot safety](/atlas/concept/robot-safety) and [finite-state machine](/atlas/concept/finite-state-machine).

## What's next

Pip can now cope with a new room and stop itself when it can't. In [The Big Day](/courses/build-your-first-robot-pip/10-the-big-day) you present the finished robot and explain what it can do.

## Sources

1. Vishay Semiconductors, [TCRT5000, TCRT5000L Reflective Optical Sensor with Transistor Output](https://www.vishay.com/docs/83760/tcrt5000.pdf), document 83760, Rev. 1.7, August 2009 (950 nm emitter, daylight blocking filter, Fig. 5 output against ambient temperature).
2. R. Schaar, Vishay Semiconductors, [High Resolution Detection: Specification, Calibration, and Design-In](https://www.vishay.com/docs/80229/highresolutiondetection.pdf), application note 80229, December 2019 (stray light at the detector, daylight filters, phototransistor temperature behaviour).
3. STMicroelectronics, [VL53L0X Time-of-Flight ranging sensor datasheet](https://www.st.com/resource/en/datasheet/vl53l0x.pdf), DS11555 Rev 6, June 2024 (Table 12 maximum ranging, white 88% and grey 17% targets, outdoor case of 1.2 W/m² at 940 nm, 5 klx).
4. Pololu, [QTR-1A Reflectance Sensor (2-Pack)](https://www.pololu.com/product/2458) (output polarity, VIN powers LED and pull-up, 3 mm optimal and 6 mm maximum distance), [QTR-8A Reflectance Sensor Array](https://www.pololu.com/product/960) (LED control MOSFET) and [30:1 Micro Metal Gearmotor HP 6V](https://www.pololu.com/product/1093) (running below nominal voltage).
5. Pololu, [QTRSensors library reference, `QTRReadMode`](https://pololu.github.io/qtr-sensors-arduino/_q_t_r_sensors_8h.html) (`OnAndOff`: on + max − off) and [usage notes](https://pololu.github.io/qtr-sensors-arduino/md_usage.html) (calibrate in the read mode you will use).
6. Energizer, [NH15-2300 (HR6) AA NiMH product datasheet](https://data.energizer.com/pdfs/nh15-2300gl1220.pdf), form NH15-2300GL1220 (discharge curves, internal resistance, operating and storage temperatures).
7. J. Borenstein, H. R. Everett and L. Feng, [*Where am I? Sensors and Methods for Mobile Robot Positioning*](https://courses.cs.duke.edu/spring06/cps296.1/handouts/robot%20positioning%2096.pdf), University of Michigan, April 1996 (§4.1 propagation speed and surface interaction, §5.1 systematic and non-systematic errors).
8. C. R. Nave, [Speed of Sound in Air](http://hyperphysics.phy-astr.gsu.edu/hbase/Sound/souspe.html), HyperPhysics, Georgia State University (v ≈ 331.4 + 0.6 T).
9. iRobot, [iRobot Create 2 Open Interface (OI) Specification based on the iRobot Roomba 600](https://cdn-shop.adafruit.com/datasheets/create_2_Open_Interface_Spec.pdf), updated 2 April 2015, copy hosted by Adafruit (Safe mode, cliff and wheel-drop sensors).
10. avr-libc, [`<avr/wdt.h>`: Watchdog timer handling](https://github.com/avrdudes/avr-libc/blob/main/include/avr/wdt.h) (`wdt_enable()`, `wdt_reset()`, timeouts, behaviour after reset).
11. Arduino, [Optiboot bootloader source, `optiboot.c`](https://github.com/arduino/ArduinoCore-avr/blob/master/bootloaders/optiboot/optiboot.c), ArduinoCore-avr (starts the sketch after a non-external reset with the watchdog switched off).
