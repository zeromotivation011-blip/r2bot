---
updated: 2026-12-02
reviewed: 2026-12-02
---

## The idea in one sentence

Write the job as named steps and let the robot be in **exactly one step at a time**: each step starts something once, waits for one clear sign that it is done, and says in advance where to go if that sign never comes. That is a **[state machine](/atlas/concept/finite-state-machine)**.

## A job is a list of steps

Ari can now go where the maths says ([lesson 7](/courses/robot-arms-build-ari/07-calibration)), move smoothly ([lesson 4](/courses/robot-arms-build-ari/04-smooth-motion)) and hold a cup gently ([lesson 5](/courses/robot-arms-build-ari/05-the-gripper)). Lesson 1's job, said slowly, is twelve steps: **home → move above the cup → open → lower → close → check the grip → lift → carry → lower → release → retreat → home**.

The obvious code is one long function: move, wait, open, wait. It fails three ways:

- **It cannot listen while it waits.** In Arduino's words, "you can't use `delay()`, because Arduino pauses your program during the `delay()`. If the button is pressed while Arduino is paused waiting for the `delay()` to pass, your program will miss the button press" ([Arduino](https://docs.arduino.cc/built-in-examples/digital/BlinkWithoutDelay/)). Ari's stop button is that button.
- **It is hard to test in pieces:** to try the lift, you run every step before it.
- **A failure has nowhere to go:** if the grip misses, the next line still lifts.

## States, events and transitions

