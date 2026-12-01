---
updated: 2026-12-01
reviewed: 2026-12-01
---

## The idea in one sentence

A smooth move is **planned in time**: instead of jumping to the target, the code works out, every 20 ms, where each joint should be *right now*, following a curve that **starts at zero speed, speeds up gently, slows down gently and stops at zero speed**, and every joint follows the same curve so they all **start and finish together**.

## Why snapping is a problem

Tell a servo `write(135)` while it sits at 45°, and it goes as fast as it can. For Ari's FS5115M that is 0.25 seconds per 60° at 4.8 V with no load ([FEETECH](https://www.pololu.com/file/0J1270/FS5115M-specs.pdf)), about 240° a second. The servo's own loop ([lesson 2](/courses/robot-arms-build-ari/02-inside-a-servo)) only knows "the error is big, push hard", so the arm lurches off, then stops with a jolt at the end. A cup in the gripper slides or slops; the arm wobbles on its brackets; the motor draws a burst of current, which can sag the supply (and reset the board if the servos share its power).

Lesson 2's fix was to step one degree every 20 ms. That is better: the arm moves at a steady 50° a second. But look at the start and the end of that move. The speed goes from **0 to 50° a second at once**, and from 50° a second **back to 0 at once**. A sudden change of speed is a huge acceleration, so the jolt is smaller but still there. This lesson removes it.

## Path and timing: two separate decisions

Robotics splits every move into two questions. In *Modern Robotics*, Lynch and Park call the robot's position as a function of time "a trajectory", and treat it as "the combination of a path, a purely geometric description of the sequence of configurations" and "a time scaling, which specifies the times when those configurations are reached" ([Lynch & Park](https://hades.mech.northwestern.edu/images/2/25/MR-v2.pdf), ch. 9, p. 327).

**The path: where.** The simplest path for an arm is a **straight line in joint space**: every joint goes from its start angle to its end angle in proportion. With a number **s** that runs from 0 (start) to 1 (end), each joint's angle is

**θ(s) = θ_start + s × (θ_end − θ_start)**

(Lynch & Park, Eq. 9.3). At s = 0.5, every joint is exactly halfway. Because every joint uses the same s, they all start together and arrive together, and the farthest-moving joint simply moves fastest.

One catch, in the book's words: "Straight lines in joint space generally do not yield straight-line motion of the end-effector in task space" (p. 328). Ari's hand will travel along a gentle curve between two poses. For lifting a cup from one spot to another that is fine. Lesson 6 shows how to make the hand go where you want.

**The timing: when.** The **time scaling** s(t) says how fast s goes from 0 to 1. This is where smoothness lives. Write **τ = t ÷ T**, the fraction of the move time T that has passed (from 0 to 1). Four choices:

| Time scaling | s as a function of τ | Speed at start and end | Acceleration at start and end | Peak speed | Peak acceleration |
|---|---|---|---|---|---|
| **Constant speed** (lesson 2) | τ | jumps to full speed | infinite, for an instant | 1 × Δ/T | infinite at the ends |
| **Cubic** | 3τ² − 2τ³ | 0 | jumps to its peak | 1.5 × Δ/T, halfway | 6 × Δ/T², at the very start and end |
| **Quintic** | 10τ³ − 15τ⁴ + 6τ⁵ | 0 | 0 | 1.875 × Δ/T, halfway | ≈ 5.77 × Δ/T², about a fifth of the way in and out |
| **Trapezoidal** | speed ramps up at a steady rate, cruises, ramps down | 0 | jumps to ±a | v (you choose it) | a (you choose it) |

Δ is how far the joint moves (θ_end − θ_start). The cubic's coefficients and its peak values are Lynch and Park's (§9.2.2.1, Eqs. 9.11–9.13): the peak speed comes "at the halfway point of the motion", and the largest accelerations "at t = 0 and t = T". The quintic's form is what you get by also asking for zero acceleration at both ends, as the book proposes; its peak values are the labels of the book's Figure 9.4, and you can check them by differentiating.

### Why the quintic is the gentle one

