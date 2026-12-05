---
updated: 2026-12-02
reviewed: 2026-12-02
---

## The idea in one sentence

Ari on Pip stays upright only while the **combined [centre of mass](/atlas/concept/center-of-mass)** stays inside the triangle Pip stands on, in every pose and every stop; and the pair only works if it shares **one ground**, has **enough power** for both and gives each robot **its own pins and timers**.

## What changes when Ari rides

Until now Ari stood on a table, clamped or on a heavy base plate (lesson 1's parts list), and Pip carried nothing but its own parts. Joining them changes four things at once:

1. **Balance.** Ari's arm reaches far beyond Pip's wheels, and Ari is about as heavy as Pip.
2. **Height.** Pip's deck lifts Ari's shoulder, and lessons 6 to 8 assumed it sat 12 cm above the surface the cup stands on.
3. **Power.** Two motors and four servos now ride on one robot, with three batteries.
4. **One brain.** One Uno runs both, and some of Pip's pins are already Ari's pins.

Each gets a check on paper first, then a test on the bench. This note follows that order.

## Where Pip stands: the support triangle

Pip touches the floor at three points: two drive wheels and the ball caster that lesson 4 of the Pip course added as "the third point". Draw a line between each pair of points and you get a triangle. Walking-robot researchers call this region the **support pattern**: the convex hull of the points where the supporting feet touch, seen from above ([Lee & Shih](https://doi.org/10.1109/JRA.1986.1087040), Definition 2, building on McGhee and Frank's 1968 study of four-legged gaits). For Pip the "feet" are the wheels and the caster.

The rule is the one in the Atlas entry on the centre of mass: a robot standing still balances while its centre of mass projects down inside the support polygon; outside it, the robot tips. Picture a plumb line hanging from the centre of mass. If it lands inside the triangle, Pip stands. If it lands outside, Pip rolls over the nearest edge.

How far inside matters as much as inside. Lee and Shih define a **stability margin** as the shortest distance from that point to the nearest boundary (Definition 12, for a walking machine along its direction of motion). We use the same idea in every direction: **the margin is the distance from the plumb point to the nearest edge of the triangle**. A margin of 2 cm survives a bump that a margin of 2 mm does not.

A triangle has a weakness a rectangle does not. With the wheels at the triangle's two front corners and the caster at its back point, the two side edges run inwards to a point. A weight moved **sideways near the back** reaches an edge sooner than the same weight moved straight forwards or sideways near the front. Remember that for Ari's 45° poses.

## The height problem: keep the 12 cm

Lessons 6 to 8 put Ari's shoulder **12 cm above the surface the cup stands on**. That gave lesson 1's level-hand 6-8-10 triangle and every pose since. Bolt Ari to a deck that sits, say, 4 cm above the floor and the shoulder is 16 cm above the floor, while the sketches still assume 12. Every target then lands **4 cm too high**: a grip meant for 4 cm closes at 8 cm, at the rim of an 8 cm cup.

Two ways to fix it:

- **Stand the cups on a block as tall as the deck** (4 cm here). All of lesson 8's maths stays as it is. This is the one we use below.
- **Shorten the shoulder bracket by the deck height.** It lowers the centre of mass, but in the grip pose the elbow then sits only 4 cm above the floor, which on a small robot is where Pip's own deck, bumper and sensors are. Only choose it if the elbow clears them in every pose.

Either way, **redo lesson 7's five-target test** after mounting. The base moved, screws were undone, and a deck that flexes adds its own droop. Calibrated on the table is not calibrated on Pip.

## The example robot

These numbers are **examples**. The servo masses come from lesson 1 (FEETECH datasheets) and the battery mass from Energizer; everything marked "estimate" is ours. Weigh and measure your own: the method matters more than our numbers.

**Pip's footprint.** We use the example chassis from lesson 6 of the Pip course: **12 cm long and 10 cm wide, with its wheels in the middle**. Put the origin halfway between the two wheel contacts, *x* forwards, *y* to the left:

- wheel contacts at *y* = ±4.5 cm (a **9 cm** track, lesson 8's example);
- the caster near the back of the chassis, at *x* = −5.5 cm (estimate: on a 12 cm chassis it cannot be more than 6 cm back);
- the front edge of the triangle is the line through the two wheel contacts, *x* = 0.

**The masses.**

| Part | Mass | Where | Source |
|---|---|---|---|
| Pip with its motor pack, board, board battery and sensors | 350 g | centre at *x* = −1.5 cm, 3 cm up | estimate: weigh yours |
| Ari's base and shoulder servos (2 × FS5115M) plus brackets | 61 + 61 + 30 = 152 g | over Ari's base, about 11.5 cm up | servos: FEETECH datasheet (lesson 1); the rest: estimate |
| Ari's servo pack: 4 NiMH AA cells plus holder | 4 × 27 + 15 ≈ 123 g | wherever you mount it, lying flat | 27 g per cell, Energizer NH15 datasheet; holder: estimate |
| The moving arm: upper arm 20 g, elbow servo 61 g, forearm 15 g, gripper 25 g | 121 g | depends on the pose | lesson 1's table |
| The cup | 30 g | in the hand | lesson 1 |

That is about **746 g** without the cup and **776 g** with it, more than twice Pip alone. The arm alone, 151 g with the cup, weighs over 40% as much as Pip, and most of it sits 4 to 20 cm out from Ari's base.

## Finding the combined centre of mass

The centre of mass is the mass-weighted average of every part's position. Along *x*:

**x_cm = Σ (m × x) ÷ Σ m**

Lesson 1 used the same product, mass times distance, for the shoulder's torque. Here it is each part's turning effect about the front edge. Take each part's mass in kilograms and its *x* in centimetres, add the products (kg·cm, as in lesson 1) and divide by the total mass. A negative *x* is behind the axle, and that is what keeps Pip on its wheels.

For the arm you need each part's horizontal distance from Ari's base axis in a given pose. Lesson 8's table gives the poses. In the **lift** pose (cup held, hand level, 19.6 cm out and 1.5 cm above the grip height) the shoulder is at −40.54°, so the elbow sits 10 × cos 40.54° ≈ **7.6 cm** out, and the forearm runs level from there. With lesson 1's positions along each link:

| Arm part, lift pose | Mass | Distance out from Ari's base axis |
|---|---|---|
| Upper arm (its middle) | 20 g | 3.8 cm |
| Elbow servo | 61 g | 7.6 cm |
| Forearm link (4 cm past the elbow) | 15 g | 11.6 cm |
| Gripper (9 cm past the elbow) | 25 g | 16.6 cm |
| Cup (12 cm past the elbow) | 30 g | 19.6 cm |

The arm's moment about its own base axis: 0.020 × 3.8 + 0.061 × 7.6 + 0.015 × 11.6 + 0.025 × 16.6 + 0.030 × 19.6 ≈ **1.72 kg·cm** with the cup, **1.13 kg·cm** without. That number is the same wherever Ari is bolted; what changes is what balances it. If Ari's base sits at *x* = *b*, every arm part moves with it, and the arm adds 1.72 + 0.151 × *b* kg·cm about the front edge.

### Worked example 1: Ari bolted over the axle

The obvious mount: Ari's base right above the axle (*x* = 0), the servo pack beside it, so the arm reaches out over the front. In the lift pose with the cup:

| Part | m × x |
|---|---|
| Pip: 0.350 × (−1.5) | −0.53 kg·cm |
| Ari's base and shoulder: 0.152 × 0 | 0 |
| Servo pack: 0.123 × 0 | 0 |
| Arm and cup | +1.72 kg·cm |
| **Total** | **+1.19 kg·cm** |

x_cm = 1.19 ÷ 0.776 ≈ **+1.5 cm**: in front of the front edge. Pip tips onto its nose. It does not even need the cup: with an empty hand reaching down to the cup (the grip pose, moment 0.95 kg·cm) the point is already 5.7 mm outside, and lesson 8's home pose puts it 9.8 mm outside, because the elbow servo sits 10 cm out.

The lesson of the sums: **Pip's 350 g at 1.5 cm behind the axle (0.53 kg·cm) cannot balance an arm worth 1 to 1.7 kg·cm at the front.** No careful driving fixes a robot that is past the edge while it stands still.

### Worked example 2: Ari moved back, the pack at the rear

Move Ari's base 3 cm back (*x* = −3 cm) and put the 123 g servo pack flat at the very back of the chassis (*x* = −5.5 cm), as a counterweight:

| Part | m × x |
|---|---|
| Pip: 0.350 × (−1.5) | −0.53 |
| Ari's base and shoulder: 0.152 × (−3) | −0.46 |
| Servo pack: 0.123 × (−5.5) | −0.68 |
| Arm and cup: 1.72 + 0.151 × (−3) | +1.26 |
| **Total** | **−0.39 kg·cm** |

x_cm = −0.39 ÷ 0.776 ≈ **−0.51 cm**. It stands, but the plumb point is **5 mm** from the front edge with the cup lifted. A small chassis simply runs out of room behind the axle to put the counterweight.

### Worked example 3: give Pip a tail

The better fix is not a heavier counterweight but a **bigger footprint**. Bolt a light plate to the back of Pip's deck (25 g, estimate), move the caster to its end, 11 cm behind the axle, and put the servo pack there too, low. Ari's base goes 4 cm back. In the lift pose with the cup:

| Part | m × x |
|---|---|
| Pip: 0.350 × (−1.5) | −0.53 |
| Ari's base and shoulder: 0.152 × (−4) | −0.61 |
| Servo pack: 0.123 × (−11) | −1.35 |
| Tail plate: 0.025 × (−8.5) | −0.21 |
| Arm and cup: 1.72 + 0.151 × (−4) | +1.11 |
| **Total** | **−1.59 kg·cm** |

The total mass is now 801 g, so x_cm = −1.59 ÷ 0.801 ≈ **−1.98 cm**: about 2 cm inside the front edge in the worst straight-ahead pose. The hand still reaches 19.6 − 4 ≈ **15.6 cm** in front of the axle, so the cup's block stands well ahead of Pip's nose.

Now turn Ari's base 45° to the left, as in lesson 8's place spot, still in the lift pose with the cup. The arm's 1.72 kg·cm splits into about 1.21 forwards and 1.21 to the left. The plumb point lands at about *x* = −2.6 cm, *y* = +1.5 cm, and the nearest edge is now the left one, the line from the left wheel to the caster: **1.8 cm** away. That is the triangle's weak side, as predicted.

| Mount | Pose | Nearest edge | Margin |
|---|---|---|---|
| 1: over the axle | grip, no cup | front | **outside: tips** |
| 1: over the axle | lift, cup | front | **outside: tips** |
| 2: back, pack at the rear | lift, cup, straight ahead | front | 0.5 cm |
| 2: back, pack at the rear | lift, cup, 45° left | front (left side 1.5 cm) | 1.2 cm |
| 3: tail | lift, cup, straight ahead | front | 2.0 cm |
| 3: tail | lift, cup, 45° left | left side | 1.8 cm |
| 3: tail | home, no cup, 45° left | left side | 2.0 cm |

Three habits follow from the sums (the quiz asks about the first): **keep the heavy parts low and central, or behind the axle as a counterweight**; **reach straight ahead rather than to the side when you can**; and **never drive with the arm reached out further than you must**. When those are not enough, **make the footprint bigger**.

The tail has a price: Pip spins about the middle of its axle, so the tail's end now sweeps a circle of more than 11 cm radius instead of lesson 6's 7.8 cm corners. Give it room when it turns.

### Measure it instead: weigh the caster and the wheels

You can check the sums with a kitchen scale. Stand Pip with its wheels on a book and its caster on the scale, the book and the scale the same height. Take moments about the axle: the caster's share of the weight tells you where the centre of mass is.

**x_cm = −(caster distance behind the axle) × (scale reading ÷ total mass)**

In worked example 3, lift pose with the cup: 1.98 ÷ 11 ≈ **18%** of the 801 g, about 144 g, rests on the caster. As the arm reaches out the reading falls; **at zero the robot is on the edge of tipping forwards.**

The caster reading only tells you about the front edge. For the 45° poses, weigh a drive wheel instead: put the **right** wheel on the scale, the left wheel and the caster on books. The right wheel's share of the weight, times the right wheel's distance from the left edge (8.3 cm for the tail robot; measure yours on a drawing), is the margin on that side. In worked example 3 it reads about 21% at 45° left: 0.21 × 8.3 ≈ 1.8 cm. Turn left and weigh the right wheel; turn right and weigh the left.

Too much weight on the caster has its own cost: the drive wheels carry less and grip less, the problem lesson 4 of the Pip course warned about with a caster set too long. Design choices for Ari on Pip, not laws: **at least 15% of the weight on the caster in the worst straight-ahead pose, at least 1 cm of side margin at ±45°, and at least half the weight on the drive wheels in every pose.** Worked example 3 keeps 18 to 30% on the caster; worked example 2, at 9% with the cup lifted, fails the first rule.

To put Ari in each pose, use lesson 7's sketch 2 with the new pins below (`attach(9, …)`, `attach(10, …)`, `attach(A4, …)`) and type the target, for example `19.6 0 5.5` straight ahead or `13.86 13.86 5.5` at 45° left. That sketch jumps at full servo speed and has no stop button, so **support the arm by hand for every move**, place the cup in the fingers by hand, and wedge the wheels: with the motor pack off, Pip rolls freely.

## Moving changes the numbers

Everything above is for a robot standing still. When Pip brakes, everything on it wants to keep going, as your body does when a bus brakes. In Pip's frame that is a forward push, mass × deceleration, acting at the centre of mass. A push at height *h* tips the robot about its front edge as if the weight had moved forwards by **h × a ÷ g**, where *a* is the deceleration and *g* = 9.81 m/s².

So the robot tips forwards when

**a > g × d ÷ h**

with *d* the forward margin standing still. In worked example 3 the centre of mass sits about **6.2 cm** above the floor with the cup lifted (our height estimates, as for the masses), so

9.81 × 1.98 ÷ 6.2 ≈ **3.1 m/s²**.

Worked example 2 gives 9.81 × 0.51 ÷ 6.3 ≈ **0.8 m/s²**: almost any stop would tip it.

Compare a real stop. Lesson 6 of the Pip course timed its example Pip at **40 cm/s** and measured a **4 cm** slide after `brake()`. A steady stop from speed *v* over distance *s* needs *v*² ÷ 2*s*: 0.4² ÷ (2 × 0.04) = **2.0 m/s²** on average, under 3.1, but the peak is higher than the average. Stopping from 0.4 m/s in 0.1 s would be 4 m/s², over the limit. Ramp the speed down over half a second instead (0.8 m/s²) and the margin is about four times what the stop needs.

The same push works sideways in a fast turn and backwards when Pip speeds up (towards the caster). Three rules for driving with Ari on board:

- **Ramp every speed change.** Use the `millis()` style of lesson 4 of this course: a small step of speed every 20 ms, never a jump. The bring-up sketch below does this.
- **Think before you brake.** On the DRV8833, both inputs low lets a motor **coast** and both inputs high **brakes** it (TI datasheet, Table 1). Pip's cliff stop brakes, which is right at the edge of a stair; for everything else, a ramped stop is gentler on the arm. Measure your braking in the bench test below before you trust either.
- **Stop before the arm moves, and park the arm before Pip moves.** Lesson 10's job is built on this.

The **travel poses**: with an empty hand, lesson 8's **home** pose (upper arm level, forearm raised 60°, base straight ahead); with a cup, the **lift** pose straight ahead, because a held cup needs a level hand. Both are straight ahead, where the margin is largest.

What about the arm swinging while Pip stands still? Lesson 4's smooth moves gave about 0.9 m/s² at the hand. The moving arm is about 151 g of the 801 g, so its push shifts the effective centre of mass by one or two millimetres: small, but another reason the smooth moves of lesson 4 matter.

## Clear views, clear paths

- **Keep the sonar's view clear.** The HC-SR04 measures over a 15° angle ([ElecFreaks datasheet](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf)). An arm hanging in front of it reads as an obstacle a few centimetres away, and Pip's obstacle rule will stop it dead. Check with the `?` command in the sketch below: the distance should not change when the arm moves into its travel pose. (In lesson 10 the cup on its block will stand in that view, so plan for it.)
- **Keep the line and cliff sensors clear**: no cable or bracket within their few millimetres of the floor.
- **Keep the arm clear of Pip itself.** In the grip pose the elbow sits 8 cm below the shoulder, just a few centimetres above Pip's deck and right over its front. Move Ari slowly through every pose with a hand ready and check that nothing touches the deck, the bumper or the sensor brackets.

## The mount itself

- **Bolt, do not tape.** Lesson 1's parts list gave Ari a clamp or a heavy base plate that "stops the arm tipping itself over". On Pip, the deck is that plate, so it must not flex: a deck that bends 1 mm under the arm tilts the whole arm and puts the hand several millimetres off at 18 cm. Use at least three bolts through Ari's base, spread wide.
- **The base servo carries the arm.** Its output shaft runs on two ball bearings (lesson 1), so let it carry the arm's weight, not the screws holding the horn.
- **Low and back.** Mount the servo pack flat, as far behind the axle as the footprint allows (on the tail in worked example 3); a pack standing on end raises the centre of mass for nothing.
- **Cables with slack.** The servo leads must reach every base angle from −45° to +45° without pulling, and must not drag on the wheels.

## Power: three packs, one ground

Ari on Pip carries three batteries, and that is on purpose:

| Pack | Feeds | Why it stays separate |
|---|---|---|
| Pip's motor pack, 4 × NiMH AA, 4.8 V | the DRV8833 and the two gearmotors | motor surges must not reach the board (Pip course, lesson 2) |
| Ari's servo pack, 4 × NiMH AA, 4.8 V | the four servos, star-wired from a terminal block | four servos can stall at 4.6 A together, more in bursts (lesson 1) |
| The board's own battery | the Uno, through VIN and its regulator | the Uno's logic and sensors stay steady while motors and servos surge |

Why not run the motors and the servos from one pack? Their worst cases add: lesson 1's 4.6 A for the servos stalled plus the Pip course's 3.2 A for two stalled motors (an extrapolated 6 V figure, so an upper bound on a 4.8 V pack). A pack sagging under the arm's load slows the wheels, and Adafruit's warning applies twice over: motors "can cause 'brownouts' that reset the Arduino", and "99% of 'weird motor problems'" come from a shared or weak supply ([Adafruit](https://learn.adafruit.com/adafruit-motor-shield-v2-for-arduino/powering-motors?view=all)).

**One ground.** Three packs still need a single reference. Join the three − wires at one point, for example the terminal block's ground strip, with a wire to the Uno's GND. Arduino's Servo library page says to "connect the grounds of the Arduino and external power supply together" ([Arduino](https://reference.arduino.cc/reference/en/libraries/servo)), and the DRV8833's GND is both its motor-supply ground and its "control ground reference" ([Pololu](https://www.pololu.com/product/2130)). With all three packs switched off, check continuity with a multimeter between each pack's − and the Uno's GND.

**How long will Ari last?** If the arm averaged the 640 mA of all four servos moving freely (lesson 1), the 2,300 mAh pack would last 2,300 ÷ 640 ≈ 3.6 hours ideally, or about 2.7 hours derated to 75% as in the Pip course's power budget. Holding a pose against gravity draws more than idle, so measure it: a multimeter in series with the servo pack during lesson 8's job gives your real average.

**The motors now push twice the mass.** For the same force, Pip accelerates at less than half the rate it did alone; for the same acceleration, the motors need more than twice the force and draw more current. Keep the Pip course's limit in mind: Pololu suggests a brushed motor stay at **25% or less of its stall current** ([Pololu](https://www.pololu.com/product/1093)). If the motors run hot or the DRV8833 cuts out, the robot is too heavy or the ramps too steep.

## One brain: pins and timers

Lesson 2 of this course left a warning for today: the Servo library, on boards other than the Mega, "disables analogWrite() (PWM) functionality on pins 9 and 10, whether or not there is a Servo on those pins" ([Arduino](https://reference.arduino.cc/reference/en/libraries/servo)). On the Uno the library times every servo pulse with Timer1 ([ServoTimers.h](https://github.com/arduino-libraries/Servo/blob/master/src/avr/ServoTimers.h)), and Timer1 is the timer behind pins 9 and 10. Pip's left motor runs on pins 9 and 10. Load the Servo library and the left wheel loses its speed control.

There is a second clash: Ari's base servo uses **pin 3**, which is Pip's right motor (BIN1), and Ari's gripper uses **pin 4**, which is Pip's line-sensor emitter control from lesson 9 of the Pip course.

Two facts make the fix tidy:

- **A servo does not need a PWM pin.** The library makes its own pulses: it calls `digitalWrite` on the servo's pin from its timer interrupt ([Servo.cpp](https://github.com/arduino-libraries/Servo/blob/master/src/avr/Servo.cpp)), so any pin works, including pins 9 and 10, which can no longer do PWM anyway.
- **The analog pins can be digital pins.** Arduino: "The analog pins can be used identically to the digital pins, using the aliases A0 (for analog input 0), A1, etc." ([Arduino](https://docs.arduino.cc/learn/microcontrollers/analog-input)).

The motors keep four PWM pins on the other two timers: 3 and 11, as before, and **5 and 6**, which are free once the servos leave them.

| Pin | Before (Pip / Ari alone) | Ari on Pip |
|---|---|---|
| 2 | Ari's stop button | Ari's stop button |
| 3 | Pip right motor BIN1 / Ari base | **Pip right motor BIN1** |
| 4 | Pip emitters / Ari gripper | **Pip emitters** |
| 5, 6 | Ari shoulder, elbow | **Pip left motor AIN1, AIN2** (moved) |
| 7, 8 | Pip sonar Trig, Echo | Pip sonar Trig, Echo |
| 9, 10 | Pip left motor | **Ari base, shoulder** (moved) |
| 11 | Pip right motor BIN2 | Pip right motor BIN2 |
| 12 | Pip bump switch | Pip bump switch |
| 13 | free (Pip's stop-code LED in the Pip course's last lesson) | **free: leave it** |
| A0, A1, A2 | Pip line sensors | Pip line sensors |
| A3 | Pip cliff sensor | Pip cliff sensor |
| A4, A5 | free | **Ari elbow, gripper** (moved) |

Pins 0 and 1 stay free for the USB serial link. That is **17 of the 18 other pins used**. Why not pin 13 for a servo? After a reset from the button or from opening the serial monitor, the Uno's bootloader flashes the board's LED three times before your sketch starts (`LED_START_FLASHES=3` for the ATmega328 in the [Optiboot Makefile](https://github.com/arduino/ArduinoCore-avr/blob/master/bootloaders/optiboot/Makefile), flashed by [optiboot.c](https://github.com/arduino/ArduinoCore-avr/blob/master/bootloaders/optiboot/optiboot.c) on pin PB5, set in Optiboot's [pin_defs.h](https://github.com/arduino/ArduinoCore-avr/blob/master/bootloaders/optiboot/pin_defs.h)), and on the Uno that LED is on digital pin 13 ([Arduino Blink example](https://github.com/arduino/arduino-examples/blob/main/examples/01.Basics/Blink/Blink.ino)). A servo there would twitch at every reset.

Three side effects to know:

- **Left and right now run at different PWM frequencies.** On an Uno, `analogWrite` runs at about 490 Hz on pins 3 and 11 and about 980 Hz on pins 5 and 6, and pins 5 and 6 give "higher-than-expected duty cycles" at low settings ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Analog%20IO/analogWrite.adoc)). The same page adds that a value of 0 may not switch pins 5 and 6 fully off, which is why lesson 4 of the Pip course avoided them. On the Uno's AVR core that does not happen: `analogWrite(pin, 0)` calls `digitalWrite(pin, LOW)`, which also disconnects the timer from the pin ([wiring_analog.c](https://github.com/arduino/ArduinoCore-avr/blob/master/cores/arduino/wiring_analog.c)); the extra duty shows only at small non-zero values, far below Pip's speeds. But the two wheels may answer the same number slightly differently, so **redo the straight-line trim** from lesson 5 of the Pip course.
- **A4 and A5 are the Uno's I2C pins** (SDA and SCL, [Arduino Wire reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Communication/Wire.adoc)). Using them for servos rules out an I2C sensor later. "Going further" has the way out.
- **Every sketch from both courses needs the new pin numbers.** Change the constants at the top, nothing else: that is why every sketch kept its pins in named constants.

## The sketch: test each part alone, then together

Bring-up is the step where you switch on a new combination one piece at a time. This sketch has the full pin map, starts each servo at a parking pulse you choose instead of the library's middle, keeps the stop button in charge, and offers one test per key:

```cpp
// Ari on Pip, lesson 9: bring-up. One Uno, both robots, each part tested alone.
// Motor tests: wheels off the floor. Servo tests: arm supported, servo pack on.
#include <Servo.h>

// ---- One pin map for both robots ----
const int STOP_PIN = 2;                     // Ari's stop button, to GND
const int BIN1 = 3, BIN2 = 11;              // right motor: unchanged (Timer2)
const int EMITTERS = 4;                     // QTR-8A LEDs: unchanged (Pip lesson 9)
const int AIN1 = 5, AIN2 = 6;               // left motor: MOVED from 9 and 10 (Timer0)
const int TRIG = 7, ECHO = 8;               // HC-SR04: unchanged
const int SERVO_PIN[4] = {9, 10, A4, A5};   // base, shoulder, elbow, gripper: MOVED
const int BUMP = 12;                        // bump switch to GND: unchanged
const int LINE_PIN[3] = {A0, A2, A1};       // left, centre, right: unchanged
const int CLIFF = A3;                       // unchanged
// Pin 13 stays free: the bootloader flashes it after a reset.

const char *const SERVO_NAME[4] = {"base", "shoulder", "elbow", "gripper"};
const int US_MIN[4] = {500, 500, 500, 900};
const int US_MAX[4] = {2500, 2500, 2500, 2100};
// EXAMPLE parking pulses: lesson 8's home pose (base 0, shoulder 0, elbow +60 deg)
// from your lesson 7 numbers, and lesson 5's open pulse for the gripper.
const int PARK_US[4] = {1510, 1453, 857, 1200};
const int JOG_US = 60;                      // about 5 degrees on an FS5115M
const int STEP_US = 10;                     // one step every STEP_MS...
const unsigned long STEP_MS = 20;           // ...about 45 degrees a second

const int TEST_SPEED = 110;                 // Pip's BASE speed
const unsigned long RAMP_MS = 500;          // 0 -> TEST_SPEED in half a second
const unsigned long HOLD_MS = 3000;          // long enough to jog a servo meanwhile

Servo servo[4];
int servoUs[4];

// Motor test state
bool testLeft = false, testRight = false;
unsigned long motorStart = 0;
bool motorRunning = false;

// Servo jog state
int jogServo = -1;                          // -1 = no jog
int jogTarget = 0;
bool jogOut = true;
unsigned long lastStep = 0;

bool stopped = false;

void setMotor(int in1, int in2, int speed) {
  // Pip's convention: PWM on IN1, IN2 low = forwards. 0 on both = coast.
  analogWrite(in2, 0);
  analogWrite(in1, speed);
}

void coastAll() {
  setMotor(AIN1, AIN2, 0);
  setMotor(BIN1, BIN2, 0);
  motorRunning = false;
}

int rampSpeed(unsigned long t) {
  if (t < RAMP_MS) return (int)(TEST_SPEED * t / RAMP_MS);
  if (t < RAMP_MS + HOLD_MS) return TEST_SPEED;
  if (t < 2 * RAMP_MS + HOLD_MS) return (int)(TEST_SPEED * (2 * RAMP_MS + HOLD_MS - t) / RAMP_MS);
  return -1;                                // finished
}

void startMotors(bool left, bool right) {
  testLeft = left;
  testRight = right;
  motorStart = millis();
  motorRunning = true;
  Serial.println(left && right ? "motors: both" : (left ? "motor: left" : "motor: right"));
}

void startJog(int i) {
  jogServo = i;
  jogOut = true;
  jogTarget = constrain(PARK_US[i] + JOG_US, US_MIN[i], US_MAX[i]);
  Serial.print("servo: "); Serial.println(SERVO_NAME[i]);
}

void readSensors() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 25000UL);   // about 4 m and back
  Serial.print("sonar ");
  if (us == 0) Serial.print("none"); else { Serial.print(us / 58); Serial.print(" cm"); }
  Serial.print("  line ");
  for (int i = 0; i < 3; i++) { Serial.print(analogRead(LINE_PIN[i])); Serial.print(' '); }
  Serial.print(" cliff "); Serial.print(analogRead(CLIFF));
  Serial.print("  bump "); Serial.print(digitalRead(BUMP) == LOW ? "PRESSED" : "free");
  Serial.print("  stop "); Serial.println(digitalRead(STOP_PIN) == LOW ? "PRESSED" : "free");
}

void setup() {
  coastAll();                               // motors off before anything else
  pinMode(STOP_PIN, INPUT_PULLUP);
  pinMode(BUMP, INPUT_PULLUP);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(EMITTERS, OUTPUT);
  digitalWrite(EMITTERS, HIGH);
  Serial.begin(115200);
  for (int i = 0; i < 4; i++) {
    servoUs[i] = PARK_US[i];
    servo[i].writeMicroseconds(servoUs[i]); // first pulse = parking pulse, not 1,500
    servo[i].attach(SERVO_PIN[i], US_MIN[i], US_MAX[i]);
  }
  Serial.println("Ari on Pip bring-up. l r d = motors, b s e g = servos, ? = sensors, c = clear stop");
}

void loop() {
  unsigned long now = millis();

  // 1. The stop button beats everything: wheels coast, the arm holds where it is.
  if (digitalRead(STOP_PIN) == LOW && !stopped) {
    stopped = true;
    coastAll();
    jogServo = -1;
    Serial.println("STOP: wheels coasting, arm holding. Release, then send c.");
  }

  // 2. Commands
  if (Serial.available()) {
    char c = Serial.read();
    if (c == 'c' && stopped && digitalRead(STOP_PIN) == HIGH) { stopped = false; Serial.println("cleared"); }
    else if (c == '?') readSensors();
    else if (c == 'c' && stopped) Serial.println("release the stop button, then send c");
    else if (stopped) { if (c > ' ') Serial.println("stopped: send c first"); }
    else if ((motorRunning && (c == 'l' || c == 'r' || c == 'd')) ||
             (jogServo >= 0 && (c == 'b' || c == 's' || c == 'e' || c == 'g'))) {
      Serial.println("busy: that test is still running");
    }
    else if (c == 'l') startMotors(true, false);
    else if (c == 'r') startMotors(false, true);
    else if (c == 'd') startMotors(true, true);
    else if (c == 'b') startJog(0);
    else if (c == 's') startJog(1);
    else if (c == 'e') startJog(2);
    else if (c == 'g') startJog(3);
  }

  // 3. Motor test: ramp up, hold, ramp down. Never a jump.
  if (motorRunning && !stopped) {
    int v = rampSpeed(now - motorStart);
    if (v < 0) { coastAll(); Serial.println("motors: done"); }
    else {
      setMotor(AIN1, AIN2, testLeft ? v : 0);
      setMotor(BIN1, BIN2, testRight ? v : 0);
    }
  }

  // 4. Servo jog: out by JOG_US and back, in small steps.
  if (jogServo >= 0 && !stopped && now - lastStep >= STEP_MS) {
    lastStep = now;
    int i = jogServo;
    if (servoUs[i] < jogTarget) servoUs[i] = min(servoUs[i] + STEP_US, jogTarget);
    else if (servoUs[i] > jogTarget) servoUs[i] = max(servoUs[i] - STEP_US, jogTarget);
    servo[i].writeMicroseconds(servoUs[i]);
    if (servoUs[i] == jogTarget) {
      if (jogOut) { jogOut = false; jogTarget = PARK_US[i]; }
      else { jogServo = -1; Serial.println("servo: done"); }
    }
  }
}
```

How it works:

1. **No jump to the middle.** The Servo library gives every servo a default pulse of 1,500 µs ([Servo.cpp](https://github.com/arduino-libraries/Servo/blob/master/src/avr/Servo.cpp)). Writing the parking pulse *before* `attach()` replaces that default, so the first pulse each servo sees is the one you chose: lesson 8's home pose, the empty-handed travel pose, worked out from your lesson 7 numbers. The servo still moves at full speed from wherever the arm rests to that pulse, so **hold the arm near its home pose when you switch the servo pack on**. Before `attach()` the library clamps pulses to its defaults of 544 to 2,400 µs, so keep parking pulses inside that range.
2. **The stop button wins.** It is read first in every pass of `loop()`. The wheels coast and the arm **holds** where it is (lesson 8: dropping the arm is not a safe state).
3. **Never a jump.** Each motor test ramps up over half a second, holds for 3 s and ramps down; each servo jog moves 60 µs out and back in 10 µs steps. One motor test and one servo jog can run at the same time, never two of the same kind.
4. **`?` reads every sensor once**, the bump switch and stop button included: the quickest way to find a wire that went to the wrong pin.

### Using it: the bring-up order

1. **Grounds and packs, all switched off.** Multimeter on continuity: each pack's − to the Uno's GND. Then switch on one pack at a time and measure its voltage at the far end of its wires.
2. **Board only.** USB connected, motor and servo packs off. Upload, open the serial monitor at 115200, press `?`. Every sensor should read sensibly; press the bump switch and the stop button and watch them change, then send `c` to clear the stop.
3. **Motors alone.** Servo pack off, Pip on a block with its wheels in the air, motor pack on. Send `l`, then `r`, then `d`. Each wheel should spin forwards, smoothly up and down. A wheel that runs at the wrong speed, or not at all, is still on pin 9 or 10. Press the stop button mid-test: the wheels must coast at once.
4. **Servos alone.** Motor pack off, arm supported by hand, servo pack on. Send `b`, `s`, `e`, `g`: each joint moves a few degrees and back. If one jerks or the board resets, look at the servo wiring and the shared ground.
5. **Both together, still on the block.** Both packs on. Send `d` and, while the wheels spin, send `b`, `s`, `e` and `g` one at a time, each after the previous "servo: done"; send `d` again if the wheels stop first. The wheels should not slow when the arm moves; if they do, a supply is shared somewhere it should not be.
6. **Balance, motors off.** Wheels on the floor and wedged, motor pack off, servo pack on. With lesson 7's sketch 2 on the new pins, as described above, move Ari to each of lesson 8's poses, straight ahead and at ±45°, with and without the cup, supporting the arm for every move. Weigh the caster in each straight-ahead pose and the opposite wheel in each 45° pose. Every caster reading should stay above your 15% floor, and every side margin above 1 cm.
7. **Drive, arm parked.** On the floor, slow speed, arm in its empty-handed travel pose. Drive, stop, turn, using ramps. Then, with a soft barrier in front, try the stop you plan to use in lesson 10 at increasing speeds and watch the caster: it must stay on the floor.

Only now is the pair one robot.

## When it goes wrong

- **The left wheel runs at the wrong speed, or not at all.** A motor input is still on pin 9 or 10 with the Servo library loaded. Move it to 5 and 6.
- **A servo twitches at every reset.** It is on pin 13, or its pin floats before `attach()`. Move it, and write the parking pulse before attaching.
- **The board resets when the arm moves.** A missing ground, or the servos sharing the board's supply. Separate packs, one ground point.
- **The wheels slow when the arm moves.** The motors and servos share a pack. Give each its own.
- **Pip lifts its caster when the arm reaches.** The centre of mass is at the front edge. Move Ari or the servo pack back, give Pip a tail, or move the cup closer.
- **Pip tips sideways at the 45° place spot.** The triangle's weak side. Place straight ahead and let Pip turn instead of Ari's base, or widen the back with two casters on a wider tail.
- **Pip rocks forwards on every stop.** The deceleration is close to g × d ÷ h. Lengthen the ramp, drive slower, or lower the arm.
- **The fingers close at the cup's rim.** The shoulder is 4 cm higher than the sketches think. Stand the cups on a block as tall as the deck, then redo lesson 7's five-target test on Pip.
- **The hand misses targets it hit on the table.** The deck flexes, or a screw moved when you mounted Ari. Stiffen the mount and redo the five-target test.

## Going further

- **Measuring how close to tipping.** Papadopoulos and Rey start from the same problem: "To avoid tipover in an automatic system, or to provide a human operator with an indication of proximity to tipover, it is necessary to define a measure of stability margin" ([Papadopoulos & Rey](https://doi.org/10.1109/ROBOT.1996.509185), ICRA 1996). Their force-angle measure, later published in full in *Vehicle System Dynamics* (2000), extends the plumb-line test to a robot whose arm is moving and pushing.
- **Balancing while walking.** A walking robot has a support polygon that changes with every step, and its balance while moving is judged with the [zero moment point](/atlas/concept/zero-moment-point).
- **A servo driver chip.** NXP's PCA9685 is a "16-channel, 12-bit PWM Fm+ I2C-bus LED controller" whose PWM frequency is programmable "from a typical of 24 Hz to 1526 Hz" ([NXP datasheet](https://www.nxp.com/docs/en/data-sheet/PCA9685.pdf)), slow enough for a servo's 50 Hz. On two I2C wires it would drive all four servos, free Timer1 and give pins 9 and 10 back to PWM. Its two wires are A4 and A5, so the elbow and gripper would move onto it.
- **Two brains.** Many mobile manipulators split the work: one controller drives the base, another runs the arm, and they talk over a serial link. Ari and Pip could each keep their own Uno and send one-letter messages ("stopped", "arm parked").
- **Real mobile manipulators.** See [mobile robot](/atlas/concept/mobile-robot) and Hello Robot's [Stretch](/atlas/robot/stretch), a mobile manipulator built for homes.

## Check yourself

- What is the support triangle of a two-wheeled robot with a caster, and when does the robot tip?
- In worked example 1, why does the robot tip even with an empty hand, and why does a tail help more than a heavier counterweight?
- Name two ways to move the combined centre of mass back without making Ari weaker.
- Why does braking reduce the margin, and how does the height of the centre of mass change the answer?
- Why must the Servo library and Pip's left motor not share pins 9 and 10?
- Why test each part alone before running them together?

## Try it

- **On the robot.** Do the bring-up in order and keep a page of numbers: three pack voltages, the caster reading in every pose, and the fastest stop that keeps the caster down.
- **On paper.** Redo the centre-of-mass table with your own weighings and measured caster distance. Then make the cup a heavier one, 100 g: where does your margin go?
- **Watch it.** The Quick Lesson [Why You Don't Fall in a Moving Bus (And Robots Do)](/shorts/balance-moving-bus).
- **Read more in the Atlas:** [centre of mass](/atlas/concept/center-of-mass), [differential drive](/atlas/concept/differential-drive), [motor driver](/atlas/concept/motor-driver) and [I2C](/atlas/concept/i2c).

## What's next

Ari rides on Pip without tipping, with one pin map and one ground. In [The first job together](/courses/robot-arms-build-ari/10-the-first-job-together), the pair does one job: drive to the cup, stop, pick it up, carry it and put it down, again and again.

## Sources

1. T.-T. Lee and C.-L. Shih, ["A study of the gait control of a quadruped walking vehicle"](https://doi.org/10.1109/JRA.1986.1087040), *IEEE Journal on Robotics and Automation*, RA-2(2), pp. 61–69, 1986 (Definition 2, support pattern; Definition 12, stability margin; McGhee and Frank's longitudinal stability margins, ref. [2]).
2. E. G. Papadopoulos and D. A. Rey, ["A new measure of tipover stability margin for mobile manipulators"](https://doi.org/10.1109/ROBOT.1996.509185), *Proc. IEEE International Conference on Robotics and Automation*, 1996, pp. 3111–3116 (abstract); journal version: "The force-angle measure of tipover stability margin for mobile manipulators", *Vehicle System Dynamics* 33(1), 2000, pp. 29–48.
3. Energizer, [NH15 AA NiMH 2300 mAh datasheet](https://data.energizer.com/pdfs/nh15-2300gl1220.pdf) (typical weight 27 g).
4. Arduino, [Servo library reference](https://reference.arduino.cc/reference/en/libraries/servo) (pins 9 and 10; connect the grounds), [ServoTimers.h](https://github.com/arduino-libraries/Servo/blob/master/src/avr/ServoTimers.h) (Timer1 on the Uno) and [Servo.cpp](https://github.com/arduino-libraries/Servo/blob/master/src/avr/Servo.cpp) (`digitalWrite` on the servo pin; default 1,500 µs pulse; `writeMicroseconds`).
5. Arduino, [analogWrite() reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Analog%20IO/analogWrite.adoc) (PWM pins, 490 and 980 Hz, pins 5 and 6) and [wiring_analog.c](https://github.com/arduino/ArduinoCore-avr/blob/master/cores/arduino/wiring_analog.c) in ArduinoCore-avr (a value of 0 sets the pin LOW).
6. Arduino, [Analog Input Pins](https://docs.arduino.cc/learn/microcontrollers/analog-input) (analog pins as digital pins) and [Wire reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Communication/Wire.adoc) (Uno I2C on A4 and A5).
7. Arduino, ArduinoCore-avr Optiboot [Makefile](https://github.com/arduino/ArduinoCore-avr/blob/master/bootloaders/optiboot/Makefile), [optiboot.c](https://github.com/arduino/ArduinoCore-avr/blob/master/bootloaders/optiboot/optiboot.c) and [pin_defs.h](https://github.com/arduino/ArduinoCore-avr/blob/master/bootloaders/optiboot/pin_defs.h) (three LED flashes on entering the bootloader after an external reset), and the [Blink example](https://github.com/arduino/arduino-examples/blob/main/examples/01.Basics/Blink/Blink.ino) (Uno LED on pin 13).
8. Texas Instruments, [DRV8833 Dual H-Bridge Motor Driver datasheet](https://www.ti.com/lit/ds/symlink/drv8833.pdf), SLVSAR1E (Table 1: coast and brake), and Pololu, [DRV8833 Dual Motor Driver Carrier](https://www.pololu.com/product/2130) (control ground reference).
9. Pololu, [30:1 Micro Metal Gearmotor HP 6V](https://www.pololu.com/product/1093) (25% of stall current).
10. Adafruit, [Powering motors](https://learn.adafruit.com/adafruit-motor-shield-v2-for-arduino/powering-motors?view=all) (brownouts; shared supplies).
11. ElecFreaks, [HC-SR04 Ultrasonic Ranging Module datasheet](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf), hosted by SparkFun (15° measuring angle).
12. NXP, [PCA9685 product data sheet](https://www.nxp.com/docs/en/data-sheet/PCA9685.pdf), Rev. 4, 2015 (16 channels, 12 bits, I2C, 24–1526 Hz).
