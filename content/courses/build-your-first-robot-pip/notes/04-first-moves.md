---
updated: 2026-11-30
reviewed: 2026-11-30
---

## The idea in one sentence

Pip steers by running its two wheels at different speeds: **equal speeds go straight, a faster right wheel turns it left (and a faster left wheel turns it right), and opposite directions spin it on the spot**, so the wheels must be fixed firmly to their motors or every move goes wrong.

## Pip's motors: DC gearmotors

Pip's box of parts holds two small [DC motors](/atlas/concept/dc-motor), each with a gearbox on the front. Together that is called a **gearmotor**. We will use the one from [lesson 2](/courses/build-your-first-robot-pip/02-power) as the example: Pololu's 30:1 Micro Metal Gearmotor HP 6V. Its gearbox has a 10 × 12 mm cross-section and a **3 mm D-shaped output shaft**, 9 mm long; motors of this size are often called **N20** motors ([Pololu](https://www.pololu.com/product/1093)).

A bare DC motor spins fast but with little turning force (**[torque](/atlas/concept/torque)**). A wheel needs the opposite: slower, with more push. The gearbox does that trade.

## What the gearbox does

Pololu sells the same motor with many gearboxes. Its own table for the HP 6V version, at 6 V, shows the trade ([Pololu](https://www.pololu.com/product/1093)):

| Gear ratio (approx.) | Speed with no load | Extrapolated stall torque |
|---|---|---|
| 10:1 | 3,100 RPM | 0.22 kg⋅cm |
| 30:1 | 1,000 RPM | 0.57 kg⋅cm |
| 100:1 | 310 RPM | 1.7 kg⋅cm |

Three times the ratio, about a third of the speed. The torque rises too, but by less than the ratio (0.57 ÷ 0.22 ≈ 2.6, not 3), because a real gearbox loses some of it. Pip's 30:1 gearbox is exactly 29.86:1, from four gear stages: (31 × 33 × 35 × 34) ÷ (16 × 14 × 13 × 14) (same source). See [gear ratio](/atlas/concept/gear-ratio) and the Quick Lesson [Gears Explained](/shorts/gears).

How fast is that on the floor? Our own estimate, from Pololu's no-load figure: one turn of a 32 mm wheel rolls π × 32 ≈ 100.5 mm, so 1,000 turns a minute is about 100 m a minute, or roughly **1.7 m/s** (100.5 m ÷ 60 s ≈ 1.68 m/s). That is a ceiling, with **no load** at 6 V; on the floor, carrying the robot on the 4.8 V pack from lesson 2, Pip goes slower.

More gearing is not always better. Pololu notes that its high ratios "can generate enough torque to damage themselves" if overloaded, and that their point "is not to deliver more overall torque but rather to allow for slower speeds at a given voltage and to draw less current for a given torque" ([Pololu](https://www.pololu.com/product/1093)).

## Fitting motors and wheels firmly

A wheel that wobbles or slips on its shaft makes the robot drive differently every time. Three things keep it solid:

- **A shaft with a flat.** A D-shaft has one flat side, so a wheel with a matching D-shaped hole cannot spin around it. Pololu's plastic wheels from 32 to 90 mm across "press-fit onto 3mm D shafts, such as those on our micro metal gearmotors" ([Pololu](https://www.pololu.com/category/233/pololu-wheels-and-tracks-for-3mm-d-shafts)). Push the wheel straight on, all the way, without bending the shaft. Pololu also sells wheels with collets whose grip "gets progressively tighter" as they are pressed in, "reducing the chances that the shaft will be able to slip within the wheel" (same source).
- **A set screw for custom wheels.** A mounting hub fits the shaft and is locked with a small **set screw**, tightened with an Allen (hex) key; the hub's other holes take the wheel ([Pololu](https://www.pololu.com/product/1079)). Tighten the screw onto the flat of a D-shaft.
- **A bracket for the motor.** Pololu's bracket for these motors "encloses the otherwise exposed gears" and its mounting tabs hold the nuts in place ([Pololu](https://www.pololu.com/product/989)). Both motors must sit on the **same line**, square to the chassis, at the same height. If one points a little inwards, Pip will curve even when the code says "straight".

**The check:** hold Pip and wiggle each wheel. It should not rock on the shaft, rub the chassis or slide outwards.

## The third point: a caster

Two wheels on one axle will tip forwards or backwards. Pip needs a third point of contact that rolls in any direction. Pololu calls ball casters "great third contact points for small differential-drive robots" ([Pololu](https://www.pololu.com/category/231/ball-casters)). Set its height so Pip sits level with both drive wheels firmly on the floor: if the caster is too long it can lift the drive wheels and cost them grip.

## How two wheels steer

Pip has no steering wheel. This is **[differential drive](/atlas/concept/differential-drive)**: two driven wheels on a common axis, each of which can turn forwards or backwards on its own ([Columbia University notes, after Dudek and Jenkin](https://www.cs.columbia.edu/~allen/F17/NOTES/icckinematics.pdf)). As the wheels roll, the robot turns around a point on the line through both wheel axles: the **instantaneous centre of curvature** (ICC). Change the two speeds and you move that point (same source):

- **Equal speeds:** the point is infinitely far away, so Pip goes **straight**.
- **Different speeds, same direction:** Pip drives in an **arc**, curving towards the slower wheel. To turn left, run the right wheel faster.
- **One wheel stopped:** Pip pivots around that wheel.
- **Equal speeds, opposite directions:** the point sits halfway between the wheels, so Pip **spins in place**.

### Worked example: how tight is the turn?

The notes give the radius *R*, from the midpoint between the wheels to the ICC, and the turning rate *ω* (same source):

**R = (L/2) × (vR + vL) ÷ (vR − vL)** and **ω = (vR − vL) ÷ L**

Here *vR* and *vL* are the wheel speeds along the ground and *L* is the distance between the wheel centres (the **track width**). Say Pip's wheels are 100 mm apart (measure yours), the left wheel rolls at 0.1 m/s and the right at 0.3 m/s:

- R = (0.1 ÷ 2) × (0.3 + 0.1) ÷ (0.3 − 0.1) = 0.05 × 0.4 ÷ 0.2 = **0.1 m**: a circle 20 cm across.
- ω = (0.3 − 0.1) ÷ 0.1 = **2 radians a second**, about 115° each second.

The right wheel is faster, so *R* comes out positive and the centre lies to Pip's left: a left turn. Now try the cases above. With vL = vR the bottom of the fraction is zero and *R* is endless: straight. With vL = −vR the top is zero, so *R* = 0: a spin. With vL = 0, *R* = L/2: a pivot on the left wheel.

## Why the board needs a motor driver

In [lesson 3](/courses/build-your-first-robot-pip/03-the-brain) you saw that an Uno pin may give only a few tens of milliamps. At 6 V, Pip's motor draws 100 mA spinning freely and an extrapolated 1.6 A when stalled ([Pololu](https://www.pololu.com/product/1093)). A pin cannot drive it, and it cannot reverse it either. The job goes to a **[motor driver](/atlas/concept/motor-driver)**: the board sends small signals; the driver switches the battery's current through the motor.

Inside is an **[H-bridge](/atlas/concept/h-bridge)**: four switches around the motor. Close one diagonal pair and current flows one way; close the other pair and it flows the other way. That is the electronic version of what Adafruit asks you to try by hand: swap a motor's two leads and "the motor will turn in the opposite direction" ([Adafruit](https://learn.adafruit.com/adafruit-arduino-lesson-15-dc-motor-reversing?view=all)).

Three drivers you will meet:

| Driver | Motor supply | Current per motor | Notes |
|---|---|---|---|
| TI DRV8833 (Pololu carrier) | 2.7–10.8 V | 1.2 A continuous, 2 A peak | Two inputs per motor; reverse-voltage protection on the board ([Pololu](https://www.pololu.com/product/2130)) |
| Toshiba TB6612FNG (Pololu carrier) | 4.5–13.5 V recommended | 1 A continuous, 3 A peak | Two direction pins and a PWM pin per motor; STBY pin must be driven high ([Pololu](https://www.pololu.com/product/713)) |
| ST L298 | up to 46 V | up to 4 A total | Bipolar transistors; older design ([STMicroelectronics](https://www.st.com/resource/en/datasheet/l298.pdf)) |

Pip uses the DRV8833 from lesson 2; the 4.8 V pack sits inside its range. Its inputs are "3V- and 5V-compatible" and are "pulled low internally", so the motors stay off until your code says otherwise ([Pololu](https://www.pololu.com/product/2130)).

The DRV8833 takes two inputs per motor, xIN1 and xIN2 ([Texas Instruments](https://www.ti.com/lit/ds/symlink/drv8833.pdf), Table 1):

| IN1 | IN2 | Motor |
|---|---|---|
| 0 | 0 | coast (free-wheels) |
| 1 | 0 | forward |
| 0 | 1 | reverse |
| 1 | 1 | brake |

Remember the **one ground** from lesson 2: the driver's GND must join the board's GND.

## Speed with PWM

A digital pin is only on or off. To get half speed, the board switches it on and off very fast: **[PWM](/atlas/concept/pwm-signal)**. In Arduino code, `analogWrite(pin, value)` sets the **duty cycle**, "between 0 (always off) and 255 (always on)". On an Uno it works on pins 3, 5, 6, 9, 10 and 11, at about 490 Hz (980 Hz on pins 5 and 6) ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Analog%20IO/analogWrite.adoc)). The same page warns that pins 5 and 6 give "higher-than-expected duty cycles", so a value of 0 may not switch them fully off. Pip uses the other four. For the DRV8833, PWM on IN1 with IN2 held low drives forward at that duty; IN1 low with PWM on IN2 drives in reverse ([Texas Instruments](https://www.ti.com/lit/ds/symlink/drv8833.pdf), Table 2).

## First program: forward, turn, spin

Wire AIN1/AIN2 to pins 9 and 10 (left motor) and BIN1/BIN2 to pins 3 and 11 (right motor).

```cpp
// Pip's first moves with a DRV8833 on an Arduino Uno
const int AIN1 = 9;   // left motor
const int AIN2 = 10;
const int BIN1 = 3;   // right motor
const int BIN2 = 11;

// speed from -255 (full reverse) to 255 (full forward)
void setMotor(int in1, int in2, int speed) {
  if (speed >= 0) {
    analogWrite(in1, speed);  // forward: PWM on IN1, IN2 low
    analogWrite(in2, 0);
  } else {
    analogWrite(in1, 0);      // reverse: IN1 low, PWM on IN2
    analogWrite(in2, -speed);
  }
}

void drive(int left, int right) {
  setMotor(AIN1, AIN2, left);
  setMotor(BIN1, BIN2, right);
}

void setup() {
  delay(2000);  // two seconds to stand back
}

void loop() {
  drive(150, 150);   delay(1000);  // straight
  drive(0, 0);       delay(500);   // stop
  drive(80, 160);    delay(1000);  // arc left: right wheel faster
  drive(0, 0);       delay(500);
  drive(-120, 120);  delay(700);   // spin left on the spot
  drive(0, 0);       delay(2000);
}
```

Read it as the board does, one line at a time. `drive(left, right)` is differential drive in one function: every move is just two numbers.

## When it goes wrong

- **One wheel turns backwards.** That motor's wires are the other way round. Swap its two wires at the driver's output, or flip the sign of that motor's speed in code.
- **Pip veers when it should go straight.** Check that both wheels are firm and the motors square. If it still curves, the two motors simply differ: differential drive is "very sensitive to slight changes in velocity in each of the wheels" ([Columbia University notes](https://www.cs.columbia.edu/~allen/F17/NOTES/icckinematics.pdf)). Lesson 5 picks this up.
- **The driver gets hot or the motors cut out.** The DRV8833 shuts down on over-current, over-temperature or under-voltage, and the carrier "can get hot enough to burn you" ([Pololu](https://www.pololu.com/product/2130)). Switch off and look for a stalled wheel.

## Safety first: lift the wheels

For the first test, **put Pip on a box so the wheels spin in the air.** You can watch each wheel's direction and nothing drives off the table. Never hold a wheel to stop it: a stall draws the most current, and Pololu warns stalls can cause thermal damage "potentially on the order of seconds" ([Pololu](https://www.pololu.com/product/1093)). Keep fingers, hair and loose cables clear of turning wheels, and keep the power switch from lesson 2 within reach.

## Going further

- **Coast or brake.** When PWM switches off, the motor's current must keep flowing for a moment. In **fast decay** it flows back through the H-bridge's diodes and the motor coasts; in **slow decay** the winding is shorted, which brakes. On the DRV8833, PWM on one input with the other held **low** gives fast decay, which is what Pip's sketch does. For slow decay, one input is held **high** and the other gets the PWM: forward is IN1 high with PWM on IN2 ([Texas Instruments](https://www.ti.com/lit/ds/symlink/drv8833.pdf), §7.3.2, Table 2). The motor is then driven while IN2 is *low* and brakes while it is high, so the speed rises as the value falls: write `255 - speed`, not `speed`. The two modes feel different at low speed; try both.
- **Why the L298 loses volts.** Its bipolar switches drop a **total of 1.80 to 3.2 V at 1 A** ([STMicroelectronics](https://www.st.com/resource/en/datasheet/l298.pdf)). On a 4.8 V pack that could leave the motor with only 1.6 V. The DRV8833's MOSFETs have a combined on-resistance of 360 mΩ ([Texas Instruments](https://www.ti.com/lit/ds/symlink/drv8833.pdf)): at 0.5 A, 0.5 × 0.36 ≈ 0.18 V. TI notes the resistance rises and the maximum current falls below a 5 V supply (same source). The L298 also needs an external bridge of diodes for inductive loads like motors (ST, same source); many modules include them.
- **From wheel speeds to position.** The same equations, applied over each small slice of time, update the robot's position and heading (Columbia notes, §2). That is **[odometry](/atlas/concept/odometry)**, and it needs to know how far each wheel really turned, which is what an **[encoder](/atlas/concept/encoder)** measures. Pololu sells these gearmotors with encoders on the motor shaft ([Pololu](https://www.pololu.com/product/1093)).
- **Other ways to move.** See [wheels vs tracks](/atlas/concept/wheels-vs-tracks) and the [mobile robot](/atlas/concept/mobile-robot) overview.

## Try it

- Quick Lessons: [Gears Explained](/shorts/gears) and [PWM Explained](/shorts/pwm-motor-speed).
- Change the duty cycle and watch speed and current respond in the [motor control simulator](/visualizer/motor).
- Read more in the Atlas: [differential drive](/atlas/concept/differential-drive), [H-bridge](/atlas/concept/h-bridge), [motor driver](/atlas/concept/motor-driver) and [gear ratio](/atlas/concept/gear-ratio).

## What's next

Pip can move. In [First Eyes](/courses/build-your-first-robot-pip/05-first-eyes) you let it drive across the floor and see why a robot that cannot sense anything keeps going when it should stop.

## Sources

1. Pololu, [30:1 Micro Metal Gearmotor HP 6V](https://www.pololu.com/product/1093) (dimensions, D-shaft, HP 6V speed and torque table, exact ratio, stall warnings, encoder versions).
2. Pololu, [Pololu Wheels and Tracks for 3mm D-Shafts](https://www.pololu.com/category/233/pololu-wheels-and-tracks-for-3mm-d-shafts), [Universal Aluminum Mounting Hub for 3mm Shaft](https://www.pololu.com/product/1079), [Micro Metal Gearmotor Bracket Pair](https://www.pololu.com/product/989) and [Ball Casters](https://www.pololu.com/category/231/ball-casters).
3. CS W4733 notes, [Differential Drive Robots](https://www.cs.columbia.edu/~allen/F17/NOTES/icckinematics.pdf), Columbia University, compiled from G. Dudek and M. Jenkin, *Computational Principles of Mobile Robotics*.
4. Texas Instruments, [DRV8833 Dual H-Bridge Motor Driver datasheet](https://www.ti.com/lit/ds/symlink/drv8833.pdf), SLVSAR1E, revised July 2015 (Tables 1 and 2, §7.3.2).
5. Pololu, [DRV8833 Dual Motor Driver Carrier](https://www.pololu.com/product/2130) and [TB6612FNG Dual Motor Driver Carrier](https://www.pololu.com/product/713).
6. STMicroelectronics, [L298 Dual full-bridge driver datasheet](https://www.st.com/resource/en/datasheet/l298.pdf), DS0218 Rev 5, October 2023.
7. Arduino Language Reference, [analogWrite()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Analog%20IO/analogWrite.adoc).
8. Adafruit, [Arduino Lesson 15: DC Motor Reversing](https://learn.adafruit.com/adafruit-arduino-lesson-15-dc-motor-reversing?view=all).