The cubic starts at zero speed, which already beats lesson 2's steps. But its acceleration **jumps** from nothing to its peak at the instant the move begins. Lynch and Park explain why that matters: the robot "is asked to achieve a discontinuous jump in acceleration at both t = 0 and t = T. This implies an infinite jerk, the derivative of acceleration, which may cause vibration of the robot" (p. 332).

**[Jerk](/atlas/concept/jerk)** is how fast acceleration changes. You feel it in a car: a driver who eases onto the brake is smooth; one who stamps on it throws you forward, even if both stop in the same distance. The quintic fixes the ends too: zero speed **and** zero acceleration at start and end, so "The jerk is finite at all times" (p. 348). The price: "a higher maximum velocity than a cubic time scaling" (p. 332), because it spends longer easing in and out and must hurry more in the middle.

### Worked example: one shoulder move, three ways

Ari's shoulder moves from 45° to 135°, so Δ = 90°, in T = 1.5 s:

| | Peak speed | Peak acceleration | At the ends |
|---|---|---|---|
| Constant speed | 90 ÷ 1.5 = **60°/s** | infinite, for an instant | speed jumps 0 → 60°/s |
| Cubic | 1.5 × 60 = **90°/s** | 6 × 90 ÷ 1.5² = **240°/s²** | acceleration jumps 0 → 240°/s² |
| Quintic | 1.875 × 60 = **112.5°/s** | 5.77 × 90 ÷ 1.5² ≈ **231°/s²** | speed and acceleration both start at 0 |

All three peak speeds are well under the FS5115M's 240°/s with no load, so the servo can keep up. What does 231°/s² feel like at the hand? Convert to radians (231 × π ÷ 180 ≈ 4.0 rad/s²) and multiply by the distance from the shoulder: with the arm stretched to its full 22 cm, about 4.0 × 0.22 ≈ **0.89 m/s²** of speeding-up push. The swing itself adds a sideways (centripetal) pull of about the same size at peak speed, about 0.9 m/s² combined: still under a tenth of the pull of gravity (9.81 m/s²). A gentle push for a 30 g cup, and with the quintic it builds up from zero instead of arriving all at once.

## Trapezoids: what motor controllers use

Lynch and Park note that "Trapezoidal time scalings are quite common in motor control, particularly for the motion of a single joint" (§9.2.2.2, p. 332). The move has three parts: "a constant acceleration phase", "followed by a constant velocity phase", "followed by a constant deceleration phase". Plot speed against time and you get a trapezoid. See [trapezoidal velocity profile](/atlas/concept/trapezoidal-velocity-profile).

You choose a top speed **v** and an acceleration **a**. The time to reach top speed is v ÷ a, and the whole move takes

**T = Δ ÷ v + v ÷ a**

(Lynch and Park, p. 334, give T = (a + v²) ÷ (va) with s running from 0 to 1; measured in degrees it becomes this), as long as the joint has room to reach v at all: v² ÷ a ≤ Δ. If not, the move becomes a triangle and never reaches v.

### Worked example: the same 90°, as a trapezoid

Pick v = 80°/s and a = 160°/s². Check: 80² ÷ 160 = 40°, which is ≤ 90°, so the joint does reach 80°/s.

- Speeding up takes 80 ÷ 160 = **0.5 s**, covering ½ × 160 × 0.5² = **20°**.
- Slowing down mirrors it: 0.5 s and 20°.
- That leaves 90 − 20 − 20 = **50°** to cruise at 80°/s: 50 ÷ 80 = **0.625 s**.
- Total: 0.5 + 0.625 + 0.5 = **1.625 s**, the same as 90 ÷ 80 + 80 ÷ 160 = 1.125 + 0.5.

Why use a trapezoid at all, when its acceleration still jumps? Because it is the **fastest** move you can make for a given speed and acceleration limit. In the book's words, the trapezoid using the largest allowed v and a "is the fastest straight-line motion possible" (p. 333). Factories care about seconds.

Dedicated servo controllers can do this for you. Pololu's Maestro controller has a speed limit "in units of 0.25 μs / (10 ms)", where a speed of 4 means "the position will change by at most 1 μs per 10 ms", and an acceleration limit: "with an acceleration of 4, the speed of the servo will change by a maximum of 1250 μs/s every second" ([Pololu](https://www.pololu.com/docs/0J40/4.b)). With both set, it caps how fast the servo's target can move and how fast that speed can change.

