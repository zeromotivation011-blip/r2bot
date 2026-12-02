---
updated: 2026-12-02
reviewed: 2026-12-02
---

## The idea in one sentence

Ari's shoulder, elbow and hand form a **triangle**: the two sides you built (the upper arm and the forearm) and a third side from the shoulder to the target. The **law of cosines** turns those three lengths into the two joint angles that put the hand on the target. This is **inverse kinematics**, and it usually gives two answers, elbow down or elbow up, or none at all when the target is out of reach.

## Two questions about every arm

Robotics asks two questions about an arm, and they run in opposite directions:

- **Forward kinematics:** *the joints are at these angles, so where is the hand?* There is always exactly one answer. See [forward kinematics](/atlas/concept/forward-kinematics).
- **Inverse kinematics:** *I want the hand here, so what should the angles be?* This is the question a pick-and-place job asks, and it may have two answers, one or none. See [inverse kinematics](/atlas/concept/inverse-kinematics).

*Modern Robotics* opens its inverse kinematics chapter with the arm Ari has: "the two-link planar open chain", two links joined by two hinges that move in one plane ([Lynch & Park](https://hades.mech.northwestern.edu/images/2/25/MR-v2.pdf), ch. 6, p. 217). [Lesson 3](/courses/robot-arms-build-ari/03-joints-and-degrees-of-freedom) showed that Ari's base swings that plane around, and the shoulder and elbow move the hand inside it. So this lesson works in the plane first and adds the base at the end.

Ari's numbers, from [lesson 1](/courses/robot-arms-build-ari/01-the-arm-box-and-the-plan):

- Upper arm, shoulder axis to elbow axis: **L1 = 10 cm**.
- Forearm with gripper, elbow axis to the middle of the grip: **L2 = 12 cm**.
- The shoulder axis is 12 cm above the table. The cup is gripped 4 cm up, so the grip point is **8 cm below the shoulder**.

## Angles and directions

Pick one convention and keep it. This lesson uses the one in the book:

- **x** is the distance straight out from the shoulder, along the table. **y** is the height above the shoulder, so a point below the shoulder has a negative y.
- **θ1 (shoulder)** is the upper arm's angle measured up from level. Level is 0°, pointing up is +90° and pointing down at 53° is −53°.
- **θ2 (elbow)** is the forearm's angle measured from the line of the upper arm, not from level. A straight arm is 0°. Positive bends the forearm upward (anticlockwise, seen with the arm reaching to your right).

(Lesson 3 numbered the base θ₁. Here, as in the book, θ1 and θ2 are the shoulder and the elbow, and the base gets its own name.)

The forearm's angle to level is then **θ1 + θ2**. Lesson 3 used this sum to show that the hand's tilt is not free.

## Forward kinematics: where is the hand?

Walk along the arm. The elbow sits L1 along the upper arm's direction. The hand sits a further L2 along the forearm's direction:

**x = L1 cos θ1 + L2 cos(θ1 + θ2)**
**y = L1 sin θ1 + L2 sin(θ1 + θ2)**

This is equation 6.1 in Lynch and Park (p. 217). Each line is one step of the walk: cosine for the distance out, sine for the height.

### Worked example: three poses

| θ1 | θ2 | x = 10 cos θ1 + 12 cos(θ1 + θ2) | y = 10 sin θ1 + 12 sin(θ1 + θ2) | What it looks like |
|---|---|---|---|---|
| 0° | 0° | 10 + 12 = **22 cm** | **0** | Arm straight and level: as far out as Ari can reach |
| 0° | 90° | 10 + 0 = **10 cm** | 0 + 12 = **12 cm** | Upper arm level, forearm pointing straight up |
| −30° | 60° | 8.66 + 10.39 ≈ **19.1 cm** | −5 + 6 = **1 cm** | Upper arm down 30°, forearm up 30° from level |

The forward problem is just a calculation. Plug in the angles and the hand's position comes out.

## Inverse kinematics: a triangle

Now turn it round. The grip point is 18 cm out and 8 cm down: **(x, y) = (18, −8)**. What should θ1 and θ2 be?

Draw a line from the shoulder to the target. Its length is

**d = √(x² + y²)**

which for the cup is √(324 + 64) = √388 ≈ **19.70 cm**, the same reach check as lesson 1. Shoulder, elbow and hand now form a triangle with sides **L1, L2 and d**, and you know all three. A triangle whose three sides you know has fixed angles, so the joint angles are fixed too.

The tool for this is the **law of cosines**. In the book's words: "c² = a² + b² − 2ab cos C, where a, b, and c are the lengths of the three sides of a triangle and C is the interior angle of the triangle opposite the side of length c" (p. 218). It is Pythagoras for triangles without a right angle: when C = 90°, cos C = 0 and the last term vanishes.

The book names three angles (Figure 6.1, p. 218):

- **β**, the triangle's inside angle at the **elbow**, opposite side d:
  **cos β = (L1² + L2² − d²) ÷ (2 L1 L2)**
- **α**, the inside angle at the **shoulder**, between the upper arm and the line to the target, opposite side L2:
  **cos α = (d² + L1² − L2²) ÷ (2 L1 d)**
- **γ**, the direction of the line to the target, measured from level: **γ = atan2(y, x)**.

The **atan2** function deserves a sentence. Plain tan⁻¹(y ÷ x) cannot tell (1, 1) from (−1, −1), because both give y ÷ x = 1. atan2(y, x) looks at the signs of y and x separately and returns the true direction anywhere round the circle, which is why it is sometimes called "the four-quadrant arctangent" (p. 217).

Then the two joint angles are (p. 218–219):

| Solution | Shoulder θ1 | Elbow θ2 |
|---|---|---|
| One way | γ − α | 180° − β |
| The other way | γ + α | β − 180° |

Two answers, mirror images across the line to the target: the elbow can sit on either side of it. The book notes that these "are sometimes called 'lefty' and 'righty' solutions, or 'elbow-up' and 'elbow-down' solutions" (p. 217). Your own arm does the same. Put a fingertip on the table and you can hold the elbow low or lift it high without the fingertip moving.

### Worked example: the cup at (18, −8)

Use L1 = 10, L2 = 12 and d² = 388:

1. **Elbow angle β.** cos β = (100 + 144 − 388) ÷ (2 × 10 × 12) = −144 ÷ 240 = **−0.6**, so β ≈ **126.87°**.
2. **Shoulder angle α.** cos α = (388 + 100 − 144) ÷ (2 × 10 × 19.70) = 344 ÷ 393.96 ≈ **0.873**, so α ≈ **29.17°**.
3. **Direction γ.** atan2(−8, 18) ≈ **−23.96°**: the cup is about 24° below the shoulder's level.

| | θ1 | θ2 | Forearm angle θ1 + θ2 | Elbow position |
|---|---|---|---|---|
| **Elbow down** | −23.96 − 29.17 ≈ **−53.13°** | 180 − 126.87 ≈ **+53.13°** | **0°: level** | 6.0 cm out, 8.0 cm down |
| **Elbow up** | −23.96 + 29.17 ≈ **+5.21°** | 126.87 − 180 ≈ **−53.13°** | **−47.9°: pointing down** | 9.96 cm out, 0.9 cm up |

**Check by going forward.** Put the elbow-down angles back into the forward formulas: x = 10 cos(−53.13°) + 12 cos(0°) = 6.0 + 12 = 18.0, and y = 10 sin(−53.13°) + 12 sin(0°) = −8.0 + 0 = −8.0. The hand lands on the cup. Always do this check, in code too. It catches a wrong sign faster than anything else.

Both answers put the hand on the grip point, but only one is useful. **Elbow down** gives a level forearm and a side grip. It is the 6-8-10 triangle lesson 1 designed in, with the upper arm about 53° below level. **Elbow up** reaches the same point with the gripper pointing 48° down into the cup. Ari has no wrist to fix that ([lesson 3](/courses/robot-arms-build-ari/03-joints-and-degrees-of-freedom)), so its code always asks for elbow down.

## How far can Ari reach?

The triangle tells you where the arm can and cannot go. A triangle exists only if no side is longer than the other two added together. So d can be at most L1 + L2 = **22 cm** (the arm straight) and at least L2 − L1 = **2 cm** (folded back on itself). Lynch and Park put it this way: "the set of reachable points, or the workspace, is an annulus", a flat ring, "of inner radius L1 − L2 and outer radius L1 + L2" (p. 217). They assume L1 is the longer link. Ari's forearm is longer, so swap them: the inner radius is 12 − 10 = 2 cm. See [workspace](/atlas/concept/workspace).

The book then counts the answers: "there will be either zero, one, or two solutions depending on whether (x, y) lies in the exterior, boundary, or interior of this annulus" (p. 217).

- **Outside the ring** (d > 22 cm or d < 2 cm): no answer. In the formula, the number you pass to cos⁻¹ falls outside −1 to +1, and no angle has that cosine.
- **On the edge** (d = 22 cm or 2 cm exactly): one answer, the arm dead straight or folded flat, because elbow up and elbow down are the same pose.
- **Inside**: two answers, as for the cup.

**Servo travel shrinks the ring further.** Each hobby servo turns through about 180° ([lesson 2](/courses/robot-arms-build-ari/02-inside-a-servo)), not a full circle. Suppose the elbow horn is fitted so that 90° on the servo is a straight arm. Then θ2 can only run from −90° to +90°. With θ2 = 90°, the forearm is at right angles to the upper arm, and d = √(10² + 12²) = √244 ≈ **15.6 cm**. So with this mounting, the elbow-down arm **cannot reach anything closer than 15.6 cm** from the shoulder. The cup at 19.7 cm is fine. A target 15 cm from the shoulder would need θ2 ≈ 94.5°, beyond the servo's end stop. Where you fit the horn decides which part of the ring you can use. Lesson 7 measures the real limits, along with the table and the base, which also block poses.

## Near the edge: why a straight arm is a trap

Being able to reach a point is one thing. Reaching it gently is another. Watch the elbow angle the formula asks for as the target moves out:

| Distance d | Elbow θ2 needed |
|---|---|
| 19.7 cm (the cup) | 53.1° |
| 21 cm | 34.8° |
| 21.5 cm | 24.6° |
| 21.9 cm | 11.0° |
| 21.99 cm | 3.5° |
| 22 cm | 0° |

The **last centimetre** of reach costs about **35° of elbow**, and the last millimetre about 11°. Near full stretch, a tiny move of the hand outward needs a huge move of the joints. At full stretch, no move of the joints can push the hand any further out.

That spot has a name. Lynch and Park work out the 2R arm's **Jacobian**, the table that turns joint speeds into hand speed, and find that "if θ2 is 0° or 180° then, regardless of the value of θ1", its two columns line up "and the Jacobian J(θ) becomes a singular matrix. Such configurations are therefore called singularities; they are characterized by a situation where the robot tip is unable to generate velocities in certain directions" (ch. 5, p. 170). See [singularity](/atlas/concept/singularity) and [Jacobian](/atlas/concept/jacobian).

One number captures it. For a 2R arm, the Jacobian's determinant works out to **L1 × L2 × sin θ2**. It is 120 × sin 53.13° ≈ **96 cm²** at the cup, 22.9 cm² at θ2 = 11° and **0** with the arm straight. The closer it gets to zero, the more joint motion each centimetre of hand motion costs. Real arm makers keep their working area away from the edge for this reason. So keep Ari's targets comfortably inside 22 cm. The cup's 2.3 cm margin from lesson 1 is about the minimum.

## Adding the base: reaching in three dimensions

Ari's targets are points on a table, not in a plane. Look down on the arm from above, with the base at the origin, **X** pointing forward and **Y** to the left. The cup is at (X, Y), and the base must face it:

**base angle = atan2(Y, X)**

**r = √(X² + Y²)**, the distance out from the base axis

Then solve the plane problem with **x = r** and **y = grip height − shoulder height**. Ari's shoulder sits directly above the base axis, so no offset is needed. On an arm whose shoulder is offset sideways from the base axis, this step needs one more triangle.

### Worked example: a cup that was moved

Someone moves the cup to 12 cm forward and 13 cm to the left: (X, Y) = (12, 13).

1. **Base:** atan2(13, 12) ≈ **47.3°** to the left.
2. **Distance out:** r = √(144 + 169) = √313 ≈ **17.69 cm**. Height: y = 4 − 12 = **−8 cm**.
3. **Plane problem**, elbow down: d = √(313 + 64) = √377 ≈ 19.42 cm, inside the ring. The formulas give **θ1 ≈ −55.3°** and **θ2 ≈ +56.3°**.
4. **Forearm angle:** −55.29 + 56.35 ≈ **+1.1°**, so the gripper now tilts slightly up.

Ari reaches the moved cup, but with the hand **1° off level**: the price, from lesson 3, of having three joints for a four-number job. For a 6 cm cup that is harmless. At 15 cm out, it would not be.

## From geometry angles to servo degrees

The formulas give angles measured from **level** and from **straight**. The servos understand **0 to 180 degrees of horn travel**. Two numbers per joint link them:

**servo degrees = zero + direction × joint angle**

- **zero** is the servo reading at which the joint angle is 0°: the reading that makes the upper arm level, and the reading that makes the forearm straight.
- **direction** is +1 or −1, depending on which way round the servo is mounted.

For now, find each zero by eye. Command the shoulder until the upper arm looks level against a set square, and note the reading. Then do the same for a straight elbow. Lesson 7 replaces these eyeball numbers with measured ones. Until then, expect the hand to miss by a few millimetres.

## The sketch: type a target, watch the arm solve it

Wiring as in lesson 4: base on pin 3, shoulder on 5, elbow on 6, servo power from Ari's pack, grounds joined. The sketch reads a target in centimetres from the Serial Monitor, solves for elbow down, checks every limit, prints its working and only then moves.

```cpp
// Ari lesson 6: inverse kinematics for base + 2-link arm (elbow down).
#include <Servo.h>
#include <math.h>

const float L1 = 10.0, L2 = 12.0;       // cm, joint to joint (lesson 1)
const float SHOULDER_H = 12.0;          // cm, shoulder axis above the table
// Servo reading at joint angle 0, and which way the servo turns.
// Eyeball values for now: lesson 7 measures them.
const float BASE_ZERO = 90,  BASE_DIR = 1;      // 0 deg = straight ahead
const float SH_ZERO   = 90,  SH_DIR   = 1;      // 0 deg = upper arm level
const float EL_ZERO   = 90,  EL_DIR   = 1;      // 0 deg = arm straight

Servo baseS, shoulderS, elbowS;

float deg(float rad) { return rad * 180.0 / M_PI; }

// Solve the plane problem. Returns false if (x, y) is out of reach.
bool solve2R(float x, float y, float &t1, float &t2) {
  float d2 = x * x + y * y;
  float d = sqrt(d2);
  if (d > L1 + L2 || d < fabs(L2 - L1)) return false;
  float cb = (L1 * L1 + L2 * L2 - d2) / (2 * L1 * L2);
  float ca = (d2 + L1 * L1 - L2 * L2) / (2 * L1 * d);
  cb = constrain(cb, -1.0, 1.0);        // rounding can push 1.0 to 1.0000001
  ca = constrain(ca, -1.0, 1.0);
  float beta = acos(cb), alpha = acos(ca), gamma = atan2(y, x);
  t1 = deg(gamma - alpha);              // elbow down
  t2 = deg(M_PI - beta);
  return true;
}

void setup() {
  Serial.begin(9600);
  baseS.attach(3, 500, 2500);
  shoulderS.attach(5, 500, 2500);
  elbowS.attach(6, 500, 2500);
  Serial.println("Type X Y Z in cm (forward, left, height above table)");
}

void loop() {
  if (Serial.available() == 0) return;
  float X = Serial.parseFloat(), Y = Serial.parseFloat(), Z = Serial.parseFloat();
  while (Serial.available()) Serial.read();   // drop the line ending

  float base = deg(atan2(Y, X));
  float r = sqrt(X * X + Y * Y);
  float t1, t2;
  if (!solve2R(r, Z - SHOULDER_H, t1, t2)) {
    Serial.println("Out of reach: no solution.");
    return;
  }
  // Check by going forward: the hand must land on the target.
  float a1 = t1 * M_PI / 180, a12 = (t1 + t2) * M_PI / 180;
  float fx = L1 * cos(a1) + L2 * cos(a12);
  float fy = L1 * sin(a1) + L2 * sin(a12);

  float sBase = BASE_ZERO + BASE_DIR * base;
  float sSh   = SH_ZERO + SH_DIR * t1;
  float sEl   = EL_ZERO + EL_DIR * t2;
  Serial.print("base "); Serial.print(base);
  Serial.print("  shoulder "); Serial.print(t1);
  Serial.print("  elbow "); Serial.print(t2);
  Serial.print("  hand tilt "); Serial.println(t1 + t2);
  Serial.print("check: r "); Serial.print(fx);
  Serial.print(" cm, height "); Serial.print(fy + SHOULDER_H); Serial.println(" cm");

  if (sBase < 0 || sBase > 180 || sSh < 0 || sSh > 180 || sEl < 0 || sEl > 180) {
    Serial.println("Reachable, but past a servo's travel: not moving.");
    return;
  }
  baseS.write(round(sBase));
  shoulderS.write(round(sSh));
  elbowS.write(round(sEl));
}
```

Five things to notice:

1. **Every limit is checked before anything moves:** the reach ring first, then each servo's 0–180° travel. The two failures print different messages, because the fixes differ.
2. **`constrain` before `acos`.** The AVR maths library says `acos` returns a value "in the range [0, π] radians or NaN", and for its single-precision twin `acosf`, "A domain error occurs for arguments not in the range [−1, +1]" ([avr-libc math.h](https://github.com/avrdudes/avr-libc/blob/main/include/math.h)). At full stretch, rounding can make cb come out as −1.0000001 instead of −1, and the result would be NaN, not a number. The clamp stops that.
3. **`atan2`, not `atan`,** for both the base and γ. avr-libc's atan2 uses "the signs of both arguments to determine the quadrant", so a cup to the left and a cup to the right get different base angles.
4. **The forward check is printed every time.** If "check" does not show your target, a sign or a zero is wrong. Fix it before trusting the arm.
5. **`write()` jumps at full servo speed.** That is fine for testing at the desk with the arm empty. For the real job, feed these targets into lesson 4's `millis()` moves, so the arm moves smoothly and the stop button keeps working.

### Using it

1. Open the Serial Monitor at 9600 baud, line ending "Newline". Support the arm by hand at first. Always type all three numbers: a missing one is read as 0.
2. Type `18 0 4`. Expect a base angle of 0, a shoulder angle of about −53.1, an elbow angle of about 53.1, a tilt of about 0 (it may print -0.00), and a check of 18 cm and 4 cm.
3. Type `12 13 4`. Expect a base angle of about 47.3, a shoulder angle of −55.3, an elbow angle of 56.3 and a tilt of 1.1.
4. Type `25 0 4`. Expect "Out of reach".
5. Put a coin at a target and type its position. Measure how far the gripper's centre lands from it. That miss is what lesson 7 removes.

## When it goes wrong

- **The arm bends the wrong way.** One joint's `DIR` is the wrong sign. Test each joint alone with a +10° command and see which way it turns.
- **The hand lands in the right direction but too high or too low.** A zero is off, usually the shoulder's. A 3° error at the shoulder moves the hand about 22 × sin 3° ≈ 1.2 cm at full stretch. Small angle errors grow with reach, which is why lesson 7 exists.
- **"Out of reach" for a point you can measure is inside 22 cm.** Measure X and Y from the **base axis** (straight under the shoulder), not the table's edge or the base's front, and type Z as the grip point's height above the table (4 for the cup), not the cup's top.
- **"Past a servo's travel" near the base.** That is the 15.6 cm limit from above: at cup height, anything closer than about 13.4 cm out from the base. Move the target out, or refit the elbow horn so that its range covers more bend.
- **The arm shudders or swings wildly near full stretch.** That is the singularity. Keep targets inside about 20 cm.
- **The numbers print "nan".** Something reached `acos` outside −1 to +1, or `sqrt` got a negative number. Check that the clamps are still in place.

## Going further

- **More joints, more answers.** Give Ari a wrist and the plane problem has three angles for two numbers. Lynch and Park note that "three-link planar open chains have an infinite number of solutions for points (x, y) lying in the interior of the workspace", which makes such a chain "kinematically redundant" (p. 219). The spare joint is what levels the hand over a whole band of distances. See [redundancy](/atlas/concept/redundancy).
- **When there is no neat triangle.** Six-joint arms like the UR5e have closed-form solutions for special layouts (the book derives the PUMA and Stanford arms in §6.1). General arms are solved **numerically**: guess, check the miss, correct and repeat, with the Newton–Raphson method of §6.2. Its catch, in the book's words: "the initial guess θ0 should be sufficiently close to a solution" (p. 229). The fix is to start from a known home pose and let each new answer be the guess for the next small move. The book's Example 6.1 runs this on a 2R arm like Ari's.
- **The same geometry on bigger arms.** Universal Robots gives the UR5e's reach as 850 mm ([Universal Robots](https://www.universal-robots.com/manuals/EN/HTML/SW5_21/Content/prod-usr-man/complianceUR5e/H_g5_sections/appendix_g5/tech_spec_sheet.htm)): the outer edge of its ring, where, as on Ari, the arm is straight and singular.
- **A standard way to describe any arm.** For chains longer than two links, engineers write each joint's geometry in one table, with [Denavit–Hartenberg](/atlas/concept/denavit-hartenberg) parameters, and the forward walk becomes a product of matrices.

## Check yourself

- What is the difference between forward and inverse kinematics, and which one does a pick-and-place job need?
- Why does a point inside Ari's reach usually have two solutions? Which one does Ari use, and why?
- Ari's links are 10 cm and 12 cm long. What are the nearest and farthest points the hand can reach, and what does the servo's 180° do to the nearest one?
- Why is it a bad idea to work with the arm almost straight?

## Try it

- **On paper.** Solve the cup at (20, −8) by hand, then check your answer with the forward formulas. (You should get θ1 ≈ −34.7°, θ2 ≈ +23.6° and a hand tilted about 11° downward.)
- **On screen.** Drag the target in the [inverse kinematics visualizer](/visualizer/ik). Pull it to the edge of the reach and watch the elbow snap straight.
- **Watch it.** The Quick Lessons [Inverse Kinematics](/shorts/inverse-kinematics) and [Degrees of Freedom](/shorts/degrees-of-freedom).
- **Read more in the Atlas:** [kinematics](/atlas/concept/kinematics), [configuration space](/atlas/concept/configuration-space) and [singularity analysis](/atlas/concept/singularity-analysis).

## What's next

Ari's code now knows where the cup is, but the arm misses by a few millimetres, because the zeros were set by eye and no part is perfect. In [Calibration](/courses/robot-arms-build-ari/07-calibration), you measure those errors and correct them, so the arm goes where the maths says it should.

## Sources

1. K. M. Lynch and F. C. Park, [*Modern Robotics: Mechanics, Planning, and Control*](https://hades.mech.northwestern.edu/images/2/25/MR-v2.pdf), Cambridge University Press, 2017 (preprint of the updated first edition, Dec 2019): ch. 5, p. 170 (2R Jacobian, eq. 5.1; singularities at θ2 = 0° or 180°); ch. 6, pp. 217–219 (eq. 6.1 forward kinematics, annulus workspace, zero/one/two solutions, lefty/righty and elbow-up/elbow-down, atan2, law of cosines, Figure 6.1 solution, three-link redundancy); §6.2, p. 229 (Newton–Raphson initial guess, Example 6.1).
2. AVR-LibC, [math.h](https://github.com/avrdudes/avr-libc/blob/main/include/math.h) documentation comments for `acos`/`acosf` (range [0, π], domain [−1, +1]) and `atan2` (quadrant from both signs).
3. Universal Robots, [UR5e technical specifications](https://www.universal-robots.com/manuals/EN/HTML/SW5_21/Content/prod-usr-man/complianceUR5e/H_g5_sections/appendix_g5/tech_spec_sheet.htm) (reach 850 mm).
