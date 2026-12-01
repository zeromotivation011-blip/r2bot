---
updated: 2026-12-01
reviewed: 2026-12-01
---

## The idea in one sentence

Plan a robot arm **from its job, not from its parts**: write the job in one sentence, turn it into numbers (how far the arm must **reach**, how much it must **lift**, how wide the **gripper** must open), check those numbers on paper, and only then write the **parts list**, so anything missing or too weak shows up before you build.

## Start with the job

It is tempting to open the box of servos and start bolting. Resist it. The job decides how long the arm must be, how strong each joint must be and what the hand looks like. Pick the parts first and you find out what they cannot do only when the arm sags or misses. So write the job down first, in one sentence:

> **Ari's job:** pick up a cup from the table, carry it a quarter-turn to one side, and put it down upright, without crushing or dropping it.

Real arms are bought the same way. Universal Robots describes its UR5e arm first by its **payload** (5 kg), its **reach** (850 mm) and its **degrees of freedom** (6 rotating joints); the arm itself weighs 20.7 kg ([Universal Robots](https://www.universal-robots.com/manuals/EN/HTML/SW5_21/Content/prod-usr-man/complianceUR5e/H_g5_sections/appendix_g5/tech_spec_sheet.htm)). You will check Ari against the same kind of numbers.

## What is in the arm box

A [robot arm](/atlas/concept/robot-arm) is a chain of parts, from the table to the hand:

- **The base** sits on the table and turns the whole arm left and right.
- **[Joints](/atlas/concept/joint)** are where the arm bends or turns, each moved by an [actuator](/atlas/concept/actuator): for Ari, a hobby [servo](/atlas/concept/servo-motor).
- **[Links](/atlas/concept/link-robot)** are the rigid pieces between joints: the upper arm and the forearm.
- **The [end effector](/atlas/concept/end-effector)** is whatever is on the end. For Ari it is a two-finger **[gripper](/atlas/concept/gripper)**.
- **The controller** sends each servo its command: the Arduino Uno R3 from [Pip's lesson 3](/courses/build-your-first-robot-pip/03-the-brain).
- **Power**: a battery for the servos, and the board's own supply, as in [Pip's lesson 2](/courses/build-your-first-robot-pip/02-power).

Ari has **four servos**: the **base** (turn left and right), the **shoulder** (raise and lower the upper arm), the **elbow** (bend the forearm) and the **gripper** (open and close). Lesson 3 counts what that adds up to in [degrees of freedom](/atlas/concept/degrees-of-freedom).

## Turn the job into numbers

A sentence cannot be checked; numbers can. Measure a real cup and decide where Ari picks it up and puts it down. These are **example numbers**: measure your own.

| Requirement | Ari's number | Where it comes from |
|---|---|---|
| Cup width where the fingers hold it | 6 cm | measured, halfway up the cup |
| Cup height | 8 cm | measured |
| Cup mass, the **payload** | up to 30 g | weighed on a kitchen scale: a light, empty plastic cup, with a margin (a ceramic mug is far heavier) |
| Gripper opening | at least 8 cm | 6 cm cup + 1 cm clearance each side |
| Pick spot | 18 cm from the base's centre | where we put the cup |
| Place spot | 18 cm out, a quarter-turn (90°) to the side | the job sentence |
| Grip height | 4 cm above the table | halfway up the cup |
| How the hand approaches | from the side, fingers level | a tilted grip would tip the cup |

Each line becomes a check. The gripper line asks the obvious question first: **can the fingers open wide enough to go round the cup?** The place-spot line asks whether the base can turn 90°: the base servo chosen below turns through about 180°, so yes. Then come the big two: **reach** and **strength**.

## Reach: can Ari get there?

**Reach** is how far the arm can extend. For an arm with two links, the farthest the hand can get from the shoulder is the two link lengths added together, with the arm straight. The closest is their difference, with the arm folded right back (in practice the brackets bump before that). Every point the hand can get to forms the arm's **[workspace](/atlas/concept/workspace)**. A point outside it cannot be reached however the joints move; lesson 6 shows why.

Ari's links, measured from joint to joint:

- **Upper arm**, shoulder axis to elbow axis: L1 = **10 cm**.
- **Forearm with gripper**, elbow axis to the middle of the grip: L2 = **12 cm**.
- The shoulder axis sits **12 cm above the table**, straight above the base's centre.

So Ari's hand can be at most 10 + 12 = **22 cm** from the shoulder, and no closer than 12 − 10 = **2 cm**.

### Worked example: the reach check

The grip point is 18 cm out from the shoulder and 12 − 4 = 8 cm below it. By Pythagoras, its straight-line distance from the shoulder is

√(18² + 8²) = √(324 + 64) = √388 ≈ **19.7 cm**.

That is between 2 cm and 22 cm, so the cup **is inside the workspace**, with 22 − 19.7 = **2.3 cm** to spare. The place spot is the same distance out, only turned 90° by the base, so it passes too.

### The hidden requirement: a level hand

Reaching the point is not enough. Ari has no wrist, so the gripper points wherever the forearm points. To hold the cup from the side, the forearm must be **level** at the grip point.

Our numbers were chosen so that it is. With the forearm level, the elbow sits 12 cm back from the grip point: 18 − 12 = **6 cm** out, 8 cm below the shoulder. The upper arm must span that gap: √(6² + 8²) = √100 = **10 cm**, exactly L1. The upper arm points down and forward, about 53° below level, and the forearm runs flat to the cup. That 6-8-10 triangle is why Ari's shoulder sits 12 cm up.

If your numbers do not give a level hand, move the pick spot, change a link length or the shoulder height, or add a wrist servo. Deciding now costs a pencil; deciding later costs a rebuild.

## Strength: can the shoulder lift the cup?

The shoulder works hardest, because it lifts everything beyond it.

**[Torque](/atlas/concept/torque)** is a turning force: the force times the **lever arm**, "the perpendicular distance from the axis of rotation to the line of action of the force" ([HyperPhysics](https://hyperphysics.gsu.edu/hbase/torq.html)). Gravity pulls straight down, so a weight's lever arm is its horizontal distance from the joint. The worst case is the arm held **straight out and level**: every part is as far from the shoulder as it can get.

Hobby servos are rated in **kg·cm**: kilograms of weight times centimetres of lever arm. One kilogram-force is 9.80665 N ([NIST SP 811](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication811e2008.pdf), Table 11), so **1 kg·cm ≈ 0.098 N·m**. With the arm level, add up **mass in kg × distance in cm** for every part.

### Worked example: the shoulder torque check

Servo masses are from the datasheets below; **link and gripper masses are our estimates**: weigh yours.

| Part beyond the shoulder | Mass | Distance from shoulder, arm level | Torque |
|---|---|---|---|
| Upper-arm link and brackets | 20 g | 5 cm (its middle) | 0.020 × 5 = 0.10 kg·cm |
| Elbow servo (FS5115M) | 61 g | 10 cm | 0.061 × 10 = 0.61 kg·cm |
| Forearm link | 15 g | 14 cm | 0.015 × 14 = 0.21 kg·cm |
| Gripper: FS90 servo and fingers | 25 g | 19 cm | 0.025 × 19 = 0.475 kg·cm |
| Cup | 30 g | 22 cm | 0.030 × 22 = 0.66 kg·cm |
| **Total** | | | **≈ 2.06 kg·cm ≈ 0.20 N·m** |

The cup is only **0.66 of the 2.06 kg·cm**, about a third. **Most of the shoulder's work is lifting the arm itself**, as with the UR5e: a 20.7 kg arm for a 5 kg payload. So a lighter forearm or gripper often helps more than a stronger shoulder.

### Choosing the shoulder servo

Now compare with two real servos, both sold by Pololu, at **4.8 V**, the voltage of the battery pack below:

| Servo | Stall torque at 4.8 V | Rated torque at 4.8 V | Mass |
|---|---|---|---|
| FEETECH FS90 (micro) | 1.3 kg·cm (0.13 N·m) | not given | 9 g |
| FEETECH FS5115M (standard, metal gears) | 14 kg·cm (1.37 N·m) | 4.5 kg·cm (0.44 N·m) | 60.7 g |

Sources: FS90 [datasheet](https://www.pololu.com/file/0J1435/FS90-specs.pdf) and [Pololu page](https://www.pololu.com/product/2818/specs); FS5115M [datasheet](https://www.pololu.com/file/0J1270/FS5115M-specs.pdf) (Pololu lists it as 62 g on its [product page](https://www.pololu.com/product-info-merged/3426)).

**Stall torque** is the most the servo can push when stopped dead, straining: a limit, not a working point. Pololu warns that "stalling or back-driving this servo can damage it" ([Pololu](https://www.pololu.com/product-info-merged/3426)). FEETECH's lower **rated torque** for the FS5115M, 4.5 kg·cm, is about a third of its stall torque.

So we set a margin. **Ari's rule** (a design choice, not a law of physics): *the worst-case load on a joint must not exceed the servo's rated torque; where no rated torque is given, use a third of the stall torque.*

- **FS90 at the shoulder:** 2.06 kg·cm needed, 1.3 kg·cm at stall. It could not even hold the arm level. **Fails.**
- **FS5115M at the shoulder:** 2.06 kg·cm needed, 4.5 kg·cm rated. 2.06 ÷ 4.5 ≈ 46% of rated torque, and 2.06 ÷ 14 ≈ 15% of stall. **Passes, with room to spare.**

### The elbow check

The elbow lifts only the forearm, the gripper and the cup, now measured from the elbow: 0.015 × 4 + 0.025 × 9 + 0.030 × 12 = 0.06 + 0.225 + 0.36 = **0.645 kg·cm** (about 0.063 N·m).

- **FS90 at the elbow:** 0.645 ÷ 1.3 ≈ 50% of its stall torque, above our one-third rule (0.43 kg·cm). **Fails the margin.**
- **FS5115M at the elbow:** 0.645 against 4.5 kg·cm rated. **Passes.**

**The base** turns about a vertical axis, so gravity does not twist it; it carries the arm's weight on its bearings. The FS5115M's output shaft runs on two ball bearings ([Pololu](https://www.pololu.com/product-info-merged/3426)), so Ari uses one there too. **The gripper** lifts nothing at its own joint, only squeezes, so the 9 g FS90 does that job (lesson 5).

## Power: the servos get their own battery

Servos draw far more current than a board can supply. FEETECH's figures at 4.8 V:

| Servo | Idle (stopped) | Running, no load | Stall |
|---|---|---|---|
| FS5115M | 6 mA | 180 mA | 1.3 A |
| FS90 | 5 mA | 100 mA | 700 mA |

For Ari's three FS5115Ms and one FS90:

- **All idle:** 3 × 6 + 5 = **23 mA**.
- **All moving freely at once:** 3 × 180 + 100 = **640 mA**.
- **All stalled at once:** 3 × 1.3 + 0.7 = **4.6 A**.

And stall is not the very top: Pololu warns the FS5115M "can draw bursts of current in excess of 3 A at 6 V" ([Pololu](https://www.pololu.com/product-info-merged/3426)).

Now the board. When an Uno runs from USB, "if more than 500 mA is applied to the USB port, the fuse will automatically break the connection" ([Arduino](https://store.arduino.cc/products/arduino-uno-rev3)). Ari's four servos moving freely at once already need 640 mA. Arduino's own Servo library page notes that "servos draw considerable power" and says to "connect the grounds of the Arduino and external power supply together" ([Arduino](https://reference.arduino.cc/reference/en/libraries/servo)). SparkFun's rule of thumb for a supply is "at least one Ampere per servo" for full strength ([SparkFun](https://learn.sparkfun.com/tutorials/526)): four amps for Ari.

**Ari's plan:**

- **Servo pack:** four NiMH AA cells in series, the same cells as Pip's motor pack: 4 × 1.2 V = **4.8 V** nominal ([Energizer NH15 datasheet](https://data.energizer.com/pdfs/nh15-2300gl1220.pdf)). Energizer charts these cells at discharges up to 4,600 mA, so bursts of a few amps are within what they are tested at. Both servos are specified at 4.8 V, and it sits inside the FS5115M's 4–8.4 V range. A 4-cell pack "can drop to about 4.0 V" ([Pololu](https://www.pololu.com/blog/16/electrical-characteristics-of-servos-and-introduction-to-the-servo-control-interface)), and servos weaken with voltage (the FS5115M: 14 kg·cm at 4.8 V, 15.5 at 6 V), so recharge in good time.
- **Board supply:** USB at the desk; its own battery, as in Pip's split supply, when Ari runs alone.
- **One ground:** the pack's − joins the Uno's GND.
- **Star wiring:** SparkFun advises "heavy gauge wires" and a direct connection from the supply to each servo, rather than chaining one servo's power through the next ([SparkFun](https://learn.sparkfun.com/tutorials/526)). A small terminal block or power-distribution board does this neatly.

## Ari's parts list

Only now write the list. Each line serves a number above, so a missing or too-weak part shows up on paper.

| Part | Qty | Key number | Serves |
|---|---|---|---|
| Arduino Uno R3 (Pip's board) | 1 | USB fuse at 500 mA | the controller |
| FEETECH FS5115M standard servo | 3 | 14 kg·cm stall, 4.5 kg·cm rated at 4.8 V; about 180° | base, shoulder, elbow |
| FEETECH FS90 micro servo | 1 | 1.3 kg·cm stall at 4.8 V; 9 g | gripper |
| Upper-arm link | 1 | 10 cm axis to axis | reach |
| Forearm and two-finger gripper | 1 | 12 cm, elbow axis to grip centre; opens to at least 8 cm | reach, the cup |
| Soft finger pads | 2 | | grip without crushing (lesson 5) |
| Base and shoulder brackets | set | shoulder axis 12 cm above the table | level hand |
| 4 × AA holder with switch, 4 NiMH AA cells | 1 | 4.8 V nominal | servo power |
| Terminal block, servo extension leads, jumper wires | | | star wiring, one ground |
| Clamp or heavy base plate | 1 | | stops the arm tipping itself over |
| Kitchen scale, ruler, multimeter, screwdriver | | | measuring and checking |

Links and brackets can be 3D-printed, cut from plastic sheet or bought as aluminium servo brackets. Whatever you use, **weigh them** and redo the torque table.

## When it goes wrong

- **The shoulder sags or shudders with the arm stretched out.** The load is too big. Redo the torque table with weighed parts; lighten the far end first (it has the longest lever arm), shorten a link or choose a stronger servo.
- **The board resets when the arm moves.** The servos are on the board's power. Give them their own pack; join the grounds.
- **The hand cannot reach the spot, or reaches it tilted.** Check the distance against L1 + L2, and the level-hand triangle. No code can fix a point outside the workspace.
- **A servo gets hot or hums with the arm still.** It is straining, against too big a load or its own end stop. Switch off: stalling can damage it.

## Going further

- **Torque at any angle.** Level is the worst case. Tilt the whole straight arm by an angle θ and every lever arm shrinks to distance × cos θ. Tilt only one link and only that link's share of each distance shrinks. At Ari's pick pose the upper arm points 53° down (cos 53° ≈ 0.6), so its 10 cm counts as only 6 cm sideways, while the level forearm still adds its full length. The horizontal distances are 3 cm (upper-arm middle), 6 cm (elbow), 10 cm (forearm), 15 cm (gripper) and 18 cm (cup): 0.020 × 3 + 0.061 × 6 + 0.015 × 10 + 0.025 × 15 + 0.030 × 18 ≈ **1.49 kg·cm**, against 2.06 kg·cm stretched out. Design for the worst case anyway: on its way to the cup, the arm may pass through it.
- **Moving costs extra.** Our sums are for holding still. Speeding a link up or slowing it down takes extra torque, more for a sharper change: one reason for [smooth motion](/courses/robot-arms-build-ari/04-smooth-motion) in lesson 4.
- **Moving the weight home.** One design trick keeps the heavy motors near the base and drives the far joints through rods, so the motors' weight has almost no lever arm; a parallelogram, a kind of [four-bar linkage](/atlas/concept/4-bar-linkage), can also keep a gripper level without a wrist. Ari keeps it simple.
- **Thinking ahead to Pip.** In lesson 9 Ari rides on Pip. An arm reaching 22 cm out shifts the robot's [centre of mass](/atlas/concept/center-of-mass) forward, and Ari's three FS5115Ms alone weigh about 180 g.

## Try it

- **Plan your own arm.** Write a job sentence, fill in the requirements table, then redo the reach check and both torque checks with your numbers.
- **See reach move.** Drag a two-link arm around in the [inverse kinematics simulator](/visualizer/ik) and find the edge of its workspace.
- **Watch it.** The Quick Lessons [How a Robot Arm Picks Up a Cup](/shorts/robot-arm-six-motors) and [Servo Motor Explained](/shorts/servo-motor).
- **Read more in the Atlas:** [robot arm](/atlas/concept/robot-arm), [end effector](/atlas/concept/end-effector), [workspace](/atlas/concept/workspace), [torque](/atlas/concept/torque) and [pick and place](/atlas/concept/pick-and-place).

## What's next

Ari's plan rests on one part going to an angle and staying there. In [Inside a Servo](/courses/robot-arms-build-ari/02-inside-a-servo) you open one up to see how.

## Sources

1. Universal Robots, [Technical Specifications UR5e](https://www.universal-robots.com/manuals/EN/HTML/SW5_21/Content/prod-usr-man/complianceUR5e/H_g5_sections/appendix_g5/tech_spec_sheet.htm), user manual appendix, software 5.21 (payload 5 kg, reach 850 mm, 6 rotating joints, weight 20.7 kg).
2. HyperPhysics, Georgia State University, [Torque](https://hyperphysics.gsu.edu/hbase/torq.html) (torque = force × lever arm).
3. NIST, [Special Publication 811: Guide for the Use of the International System of Units (SI)](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication811e2008.pdf), 2008 edition, §5.3.2, Table 11 (1 kgf = 9.806 65 N).
4. FEETECH, [FS5115M product specification](https://www.pololu.com/file/0J1270/FS5115M-specs.pdf), edition A/0, 2021 (voltage range, stall and rated torque, currents, mass).
5. Pololu, [FEETECH High-Torque Servo FS5115M](https://www.pololu.com/product-info-merged/3426) (62 g, two ball bearings, about 180°, bursts over 3 A at 6 V, stall warning).
6. FEETECH, [FS90 product specification](https://www.pololu.com/file/0J1435/FS90-specs.pdf) (stall torque, currents), and Pololu, [FEETECH FS90 Micro Servo specs](https://www.pololu.com/product/2818/specs) (9 g).
7. Arduino, [Arduino UNO Rev3](https://store.arduino.cc/products/arduino-uno-rev3), store page (resettable polyfuse, 500 mA).
8. Arduino, [Servo library reference](https://reference.arduino.cc/reference/en/libraries/servo) ("servos draw considerable power"; join the grounds).
9. SparkFun, [Hobby Servo Tutorial](https://learn.sparkfun.com/tutorials/526) (one ampere per servo, star wiring).
10. Pololu, [Electrical characteristics of servos and introduction to the servo control interface](https://www.pololu.com/blog/16/electrical-characteristics-of-servos-and-introduction-to-the-servo-control-interface) (4-cell pack can drop to about 4.0 V).
11. Energizer, [NH15-2300 NiMH AA datasheet](https://data.energizer.com/pdfs/nh15-2300gl1220.pdf) (1.2 V nominal, 2,300 mAh, discharge curves up to 4,600 mA).
