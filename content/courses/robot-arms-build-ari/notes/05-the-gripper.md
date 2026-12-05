---
updated: 2026-12-02
reviewed: 2026-12-02
---

## The idea in one sentence

A two-finger gripper holds a cup by **friction**, not by force alone: the fingers squeeze just hard enough that friction carries the cup's weight with a margin, **soft pads** raise that friction so the squeeze can stay gentle, and Ari limits the squeeze by **limiting how far the fingers close past the cup**, a setting you find by testing on the real cup.

## What a gripper has to do

Ari's [gripper](/atlas/concept/gripper) is the [end effector](/atlas/concept/end-effector) from [lesson 1](/courses/robot-arms-build-ari/01-the-arm-box-and-the-plan): two fingers, opened and closed by the 9 g FEETECH FS90 micro servo, with two soft finger pads. Lesson 1 set its numbers: open to **at least 8 cm**, close on a cup **6 cm wide**, hold up to **30 g**.

A gripper can fail in two opposite ways:

- **Too gentle:** the cup slides out as the arm lifts or swings.
- **Too hard:** the cup dents or cracks, and the servo strains against something that will not move.

The job is the band between them: **firm enough to hold, gentle enough not to damage**.

## How two fingers hold a cup

The fingers press on the cup's sides, and **friction** at each pad stops it sliding down.

