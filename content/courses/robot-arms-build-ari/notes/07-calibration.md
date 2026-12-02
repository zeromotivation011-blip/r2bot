---
updated: 2026-12-02
reviewed: 2026-12-02
---

## The idea in one sentence

Calibration means **measuring** each joint: you find the pulse that puts it at a known angle and how many microseconds one degree really takes. The code then turns lesson 6's angles into the pulses your own servos need, and you test the whole arm on known targets to prove it worked.

## Why Ari misses

Lesson 6 ended with a coin on the table and a gripper that landed a few millimetres, or a few centimetres, away from it. The maths was right. The numbers fed into it were not. Each of these adds a little error:

- **The horn sits on teeth.** The FS5115M's output shaft is a **25-tooth spline** (FEETECH lists the horn type as "25T/5.9mm"). The horn can only go on in steps of 360° ÷ 25 = **14.4°**, so even a careful fit can leave the joint up to about **7°** away from where you wanted zero. This is usually the biggest error of all.
- **Each servo is a little different.** Pololu, writing about hobby servos in general: "The pulse width that corresponds to the middle of the available range will vary from servo to servo, even for servos that are of the same model, so if you care about getting the most range you can and having neutral mean the middle of that range, you will have to calibrate your system for each servo" ([Pololu](https://www.pololu.com/blog/17/servo-control-interface-in-detail)).
- **The scale is not exactly 11.1 µs per degree.** FEETECH specifies 180° of travel for 500–2,500 µs, but allows the travel on the left and right of neutral to differ by up to **5°**. So one degree may take a little more or a little less than 2,000 ÷ 180 ≈ 11.1 µs (lesson 2's number).
- **Slack in the gears.** The same datasheet gives the gear backlash as **≤ 0.5°**: the output can rock that far with the motor not turning. See [backlash](/atlas/concept/backlash).
- **The deadband.** FEETECH gives the deadband width as **≤ 4 µs**, about **0.36°** (lesson 2). The servo stops anywhere inside that window.
- **Return to centre.** FEETECH also allows a "Centering Deviation" of up to **1°**: sent back to neutral, the FS5115M may stop up to a degree away.
- **Your measurements.** The 10 cm and 12 cm links were measured with a ruler, and the shoulder height by eye.

The first three, and your measurements, are **systematic**: the same every time, so they can be measured and removed. Backlash, deadband and the return to centre are mostly **random** from one move to the next: calibration cannot remove them. Approaching every target from the same side, with the joint loaded the same way, keeps them small. That difference has a name.

## Accuracy and repeatability

Throw ten darts. If they land in a tight group, you are **repeatable**. If the middle of the group is on the bullseye, you are **accurate**. You can be one without the other: a tight group in the wrong place is repeatable but not accurate.

The standard that defines robot performance tests, **ISO 9283**, measures exactly this. It sends the robot to the same commanded pose again and again and calls the set of positions it actually reaches a **cluster** ("Set of attained poses, corresponding to the same command pose, used to calculate the accuracy and the repeatability characteristics"). The middle of the cluster is its **barycentre**, the mean of the points ([ISO 9283:1990](https://cdn.standards.iteh.ai/samples/16937/a90ecd3949ee4de7b15f9624bc09cc42/ISO-9283-1990.pdf), §3.1–3.2). In those terms:

- **Accuracy** is how far the barycentre is from the commanded pose: the whole group is in the wrong place.
- **Repeatability** is how far the individual points spread around their own barycentre: the group's size.

Arm makers quote repeatability on their datasheets. Universal Robots gives the UR5e's "Pose repeatability" as **± 0.03 mm** "per ISO 9283" ([Universal Robots](https://www.universal-robots.com/manuals/EN/HTML/SW5_21/Content/prod-usr-man/complianceUR5e/H_g5_sections/appendix_g5/tech_spec_sheet.htm)). Being accurate, landing on a point the arm has never visited because the maths says it is there, takes calibration. The Quick Lesson [Why Are Robots So Good at Repeating?](/shorts/repeatability) makes the same point: a robot can repeat the same wrong position perfectly until it is calibrated.

Calibration moves the group onto the bullseye. It does not make the group smaller.

## Which joint matters most

A small angle error at a joint moves the hand by about **distance × angle in radians**, where the distance is from that joint's axis to the hand. One degree is 0.01745 rad, so for Ari holding the cup at 18 cm out and 8 cm down:

| Joint | Distance from its axis to the hand | Hand moves per 1° of error |
|---|---|---|
| Shoulder | d ≈ 19.7 cm (lesson 6) | **≈ 3.4 mm** |
| Base | r = 18 cm (out from the base axis) | **≈ 3.1 mm** sideways |
| Elbow | L2 = 12 cm | **≈ 2.1 mm** |

The **shoulder** is the most sensitive, because it swings the whole arm. Calibrate it first and most carefully.

The random errors set a floor. The shoulder's deadband (0.36°) and backlash (0.5°) together are under a degree, about **3 mm** at the cup from the shoulder alone; the base and elbow can add up to about 3 mm and 2 mm more. That is roughly the best Ari can do with these servos, however good the calibration. A few millimetres is fine for a 6 cm cup. It would not be for threading a needle.

## What calibration changes in the code

Lesson 6 turned an angle into a servo command with one zero and one direction per joint, in whole servo degrees, with the zeros found by eye. Calibration replaces that with two **measured** numbers per joint, in microseconds:

**pulse (µs) = zero pulse + slope × joint angle**

- **zero pulse** is the pulse at which the joint angle is 0°: upper arm level, arm straight, base facing straight ahead.
- **slope** is how many microseconds one degree takes on *this* servo. Its sign is the direction: negative if a bigger pulse turns the joint the negative way.

Plus two more numbers per joint: the **lowest and highest safe pulse**, beyond which the link hits the table, the base or the servo's end stop. Pololu warns that there is "no standard minimum and maximum pulse width", and that servos given ever wider or narrower pulses "will keep moving farther and farther from neutral until they hit their mechanical limits and possibly destroy themselves". It recommends "to have the neutral point and range of your servo parametrized in your code" ([Pololu](https://www.pololu.com/blog/17/servo-control-interface-in-detail)). That is exactly what these four numbers are.

Working in microseconds also gets you lesson 4's finer steps: one microsecond is about 0.09°, where `write()` only takes whole degrees.

## Step 1: fit the horns as close as the teeth allow

Do this once, before any numbers.

1. Upload sketch 1 below: it holds every servo at 1,500 µs, the middle of its travel, and waits for a command.
2. Take each horn off and put it back on the spline **tooth that sets the joint closest to its zero**: the upper arm level, the forearm straight in line with it, the base facing forward. With 14.4° per tooth, you will be within about 7°.
3. Check that each joint can still reach the angles the job needs on both sides of zero. If the elbow must bend 60° and the servo has 90° each side of the middle, it can.

The remaining few degrees are the software's job.

## Step 2: measure each joint

For each joint you need pulses at three known angles: **−45°, 0° and +45°**. Three points instead of two give you a check for free.

**What to measure with.** A plastic 45° set square gives you 0° and 45° accurately. Hold it against the link and a flat reference: the table for the shoulder, the upper arm for the elbow. For the base, draw lines on paper at 0° and ±45° from a point directly under the base axis (see *Finding the base axis* below) and line the arm up over them. A phone level app works for the shoulder too, if you zero it on the table where Ari stands, since the shoulder's angles are measured from that table.

**How to approach each point.** Always arrive from the **same side**, for example by always increasing the pulse for the last part of the move. Coming from the other side, the backlash and deadband can leave the joint up to about 0.9° somewhere else. ISO 9283 tests robots the same way: its first characteristic is "unidirectional pose accuracy and pose repeatability", measured approaching from one direction, and it tests the difference between directions separately ([ISO 9283:1990](https://cdn.standards.iteh.ai/samples/16937/a90ecd3949ee4de7b15f9624bc09cc42/ISO-9283-1990.pdf), §1). The sketch below does this for you.

**Load it as it will work.** Calibrate the shoulder with the forearm and gripper fitted, holding no cup. Gravity takes up the shoulder's backlash in the direction it will be taken up during the job.

### Worked example: Ari's shoulder

These are example readings from one build. Yours will differ: that is the whole point of measuring.

| Shoulder angle | How it was set | Pulse that puts it there |
|---|---|---|
| −45° | set square against the table, upper arm along the 45° edge | **943 µs** |
| 0° | upper arm level | **1,455 µs** |
| +45° | set square the other way round | **1,962 µs** |

Fit a straight line through the three points. With three equally spaced angles, the best-fit (least-squares) line has a simple form:

- **slope = (pulse at +45° − pulse at −45°) ÷ 90** = (1,962 − 943) ÷ 90 = 1,019 ÷ 90 ≈ **11.32 µs per degree**
- **zero pulse = the average of the three pulses** = (943 + 1,455 + 1,962) ÷ 3 ≈ **1,453.3 µs**

Now the check. The line predicts **1,453.3 µs** at 0°, and you measured **1,455**: a difference, the **residual**, of 1.7 µs, about 0.15°. That is inside the 4 µs deadband, so the servo behaves like a straight line and the measurements agree with each other. If the residual is more than about **10 µs (about 1°)**, measure again. If it stays large, the servo is not equally scaled on both sides of zero (the datasheet allows up to 5° of difference), and you can use one slope for negative angles and another for positive ones.

Two things this shoulder would have got wrong with the default numbers (zero at 1,500 µs, 11.11 µs per degree):

1. The zero is **47 µs**, about **4°**, away from 1,500. That is the spline step at work.
2. The slope is **1.9% steeper** than nominal. Small, but over a 53° move it adds up to another degree.

### What that does to the cup

Take lesson 6's cup at (18, −8): elbow down, θ1 = −53.13° and θ2 = +53.13°. Suppose the elbow, measured the same way, gives a zero pulse of **1,538.7 µs** and a slope of **−11.36 µs per degree** (negative because, on this build, a bigger pulse straightens it).

| | Shoulder | Elbow |
|---|---|---|
| Lesson 6 with the default numbers (zero 90, directions set right): servo degree 90 − 53.13 = 36.87, so `write(37)` | 911 µs | 911 µs |
| Angle that 911 µs really gives, from the calibration | **−47.9°** | **+55.3°** |
| Calibrated pulse for the angle you want | 1,453.3 + 11.32 × (−53.13) ≈ **852 µs** | 1,538.7 − 11.36 × 53.13 ≈ **935 µs** |

Put the uncalibrated angles through lesson 6's forward formulas: the hand lands at about **(18.6, −5.9)**, **2.1 cm too high and 0.6 cm too far out**, a miss of about **2.2 cm**. The fingers would close about 2 cm higher than planned, near the rim of the 8 cm cup, with the gripper tilted about 7° up: a weak, lopsided grip. With the calibrated pulses the joints go to the angles the maths asked for, and what is left is the floor from the last section: a few millimetres.

## Step 3: find the safe limits

For each joint, move slowly towards each end of its travel and stop **just before** anything touches: the forearm reaching the table, the upper arm meeting the base, the gripper hitting the shoulder servo, or the servo itself straining at its end stop (it buzzes and gets warm). Note the pulse, then back off about **35 µs (3°)** for a margin. That gives you each joint's lowest and highest safe pulse.

Measure the elbow's limits with the shoulder in a working pose, not just at zero, and check the shoulder's lowest limit with the elbow bent as it will be at the cup. Some collisions only happen in combination. Lesson 6's sketch rejected anything past 0 or 180 servo degrees. With these numbers, it rejects anything past where Ari can really go.

## Step 4: test the whole arm

The joints are calibrated one by one. Now check that they add up, as ISO 9283 does: command the same target several times and look at the cluster.

1. Mark five targets on paper: straight ahead at 16, 18 and 20 cm, and 18 cm at 45° to the left and right, each measured from the base axis. Command each one at grip height (Z = 4).
2. Send the arm to each target **three times**, from the same home pose each time. Choose a home with the base turned past the right-hand target, for example `9 -15.6 8` (base at −60°), so every base move ends with the pulse increasing, as in calibration. Otherwise backlash pushes the ±45° targets sideways in opposite directions and looks like a base slope error. Look straight down to mark the point on the paper under the gripper's centre, and measure the gripper's height with a ruler.
3. For each target, find the **middle of the three marks** (average their X and their Y). Its distance from the target is the **accuracy** error. How far the marks spread around their middle is the **repeatability**. Do the same with the heights.

Worked example, again with example numbers and looking at X and Y only: three tries at (18, 0) land at (18.2, 0.3), (18.3, 0.1) and (18.1, 0.2). The middle is (18.2, 0.2), so the cluster sits about **0.28 cm** (√(0.2² + 0.2²)) from the target. Each mark is within about **0.15 cm** of the middle. A 3 mm offset with 1–2 mm of spread is about as good as these servos allow.

**Reading the pattern.** The way the errors change from target to target tells you which number is wrong:

- **Off to one side, more so the further out the target:** the base zero. A base error moves the hand by r × angle, and r grows.
- **Right straight ahead, but off sideways in opposite directions at +45° and −45°:** the base slope. A slope error is zero at 0° and grows with the angle.
- **Too high and too long, or too low and too short:** the shoulder zero. The shoulder swings the whole arm, so it moves the hand up or down by about 3.1 mm per degree, and, because the shoulder sits 8 cm above the grip, out or in by about 1.4 mm per degree as well.
- **Too high or too low by about the same amount everywhere, and no longer or shorter:** the elbow zero. With the forearm about level, an elbow error moves the hand almost straight up or down, by L2 × angle. **The same, but with the gripper level:** the shoulder height is wrong; measure from the table to the shoulder axis again.
- **A height error that is largest at the 16 cm target:** a shoulder or elbow slope. Near targets need the biggest joint angles (the shoulder is about −66° at 16 cm and −35° at 20 cm), and a slope error grows with the angle.
- **Short or long in a way none of these explains:** a link length. Measure L1 and L2 again, **axis to axis** (from the centre of one servo shaft to the centre of the next) with a calliper, not with a ruler along the edge.

Fixing the model itself, the link lengths and where the axes really are, is the second half of calibration. In industry, an external measuring system records the hand's position at many poses and a computer adjusts all the model's numbers at once. Hollerbach and Wampler describe these "open-loop methods" as requiring "an external metrology system to measure the pose of an end effector", with "the kinematic parameters ... found from a nonlinear optimization of the total pose set" ([Hollerbach & Wampler, IJRR 1996](https://www3.nd.edu/~cwample1/Preprints/IJRR96%20Calibration%20Taxonomy.pdf)). Your paper grid and calliper are the same idea by hand.

### Finding the base axis

Every X and Y is measured from the base axis, but you cannot see the axis: it is inside the servo. Find it the way metrology does. Stretch the arm out, mark the gripper's centre on paper, turn the base 20° and mark again, five or six times. The marks lie on an arc, and **the arc's centre is the base axis**. (Draw two chords between marks; their perpendicular bisectors cross at the centre.) This is **circle point analysis**, in which "poses are organized by moving the end point in a circle by one joint at a time and measuring its position" (Hollerbach & Wampler, p. 573).

## The sketches

### Sketch 1: jog a joint and read its pulse

Wiring as in lesson 4: base on pin 3, shoulder on 5, elbow on 6, the stop button from pin 2 to GND, servo power from Ari's pack, grounds joined. In the Serial Monitor (9600 baud, line ending "Newline"), type a joint letter and a number:

- `s 1455` sends the shoulder to 1,455 µs, arriving from below.
- `s +5` or `s -5` nudges it by 5 µs (any amount), also finishing from below.
- `p` prints all three pulses.

```cpp
// Ari lesson 7: jog one joint at a time and read its pulse in microseconds.
#include <Servo.h>

const int PINS[3] = {3, 5, 6};             // base, shoulder, elbow
const char NAMES[3] = {'b', 's', 'e'};
const int STOP_PIN = 2;                    // button to GND
const int US_LO = 600, US_HI = 2400;       // stay well inside 500-2500 while exploring
const int APPROACH = 60;                   // finish every move upward by this much (~5 deg)

Servo joints[3];
int us[3] = {1500, 1500, 1500};

void halt() {                              // hold where we are, as in lesson 4
  Serial.println("STOPPED. Reset the Uno to continue.");
  while (true) {}                          // the servos keep their last pulse
}

// Step to target at about 45 degrees a second (10 us every 20 ms).
void slowTo(int i, int target) {
  while (us[i] != target) {
    if (digitalRead(STOP_PIN) == LOW) halt();
    int step = constrain(target - us[i], -10, 10);
    us[i] += step;
    joints[i].writeMicroseconds(us[i]);
    delay(20);
  }
}

void moveTo(int i, int target) {
  target = constrain(target, US_LO, US_HI);
  int below = max(US_LO, target - APPROACH);
  if (us[i] > below) slowTo(i, below);     // go under the target first...
  slowTo(i, target);                       // ...then arrive from below
}

void printAll() {
  for (int i = 0; i < 3; i++) {
    Serial.print(NAMES[i]); Serial.print(' '); Serial.print(us[i]); Serial.print(" us   ");
  }
  Serial.println();
}

void setup() {
  Serial.begin(9600);
  pinMode(STOP_PIN, INPUT_PULLUP);
  for (int i = 0; i < 3; i++) joints[i].attach(PINS[i], 500, 2500);   // starts at 1,500 us
  Serial.println("Type: s 1455 | s +5 | s -5 | p   (joints b, s, e)");
}

void loop() {
  if (digitalRead(STOP_PIN) == LOW) halt();
  if (Serial.available() == 0) return;
  String line = Serial.readStringUntil('\n');
  line.trim();
  if (line.length() == 0) return;
  if (line == "p") { printAll(); return; }

  int i = -1;
  for (int k = 0; k < 3; k++) if (line.charAt(0) == NAMES[k]) i = k;
  String num = line.substring(1);
  num.trim();
  if (i < 0 || num.length() == 0) { Serial.println("?"); return; }

  bool relative = (num.charAt(0) == '+' || num.charAt(0) == '-');
  int first = relative ? 1 : 0;              // a typo must not read as 0 us
  if (first >= (int)num.length() || !isDigit(num.charAt(first))) { Serial.println("?"); return; }
  int value = num.toInt();
  moveTo(i, relative ? us[i] + value : value);
  printAll();
}
```

Four things to notice:

1. **`moveTo` always finishes upward.** To go down 5 µs it first drops 60 µs below the target and then climbs back. Every reading is taken from the same side, as ISO 9283 does.
2. **Small, slow steps, and the stop button is read inside them.** A wrong number cannot fling the arm, and the button freezes it mid-move. Like lesson 4's, it is a software stop: the real stop is the servo pack's switch, and then the arm drops, so keep a hand ready.
3. **Everything is in microseconds.** `writeMicroseconds` "Sets the servo pulse width in microseconds" ([Servo.h](https://github.com/arduino-libraries/Servo/blob/master/src/Servo.h)), and the library starts each servo at its default 1,500 µs, the middle of the FS5115M's range (lesson 2). Before powering up, set the arm near the middle of its travel by hand and support it.
4. **`US_LO` and `US_HI` protect the servo's end stops, not the table.** Near the table, jog in small steps until step 3 has found the real limits.

### Sketch 2: use the measured numbers

Copy your readings into a table. In lesson 6's sketch, delete the six `BASE_ZERO` … `EL_DIR` constants and put this in their place:

```cpp
// Ari lesson 7: calibrated joints. EXAMPLE values: use your own readings.
struct Joint {
  float zeroUs;    // pulse at joint angle 0
  float usPerDeg;  // slope; negative if a bigger pulse turns it the negative way
  int minUs;       // lowest safe pulse (step 3, minus the margin)
  int maxUs;       // highest safe pulse
};

const Joint BASE     = {1510.0,  11.30,  560, 2440};
const Joint SHOULDER = {1453.3,  11.32,  700, 2150};
const Joint ELBOW    = {1538.7, -11.36,  640, 2300};

// Joint angle in degrees -> pulse. False if past this joint's safe limits.
bool toUs(const Joint &j, float angleDeg, int &out) {
  float u = j.zeroUs + j.usPerDeg * angleDeg;
  if (u < j.minUs || u > j.maxUs) return false;
  out = (int)(u + 0.5);
  return true;
}
```

In lesson 6's `loop()`, delete the `sBase`, `sSh` and `sEl` lines, the 0–180 check and the three `write()` calls, and put this after the forward check:

```cpp
  int uBase, uSh, uEl;
  if (!toUs(BASE, base, uBase) || !toUs(SHOULDER, t1, uSh) || !toUs(ELBOW, t2, uEl)) {
    Serial.println("Reachable, but past a joint's measured limit: not moving.");
    return;
  }
  Serial.print("pulses: base "); Serial.print(uBase);
  Serial.print("  shoulder "); Serial.print(uSh);
  Serial.print("  elbow "); Serial.println(uEl);
  baseS.writeMicroseconds(uBase);
  shoulderS.writeMicroseconds(uSh);
  elbowS.writeMicroseconds(uEl);
```

The base values come from the same three-point fit: example readings of 1,001, 1,511 and 2,018 µs at −45°, 0° and +45° give a slope of 11.30 µs per degree and a zero of 1,510 µs, with a middle residual of 1 µs. Like lesson 6's, this sketch jumps at full servo speed and has no stop button, so support the arm while testing. For smooth moves, turn each pulse into lesson 4's servo degrees with (pulse − 500) × 180 ÷ 2,000 and use those as its poses: lesson 4's example poses can now be replaced by poses worked out from real angles.

### Using it

1. Run sketch 1. For each joint, record the pulses at −45°, 0° and +45°, then the safe limits.
2. Work out each slope and zero, and check the middle residual is under about 10 µs.
3. Put the numbers into sketch 2 and test the five targets (step 4). Expect the cup at `18 0 4` to come out at about 852 µs for the shoulder and 935 µs for the elbow **if** your readings matched the example. Yours will not, and that is fine.
4. If one of step 4's patterns shows up, fix that number, then test all five again. Stop when the clusters sit within a few millimetres of their targets.

## When it goes wrong

- **The middle residual is large (over about 10 µs).** A reading was taken from the wrong side, the set square slipped, or the link flexes. Measure all three points again. If it stays large on several tries, use two slopes, one each side of zero.
- **The slope has the wrong sign.** The −45° and +45° readings were swapped. Positive angles are *up* for the shoulder, *bending up* for the elbow and *to the left* for the base, as in lesson 6; the sign of the slope follows from that.
- **The slope came out near zero.** The joint did not really move between readings: a slipping horn or a loose screw.
- **Readings change from one session to the next by several microseconds.** That is the deadband, backlash and return-to-centre at work. Take each reading twice, approaching from below both times, and average. A change of tens of microseconds means something moved: a loose horn screw or a horn slipping on its spline. Tighten the M3 horn screw (FEETECH lists "M3X6") and measure again.
- **Calibrated, but the hand still droops when holding the cup.** The extra load pulls the shoulder further back through its deadband (lesson 2: a loaded servo holds slightly short of its target). Calibrate holding a cup of the same weight, or accept a millimetre or two.
- **Calibrated in the morning, off in the afternoon.** Something changed: a horn, a screw, the table, or where you measure from. Mark the base's position on the table, and repeat the five-target test before any demonstration.

## Going further

- **Keep the numbers on the board.** Instead of typing values into code, save them in the Uno's EEPROM, which keeps its contents with the power off. The Arduino EEPROM library's `EEPROM.put(address, object)` "will write any object to the EEPROM", and it "uses the _update_ method to write its data, and therefore only rewrites changed cells", which saves wear ([Arduino EEPROM library](https://github.com/arduino/ArduinoCore-avr/blob/master/libraries/EEPROM/README.md)). `EEPROM.get` reads the `Joint` table back at start-up.
- **Measure the angle directly.** A servo's own feedback potentiometer never reports to the Uno. Pololu's FS5115M-FB adds a fourth wire to it, so the board can "directly measure the position of the output" ([Pololu](https://www.pololu.com/product/3443/specs)): then you can calibrate the feedback reading against angles once, and check every move, not just command it. Industrial joints use [encoders](/atlas/concept/encoder) for the same reason.
- **Cameras need calibration too.** A camera that will find the cup has its own lens and position errors, which are measured with a printed pattern. See [camera calibration](/atlas/concept/camera-calibration).
- **How much effort it deserves.** Hollerbach and Wampler open their survey with it: for experimental robotics, "without careful controls and calibration, the significance or veridicality of results cannot be gauged", and "We should expect to spend most of our experimental effort in calibration and relatively less in actually running the experiments in robot control" (p. 573, citing Hollerbach and Hunter 1990).

## Check yourself

- What is the difference between accuracy and repeatability? Which one does calibration improve, and why can it not improve the other?
- Why does the shoulder deserve the most careful calibration on Ari?
- Why measure three angles instead of two, and what does a large middle residual tell you?
- Why should every reading be approached from the same side?
- The arm lands short of every target by the same 4 mm, at the right height and with the gripper level. Which number is probably wrong?

## Try it

- **On paper.** An elbow reads 2,060 µs at −45°, 1,548 µs at 0° and 1,030 µs at +45°. Work out its slope, zero pulse and middle residual. (You should get about −11.44 µs per degree, 1,546 µs and +2 µs.)
- **On the arm.** Approach the shoulder's 0° point from below, read the pulse; then approach from above and read again. The difference is your servo's real backlash plus deadband.
- **Watch it.** The Quick Lessons [Servo Motor Explained](/shorts/servo-motor), [Gears Explained](/shorts/gears) and [Why Are Robots So Good at Repeating?](/shorts/repeatability).
- **Read more in the Atlas:** [servo motor](/atlas/concept/servo-motor), [backlash](/atlas/concept/backlash), [forward kinematics](/atlas/concept/forward-kinematics) and [inverse kinematics](/atlas/concept/inverse-kinematics).

## What's next

Ari now goes where the maths says, to within a few millimetres. Picking up the cup is a sequence: move above it, open, lower, close, lift, carry, release. In [Pick and place](/courses/robot-arms-build-ari/08-pick-and-place), you split that job into named steps with a [state machine](/atlas/concept/finite-state-machine), so each step can be tested on its own and a failure leads somewhere safe.

## Sources

1. FEETECH, [FS5115M product specification](https://www.pololu.com/file/0J1270/FS5115M-specs.pdf), edition A/0, 2021-08-02: §6-9 horn type 25T/5.9 mm, §6-11 gear backlash ≤ 0.5°, §6-13 horn screw M3×6, §7-3 180° travel at 500→2,500 µs, §7-4 left and right travelling angle deviation ≤ 5°, §7-5 centering deviation ≤ 1°, §7-6 neutral 1,500 µs, §7-7 dead band ≤ 4 µs.
2. Pololu, [Servo control interface in detail](https://www.pololu.com/blog/17/servo-control-interface-in-detail) (neutral varies between servos of the same model; calibrate each servo; no standard pulse limits; parametrize neutral and range in code).
3. ISO 9283:1990, *Manipulating industrial robots — Performance criteria and related test methods*, [preview pages](https://cdn.standards.iteh.ai/samples/16937/a90ecd3949ee4de7b15f9624bc09cc42/ISO-9283-1990.pdf) (§1 scope: unidirectional pose accuracy and pose repeatability, multi-directional pose accuracy variation; §3.1 cluster; §3.2 barycentre). Current edition ISO 9283:1998.
4. Universal Robots, [UR5e technical specifications](https://www.universal-robots.com/manuals/EN/HTML/SW5_21/Content/prod-usr-man/complianceUR5e/H_g5_sections/appendix_g5/tech_spec_sheet.htm) (pose repeatability ± 0.03 mm per ISO 9283).
5. J. M. Hollerbach and C. W. Wampler, ["The Calibration Index and Taxonomy for Robot Kinematic Calibration Methods"](https://www3.nd.edu/~cwample1/Preprints/IJRR96%20Calibration%20Taxonomy.pdf), *International Journal of Robotics Research* 15(6), 1996, p. 573 (calibration effort; open-loop methods; circle point analysis).
6. Arduino, [Servo.h](https://github.com/arduino-libraries/Servo/blob/master/src/Servo.h) in arduino-libraries/Servo (`attach`, `writeMicroseconds`) and [EEPROM library README](https://github.com/arduino/ArduinoCore-avr/blob/master/libraries/EEPROM/README.md) in ArduinoCore-avr (`put`, update-only writes).
7. Pololu, [FEETECH FS5115M-FB with Position Feedback](https://www.pololu.com/product/3443/specs) (fourth wire to the feedback potentiometer).