## Choosing the move time

How long should a move take? Not a fixed second: a 10° nudge does not need as long as a 120° swing. Set two limits for your arm and let each move find its own time. For a quintic:

- The **speed limit** needs T ≥ 1.875 × Δ ÷ v_max.
- The **acceleration limit** needs T ≥ √(5.77 × Δ ÷ a_max).

Take the larger. With Ari's limits of **90°/s** and **240°/s²** (our choice: about a third of the servo's no-load speed, to leave margin for load; the 1.5 s worked example above, at 112.5°/s, would break it):

| Move Δ | Time for the speed limit | Time for the acceleration limit | Move time |
|---|---|---|---|
| 90° | 1.875 × 90 ÷ 90 = 1.88 s | √(5.77 × 90 ÷ 240) = 1.47 s | **1.88 s** |
| 30° | 0.63 s | √(5.77 × 30 ÷ 240) = 0.85 s | **0.85 s** |

Long moves are limited by speed; short moves by acceleration, because a short move never has time to get fast. When three joints move together, compute the time for each and use the **longest**: the joint with the farthest to go sets the pace, and the others move more slowly so that all three arrive together.

## Program: three joints, one smooth move

Lesson 2's `moveSlowly` used `delay()`, so the board could do nothing else while the arm moved: not read a sensor, not notice a stop button. This version uses the board's clock instead. Arduino's `millis()` "Returns the number of milliseconds passed since the Arduino board began running the current program", as an `unsigned long` ([Arduino](https://docs.arduino.cc/language-reference/en/functions/time/millis/raw/)). Each time round `loop()`, the code asks "how far into the move are we?", computes s, and sends each servo its angle.

Wiring as in lesson 3: base on pin 3, shoulder on 5, elbow on 6, servo power from Ari's pack, grounds joined. Add a **stop button** from pin 2 to GND.

```cpp
// Ari: smooth, coordinated moves with a quintic time scaling
#include <Servo.h>

const int PINS[3] = {3, 5, 6};          // base, shoulder, elbow
const int STOP_PIN = 2;                 // button to GND
const int US_MIN = 500, US_MAX = 2500;  // FS5115M: 500-2500 us = 180 degrees
const float MAX_SPEED = 90.0;           // deg/s, our limit
const float MAX_ACCEL = 240.0;          // deg/s^2, our limit
const unsigned long UPDATE_MS = 20;     // one new target per servo pulse

// Example poses in servo degrees {base, shoulder, elbow}.
// Replace them with your own once lesson 7 has calibrated Ari.
const float POSES[][3] = {
  {90, 90, 90},
  {60, 75, 110},
  {120, 75, 110},
};
const int NUM_POSES = sizeof(POSES) / sizeof(POSES[0]);

Servo joints[3];
float nowDeg[3] = {90, 90, 90};         // where we last told each joint to be
float startDeg[3], endDeg[3];
unsigned long moveStart = 0, moveTime = 0, lastUpdate = 0, pauseUntil = 0;
bool moving = false, stopped = false;
int nextPose = 1;

// 0..1 in, 0..1 out; zero speed and zero acceleration at both ends
float quintic(float tau) {
  return tau * tau * tau * (10.0 + tau * (-15.0 + 6.0 * tau));
}

// Degrees to microseconds: 1 us is about 0.09 degrees, much finer than write()
int degToUs(float deg) {
  deg = constrain(deg, 0.0, 180.0);
  return US_MIN + (int)(deg * (US_MAX - US_MIN) / 180.0 + 0.5);
}

// Shortest quintic time for a move of delta degrees, within both limits
float quinticTime(float delta) {
  delta = fabs(delta);
  float tSpeed = 1.875 * delta / MAX_SPEED;
  float tAccel = sqrt(5.774 * delta / MAX_ACCEL);
  return (tSpeed > tAccel) ? tSpeed : tAccel;
}

void startMove(const float target[3]) {
  float t = 0.3;                          // never shorter than 0.3 s
  for (int i = 0; i < 3; i++) {
    startDeg[i] = nowDeg[i];
    endDeg[i] = target[i];
    float ti = quinticTime(endDeg[i] - startDeg[i]);
    if (ti > t) t = ti;                   // the slowest joint sets the pace
  }
  moveTime = (unsigned long)(t * 1000.0);
  moveStart = millis();
  moving = true;
}

void updateMove() {
  unsigned long now = millis();
  if (now - lastUpdate < UPDATE_MS) return;
  lastUpdate = now;
  unsigned long elapsed = now - moveStart;  // unsigned subtraction: safe across the millis() rollover
  float tau = (elapsed >= moveTime) ? 1.0 : (float)elapsed / moveTime;
  float s = quintic(tau);
  for (int i = 0; i < 3; i++) {
    nowDeg[i] = startDeg[i] + s * (endDeg[i] - startDeg[i]);  // the joint-space straight line
    joints[i].writeMicroseconds(degToUs(nowDeg[i]));
  }
  if (tau >= 1.0) {
    moving = false;
    pauseUntil = now + 500;               // rest half a second at each pose
  }
}

void setup() {
  pinMode(STOP_PIN, INPUT_PULLUP);
  for (int i = 0; i < 3; i++) {
    joints[i].attach(PINS[i], US_MIN, US_MAX);
    joints[i].writeMicroseconds(degToUs(nowDeg[i]));
  }
  delay(1500);                            // let the arm reach home
}

void loop() {
  if (digitalRead(STOP_PIN) == LOW) {     // pressed: hold where we are
    moving = false;
    stopped = true;
  }
  if (stopped) return;                    // reset the board to start again

  if (moving) {
    updateMove();
  } else if ((long)(millis() - pauseUntil) >= 0) {   // pause over: next pose
    startMove(POSES[nextPose]);
    nextPose = (nextPose + 1) % NUM_POSES;
  }
}
```