A state machine consists of "a set of states, transitions and events" ([Colledanchise & Ögren](https://arxiv.org/abs/1709.00084), §2.1, p. 23):

| Word | Meaning | Ari example |
|---|---|---|
| **State** | One step. Exactly one is active. | `LOWER_PICK` |
| **Entry action** | Done once, on entering the state | start the move down to the cup |
| **Event** | Something that happens or becomes true | the move finished; `y` typed; 15 s passed |
| **Transition** | The jump to the next state when its event happens | `LOWER_PICK` → `CLOSE` |
| **Guard** | An extra condition a transition needs | `n` typed **and** tries left |

Each time round `loop()`, the code asks the current state one question: *has your event happened?* Usually not, and `loop()` moves on. When it has, the code jumps to the next state and runs its entry action. That is lesson 4's `millis()` style for the whole job, and it fixes all three problems: nothing waits, so **the stop button always works**; **each step can be tested alone** (start in `LIFT` with a cup already held); and **every failure has a place to go**, decided before it happens.

## Where the spots go

Pick straight ahead and place 90° left, and lesson 7's example base needs 1,510 + 11.30 × 90 ≈ **2,527 µs**, past its measured limit (2,440 µs); 90° right needs 493 µs, below 560. So keep lesson 1's quarter-turn but **centre it**: pick **45° right**, place **45° left**, both 18 cm out, about 1,002 and 2,019 µs. Lesson 7's five-target test checked both.

Each spot has three poses, from lesson 6's inverse kinematics:

| Pose | Hand position | Shoulder θ1 | Elbow θ2 | Hand tilt θ1 + θ2 |
|---|---|---|---|---|
| **Above** | 18 cm out, 12 cm up | −38.94° | +70.53° | **31.6° up** |
| **Grip** | 18 cm out, 4 cm up | −53.13° | +53.13° | **0°** |
| **Lift** | 19.6 cm out, 5.5 cm up | −40.54° | +40.54° | **0°** |
| **Home** (chosen here) | 16 cm out, 22.4 cm up, clear of both cups | 0° | +60° | 60° up |

**Above is tilted.** Ari has no wrist (lesson 3), so 8 cm higher the gripper points 31.6° up. That is fine **only with empty fingers**: 8 cm apart round a 6 cm cup (lesson 1), they pass either side of it while the hand levels out on the way down.

**Lift is not straight up.** Straight up tilts the hand about 4–5° per centimetre, and lesson 1 warned that a tilted grip tips the cup. A level hand needs a level forearm, so the elbow sits L2 = 12 cm behind the grip point, and the upper arm must still reach it:

**r = L2 + √(L1² − (shoulder height − z)²)**

At z = 4 it gives 18 cm; at z = 5.5, **19.6 cm**: the cup rises 1.5 cm and moves 1.6 cm out. Between two level poses, lesson 4's move, a straight line in joint angles (the hand itself follows a short arc), keeps θ1 + θ2 at 0 all the way, and the carry turns only the base, so the cup never tilts.

## Ari's state table

The sketch below is this table in C++.

| State | Entry action | Leaves when → next state | Time limit, then `FAULT` |
|---|---|---|---|
| `IDLE` | print "Type g to start" | `g` typed → `ABOVE_PICK` | none |
| `ABOVE_PICK` | move to the above pose | move done → `OPEN` | move + 1 s |
| `OPEN` | open the fingers | open → `LOWER_PICK` | 3 s |
| `LOWER_PICK` | move to the grip pose | move done → `CLOSE` | move + 1 s |
| `CLOSE` | count a try; close to touch + squeeze | closed → `CHECK_GRIP` | 3 s |
| `CHECK_GRIP` | ask "Holding the cup?" | `y` → `LIFT`; `n` with tries left → `RETRY`; `n` with none → `FAULT` | 15 s |
| `LIFT` | move to the lift pose | move done → `CARRY` | move + 1 s |
| `CARRY` | move to the place spot's lift pose | move done → `LOWER_PLACE` | move + 1 s |
| `LOWER_PLACE` | move to the place spot's grip pose | move done → `RELEASE` | move + 1 s |
| `RELEASE` | open the fingers | open → `RETREAT` | 3 s |
| `RETREAT` | move up to the above pose, base where it is | move done → `GO_HOME` | move + 1 s |
| `GO_HOME` | move home | move done → `IDLE` | move + 1 s |
| `RETRY` | open the fingers | open → `ABOVE_PICK` | 3 s |
| `FAULT` | stop, hold everything, say why | `h` typed, button up → `RECOVER` | none |
| `RECOVER` | open the fingers | open → `RETREAT` if the hand is below the above pose, else `GO_HOME` | 3 s |

From every state except `FAULT`: **stop button → `FAULT`**. Every failure is decided here, at a desk, with nothing moving.

## Timeouts

A state that waits needs a limit, or one missing event leaves the robot waiting for ever. Ari's servos never report back (lessons 2 and 5), so a "finished" move only means the last pulse was **sent**; on an arm with feedback, a move's limit would also catch a blocked joint.

The limit that matters is on `CHECK_GRIP`, which waits for you. No answer in 15 s means nobody is watching, so silence goes to `FAULT`, not to a retry. **Different failures go to different places.**

## Checking the grip

Lesson 5 gave Ari a way to **set** the squeeze, not to **measure** anything: the FS90 has no feedback wire, and `read()` returns only the last commanded angle. Nothing on Ari can tell a cup from empty air, so the honest check is you: `CHECK_GRIP` asks, and your `y` or `n` is the event. Never fake it by assuming success; the trace would record a check nobody made.

## Retries, with a limit

A missed grip deserves one more try, because some causes change: a cup the fingers nudged can be set back on its mark. `RETRY` opens the fingers, rises to `ABOVE_PICK` and comes straight back down without pausing, so put the cup back on its mark before you type `n`.

A retry cannot fix a missing cup or a wrong grip setting, so tries are **limited**: `MAX_TRIES = 2`, then `FAULT`. ROS 2's Nav2 does the same: its default behaviour tree gives navigation a `RecoveryNode` with `number_of_retries="6"` ([Nav2, Jazzy](https://github.com/ros-navigation/navigation2/blob/jazzy/nav2_bt_navigator/behavior_trees/navigate_to_pose_w_replanning_and_recovery.xml)).

## What "safe" means for an arm holding a cup

"Turn everything off" is the worst choice for Ari. For analog servos, "if you stop sending pulses, the servos will stop trying to hold a position and effectively turn off" (lesson 2, quoting Pololu), and `detach()` "Stops an attached servos from pulsing its I/O pin" ([Servo.h](https://github.com/arduino-libraries/Servo/blob/master/src/Servo.h)). The gripper lets go, lesson 2 says to assume the shoulder does too, and the arm drops, cup and all. Opening drops the cup; rushing home moves the arm just when something is wrong.

So `FAULT` does the least surprising thing: **stop and hold** every joint at its last pulse, **keep the gripper as it is**, **say what happened**, and **leave only on purpose**. To leave, take the cup, release the button and type `h`: Ari opens, raises the empty hand to the above pose if it is lower than that, and goes home.

Universal Robots, following IEC 60204-1, describes three stops: **category 0** removes power at once; **category 1** stops under control, then removes power; **category 2** stops "with power available to the drives", which stay powered once the robot has stopped ([Universal Robots](https://www.universal-robots.com/manuals/EN/HTML/SW10_7/Content/prod-usr-man/complianceUR30/stop_categories_UR20_en.htm)). On UR robots that stop is also safety-monitored (the page classes it as SS1 or SS2 under IEC 61800-5-2). Ari's `FAULT` is like category 2 **without** any safety-rated monitoring: ordinary code, useless if the sketch hangs. The real stop is still the servo pack's switch (lessons 4 and 7), a category 0 stop that drops the arm, so keep a hand ready. See [emergency stop](/atlas/concept/emergency-stop).

## The sketch

Wiring as before: base on pin 3, shoulder 5, elbow 6, the FS90 gripper on pin 4 (lesson 5), the stop button from pin 2 to GND, servo power from Ari's pack, grounds joined.

At **PASTE HERE**, paste just the pieces the comment lists, unchanged, in that order, with **your** lesson 7 numbers. `startMove()` and `updateMove()` are adapted from lesson 4's: they work in calibrated joint angles, take a `Pose` and set the state's time limit; the gripper code is lesson 5's two-speed close without `delay()`, as lesson 5 asked; the rest is new.

```cpp
// Ari lesson 8: pick and place as a state machine. No delay() in loop().
#include <Servo.h>
#include <math.h>

// Types first, before any function.
enum State { IDLE, ABOVE_PICK, OPEN, LOWER_PICK, CLOSE, CHECK_GRIP, LIFT, CARRY,
             LOWER_PLACE, RELEASE, RETREAT, GO_HOME, RETRY, RECOVER, FAULT };
const char *const NAMES[] = {"IDLE", "ABOVE_PICK", "OPEN", "LOWER_PICK", "CLOSE",
  "CHECK_GRIP", "LIFT", "CARRY", "LOWER_PLACE", "RELEASE", "RETREAT", "GO_HOME",
  "RETRY", "RECOVER", "FAULT"};
struct Pose { float a[3]; };            // joint angles in degrees: base, shoulder, elbow

// ---- PASTE HERE ----
// From lesson 7, sketch 2: struct Joint, BASE, SHOULDER, ELBOW and toUs().
// From lesson 6: L1, L2, SHOULDER_H, deg() and solve2R().
// From lesson 4: MAX_SPEED, MAX_ACCEL, quintic() and quinticTime().

// Pins, as in lessons 4 and 5
const int ARM_PINS[3] = {3, 5, 6};      // base, shoulder, elbow
const int GRIP_PIN = 4;
const int STOP_PIN = 2;                 // button to GND

// Gripper settings: copy yours from lesson 5's test bench
const int GRIP_MIN = 900, GRIP_MAX = 2100;
const int CLOSE_DIR = 1;
const int STEP_US = 10, SLOW_MS = 40, FAST_MS = 20, APPROACH_DEG = 5;
const int openUs = 1200, touchUs = 1330, squeezeDeg = 3;

// The job (lesson 1), centred on straight ahead
const float PICK_BASE = -45, PLACE_BASE = 45;   // degrees, + is to the left
const float Z_GRIP = 4, Z_ABOVE = 12, Z_LIFT = 5.5;   // cm above the table
const int MAX_TRIES = 2;                // one try plus one retry
const unsigned long ANSWER_MS = 15000, GRIP_LIMIT_MS = 3000, SLACK_MS = 1000;
const unsigned long UPDATE_MS = 20;

const Joint *const JOINTS[3] = {&BASE, &SHOULDER, &ELBOW};
const Pose HOME = {{0, 0, 60}};         // upper arm level, forearm raised 60 degrees
Pose abovePick, gripPick, liftPick, gripPlace, liftPlace;

Servo arm[3], gripper;
float nowA[3], startA[3], endA[3];      // joint angles: now, and the move's ends
unsigned long moveStart, moveTime, lastUpdate, gripLast, stateStart, stateLimit;
bool moving = false;
int gripNow, gripTarget;
State state = IDLE;
int tries = 0;

// ---------- planning: solve and check every pose before moving
bool poseAt(const char *name, float base, float r, float z, Pose &p) {
  float t1 = 0, t2 = 0;
  int u;
  const char *problem = "";
  if (!(r > 0) || !solve2R(r, z - SHOULDER_H, t1, t2)) problem = "  <- out of reach";
  p.a[0] = base; p.a[1] = t1; p.a[2] = t2;
  for (int i = 0; i < 3; i++)
    if (!*problem && !toUs(*JOINTS[i], p.a[i], u)) problem = "  <- past a measured limit";
  Serial.print(name); Serial.print(": base "); Serial.print(base);
  Serial.print("  shoulder "); Serial.print(t1); Serial.print("  elbow "); Serial.print(t2);
  Serial.println(problem);
  return !*problem;
}

bool planJob() {
  float rGrip = L2 + sqrt(L1 * L1 - (SHOULDER_H - Z_GRIP) * (SHOULDER_H - Z_GRIP));
  float rLift = L2 + sqrt(L1 * L1 - (SHOULDER_H - Z_LIFT) * (SHOULDER_H - Z_LIFT));
  bool ok = true;
  int u;
  for (int i = 0; i < 3; i++) if (!toUs(*JOINTS[i], HOME.a[i], u)) ok = false;
  ok &= poseAt("above pick", PICK_BASE, rGrip, Z_ABOVE, abovePick);
  ok &= poseAt("grip pick",  PICK_BASE, rGrip, Z_GRIP,  gripPick);
  ok &= poseAt("lift pick",  PICK_BASE, rLift, Z_LIFT,  liftPick);
  ok &= poseAt("lift place", PLACE_BASE, rLift, Z_LIFT, liftPlace);
  ok &= poseAt("grip place", PLACE_BASE, rGrip, Z_GRIP, gripPlace);
  return ok;
}

// ---------- arm: lesson 4's quintic move, in joint angles
void startMove(const Pose &p) {
  float t = 0.3;
  for (int i = 0; i < 3; i++) {
    startA[i] = nowA[i];
    endA[i] = p.a[i];
    float ti = quinticTime(endA[i] - startA[i]);
    if (ti > t) t = ti;                 // the slowest joint sets the pace
  }
  moveTime = (unsigned long)(t * 1000.0);
  moveStart = millis();
  lastUpdate = moveStart;
  moving = true;
  stateLimit = moveTime + SLACK_MS;     // the state's time limit
}

void writeArm() {
  for (int i = 0; i < 3; i++) {
    int u;
    if (toUs(*JOINTS[i], nowA[i], u)) arm[i].writeMicroseconds(u);
  }
}

void updateMove() {
  unsigned long now = millis();
  if (!moving || now - lastUpdate < UPDATE_MS) return;
  lastUpdate = now;
  unsigned long elapsed = now - moveStart;
  float tau = (elapsed >= moveTime) ? 1.0 : (float)elapsed / moveTime;
  float s = quintic(tau);
  for (int i = 0; i < 3; i++) nowA[i] = startA[i] + s * (endA[i] - startA[i]);
  writeArm();
  if (tau >= 1.0) moving = false;
}

// ---------- gripper: lesson 5's two speeds, without delay()
int approachUs() { return touchUs - CLOSE_DIR * APPROACH_DEG * STEP_US; }
int gripUs()     { return touchUs + CLOSE_DIR * squeezeDeg * STEP_US; }

void startGripper(int target) {
  gripTarget = constrain(target, GRIP_MIN, GRIP_MAX);
  stateLimit = GRIP_LIMIT_MS;
}

void updateGripper() {
  if (gripNow == gripTarget) return;
  bool nearCup = CLOSE_DIR * (gripNow - approachUs()) >= 0;   // slow near the cup
  if (millis() - gripLast < (unsigned long)(nearCup ? SLOW_MS : FAST_MS)) return;
  gripLast = millis();
  gripNow += constrain(gripTarget - gripNow, -STEP_US, STEP_US);
  gripper.writeMicroseconds(gripNow);
}

// ---------- the state machine
void enter(State next, const char *why) {
  Serial.print(millis()); Serial.print(" ms  ");
  Serial.print(NAMES[state]); Serial.print(" -> "); Serial.print(NAMES[next]);
  Serial.print("  ("); Serial.print(why); Serial.println(")");
  state = next;
  stateStart = millis();
  stateLimit = 0;                       // entry actions may set a limit
  switch (next) {                       // entry actions
    case IDLE:        Serial.println("Type g to start."); break;
    case ABOVE_PICK:  startMove(abovePick); break;
    case OPEN:        startGripper(openUs); break;
    case LOWER_PICK:  startMove(gripPick); break;
    case CLOSE:       tries++; startGripper(gripUs()); break;
    case CHECK_GRIP:  Serial.println("Holding the cup? Type y or n.");
                      stateLimit = ANSWER_MS; break;
    case LIFT:        startMove(liftPick); break;
    case CARRY:       startMove(liftPlace); break;
    case LOWER_PLACE: startMove(gripPlace); break;
    case RELEASE:     startGripper(openUs); break;
    case RETREAT: {   // straight up, base where it is
      Pose up = {{nowA[0], abovePick.a[1], abovePick.a[2]}};
      startMove(up);
      break;
    }
    case GO_HOME:     startMove(HOME); break;
    case RETRY:       startGripper(openUs); break;
    case RECOVER:     startGripper(openUs); break;
    case FAULT:       moving = false;   // hold every joint where it is
                      gripTarget = gripNow;
                      Serial.println("Holding still. Take the cup if Ari has it, then type h.");
                      break;
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(STOP_PIN, INPUT_PULLUP);
  if (!planJob()) {
    Serial.println("A pose is out of reach or past a limit. Fix the job numbers.");
    while (true) {}                     // nothing has moved yet
  }
  for (int i = 0; i < 3; i++) {
    nowA[i] = HOME.a[i];
    arm[i].attach(ARM_PINS[i], 500, 2500);
  }
  writeArm();
  gripNow = gripTarget = openUs;
  gripper.attach(GRIP_PIN, GRIP_MIN, GRIP_MAX);
  gripper.writeMicroseconds(gripNow);
  delay(1500);                          // reach home (support the arm)
  stateStart = millis();
  Serial.println("Type g to start.");
}

void loop() {
  if (digitalRead(STOP_PIN) == LOW && state != FAULT) enter(FAULT, "stop button");
  updateMove();
  updateGripper();
  char c = Serial.available() ? Serial.read() : 0;
  if (stateLimit > 0 && millis() - stateStart > stateLimit) {
    enter(FAULT, state == CHECK_GRIP ? "no answer" : "took too long");
    return;
  }

  switch (state) {                      // exit conditions
    case IDLE:        if (c == 'g') { tries = 0; enter(ABOVE_PICK, "g typed"); } break;
    case ABOVE_PICK:  if (!moving) enter(OPEN, "arrived"); break;
    case OPEN:        if (gripNow == gripTarget) enter(LOWER_PICK, "fingers open"); break;
    case LOWER_PICK:  if (!moving) enter(CLOSE, "arrived"); break;
    case CLOSE:       if (gripNow == gripTarget) enter(CHECK_GRIP, "fingers closed"); break;
    case CHECK_GRIP:
      if (c == 'y') enter(LIFT, "cup held");
      else if (c == 'n' && tries < MAX_TRIES) enter(RETRY, "no cup");
      else if (c == 'n') enter(FAULT, "no cup, out of tries");
      break;
    case LIFT:        if (!moving) enter(CARRY, "lifted"); break;
    case CARRY:       if (!moving) enter(LOWER_PLACE, "arrived"); break;
    case LOWER_PLACE: if (!moving) enter(RELEASE, "cup on the table"); break;
    case RELEASE:     if (gripNow == gripTarget) enter(RETREAT, "fingers open"); break;
    case RETREAT:     if (!moving) enter(GO_HOME, "clear of the cup"); break;
    case GO_HOME:     if (!moving) enter(IDLE, "home"); break;
    case RETRY:       if (gripNow == gripTarget) enter(ABOVE_PICK, "fingers open, try again"); break;
    case RECOVER:     if (gripNow == gripTarget) enter(nowA[1] < abovePick.a[1] ? RETREAT : GO_HOME, "fingers open"); break;
    case FAULT:       if (c == 'h') {
                        if (digitalRead(STOP_PIN) == HIGH) enter(RECOVER, "h typed");
                        else Serial.println("Release the stop button first.");
                      }
                      break;
  }
}
```

Four things to notice:

1. **Two `switch` statements** ([Arduino](https://docs.arduino.cc/language-reference/en/structure/control-structure/switchCase/)): the one in `enter()` holds the **entry actions**, the one in `loop()` the **exit conditions**. One `case` from each is one row of the table.
2. **An `enum` names the states**, and `NAMES[]` prints them, in the same order. Keep the types at the top: the Arduino IDE adds declarations for your functions ([Arduino CLI](https://github.com/arduino/arduino-cli/blob/master/docs/sketch-build-process.md)), and one that uses `State` must come after `State` exists.
3. **Every pose is planned before anything moves.** Set `PLACE_BASE` to 90 and `setup()` reports both place poses `past a measured limit` and stops, the arm still.
4. **`enter()` is the only way to change state.** It prints each change and its reason: your test record. Time limits use lesson 4's rollover-safe `millis() - stateStart` ([Arduino](https://docs.arduino.cc/language-reference/en/functions/time/millis/)).

### Using it

1. Mark both spots, 18 cm from the base axis and 45° each side; stand the cup on the pick mark.
2. Support the arm near home, power up, and check the printed poses (Serial Monitor, 9600 baud) against the table above.
3. Type `g`, keep a hand near the arm, and answer `y` or `n` when asked.

## A run, printed

The sketch's own output for one job (the five pose lines `setup()` prints first are left out), with the earlier lessons' example numbers, from a test harness standing in for the Uno that answers `y` after two seconds. Your clock times will differ; the gaps should not.

```
Type g to start.
3000 ms  IDLE -> ABOVE_PICK  (g typed)
4040 ms  ABOVE_PICK -> OPEN  (arrived)
4041 ms  OPEN -> LOWER_PICK  (fingers open)
4701 ms  LOWER_PICK -> CLOSE  (arrived)
5162 ms  CLOSE -> CHECK_GRIP  (fingers closed)
Holding the cup? Type y or n.
7163 ms  CHECK_GRIP -> LIFT  (cup held)
7723 ms  LIFT -> CARRY  (lifted)
9603 ms  CARRY -> LOWER_PLACE  (arrived)
10163 ms  LOWER_PLACE -> RELEASE  (cup on the table)
10624 ms  RELEASE -> RETREAT  (fingers open)
11284 ms  RETREAT -> GO_HOME  (clear of the cup)
12324 ms  GO_HOME -> IDLE  (home)
```

Check the gaps by hand. `ABOVE_PICK` takes **1.04 s**: a 45° base turn at lesson 4's acceleration limit, √(5.77 × 45 ÷ 240). `CARRY` takes **1.88 s**: a 90° swing at the speed limit, 1.875 × 90 ÷ 90. The hand tilt from `LIFT` to `LOWER_PLACE` stayed at zero.

A missed grip, with `n` typed both times:

```
7163 ms  CHECK_GRIP -> RETRY  (no cup)
7624 ms  RETRY -> ABOVE_PICK  (fingers open, try again)
8284 ms  ABOVE_PICK -> OPEN  (arrived)
  ...    (OPEN, LOWER_PICK, CLOSE as before)
11407 ms  CHECK_GRIP -> FAULT  (no cup, out of tries)
Holding still. Take the cup if Ari has it, then type h.
14408 ms  FAULT -> RECOVER  (h typed)
14869 ms  RECOVER -> RETREAT  (fingers open)
15529 ms  RETREAT -> GO_HOME  (clear of the cup)
16569 ms  GO_HOME -> IDLE  (home)
```

No answer gave `CHECK_GRIP -> FAULT (no answer)` after 15 s; the stop button mid-carry gave `CARRY -> FAULT (stop button)`, all four pulses then unchanged for 3.5 s.

## When it goes wrong

- **The trace stops in one state.** Its exit condition never comes true, often because the entry action started nothing. Without a time limit, it waits for ever.
- **A state is skipped, or two run at once.** A missing `break`: the switch then goes on "falling-through" into the next case (Arduino's switch reference).
- **The stop button is ignored mid-move.** A `delay()` or a waiting `while` loop has crept into `loop()`.
- **The cup tips as it lifts.** The printed lift angles should add up to 0; check that lift uses `rLift`.
- **The fingers clip the cup on the way down.** The cup is over 1 cm off its mark, or the base is off: rerun lesson 7's ±45° targets.

## Going further

- **Hierarchical state machines.** "Stop button → `FAULT`" is one rule repeated from fourteen states. A hierarchical machine nests states inside a **superstate**, and one transition from the superstate replaces many from its substates (Colledanchise & Ögren, §2.2, p. 24): wrap the job in a `RUNNING` superstate and the rule is written once.
- **Behaviour trees.** In a [behaviour tree](/atlas/concept/behavior-trees), a parent "ticks" its children and each replies Running, Success or Failure (Colledanchise & Ögren, §1.3). Retries and timeouts become reusable blocks: in BehaviorTree.CPP, the library Nav2's trees run on, `RetryUntilSuccessful` "will try again up to N times", and `Timeout` halts a child "if the latter has been RUNNING longer than a given time" ([BehaviorTree.CPP](https://github.com/BehaviorTree/BehaviorTree.CPP/tree/master/include/behaviortree_cpp/decorators)). Ari's `RETRY` and `MAX_TRIES` are the same idea, written by hand.
- **State machines in ROS 2.** YASMIN builds robot behaviours as state machines for ROS 2, Python and C++, with ready-made states that call ROS 2 actions and services ([YASMIN](https://github.com/uleroboticsgroup/yasmin)).
- **An automatic grip check.** With lesson 5's FS90-FB, `CHECK_GRIP` could compare where the fingers stopped with where they were sent: stopped short means something is between them. Your answer becomes a reading.

## Check yourself

- What is a state machine, and why is the robot in only one state at a time?
- List Ari's pick steps in order, from home to lifted.
- Why is a state machine easier to test and fix than one long script with `delay()`?
- The grip check gets `n` twice. What happens, and why are tries limited?
- Why is "turn the servos off" a bad safe state for an arm holding a cup?

## Try it

- **On the arm.** Run the job five times; swap `PICK_BASE` and `PLACE_BASE` to carry the cup back. A job works when it succeeds several times in a row not once by luck.
- **Break it on purpose.** Answer `n` twice; press the stop button mid-carry and recover with `h`. Compare your traces with the ones above.
- **Watch it.** The Quick Lessons [State Machine](/shorts/state-machine) and [Behavior Tree](/shorts/behavior-tree).
- **Read more in the Atlas:** [finite state machine](/atlas/concept/finite-state-machine), [behaviour trees](/atlas/concept/behavior-trees) and [pick and place](/atlas/concept/pick-and-place).

## What's next

Ari can do a whole job and stop safely when a step fails. In [Mounting Ari on Pip](/courses/robot-arms-build-ari/09-mounting-ari-on-pip), it goes for a ride: you join the arm to course 2's wheeled robot and keep the pair from tipping.

## Sources

1. M. Colledanchise and P. Ögren, [*Behavior Trees in Robotics and AI: An Introduction*](https://arxiv.org/abs/1709.00084), CRC Press, 2018 (arXiv v6, 2022): §1.3 (ticks; Running, Success, Failure), §2.1, p. 23 (states, transitions, events), §2.2, p. 24 (hierarchical machines, superstates).
2. Arduino, [Blink Without Delay](https://docs.arduino.cc/built-in-examples/digital/BlinkWithoutDelay/) (`delay()` misses a button press).
3. Arduino, [switch...case](https://docs.arduino.cc/language-reference/en/structure/control-structure/switchCase/) (case comparison; falling through without `break`).
4. Arduino, [millis()](https://docs.arduino.cc/language-reference/en/functions/time/millis/) (`unsigned long`, wraps after about 50 days).
5. Arduino, [Servo.h](https://github.com/arduino-libraries/Servo/blob/master/src/Servo.h) (`detach()`, `writeMicroseconds`) and [sketch build process](https://github.com/arduino/arduino-cli/blob/master/docs/sketch-build-process.md) (generated prototypes).
6. Universal Robots, [Stop Categories](https://www.universal-robots.com/manuals/EN/HTML/SW10_7/Content/prod-usr-man/complianceUR30/stop_categories_UR20_en.htm), UR30 user manual, software 10.7 (stop categories 0, 1 and 2 under IEC 60204-1; category 2 as SS1 or SS2 under IEC 61800-5-2).
7. Nav2, Jazzy branch, [navigate_to_pose_w_replanning_and_recovery.xml](https://github.com/ros-navigation/navigation2/blob/jazzy/nav2_bt_navigator/behavior_trees/navigate_to_pose_w_replanning_and_recovery.xml) (`RecoveryNode` with `number_of_retries="6"`).
8. BehaviorTree.CPP, [retry_node.h and timeout_node.h](https://github.com/BehaviorTree/BehaviorTree.CPP/tree/master/include/behaviortree_cpp/decorators) (`RetryUntilSuccessful`, `Timeout`).
9. ULE Robotics Group, [YASMIN](https://github.com/uleroboticsgroup/yasmin) README (state machines for ROS 2, Python and C++; predefined ROS 2 states).
