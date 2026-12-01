---
updated: 2026-12-01
reviewed: 2026-12-01
---

## The idea in one sentence

A robot's **degrees of freedom** (dof) are the number of separate numbers you need to say exactly how it is posed; for an arm like Ari, where joints follow one another in a chain, that is simply **one per turning joint**, so Ari's base, shoulder and elbow give it **3 dof**, enough to put its hand at a point in space, but **not** enough to also choose which way the hand points.

## What "degree of freedom" means

Hold a pen above the table. To tell a friend exactly where it is, you need three numbers for its position (left–right, forward–back, up–down) and three more for which way it points (it can tip forward, tip sideways and spin about its own length). Six numbers. Take one away and your friend cannot rebuild the pose.

That is the definition robotics uses. In *Modern Robotics*, Lynch and Park put it this way: "The number of degrees of freedom (dof) of a robot is the smallest number of real-valued coordinates" needed to represent its configuration ([Lynch & Park](https://hades.mech.northwestern.edu/images/2/25/MR-v2.pdf), ch. 2, p. 11). The **configuration** is where every point of the robot is. For a rigid object the counts are fixed:

- "a rigid body moving in three-dimensional space, which we call a spatial rigid body, has six degrees of freedom" (Lynch & Park, §2.1, p. 15). The pen.
- "a rigid body moving in a two-dimensional plane, which we henceforth call a planar rigid body, has three degrees of freedom" (same page). A coaster sliding on a table: two numbers for where it is, one for how far it has turned.

Pip, the wheeled robot from Course 2, is a planar body on the floor: its pose is 3 numbers, its x and y position and its heading.

## Joints take freedom away, and give a little back

An arm is a chain of rigid **[links](/atlas/concept/link-robot)** joined by **[joints](/atlas/concept/joint)**. Each link on its own could move 6 ways; a joint pins it to the previous link and leaves only a few motions free. Lynch and Park's Table 2.1 lists the common joints and how many freedoms each **allows**:

| Joint | What it allows | dof it allows | A real example |
|---|---|---|---|
| **Revolute (R)** | turning about one axis | 1 | a door hinge; every servo joint on Ari |
| **Prismatic (P)** | sliding along one axis | 1 | a drawer; the up–down axis of a 3D printer |
| **Helical (H)** | turning and sliding together, like a screw | 1 | a lead screw |
| **Cylindrical (C)** | turning and sliding on the same axis, independently | 2 | a piston that can also spin |
| **Universal (U)** | turning about two crossing axes | 2 | the joint in a car's drive shaft |
| **Spherical (S)** | turning in any direction about a point | 3 | a ball joint; the book says it "functions much like our shoulder joint" |

Source: Lynch & Park, Table 2.1 and §2.2.1, pp. 16–17. The "real example" column is ours.

So a revolute joint between two links removes 5 of the 6 freedoms the outer link would have and leaves 1. Ari is built only from revolute joints, because a hobby servo turns: it cannot slide.

## Counting Ari's degrees of freedom

Ari is an **open chain** (also called a serial arm): table, then base, then upper arm, then forearm, each hanging off the one before, with nothing looping back. For open chains the count is easy. Lynch and Park: "each joint is independently actuated and the dof is simply the sum of the freedoms provided by each joint" (ch. 1, p. 3).

| Joint | Servo | Moves | dof |
|---|---|---|---|
| Base | FS5115M | turns the whole arm left and right (about a vertical axis) | 1 |
| Shoulder | FS5115M | raises and lowers the upper arm | 1 |
| Elbow | FS5115M | bends the forearm | 1 |
| **Arm total** | | | **3** |
| Gripper | FS90 | opens and closes the fingers | (1, counted separately) |

The gripper's servo does not move the hand anywhere: it only opens and closes the fingers. Robot makers count it separately for that reason. Universal Robots describes its UR5e as having 6 rotating joints ([Universal Robots](https://www.universal-robots.com/manuals/EN/HTML/SW5_21/Content/prod-usr-man/complianceUR5e/H_g5_sections/appendix_g5/tech_spec_sheet.htm)) whatever gripper you bolt on the end, and Franka gives its research arm 7 degrees of freedom, again before any gripper ([Franka Robotics](https://franka.de/hubfs/Datasheet%20Franka%20Research%203_R02212_2.6_EN_July%202026.pdf?hsLang=en)). So: **Ari is a 3-dof arm with a 1-dof gripper.**

### Worked example: Grübler's formula

When a mechanism has loops, counting joints is not enough. The general tool is **Grübler's formula** (Lynch & Park, Proposition 2.2, Eq. 2.4):

**dof = m (N − 1 − J) + Σ fᵢ**

- **m** is the dof of one free body: 3 for a mechanism that moves in a plane, 6 in space.
- **N** is the number of links, "where ground is also regarded as a link" (p. 17).
- **J** is the number of joints, and **fᵢ** the freedoms joint *i* allows (from the table above).

The idea: start with every moving link free (m each), then let each joint take away what it removes.

**Ari, in space.** Links: the table (ground), the base turntable, the upper arm and the forearm, so N = 4. Joints: three revolute, J = 3, each with fᵢ = 1. Then

dof = 6 × (4 − 1 − 3) + (1 + 1 + 1) = 6 × 0 + 3 = **3**.

The formula agrees with counting the servos, as it must for an open chain.

**A four-bar linkage, in a plane.** Four links (one of them the ground) joined in a loop by four hinges: m = 3, N = 4, J = 4. Then

dof = 3 × (4 − 1 − 4) + 4 = −3 + 4 = **1**.

Four hinges, yet only one degree of freedom: turn one link and every other link's position is fixed. This is Example 2.3 in Lynch and Park. The loop closes off freedoms that a chain would have, which is why one motor can drive a whole linkage. (See [four-bar linkage](/atlas/concept/4-bar-linkage).)

One warning from the book: the formula "holds in 'generic' cases, but it fails under certain configurations", when "the joint constraints are not independent" (p. 18). A parallelogram is the classic case, so for linkages, check the answer by moving a cardboard model.

## Three numbers in, which three out?

Ari's pose is three joint angles: base θ₁, shoulder θ₂, elbow θ₃. The set of all the poses the joints allow is its **configuration space**: here, a box of three angles, each limited by its servo's 180° of travel.

The hand, though, is a rigid body in space: its pose needs **six** numbers (three for position, three for which way it points). With three joints, **Ari can choose only three of the six. The other three follow from them.** Here is how Ari's three choices and the three that follow work out:

- **Direction around the base:** set by the base alone. The arm always works in one vertical plane through the base axis, so this also fixes which way the hand points: always straight out from the base. So the hand's left–right aim (yaw) is *not* free.
- **Distance out and height:** set by the shoulder and the elbow together. Two joints, two numbers.
- **Tilt (pitch):** *not free*. The forearm's tilt is the shoulder angle (measured from level) plus the elbow angle (measured from the upper arm), so once distance and height are chosen, the tilt is decided for you.
- **Roll** (twisting about the forearm): always zero. No joint can do it.

That is why lesson 1 had to choose Ari's link lengths and shoulder height so carefully: Ari has no joint left over to level the hand.

### Worked example: where can Ari grip with a level hand?

From [lesson 1](/courses/robot-arms-build-ari/01-the-arm-box-and-the-plan): upper arm L1 = 10 cm, forearm with gripper L2 = 12 cm, shoulder 12 cm above the table, grip height 4 cm (halfway up the cup), so the grip point is **8 cm below the shoulder**.

For the hand to be level, the forearm must lie flat, so the elbow sits 12 cm behind the grip point, at the same height: 8 cm below the shoulder. The upper arm is 10 cm long, so the elbow must also be exactly 10 cm from the shoulder. If the grip point is **r** cm out from the shoulder, the elbow is r − 12 cm out and 8 cm down, and Pythagoras says

(r − 12)² + 8² = 10²  →  (r − 12)² = 36  →  r − 12 = ±6.

So **r = 18 cm** (elbow out in front, upper arm about 53° below level) or **r = 6 cm** (elbow 6 cm *behind* the shoulder, the forearm reaching forward past the base: cramped, and likely to hit it).

At the cup's height, Ari can hold a level grip **at one usable distance only: 18 cm**, on a circle around the base. That is exactly where lesson 1 put the pick and place spots. Move the cup to 15 cm and Ari can still touch it, but only with the hand tilted.

The cure is one more joint. A **wrist servo** that tilts the gripper would make the tilt a free number of its own: 4 dof, and a level grip over a whole band of distances instead of one circle. Real arms that must hold any object at any angle use six joints, one per number of the hand's pose, as the UR5e does.

## Task space, workspace and spare joints

Two terms Lynch and Park define in §2.5 (p. 32), and lesson 6 uses:

- "The **task space** is a space in which the robot's task can be naturally expressed." For Ari's job, that is the cup's position, plus "keep the hand level".
- "The **workspace** is a specification of the configurations that the end-effector of the robot can reach." Lesson 1 found its outer bounds: nothing closer than 2 cm or farther than 22 cm from the shoulder, within the base's half-turn. The servos' 180° limits and the table cut it down further (lesson 7). See [workspace](/atlas/concept/workspace).

Count the task's numbers before you build. Ari's cup job needs **four**: the cup's x, y and z, and a level hand. (A round cup does not care which way round you grip it, so no more.) Ari has **three** joints. One short, so the job works only at specially chosen spots, which is the 18 cm circle above.

The opposite case also exists. Franka's arm has **7** joints for a 6-number hand pose ([Franka Robotics](https://franka.de/hubfs/Datasheet%20Franka%20Research%203_R02212_2.6_EN_July%202026.pdf?hsLang=en)). Lynch and Park call such a robot "kinematically redundant, meaning that it has more joints than the dimension of the task space" (ch. 1, p. 6), and note that for an open chain with seven joints, the six-number pose of its hand "does not fully specify the robot's configuration" (§2.5, p. 33). In plain words: **the hand can stay still while the elbow swings**, the way you can keep your hand on a door handle and still move your elbow. That spare freedom lets the arm reach round an obstacle or keep away from its joint limits. See [redundant manipulator](/atlas/concept/redundant-manipulator).

| Arm | Joints (dof) | Hand pose needs | Result |
|---|---|---|---|
| Ari | 3 | position + level = 4 for the cup job | one dof short for the job: works only at chosen spots |
| UR5e | 6 | 6 | any position and angle away from the edge of its reach, within joint limits |
| Franka Research 3 | 7 | 6 | one spare: the elbow can move while the hand stays still |

## Program: one joint at a time

The quickest way to *see* three degrees of freedom is to move each joint alone and watch what the hand does. Wire the three FS5115Ms to Uno pins 3 (base), 5 (shoulder, as in lesson 2) and 6 (elbow), with servo power from Ari's 4.8 V pack and the pack's − joined to the Uno's GND. Pins 9 and 10 stay free, for the reason lesson 2 gave. Start with the arm near its home pose, hands clear.

```cpp
// Ari: move each joint on its own, so you can see each degree of freedom
#include <Servo.h>

const int BASE_PIN = 3, SHOULDER_PIN = 5, ELBOW_PIN = 6;
const int STEP_MS = 20;            // one degree per 20 ms, as in lesson 2

Servo base, shoulder, elbow;
int baseAngle = 90, shoulderAngle = 90, elbowAngle = 90;   // home: all at neutral

void moveSlowly(Servo &s, int &current, int target) {
  target = constrain(target, 0, 180);
  while (current != target) {
    current += (target > current) ? 1 : -1;
    s.write(current);
    delay(STEP_MS);
  }
}

// Swing one joint 30 degrees each way and back, while the others hold still
void wiggle(const char *name, Servo &s, int &angle) {
  Serial.print("Moving "); Serial.println(name);
  int home = angle;
  moveSlowly(s, angle, home - 30);
  moveSlowly(s, angle, home + 30);
  moveSlowly(s, angle, home);
  delay(1000);
}

void setup() {
  Serial.begin(9600);
  base.attach(BASE_PIN, 500, 2500);          // FS5115M range, from lesson 2
  shoulder.attach(SHOULDER_PIN, 500, 2500);
  elbow.attach(ELBOW_PIN, 500, 2500);
  base.write(baseAngle);
  shoulder.write(shoulderAngle);
  elbow.write(elbowAngle);
  delay(1500);
}

void loop() {
  wiggle("base: hand swings left and right on a circle", base, baseAngle);
  wiggle("shoulder: whole arm rises and falls", shoulder, shoulderAngle);
  wiggle("elbow: forearm bends, hand tilts as it moves", elbow, elbowAngle);
}
```

Open the Serial Monitor at 9600 baud and watch the hand during each wiggle. The base moves it on a **horizontal circle**; the shoulder on a **big arc**, the elbow on a **smaller arc**, and with both the hand **tilts** as it goes, because Ari has no wrist to keep it level. Three joints, three independent motions. Any pose Ari can reach is some mix of these three.

"Home" here is simply all servos at 90°, the middle of their travel. Where that leaves the arm depends on how you fitted the horns: lesson 7 fixes a proper home pose by calibration. If a wiggle drives a link into the table or the base, stop and shrink the 30° swing.

## When it goes wrong

- **One joint drags another along.** A loose horn screw or a flexing bracket: the joints are no longer independent, and the count of real freedoms is not what you designed. Tighten the screws and stiffen the bracket.
- **The elbow moves the whole arm.** The shoulder servo is too weak to hold, or is not getting pulses. Check its wiring and its share of the power pack.
- **The gripper cannot face the cup.** Not a bug: with 3 dof, the hand's tilt is decided by where it is. Move the cup to the 18 cm circle, or plan a wrist servo.
- **A joint stops short of 30°.** It is hitting a bracket or its end stop and will hum. Reduce the swing; lesson 7 measures each joint's safe limits.

## Going further

- **Grübler on paper.** Try the five-bar linkage (5 links including ground, 5 hinges, in a plane): 3 × (5 − 1 − 5) + 5 = 2. Two dof: you need two motors to fix its pose (Lynch & Park, p. 20).
- **Freedoms you do not get to choose.** Pip on the floor has 3 dof (x, y, heading), but its two wheels can only push it forward or turn it: it cannot slide sideways on the spot, yet by driving and turning it can still reach any x, y and heading, as a car does when it parks. Lesson 9 puts Ari on Pip; see [differential drive](/atlas/concept/differential-drive).
- **Joint limits shape the space.** A revolute joint that could spin forever has the angles of a circle; a servo limited to 180° does not. Ari's configuration space is a box of three angle ranges. Franka lists a limit for every joint: its fourth joint runs only from −176° to −7° (Franka datasheet).
- **Singular poses.** At some poses a joint's motion stops moving the hand in a new direction (Ari's arm held perfectly straight is one: neither shoulder nor elbow can push the hand further out). At them the hand loses a direction it can move in; near them, a small hand motion needs a large, fast joint motion. See [singularity](/atlas/concept/singularity).
- **More joints, more work.** Every extra joint adds a motor, weight to lift (lesson 1's torque sums) and another angle to calibrate (lesson 7). Add a joint only when the task needs a number your arm cannot set.

## Try it

- **Count your own arm.** Lynch and Park set this as an exercise: find the dof of "your arm, from your torso to your palm" (Exercise 2.2). Use the joint table: what kind of joint is your shoulder? Your elbow? Your wrist? Then hold a cup still on the table and see how much your elbow can still move.
- **Feel the missing wrist.** Run the sketch, then put a cup at 15 cm instead of 18 and try to find, on paper or in the IK visualizer (don't force the servos by hand: back-driving can damage them), a pose of Ari that grips it with a level hand. There is none.
- **On screen.** Drag the target in the [inverse kinematics visualizer](/visualizer/ik) and watch two joints share the work of reaching one point.
- **Watch it.** The Quick Lessons on [degrees of freedom](/shorts/degrees-of-freedom), [robot hand degrees of freedom](/shorts/robot-hand-degrees-of-freedom) and [inverse kinematics](/shorts/inverse-kinematics).
- **Read more in the Atlas:** [degrees of freedom](/atlas/concept/degrees-of-freedom), [joint](/atlas/concept/joint), [link](/atlas/concept/link-robot), [kinematics](/atlas/concept/kinematics), [forward kinematics](/atlas/concept/forward-kinematics) and [end effector](/atlas/concept/end-effector).

## What's next

Ari can now move every joint, but each move is a lurch that would slosh a cup. In [Smooth Motion](/courses/robot-arms-build-ari/04-smooth-motion) you shape each move so it starts gently and stops gently.

## Sources

1. K. M. Lynch and F. C. Park, [*Modern Robotics: Mechanics, Planning, and Control*](https://hades.mech.northwestern.edu/images/2/25/MR-v2.pdf), Cambridge University Press, 2017 (preprint of the updated first edition, Dec 2019): ch. 1 p. 3 (open chains) and p. 6 (kinematic redundancy); ch. 2 Definition 2.1 and pp. 11, 15 (dof of rigid bodies), Table 2.1 and §2.2.1 (joints), Proposition 2.2 and Examples 2.3–2.4 (Grübler's formula, four-bar, serial chains), p. 18 (when it fails), p. 20 (five-bar), §2.5 pp. 32–33 (task space, workspace, seven joints), Exercise 2.2.
2. Universal Robots, [UR5e technical specifications](https://www.universal-robots.com/manuals/EN/HTML/SW5_21/Content/prod-usr-man/complianceUR5e/H_g5_sections/appendix_g5/tech_spec_sheet.htm) (6 rotating joints).
3. Franka Robotics, [Franka Research 3 datasheet](https://franka.de/hubfs/Datasheet%20Franka%20Research%203_R02212_2.6_EN_July%202026.pdf?hsLang=en), release 2.6, July 2026 (7 degrees of freedom; joint position limits).
4. FEETECH, [FS5115M product specification](https://www.pololu.com/file/0J1270/FS5115M-specs.pdf) (180° travel over the pulse range), as used in [lesson 2](/courses/robot-arms-build-ari/02-inside-a-servo).