Read it as the board does:

1. `startMove()` stores where each joint is and where it must go, works out each joint's quintic time and keeps the longest, and notes the start time.
2. Every 20 ms, `updateMove()` computes τ, then s = `quintic(τ)`, then each joint's angle on the straight line, and sends it with `writeMicroseconds`.
3. Between those updates, `loop()` keeps going round, so the stop button is checked thousands of times a second, even mid-move and during the pause between moves. Lesson 2's `delay()` loop would have ignored it until the move ended.
4. At τ = 1 every joint is exactly at its target, at the same moment.

Why `writeMicroseconds` instead of `write`? `write` takes whole degrees. Near the start and end of a quintic, the joint moves only a fraction of a degree per update, so whole degrees would turn the gentle ease-in into a staircase. In microseconds each step is about 0.09° (lesson 2's numbers: 2,000 µs over 180°).

The stop button freezes the arm where it is. That stop is abrupt, a jolt by this lesson's standards, and that is the right trade: a stop button is for when something is wrong. It is a **software stop, not an emergency stop**: if the sketch hangs, it does nothing. The real stop is the servo pack's switch, and then the arm drops, so keep a hand ready to support it.

## When it goes wrong

- **The arm still jerks at the start.** Check that it begins each move from where it really is. If `nowDeg` does not match the real pose, the first update is a jump. `setup()` sends the arm to home at full servo speed, so before powering up or resetting, set the arm near home by hand with the servo pack off, and support it: the servos may go limp during a reset (lesson 2).
- **One joint arrives early and waits.** It is using its own move time. All joints must share the same T and the same s.
- **It moves in visible steps.** You are using `write()` with whole degrees, or updating less often than every 20 ms.
- **The arm lags and overshoots under load.** The servo cannot follow the planned speed while lifting. Lower `MAX_SPEED` and `MAX_ACCEL`, or lighten the arm (lesson 1's torque sums).
- **Long moves are fine but short ones are snappy.** You fixed T for every move. Let `quinticTime()` set it from the distance.
- **Nothing reacts to the button during a move.** A `delay()` crept back into `loop()`. Pauses, too, are timed with `millis()`.

## Going further

- **S-curves.** The trapezoid's acceleration still jumps at four moments. An **S-curve** adds ramps to the acceleration too: Lynch and Park describe it as seven stages, starting with "constant jerk ... until a desired acceleration ... is achieved", "a popular motion profile in motor control because it avoids vibrations or oscillations induced by step changes in acceleration" (§9.2.2.3, p. 335). It is the trapezoid's answer to the quintic: smooth like the quintic, near-fastest like the trapezoid.
- **Checking a plan against limits.** Before running a move, compare its peak speed and acceleration with the joint's limits: "these bounds can be checked to see whether the requested motion time T is feasible" (p. 332). `quinticTime()` turns that check around and picks a T that passes.
- **Via points.** To swing round an obstacle, add poses in between. Stopping at each one is the simple way; Lynch and Park's §9.3 (p. 336) shows how cubic segments can pass through via points without stopping.
- **Straight lines for the hand.** To move the gripper in a straight line, say straight down onto a cup, the path is drawn in task space and turned into joint angles at every step, which needs inverse kinematics (lesson 6). The time scaling stays the same.
- **Deadband and tiny steps.** The FS5115M ignores errors under its deadband of ≤ 4 µs, about 0.36° (lesson 2). At the very start of a quintic, the steps are smaller than that, so the servo waits until the target has moved a little further. That is harmless here, but it is why very slow servo motion can look sticky.
- **Feedforward.** A planned trajectory tells you the speed and acceleration you will need before you need them. Industrial controllers use that to push the motor ahead of time, instead of waiting for an error: see [feedforward control](/atlas/concept/feedforward-control).

## Try it

- **Feel the difference.** Replace `quintic(tau)` with `tau` (constant speed), run it, then switch back. Balance a coin on the forearm, or put a cup of dry rice in the gripper, and see which version keeps it in place.
- **Try the cubic.** Write `cubic(tau)` = `tau * tau * (3.0 - 2.0 * tau)` and compare it with the quintic by eye and by ear: you may hear the difference, as a sudden change of acceleration can make a servo click or buzz.
- **Find your limits.** Raise `MAX_SPEED` in steps of 20°/s until the arm starts to wobble at the end of a move, then go back two steps.
- **On screen.** In the [PID visualizer](/visualizer/pid), watch what a sudden step in target does to a control loop: the same jolt this lesson avoids by never giving the servo a sudden step.
- **Read more in the Atlas:** [trajectory](/atlas/concept/trajectory), [jerk](/atlas/concept/jerk), [trapezoidal velocity profile](/atlas/concept/trapezoidal-velocity-profile), [motion planning](/atlas/concept/motion-planning) and [servo motor](/atlas/concept/servo-motor).

## What's next

Ari now moves like a careful hand, but it still needs fingers that hold a cup without crushing it. In [The Gripper](/courses/robot-arms-build-ari/05-the-gripper) you design them.

## Sources

1. K. M. Lynch and F. C. Park, [*Modern Robotics: Mechanics, Planning, and Control*](https://hades.mech.northwestern.edu/images/2/25/MR-v2.pdf), Cambridge University Press, 2017 (preprint of the updated first edition, Dec 2019), ch. 9: trajectory, path and time scaling (p. 327); straight-line joint paths, Eq. 9.3 (p. 328); cubic time scaling and its peak speed and acceleration, Eqs. 9.11–9.13 (pp. 331–332); infinite jerk and the fifth-order polynomial (p. 332) and Figure 9.4; trapezoidal motion, its fastest-motion property and move time (pp. 332–334); S-curves (p. 335); via points (§9.3, p. 336); summary (pp. 347–348).
2. FEETECH, [FS5115M product specification](https://www.pololu.com/file/0J1270/FS5115M-specs.pdf) (0.25 s/60° at 4.8 V, no load; pulse range; deadband).
3. Pololu, [Maestro Servo Controller User's Guide, §4.b Channel Settings](https://www.pololu.com/docs/0J40/4.b) (speed and acceleration limits and their units).
4. Arduino, [millis() reference](https://docs.arduino.cc/language-reference/en/functions/time/millis/raw/) (milliseconds since start, `unsigned long`, rollover after about 50 days, arithmetic with smaller types); [Servo library](https://reference.arduino.cc/reference/en/libraries/servo) (`writeMicroseconds`).