*Modern Robotics* uses the standard model, **Coulomb friction**: "the tangential friction force magnitude ft is related to the normal force magnitude fn by ft ≤ µfn, where µ is called the friction coefficient" ([Lynch & Park](https://hades.mech.northwestern.edu/images/2/25/MR-v2.pdf), §12.2.1, p. 486). In plain words: the harder a pad presses (the **normal force**), the more friction can resist, up to µ times the press. For hard, dry materials, µ "typically ranges from 0.1 to 1". See [Coulomb friction](/atlas/concept/coulomb-friction).

With two pads each squeezing with force F, friction can carry up to **2 × µ × F**. That must beat the cup's weight, plus the extra push when the arm speeds up or slows down, with a margin. Robotiq's manual for its 2F-85 gripper writes the "Friction Grip payload equation" as W = 2Fµ ÷ S, with S "a safety factor to be determined by the robot integrator" ([Robotiq](https://blog.robotiq.com/hubfs/support-files/2F-85_2F-140_General_PDF_20210623.pdf), §5.2.1). Turned round, with the acceleration term the way Schmalz writes it, (g + a) ([Schmalz](https://www.schmalz.com/en/vacuum-knowledge/the-vacuum-system-and-its-components/system-design-calculation-example/theoretical-holding-force-of-a-suction-cup)), the squeeze each finger needs is

**F = m × (g + a) × S ÷ (2µ)**

with m the cup's mass, g = 9.81 m/s² and a the arm's acceleration. Schmalz asks for a safety factor of at least 1.5 for "smooth and dense" parts and 2.0 or more for "critical, heterogeneous, porous, rough or oiled" ones. A cup that may be wet is critical, so Ari uses **S = 2**.

### Worked example: how hard must Ari squeeze?

Cup mass 0.030 kg (lesson 1). Lesson 4's quintic moves gave about 0.9 m/s² at the hand, so take a = 1 m/s². Weight plus acceleration: 0.030 × (9.81 + 1) ≈ **0.324 N**. Now try two friction coefficients, **example values** near each end of the book's range (measure your own, below):

| Pads | µ | Squeeze per finger, F = 0.324 × 2 ÷ (2µ) |
|---|---|---|
| Bare hard plastic on a plastic cup | 0.3 | 0.324 ÷ 0.3 ≈ **1.08 N** |
| Soft silicone pads | 1.0 | 0.324 ÷ 1.0 ≈ **0.32 N** |

**More friction, less squeeze for the same hold.** Robotiq: "The biggest factor in such calculations will always be the friction coefficient, we recommend testing the coefficient" (§5.2.1).

## Where the squeeze comes from

The FS90 makes torque; the fingers turn it into force. A common hobby design, and the one these sums assume: each finger swings on its own pivot, the pivots are joined by **equal gears** so the fingers move as mirror images, and the servo turns one gear. If each pad presses with force F at distance r from its pivot, the servo supplies the torque for **both** fingers:

**servo torque = 2 × F × r, so F = torque ÷ (2r)**

(ignoring gear friction, with the squeeze at right angles to the finger). In our example, r = **5 cm**.

### Worked example: can the FS90 do it?

FEETECH gives the FS90's stall torque as **1.3 kg·cm at 4.8 V** ([FEETECH](https://www.pololu.com/file/0J1435/FS90-specs.pdf)), Ari's pack voltage: 1.3 × 0.098 ≈ 0.127 N·m (lesson 1's conversion, 1 kg·cm ≈ 0.098 N·m).

- **At stall:** F = 0.127 ÷ (2 × 0.05) ≈ **1.27 N** per finger, the most it can push, straining.
- **Within lesson 1's margin rule** (a third of stall when no rated torque is given): ≈ **0.42 N** per finger.

Against the squeeze needed:

- **Bare plastic, µ = 0.3:** 1.08 N, about 85% of stall. **Fails**: the servo would sit near stall all the time it held the cup.
- **Soft pads, µ = 1.0:** 0.32 N, about 25% of stall, inside the 0.42 N margin. **Passes.**

The same servo fails or passes depending on the **pads**.

## Soft pads: more friction, gentler contact

**They raise friction.** Leddy and Dollar note that robot and prosthetic fingertips "are often covered with soft rubberlike finger pads to improve the stability of the contact through high friction" ([Leddy & Dollar](https://www.eng.yale.edu/grablab/pubs/Leddy_RAL2020.pdf)). Their silicone pads, 2–4 mm thick, on acrylic at a 1 N load, gave static friction coefficients from **1.16 to 6.10** depending on shape and orientation (Table II). Soft silicone is outside the book's hard, dry range.

**They cushion the contact.** Hard fingers meeting a hard object cause a shock that can damage the object or knock it out of place. Shintake and colleagues point out that the simple, widely used partial fix is to add a compliant material, such as rubber pads, to the gripping surfaces ([Shintake et al.](https://doi.org/10.1002/adma.201707035)).

One catch: silicone's friction **falls as the load rises**. At 25 N the same pads gave 0.26 to 1.17 (Table II), so squeezing harder gains less grip than µ × F suggests.

## Limit how far it closes, and you limit how hard

The servo pushes in proportion to the **error** between the commanded angle and where the shaft really is ([lesson 2](/courses/robot-arms-build-ari/02-inside-a-servo)). Command the fingers **a few degrees past** where the pads touch the cup: the cup stops them short, the error stays, and the servo keeps pushing. **The further past touch, the harder the squeeze**, up to stall. The closing angle is the force setting.

- **The deadband.** FEETECH gives the FS90's as **10 µs**, about **1°** at 10 µs per degree (lesson 2). Within about 1° past touch, the servo may not push at all.
- **The springs in the way.** The pads and the cup's wall both flex, so each extra degree becomes a gentle rise in force, not a jump. A stiff mug gives a steeper rise.

In our example geometry (pivots 2 cm apart, pads 5 cm out), going from the 8 cm opening to touching a 6 cm cup takes about **13°** of servo travel, and near the cup each degree closes the gap by about 1.6 mm. Yours will differ: the settings come from a test.

**Never squeeze by "close fully".** That makes the error, and the force, as large as possible: the servo stalls against the cup. Pololu warns of the FS90's feedback version that "stalling or back-driving this servo can damage it" ([Pololu](https://www.pololu.com/product-info-merged/3436)).

## Building Ari's gripper

- **Fingers.** Two light fingers, about 5 cm from pivot to pad centre, on pivots joined by equal gears, printed or cut from plastic sheet. Weight at the far end costs most (lesson 1): keep the gripper near 25 g, or redo the torque table.
- **Pads.** A strip of silicone or rubber, a few millimetres thick, glued where each finger meets the cup.
- **Mind the angle.** Swinging fingers close in a **V**: in our example each pad is tilted about 24° at the moment of touch. The contact points face each other straight across, but each pad's press is tilted from that line, and friction can only make up a tilt smaller than the **friction angle**, tan⁻¹ µ (Lynch & Park, §12.2.1): about 17° for µ = 0.3, 45° for µ = 1. Beyond it, the squeeze pushes the cup out of the open end of the V. Soft pads cope; pads cut as **wedges**, parallel at the cup's width, fix it outright. A [parallel-jaw gripper](/atlas/concept/parallel-jaw-gripper), with fingers kept parallel by a [four-bar linkage](/atlas/concept/4-bar-linkage) or a slide, avoids it.
- **Grip through the centre.** Two contacts that "can 'see' each other by a line of sight inside both friction cones" give force closure (Lynch & Park, §12.2.3.1, p. 492). See [antipodal grasp](/atlas/concept/antipodal-grasp) and [force closure](/atlas/concept/force-closure).
- **Wiring.** FS90 signal to **Uno pin 4**; power from Ari's 4.8 V pack, grounds joined (lesson 1). Pins 3, 5 and 6 drive the arm; 9 and 10 stay free (lesson 2).

## Program: find open, touch and grip on the real cup

A test bench: from the Serial Monitor you nudge the fingers, record where they are open and where they touch the cup, choose how many degrees to squeeze past touch, and try a grip.

```cpp
// Ari: find the gripper's open, touch and squeeze settings on the real cup
#include <Servo.h>

const int GRIP_PIN = 4;                 // base, shoulder, elbow use 3, 5, 6
const int US_MIN = 900, US_MAX = 2100;  // FS90: 900-2100 us, about 10 us per degree
const int CLOSE_DIR = 1;                // 1 if a longer pulse closes your fingers, -1 if shorter
const int STEP_US = 10;                 // one degree per step
const int SLOW_MS = 40;                 // 25 degrees a second near the cup
const int FAST_MS = 20;                 // 50 degrees a second in free air
const int APPROACH_DEG = 5;             // slow down this far before touch
const int MAX_SQUEEZE_DEG = 8;          // never command more than this past touch

// Example values only: set yours with the p, t and digit keys
int openUs = 1200;                      // fingers at least 8 cm apart
int touchUs = 1330;                     // both pads just touch the cup
int squeezeDeg = 3;                     // degrees past touch: the force setting

Servo gripper;
int nowUs;                              // the pulse we last sent

// Step the fingers towards target, one degree at a time
void moveGripper(int target, int stepMs) {
  target = constrain(target, US_MIN, US_MAX);
  while (nowUs != target) {
    nowUs += constrain(target - nowUs, -STEP_US, STEP_US);
    gripper.writeMicroseconds(nowUs);
    delay(stepMs);
  }
}

int approachUs() { return touchUs - CLOSE_DIR * APPROACH_DEG * STEP_US; }
int gripUs()     { return touchUs + CLOSE_DIR * squeezeDeg * STEP_US; }

void grip() {
  moveGripper(approachUs(), FAST_MS);   // quickly to just short of the cup
  moveGripper(gripUs(), SLOW_MS);       // then gently in, and past touch
}

void release() {
  moveGripper(approachUs(), SLOW_MS);   // ease the squeeze off first
  moveGripper(openUs, FAST_MS);
}

void report() {
  Serial.print("pulse ");     Serial.print(nowUs);
  Serial.print("  open ");    Serial.print(openUs);
  Serial.print("  touch ");   Serial.print(touchUs);
  Serial.print("  squeeze "); Serial.print(squeezeDeg);
  Serial.print(" deg -> grip "); Serial.println(gripUs());
}

void setup() {
  Serial.begin(9600);
  nowUs = openUs;
  gripper.attach(GRIP_PIN, US_MIN, US_MAX);
  gripper.writeMicroseconds(nowUs);     // the fingers jump to open at power-up
  delay(500);
  Serial.println("o open, g grip, r release, + close 1 deg, - open 1 deg,");
  Serial.println("p save open, t save touch, 0-8 squeeze degrees");
  report();
}

void loop() {
  if (Serial.available() == 0) return;
  char c = Serial.read();
  if (c == 'o') moveGripper(openUs, FAST_MS);
  else if (c == 'g') grip();
  else if (c == 'r') release();
  else if (c == '+') moveGripper(nowUs + CLOSE_DIR * STEP_US, SLOW_MS);
  else if (c == '-') moveGripper(nowUs - CLOSE_DIR * STEP_US, SLOW_MS);
  else if (c == 'p') openUs = nowUs;
  else if (c == 't') touchUs = nowUs;
  else if (c >= '0' && c <= '0' + MAX_SQUEEZE_DEG) squeezeDeg = c - '0';
  else return;                          // ignore line endings and other keys
  report();
}
```

Three things to notice:

1. `attach(GRIP_PIN, 900, 2100)` matches the FS90's range (lesson 2) and is a safety limit: `writeMicroseconds` clamps any pulse to the `attach` limits ([Servo.cpp](https://github.com/arduino-libraries/Servo/blob/master/src/avr/Servo.cpp)).
2. `grip()` uses two speeds, as in [lesson 4](/courses/robot-arms-build-ari/04-smooth-motion): faster through free air, slowly for the last 5°, so the pads arrive gently. Unloaded, the FS90 does 60° in 0.12 s at 4.8 V (FEETECH): far too fast to land on a cup.
3. The squeeze is **degrees past touch**, never "close fully", and the keys cannot set more than 8°.

`delay()` is fine at the desk; for the full job in lesson 8, move these steps into lesson 4's `millis()` style so the stop button keeps working.

### Using it

1. Open the Serial Monitor at 9600 baud. With no cup, press `+`. If the fingers open, set `CLOSE_DIR` to `-1` and upload again.
2. Use `+` and `-` until the gap is at least 8 cm; press `p`.
3. Stand the cup centred between the fingers. Press `+` one degree at a time until **both** pads just touch (a paper strip between pad and cup becomes trapped). Press `t`.
4. Press `2`, then `g`. Lift the arm slowly with lesson 4's moves. Does the cup slip?
5. Raise the squeeze a degree at a time until it holds through a full move, add **one more** as margin, and check the cup for dents.
6. Copy the three numbers into your sketch: this gripper's calibration for this cup.

## Test on the real cup

Every number above was an estimate. Real cups differ in ways you only see by trying:

- **Mass.** A filled cup is a different payload, for the grip and for lesson 1's torque sums.
- **Wall stiffness.** A thin plastic cup flexes under a squeeze a ceramic mug would not notice; it is stiffest near the rim and base.
- **Surface.** Schmalz's reference friction values for its suction cups drop from 0.5 on glass or metal to **0.2–0.3 on wet surfaces**: condensation on a cold cup can roughly halve the grip.
- **Friction.** Measure µ with a **tilt test**: glue pad material to a board, stand the cup on it and tilt slowly. The cup slips when the tilt passes the friction angle, so µ ≈ tan(tilt): a slip at 17° means µ ≈ 0.3; at 45°, µ ≈ 1. The cup's light weight is close to Ari's gentle squeeze, which matters because silicone's µ changes with load.

## When it goes wrong

- **The cup slides out as the arm lifts.** Add a degree of squeeze, use grippier pads, or lower lesson 4's `MAX_ACCEL`, the a in the formula.
- **The cup squirts out sideways as the fingers close.** The V angle beats the friction angle. Use wedge pads, softer pads, or centre the cup.
- **The cup dents before it holds.** Squeezing cannot fix this: raise µ (better pads, a bigger contact patch) or grip near the stiffer rim.
- **The gripper hums and gets warm while holding.** It is pushing near stall (700 mA at 4.8 V, FEETECH). Reduce the squeeze.
- **The cup drops when the sketch stops or the board resets.** The analog FS90 stops holding without pulses (lesson 2). Never `detach()` the gripper while it holds something.

## Going further

- **Grip force from current.** A DC motor's torque follows "τ = kt I" (Lynch & Park, §8.9.1, p. 307), and Robotiq's force setting "will fix the maximum current sent to the motor" (§4.3.6). The FS90's datasheet gives no torque constant, but a straight line from 5 mA idle to 700 mA at 1.3 kg·cm stall suggests Ari's 0.33 kg·cm squeeze (2 × 0.32 N × 0.05 m) draws roughly **0.18 A**: a rough estimate, since gear friction blurs the link. Check it with a multimeter in the servo's power lead.
- **Knowing you are holding something.** `read()` returns only the commanded angle (lesson 2). Pololu's FS90-FB adds a green wire whose voltage "varies linearly over this range by a couple of volts", useful for "detecting when the output is blocked" ([Pololu](https://www.pololu.com/product-info-merged/3436)): fingers stopped short of their target mean something is between them. Robotiq's gripper reports the same event as "Object detected" (§4.5.3). See [tactile sensor](/atlas/concept/tactile-sensor) and [force control](/atlas/concept/force-control).
- **Compliant and underactuated fingers.** An underactuated finger has more joints (degrees of freedom) than motors, so it wraps around an object's shape without the controller positioning every joint; Shintake and colleagues' review of soft grippers treats this as a key design idea and describes the **Fin Ray** finger, which bends to follow the surface it touches ([Shintake et al.](https://doi.org/10.1002/adma.201707035)). A pair of Fin Ray fingers on Ari's servo would be a natural upgrade. Dollar and Howe's SDM Hand grasps "objects spanning a wide range of size, shape, mass, and position/orientation using only a single actuator" ([Dollar & Howe](https://doi.org/10.1177/0278364909360852)), and Robotiq's 2F-85 has "a single actuator" whose fingers "automatically adapt to the shape of the object" (§1.3). See [underactuated hand](/atlas/concept/underactuated-hand) and [compliant mechanism](/atlas/concept/compliant-mechanism).
- **Suction instead of fingers.** A suction cup's static holding force is "F = Δp x A", pressure difference times effective area ([Schmalz](https://www.schmalz.com/en/vacuum-knowledge/the-vacuum-system-and-its-components/vacuum-suction-cups/design-of-the-suction-cup)), and it needs a sealed surface. Held on a vertical face, the part hangs on friction again: Schmalz's load case III is F = (m ÷ µ) × (g + a) × S. An upright cup offers only a curved side and an open top. See [suction gripper](/atlas/concept/suction-gripper).
- **How industrial grippers are specified.** Robotiq's 2F-85: **stroke** 85 mm, **grasp force** 20 to 235 N, finger speed 20 to 150 mm/s, 925 g, force repeatability ±10% (Table 5-1), and a 5 kg friction-grasp payload (§5.2.1). Ari's 8 cm opening is similar; its 1.3 N per finger at stall is under a tenth of the 2F-85's lowest setting. Robotiq's payload example uses µ = 0.3 for rubber fingertips on oily steel and a safety factor of 2.4, and warns: "take robot acceleration into account".

## Check yourself

- What is a good gripper aiming for, and what are the two ways it can fail?
- Why does the FS90 pass with soft pads but fail with bare plastic, holding the same cup?
- Ari has no force sensor. Which number in the sketch sets how hard it squeezes, and why does that work?
- Name three things about a real cup the sums cannot predict, and how you would find each out.

## Try it

- **Feel the friction.** Run the test with `squeezeDeg` at 0, 1 and 3, then again with the pads off.
- **Watch it.** The Quick Lessons [How a Robot Hand Holds an Egg Without Crushing It](/shorts/robot-hand-egg), [Soft Robotic Grippers](/shorts/soft-grippers) and [Slip Detection](/shorts/slip-detection).
- **Read more in the Atlas:** [gripper](/atlas/concept/gripper), [parallel-jaw gripper](/atlas/concept/parallel-jaw-gripper), [Coulomb friction](/atlas/concept/coulomb-friction), [soft robot](/atlas/concept/soft-robot) and [pick and place](/atlas/concept/pick-and-place).

## What's next

Ari can hold a cup. To put its hand round one, it has to find the shoulder and elbow angles for a point on the table. In [Reach and Geometry](/courses/robot-arms-build-ari/06-reach-and-geometry) you use two links and some triangles to do it.

## Sources

1. K. M. Lynch and F. C. Park, [*Modern Robotics: Mechanics, Planning, and Control*](https://hades.mech.northwestern.edu/images/2/25/MR-v2.pdf), Cambridge University Press, 2017 (preprint of the updated first edition, Dec 2019): §8.9.1, p. 307 (τ = kt I); §12.2.1, p. 486 (Coulomb friction, µ from 0.1 to 1, friction angle); §12.2.3.1, p. 492 (force closure with two contacts).
2. Robotiq, [2F-85 & 2F-140 for Cobots Instruction Manual](https://blog.robotiq.com/hubfs/support-files/2F-85_2F-140_General_PDF_20210623.pdf), 2021: §1.3 (single actuator, adaptive fingers), §4.3.6 (force sets maximum current), §4.5.3 (object detection), §5.2 Table 5-1 (specifications), §5.2.1 (friction grip payload equation, example, acceleration warning, payload).
3. Schmalz, [Theoretical holding force of a suction cup](https://www.schmalz.com/en/vacuum-knowledge/the-vacuum-system-and-its-components/system-design-calculation-example/theoretical-holding-force-of-a-suction-cup) (load cases, safety factors, friction values) and [Design of the suction cup](https://www.schmalz.com/en/vacuum-knowledge/the-vacuum-system-and-its-components/vacuum-suction-cups/design-of-the-suction-cup) (F = Δp × A).
4. M. T. Leddy and A. M. Dollar, [Examining the Frictional Behavior of Primitive Contact Geometries for use as Robotic Finger Pads](https://www.eng.yale.edu/grablab/pubs/Leddy_RAL2020.pdf), *IEEE Robotics and Automation Letters* 5(2), 3137–3144, 2020 (Table II).
5. J. Shintake, V. Cacucciolo, D. Floreano and H. Shea, [Soft Robotic Grippers](https://doi.org/10.1002/adma.201707035), *Advanced Materials* 30, 1707035, 2018.
6. A. M. Dollar and R. D. Howe, [The Highly Adaptive SDM Hand: Design and Performance Evaluation](https://doi.org/10.1177/0278364909360852), *The International Journal of Robotics Research* 29(5), 585–597, 2010.
7. FEETECH, [FS90 product specification](https://www.pololu.com/file/0J1435/FS90-specs.pdf) (stall torque and current, idle current, speed, pulse range, deadband).
8. Pololu, [FEETECH FS90-FB Micro Servo with Position Feedback](https://www.pololu.com/product-info-merged/3436) (feedback wire, blocked output, stall warning).
9. Arduino, [Servo.cpp](https://github.com/arduino-libraries/Servo/blob/master/src/avr/Servo.cpp) in arduino-libraries/Servo (`writeMicroseconds` clamps to the `attach` limits).
