---
updated: 2026-12-02
reviewed: 2026-12-02
---

## The idea in one sentence

A job for a robot that drives and picks is a **chain of small steps in which only one thing moves at a time**: the wheels bring the hand to the cup and **stop**, the arm works while the wheels are **still**, and the arm parks before the wheels move again. Each step ends on a clear sign, and every failure has somewhere safe to go.

## The job, as a sentence

Lesson 1 started Ari with a sentence. The last lesson ends with one:

> Pip follows a line to the first station and stops. Ari picks the cup up from the block on the right, carries it straight ahead while Pip drives to the second station, and puts it down on the block on the left.

Said slowly, that is three parts of the robots you already built:

1. **Drive** to a precise spot: Pip's line following from the Pip course.
2. **Pick, carry and place**: Ari's state machine from lesson 8, with the pick spot 45° right and the place spot 45° left, as there.
3. **Never both at once**: lesson 9's rules. Stop before the arm moves; park the arm before the wheels move.

Everything new in this lesson is about joining them: **how precisely Pip must stop**, **how it knows where to stop**, and **what the joined state machine does when something goes wrong**.

## How precisely must Pip stop?

Start from the hand, not the wheels. Lesson 1 gave the gripper an opening of 8 cm for a 6 cm cup: **1 cm of clearance each side**. Lesson 8's "When it goes wrong" put the limit in practice: a cup more than 1 cm off its mark, and the fingers clip it on the way down. So the whole chain, from where Pip stops to where Ari's fingers come down, has to land **within about 1 cm**.

On the table, Ari's base never moved, and lesson 7's calibration put the hand within a few millimetres. On Pip, three new errors add to that:

- **Where along the line Pip stops.** Every stop slides a little after the stop signal, and the slide changes with speed, battery and floor.
- **How far off the line Pip sits.** A line follower wanders a little either side of the tape before it corrects.
- **Which way Pip points.** A heading error turns the whole robot about its axle, and the hand is far from the axle. In the tail robot from lesson 9, Ari's base sits 4 cm behind the axle, so at 45° right and 18 cm out the hand is about 8.7 cm ahead of the axle and 12.7 cm to the right: **15.4 cm** from it. Each degree of heading error moves the hand by 15.4 × π ÷ 180 ≈ **2.7 mm**. Three degrees uses most of the budget on its own.

That is why this job is built the way it is. The line **limits** two of the three errors, a mark on the line limits the third, a slow approach makes the stop repeatable, and a five-stop test tells you whether what is left fits in 1 cm.

## Why a line and marks, not the sonar

Pip has an HC-SR04 ultrasonic sensor, and it is tempting to drive until it reads "the cup is 8 cm away". Its datasheet gives a "ranging accuracy" that "can reach to 3mm", but it also says the target should have an area "not less than 0.5 square meters" and a surface "as smooth as possible", and it measures over a 15° angle ([ElecFreaks datasheet](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf)). A 6 cm round cup on a block is a long way from half a square metre of flat wall, and the 15° beam also sees the block, the floor and anything beside the line. So the sonar is **not used** in this job: on the carry leg the cup itself stands in its view (lesson 9). That leaves the bump switch as the only collision guard, and it sits behind the cup, which rides about 15.6 cm ahead of the axle. **Keep the course clear and a hand near the stop button.**

The line sensors are better suited:

- **Sideways, the line holds Pip.** In the Pip course the two outer sensors sit 25 mm apart over 19 mm tape, 3 mm outside each edge (lesson 8), with a third sensor in the middle (lesson 9). The robot only starts to steer once an outer sensor reaches the tape, so the sensor bar wanders a few millimetres either side (±3 mm before it even starts to steer). On a straight line that keeps the heading within a few degrees, which is still several millimetres at the hand.
- **Along the line, a mark stops Pip.** A strip of the same tape laid **across** the line makes all three sensors see black at once, which does not happen while Pip follows a straight line. That is a **mark**, and it is as sharp as the tape's edge.

Each station gets **two marks**, 10 cm apart: the first says "slow down to a crawl", the second says "stop". Crossing the stop mark at a crawl keeps the slide after it short, and **short means repeatable**.

## The course

| Item | Example | Notes |
|---|---|---|
| Line | 1 m of 19 mm black tape on a pale floor, straight | as in the Pip course |
| Station 1 marks | slow mark at 30 cm, stop mark at 40 cm | strips across the line, about 6 cm long |
| Station 2 marks | slow mark at 70 cm, stop mark at 80 cm | far enough apart for Pip to reach cruise speed |
| Pick block | to the **right** of station 1 | as tall as Pip's deck, so Ari's shoulder is 12 cm above its top (lesson 9) |
| Place block | to the **left** of station 2 | the same height |
| Start | Pip on the line, its sensors **at least 15 cm** before the first slow mark | marks seen in a leg's first half second are ignored; slide Pip back here after every run |

**Where the blocks go.** Work it out, then measure. With Pip's line sensors about 6 cm ahead of the axle (lesson 6's example robot reaches 6 cm ahead of its wheels), the hand at the pick pose is about 8.7 − 6 = 2.7 cm further along than the sensors and 12.7 cm to the right of the line. The axle also slides a few centimetres past the point where the sensors crossed the stop mark. Rather than trust any of those numbers, use the robot to find the spot: run the job with no cup, and when Ari asks "Holding the cup?", look at where the fingers are, mark the block's position under them, and press the stop button. Do that **five times**. If the five marks sit within 1 cm of each other, put the block's centre on their middle. If they do not, the stop is not repeatable yet; see "Tuning the drive". For station 2, answer `y` at station 1 (with no cup, the fingers close on air) and press the stop button as soon as `LOWER_PLACE -> RELEASE` is printed (the hand then sits at the place grip pose for about half a second while the fingers open): `FAULT` holds the arm there while you mark the spot; then type `h`.

## The joined state machine

Lesson 8's table, with the drive added. `ABOVE_PICK` and `LOWER_PICK` are now just `ABOVE` and `LOWER`, and lesson 8's `CARRY` is split in two, because the cup now turns to straight ahead for the drive and only turns to the place spot after the stop. `holding` remembers whether the cup is in the fingers (you said `y`), so one set of drive states serves both legs.

| State | Entry action | Leaves when → next state | Time limit, then `FAULT` |
|---|---|---|---|
| `IDLE` | ask for `g` | `g` typed → `FOLLOW` | none |
| `FOLLOW` | wheels ramp to `CRUISE` on the line | slow mark → `CREEP` | 20 s |
| `CREEP` | wheels ramp down to `CRAWL` | stop mark → `SETTLE` | 20 s |
| `SETTLE` | wheels ramp to 0 | still for 0.7 s → `ABOVE` (empty) or `TO_PLACE` (holding) | 3 s |
| `ABOVE` | move above the pick block | move done → `OPEN` | move + 1 s |
| `OPEN` | open the fingers | open → `LOWER` | 3 s |
| `LOWER` | move to the grip pose | move done → `CLOSE` | move + 1 s |
| `CLOSE` | count a try; close to touch + squeeze | closed → `CHECK_GRIP` | 3 s |
| `CHECK_GRIP` | ask "Holding the cup?" | `y` → `LIFT`; `n` with tries left → `RETRY`; `n` with none → `FAULT` | 15 s |
| `LIFT` | lift, hand level | move done → `TO_TRAVEL` | move + 1 s |
| `TO_TRAVEL` | turn the base to straight ahead, cup level | move done → `FOLLOW` | move + 1 s |
| `TO_PLACE` | turn the base 45° left, cup level | move done → `LOWER_PLACE` | move + 1 s |
| `LOWER_PLACE` | move to the place grip pose | move done → `RELEASE` | move + 1 s |
| `RELEASE` | open the fingers | open → `RETREAT` | 3 s |
| `RETREAT` | move up to the above pose, base where it is | move done → `GO_HOME` | move + 1 s |
| `GO_HOME` | move home; count the job | move done → `IDLE` | move + 1 s |
| `RETRY` | open the fingers | open → `ABOVE` | 3 s |
| `FAULT` | wheels stop, arm and grip hold, say why | `h` typed, button up → `RECOVER` | none |
| `RECOVER` | open the fingers | open → `RETREAT` or `GO_HOME` | 3 s |

From every state except `IDLE` and `FAULT`: **stop button, bump switch, cliff sensor → `FAULT`**, and in `FOLLOW` and `CREEP`, **no line for 0.4 s → `FAULT`**. In `IDLE` only the stop button counts, so sliding Pip back to the start, or lifting it, does not count as a failed job.

Three things in that table are the whole lesson:

1. **The wheels only turn in `FOLLOW`, `CREEP` and `SETTLE`**, and `FOLLOW` is only entered from `IDLE` (arm home) or `TO_TRAVEL` (arm parked straight ahead with the cup level). Lesson 9's travel poses are built into the transitions, so no line of code can start the wheels with the arm reaching out to the side.
2. **The arm only moves after `SETTLE`**, and `SETTLE` waits until the wheels have been commanded to zero for 0.7 s. The 0.7 s is our choice, to let the robot and the arm stop rocking on the soft caster and tyres; watch your robot stop and set it to what you see.
3. **The cup travels straight ahead.** Lesson 9 showed the straight-ahead lift pose has the bigger margin (2.0 cm against 1.8 cm at 45° for the tail robot), and the 45° turns happen only while Pip stands still.

## What happens to the wheels in a fault

Lesson 8's `FAULT` holds the arm. On wheels there is a second question: how to stop them.

- **Most faults coast.** Both DRV8833 inputs low lets the motors coast (TI datasheet, Table 1), usually more gently than braking; measure it with lesson 9's bench test. Lesson 9 showed why gentle matters: the tail robot holding a cup tips forwards above about 3.1 m/s² of deceleration.
- **The cliff brakes.** At a stair edge, a few centimetres of coasting is worse than a jolt, so the cliff fault keeps the Pip course's brake (both inputs high).

Either way the arm **holds**: the gripper keeps its grip, every joint keeps its last pulse. You take the cup, release the button and type `h`; Ari opens, lifts the empty hand clear and goes home. Pip has been moved by hand or stopped somewhere unknown, so the next job starts from the start line.

All of that is ordinary code, and code can hang. As in lesson 9 of the Pip course, a **watchdog** resets the board if `loop()` stops checking in for about 250 ms, and `setup()` stops the wheels first. The arm then jumps home at full servo speed and the fingers open, dropping or throwing the cup, so the real stop is still the two pack switches: **keep the motor-pack and servo-pack switches in reach**.

## The sketch

Wiring is lesson 9's pin map. At **PASTE HERE**, paste the same pieces as in lesson 8, unchanged, with **your** lesson 7 numbers. The arm and gripper functions are lesson 8's, the line reading is the Pip course's, and the ramped drive, the marks and the joined state machine are new.

```cpp
// Ari on Pip, lesson 10: the first job together. Drive, stop, pick, carry, stop, place.
// F("...") keeps printed text in flash, not in the Uno's 2 kB of RAM.
#include <Servo.h>
#include <math.h>
#include <avr/wdt.h>

// Types first, before any function.
enum State { IDLE, FOLLOW, CREEP, SETTLE, ABOVE, OPEN, LOWER, CLOSE, CHECK_GRIP, LIFT,
             TO_TRAVEL, TO_PLACE, LOWER_PLACE, RELEASE, RETREAT, GO_HOME, RETRY, RECOVER, FAULT };
const char *const NAMES[] = {"IDLE", "FOLLOW", "CREEP", "SETTLE", "ABOVE", "OPEN", "LOWER",
  "CLOSE", "CHECK_GRIP", "LIFT", "TO_TRAVEL", "TO_PLACE", "LOWER_PLACE", "RELEASE", "RETREAT",
  "GO_HOME", "RETRY", "RECOVER", "FAULT"};
struct Pose { float a[3]; };            // joint angles in degrees: base, shoulder, elbow

// ---- PASTE HERE (as in lesson 8) ----
// From lesson 7, sketch 2: struct Joint, BASE, SHOULDER, ELBOW and toUs().
// From lesson 6: L1, L2, SHOULDER_H, deg() and solve2R().
// From lesson 4: MAX_SPEED, MAX_ACCEL, quintic() and quinticTime().

// Pins: lesson 9's map for Ari on Pip
const int STOP_PIN = 2;                  // Ari's stop button, to GND
const int BIN1 = 3, BIN2 = 11;           // right motor
const int EMITTERS = 4;                  // QTR LEDs: HIGH = on
const int AIN1 = 5, AIN2 = 6;            // left motor
const int ARM_PINS[3] = {9, 10, A4};     // base, shoulder, elbow
const int GRIP_PIN = A5;
const int BUMP = 12;                     // to GND; LOW = pressed
const int LINE_PIN[3] = {A0, A2, A1};    // left, centre, right
const int CLIFF = A3;

// Pip's sensors: calibrate AT THE VENUE (Pip course, lessons 8 and 9)
int threshold[3] = {235, 235, 235};
const int CLIFF_LEVEL = 900;

// Driving: EXAMPLE values, measure yours (see "Tuning the drive")
const int CRUISE = 100;                  // PWM on the open line
const int CRAWL = 70;                    // PWM after the slow mark
const int RAMP_STEP = 5;                 // PWM change per DRIVE_MS: 0 -> 100 in 0.4 s
const unsigned long DRIVE_MS = 20;
const unsigned long SETTLE_MS = 700;     // stopped this long before the arm moves
const unsigned long MARK_IGNORE_MS = 500;   // after starting a leg, ignore marks this long
const unsigned long MARK_DEBOUNCE_MS = 100; // after the slow mark: skip a flicker at its edge
const unsigned long LOST_MS = 400, LEG_LIMIT_MS = 20000;

// Gripper settings: copy yours from lesson 5's test bench
const int GRIP_MIN = 900, GRIP_MAX = 2100;
const int CLOSE_DIR = 1;
const int STEP_US = 10, SLOW_MS = 40, FAST_MS = 20, APPROACH_DEG = 5;
const int openUs = 1200, touchUs = 1330, squeezeDeg = 3;

// The job: two stations on the line, cups on blocks as tall as Pip's deck (lesson 9)
const float PICK_BASE = -45, PLACE_BASE = 45;         // degrees, + is to the left (lesson 8)
const float Z_GRIP = 4, Z_ABOVE = 12, Z_LIFT = 5.5;   // cm above the block top
const int MAX_TRIES = 2;
const unsigned long ANSWER_MS = 15000, GRIP_LIMIT_MS = 3000, SLACK_MS = 1000;
const unsigned long UPDATE_MS = 20;

const Joint *const JOINTS[3] = {&BASE, &SHOULDER, &ELBOW};
const Pose HOME = {{0, 0, 60}};         // empty-handed travel pose (lessons 8 and 9)
Pose abovePick, gripPick, liftPick, liftTravel, liftPlace, gripPlace;   // liftTravel: with the cup

Servo arm[3], gripper;
float nowA[3], startA[3], endA[3];
unsigned long moveStart, moveTime, lastUpdate, gripLast, stateStart, stateLimit;
bool moving = false;
int gripNow, gripTarget;

State state = IDLE;
int tries = 0;
bool holding = false;                   // a cup is in the fingers (you said y)
int streak = 0;                         // jobs in a row without a fault

int speedNow = 0, speedTarget = 0;      // PWM, ramped
unsigned long lastDrive = 0, stillSince = 0, lastSawLine = 0;
bool onLine[3], wasMark = false;

// ---------- planning: every pose solved and checked before anything moves
bool poseAt(const char *name, float base, float r, float z, Pose &p) {
  float t1 = 0, t2 = 0;
  int u;
  const char *problem = "";
  if (!(r > 0) || !solve2R(r, z - SHOULDER_H, t1, t2)) problem = "  <- out of reach";
  p.a[0] = base; p.a[1] = t1; p.a[2] = t2;
  for (int i = 0; i < 3; i++)
    if (!*problem && !toUs(*JOINTS[i], p.a[i], u)) problem = "  <- past a measured limit";
  Serial.print(name); Serial.print(F(": shoulder ")); Serial.print(t1);
  Serial.print(F("  elbow ")); Serial.print(t2); Serial.println(problem);
  return !*problem;
}

bool planJob() {
  float rGrip = L2 + sqrt(L1 * L1 - (SHOULDER_H - Z_GRIP) * (SHOULDER_H - Z_GRIP));
  float rLift = L2 + sqrt(L1 * L1 - (SHOULDER_H - Z_LIFT) * (SHOULDER_H - Z_LIFT));
  bool ok = true;
  int u;
  for (int i = 0; i < 3; i++) if (!toUs(*JOINTS[i], HOME.a[i], u)) ok = false;
  ok &= poseAt("above pick",  PICK_BASE,  rGrip, Z_ABOVE, abovePick);
  ok &= poseAt("grip pick",   PICK_BASE,  rGrip, Z_GRIP,  gripPick);
  ok &= poseAt("lift pick",   PICK_BASE,  rLift, Z_LIFT,  liftPick);
  ok &= poseAt("lift travel", 0,          rLift, Z_LIFT,  liftTravel);
  ok &= poseAt("lift place",  PLACE_BASE, rLift, Z_LIFT,  liftPlace);
  ok &= poseAt("grip place",  PLACE_BASE, rGrip, Z_GRIP,  gripPlace);
  return ok;
}

// ---------- arm: lesson 8's quintic moves, in joint angles
void startMove(const Pose &p) {
  float t = 0.3;
  for (int i = 0; i < 3; i++) {
    startA[i] = nowA[i];
    endA[i] = p.a[i];
    float ti = quinticTime(endA[i] - startA[i]);
    if (ti > t) t = ti;
  }
  moveTime = (unsigned long)(t * 1000.0);
  moveStart = millis();
  lastUpdate = moveStart;
  moving = true;
  stateLimit = moveTime + SLACK_MS;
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

// ---------- gripper: lesson 8's two speeds
int approachUs() { return touchUs - CLOSE_DIR * APPROACH_DEG * STEP_US; }
int gripUs()     { return touchUs + CLOSE_DIR * squeezeDeg * STEP_US; }

void startGripper(int target) {
  gripTarget = constrain(target, GRIP_MIN, GRIP_MAX);
  stateLimit = GRIP_LIMIT_MS;
}

void updateGripper() {
  if (gripNow == gripTarget) return;
  bool nearCup = CLOSE_DIR * (gripNow - approachUs()) >= 0;
  if (millis() - gripLast < (unsigned long)(nearCup ? SLOW_MS : FAST_MS)) return;
  gripLast = millis();
  gripNow += constrain(gripTarget - gripNow, -STEP_US, STEP_US);
  gripper.writeMicroseconds(gripNow);
}

// ---------- wheels: + forwards, - backwards (DRV8833, PWM on one input)
void wheels(int left, int right) {
  if (left >= 0) { analogWrite(AIN2, 0); analogWrite(AIN1, left); }
  else           { analogWrite(AIN1, 0); analogWrite(AIN2, -left); }
  if (right >= 0) { analogWrite(BIN2, 0); analogWrite(BIN1, right); }
  else            { analogWrite(BIN1, 0); analogWrite(BIN2, -right); }
}

void stopWheels(bool hard) {            // hard: both inputs high = brake
  speedNow = speedTarget = 0;
  if (hard) {
    digitalWrite(AIN1, HIGH); digitalWrite(AIN2, HIGH);
    digitalWrite(BIN1, HIGH); digitalWrite(BIN2, HIGH);
  } else {
    wheels(0, 0);                       // both low = coast
  }
}

void readLine(unsigned long now) {     // one clock for the whole pass of loop()
  for (int i = 0; i < 3; i++) onLine[i] = analogRead(LINE_PIN[i]) > threshold[i];
  if (onLine[0] || onLine[1] || onLine[2]) lastSawLine = now;
}

bool markSeen() {                       // all three on black: a cross mark (rising edge only)
  bool mark = onLine[0] && onLine[1] && onLine[2];
  bool rising = mark && !wasMark;
  wasMark = mark;
  return rising;
}

void updateDrive(unsigned long now) {
  if (state == FAULT || now - lastDrive < DRIVE_MS) return;   // FAULT keeps its own stop
  lastDrive = now;
  speedNow += constrain(speedTarget - speedNow, -RAMP_STEP, RAMP_STEP);
  if (speedNow == 0) { if (!stillSince) stillSince = now; }
  else stillSince = 0;
  if (onLine[0] && !onLine[2])      wheels(speedNow / 2, speedNow);    // line drifted left
  else if (onLine[2] && !onLine[0]) wheels(speedNow, speedNow / 2);    // line drifted right
  else                              wheels(speedNow, speedNow);
}

// ---------- the state machine
void enter(State next, const char *why) {
  Serial.print(millis()); Serial.print(F(" ms  "));
  Serial.print(NAMES[state]); Serial.print(F(" -> ")); Serial.print(NAMES[next]);
  Serial.print(F("  (")); Serial.print(why); Serial.println(F(")"));
  State prev = state;
  state = next;
  stateStart = millis();
  stateLimit = 0;
  switch (next) {
    case IDLE:        Serial.println(F("Pip at the start, cup on the pick block? Type g."));
                      break;
    case FOLLOW:      wasMark = true; speedTarget = CRUISE; stateLimit = LEG_LIMIT_MS; break;
    case CREEP:       speedTarget = CRAWL; stateLimit = LEG_LIMIT_MS; break;
    case SETTLE:      speedTarget = 0; stateLimit = 3000; break;
    case ABOVE:       startMove(abovePick); break;
    case OPEN:        startGripper(openUs); break;
    case LOWER:       startMove(gripPick); break;
    case CLOSE:       tries++; startGripper(gripUs()); break;
    case CHECK_GRIP:  Serial.println(F("Holding the cup? Type y or n."));
                      stateLimit = ANSWER_MS; break;
    case LIFT:        holding = true; startMove(liftPick); break;
    case TO_TRAVEL:   startMove(liftTravel); break;          // cup straight ahead to drive
    case TO_PLACE:    startMove(liftPlace); break;
    case LOWER_PLACE: startMove(gripPlace); break;
    case RELEASE:     startGripper(openUs); break;
    case RETREAT: {   Pose up = {{nowA[0], abovePick.a[1], abovePick.a[2]}};
                      startMove(up); break; }
    case GO_HOME:     startMove(HOME); break;
    case RETRY:       startGripper(openUs); break;
    case RECOVER:     startGripper(openUs); break;
    case FAULT:       stopWheels(strcmp(why, "cliff") == 0);   // brake only at an edge
                      moving = false; gripTarget = gripNow;     // hold the arm and the grip
                      if (prev != IDLE) streak = 0;            // a fault during a job
                      Serial.println(F("Holding still. Take the cup if Ari has it, then type h."));
                      break;
  }
}

void setup() {
  stopWheels(false);                    // first thing after any reset
  Serial.begin(115200);
  pinMode(STOP_PIN, INPUT_PULLUP);
  pinMode(BUMP, INPUT_PULLUP);
  pinMode(EMITTERS, OUTPUT);
  digitalWrite(EMITTERS, HIGH);
  if (!planJob()) {
    Serial.println(F("A pose is out of reach or past a limit. Fix the job numbers."));
    while (true) {}                     // nothing has moved yet
  }
  for (int i = 0; i < 3; i++) {
    nowA[i] = HOME.a[i];
    int u;
    toUs(*JOINTS[i], nowA[i], u);
    arm[i].writeMicroseconds(u);        // first pulse = home (lesson 9)
    arm[i].attach(ARM_PINS[i], 500, 2500);
  }
  gripNow = gripTarget = openUs;
  gripper.writeMicroseconds(gripNow);
  gripper.attach(GRIP_PIN, GRIP_MIN, GRIP_MAX);
  stateStart = millis();
  Serial.println(F("Pip at the start, cup on the pick block? Type g."));
  wdt_enable(WDTO_250MS);               // as in the Pip course, lesson 9
}

void loop() {
  wdt_reset();                          // "still alive"
  unsigned long now = millis();
  readLine(now);

  // Safety first, in every state but FAULT. In IDLE only the stop button counts,
  // so carrying Pip back (bumper, cliff sensor) does not end the streak.
  if (state != FAULT) {
    const char *why = 0;
    if (digitalRead(STOP_PIN) == LOW)        why = "stop button";
    else if (state == IDLE)                  why = 0;
    else if (digitalRead(BUMP) == LOW)       why = "bump";
    else if (analogRead(CLIFF) > CLIFF_LEVEL) why = "cliff";
    else if ((state == FOLLOW || state == CREEP) && now - lastSawLine > LOST_MS) why = "lost line";
    else if (stateLimit > 0 && now - stateStart > stateLimit)
      why = (state == CHECK_GRIP) ? "no answer" : "took too long";
    if (why) { enter(FAULT, why); return; }
  }

  updateMove();
  updateGripper();
  updateDrive(now);
  char c = Serial.available() ? Serial.read() : 0;
  bool mark = markSeen();
  bool settled = stillSince && now - stillSince >= SETTLE_MS;

  switch (state) {                      // exit conditions
    case IDLE:
      if (c == 'g') { tries = 0; holding = false; lastSawLine = now; enter(FOLLOW, "g typed"); }
      break;
    case FOLLOW:      if (mark && now - stateStart > MARK_IGNORE_MS) enter(CREEP, "slow mark"); break;
    case CREEP:       if (mark && now - stateStart > MARK_DEBOUNCE_MS) enter(SETTLE, "stop mark"); break;
    case SETTLE:      if (settled) enter(holding ? TO_PLACE : ABOVE, "stopped and still"); break;
    case ABOVE:       if (!moving) enter(OPEN, "arrived"); break;
    case OPEN:        if (gripNow == gripTarget) enter(LOWER, "fingers open"); break;
    case LOWER:       if (!moving) enter(CLOSE, "arrived"); break;
    case CLOSE:       if (gripNow == gripTarget) enter(CHECK_GRIP, "fingers closed"); break;
    case CHECK_GRIP:
      if (c == 'y') enter(LIFT, "cup held");
      else if (c == 'n' && tries < MAX_TRIES) enter(RETRY, "no cup");
      else if (c == 'n') enter(FAULT, "no cup, out of tries");
      break;
    case LIFT:        if (!moving) enter(TO_TRAVEL, "lifted"); break;
    case TO_TRAVEL:   if (!moving) { lastSawLine = now; enter(FOLLOW, "cup in travel pose"); } break;
    case TO_PLACE:    if (!moving) enter(LOWER_PLACE, "over the place block"); break;
    case LOWER_PLACE: if (!moving) enter(RELEASE, "cup on the block"); break;
    case RELEASE:     if (gripNow == gripTarget) { holding = false; enter(RETREAT, "fingers open"); } break;
    case RETREAT:     if (!moving) enter(GO_HOME, "clear of the cup"); break;
    case GO_HOME:
      if (!moving) {
        if (!holding && tries > 0) {        // a finished job, not a recovery
          streak++;
          Serial.print(F("Jobs in a row: ")); Serial.println(streak);
        }
        enter(IDLE, "home");
      }
      break;
    case RETRY:       if (gripNow == gripTarget) enter(ABOVE, "fingers open, try again"); break;
    case RECOVER:     if (gripNow == gripTarget) { holding = false;
                        enter(nowA[1] < abovePick.a[1] ? RETREAT : GO_HOME, "fingers open"); } break;
    case FAULT:
      if (c == 'h') {
        if (digitalRead(STOP_PIN) == HIGH) { tries = 0; enter(RECOVER, "h typed"); }
        else Serial.println(F("Release the stop button first."));
      }
      break;
  }
}
```

Five things to notice:

1. **One `loop()`, three layers, one clock.** Safety first (every check that can end in `FAULT`), then the three updates that never wait (`updateMove()`, `updateGripper()`, `updateDrive(now)`), then the state's exit condition. `now` is read once at the top and passed to `readLine()` and `updateDrive()`, so `lastSawLine`, `stillSince` and the checks that use them share one clock: read `millis()` twice and a millisecond can tick in between, and `now - lastSawLine` wraps round to a huge number and faults. Nothing in `loop()` waits, so the stop button is read about every millisecond.
2. **The wheels ramp, always.** `updateDrive()` moves the speed at most `RAMP_STEP` every 20 ms towards its target, whatever the state asks for: lesson 9's rule written once instead of in every state. Only `FAULT` skips it, so its stop is not undone.
3. **Steering is gentler.** The Pip course stopped the inside wheel to turn back onto the line. With an arm and a cup on board, the inside wheel drops to **half** speed instead (at `CRAWL`, half may be too little to turn it at all, which is the Pip course's behaviour again).
4. **A mark counts once.** `markSeen()` reports only the moment all three sensors *become* black. Each leg ignores marks for its first half second, so the stop mark Pip is already standing on is not counted again, and `CREEP` ignores them for 0.1 s, so a flicker at either edge of the slow mark is not taken for the stop mark (at the example cruise speed Pip crosses the 19 mm strip in about 0.05 s).
5. **Most printed text lives in flash.** Arduino warns that a string in `Serial.print` "is normally saved in RAM", and that a sketch that prints a lot "can easily fill the RAM"; wrapping it in `F()` keeps it in flash ([Arduino PROGMEM reference](https://github.com/arduino/reference-en/blob/master/Language/Variables/Utilities/PROGMEM.adoc)). The Uno has only 2 kB of RAM (Pip course, lesson 3), and this sketch is the biggest in either course. (The state names and reasons are still ordinary strings; together the sketch uses about half the RAM.)

### Tuning the drive

The driving numbers are examples. Tune them on the real floor, with Ari on board and the cup in the fingers, because lesson 9 showed the robot is now more than twice as heavy:

- **`CRAWL`**: the lowest speed at which loaded Pip moves **every time**. Raise it from 50 in steps of 5 until five starts out of five move, then add 10.
- **`CRUISE`**: start below the Pip course's 110. Faster is not the goal; a stop that lands in the same place is.
- **`RAMP_STEP`**: 5 every 20 ms takes `CRUISE` = 100 to zero in 0.4 s. If your cruise speed were the Pip course's example 40 cm/s, the ramp would ask for at most about 0.4 ÷ 0.4 = 1 m/s²: a third of the tail robot's 3.1 m/s² tipping limit from lesson 9, and right at lesson 5's 1 m/s² grip budget. Real motors do not follow PWM exactly (loaded Pip is slower, and with one input held low the driver cannot brake, so the ramp caps the deceleration rather than sets it). Measure the stop with lesson 9's bench test before you trust the sum, and do not shorten the ramps without redoing it.
- **`SETTLE_MS`**: long enough for the arm to stop swaying after the wheels stop. Watch it.
- **The five-stop test**: after any change, five runs to the pick station with no cup, the finger position marked each time. The spread must stay under 1 cm.

### Using it

1. Lay the course, calibrate the line sensors **at the venue** (Pip course, lessons 8 and 9) and put the numbers in `threshold[]`.
2. Do the five-stop test for each station and place the blocks.
3. Put the cup on the pick block, Pip on the start, the arm near home with a hand ready, and power up. Check the six printed poses: none may say "out of reach" or "past a measured limit".
4. Type `g`. Answer `y` or `n` when asked. Keep the stop button and both pack switches in reach.
5. After each job, take the cup back to the pick block and slide Pip back to the start, then type `g` again.

## A run, printed

This trace comes from the sketch itself, compiled on a computer against a simple model of Pip on the line: perfect wheels, no slip, speed in proportion to PWM, the course above, and an operator who answers `y` after two seconds. The model's clock also advances inside `loop()`, about 0.1 ms per sensor reading as on an Uno, so a pass of `loop()` can straddle a millisecond tick, as on the real board. It checks the **logic and the order**; it says nothing about your floor. Your times will differ; the order should not.

```
Pip at the start, cup on the pick block? Type g.
1000 ms  IDLE -> FOLLOW  (g typed)
1727 ms  FOLLOW -> CREEP  (slow mark)
2107 ms  CREEP -> SETTLE  (stop mark)
3080 ms  SETTLE -> ABOVE  (stopped and still)
4120 ms  ABOVE -> OPEN  (arrived)
4121 ms  OPEN -> LOWER  (fingers open)
4781 ms  LOWER -> CLOSE  (arrived)
5241 ms  CLOSE -> CHECK_GRIP  (fingers closed)
Holding the cup? Type y or n.
7242 ms  CHECK_GRIP -> LIFT  (cup held)
7802 ms  LIFT -> TO_TRAVEL  (lifted)
8842 ms  TO_TRAVEL -> FOLLOW  (cup in travel pose)
9807 ms  FOLLOW -> CREEP  (slow mark)
10188 ms  CREEP -> SETTLE  (stop mark)
11160 ms  SETTLE -> TO_PLACE  (stopped and still)
12200 ms  TO_PLACE -> LOWER_PLACE  (over the place block)
12760 ms  LOWER_PLACE -> RELEASE  (cup on the block)
13220 ms  RELEASE -> RETREAT  (fingers open)
13880 ms  RETREAT -> GO_HOME  (clear of the cup)
Jobs in a row: 1
14920 ms  GO_HOME -> IDLE  (home)
```

Read it as a checklist. Between `CREEP -> SETTLE` and `SETTLE -> ABOVE` there is almost a second: the ramp down plus `SETTLE_MS`, the robot standing still before the arm moves. Between `TO_TRAVEL` and the next `FOLLOW` there is a full second: the base turning the held cup to straight ahead **before** the wheels start. And no two moving things ever overlap.

## Count the runs

The quiz asks for the best sign the job works: **it succeeds several times in a row**. The Pip course's Big Day put a number on "several". If a robot passes *n* runs in a row, the rule of three says its true failure rate could still be as high as about 3 ÷ *n*, with 95% confidence: 10 for 10 still allows 30% by the rule (about 26% exactly, one run in four), and you need about **30 in a row** to say "at most one in ten" ([The Big Day](/courses/build-your-first-robot-pip/10-the-big-day)).

The sketch counts `Jobs in a row` and resets the count on any fault during a job. Keep a log as in the Big Day, one line per run:

| Run | Stop at station 1 (mm off the mark) | Grip | Stop at station 2 | Placed | Fault, if any |
|---|---|---|---|---|---|
| 1 | +3 | y | −2 | yes | |
| 2 | +6 | n, then y | +1 | yes | |

The log tells you **which step** to fix. A robot that often needs its second try is working at the edge of the 1 cm budget: check the stop columns before you touch the grip settings.

## When it goes wrong

- **`FOLLOW -> FAULT (lost line)` at the start.** The sensors were not over the line, or `threshold[]` is from another room. Recalibrate at the venue.
- **Pip stops in the wrong place, or drives to the end of the line.** It missed a slow mark (crossed it at an angle, a gap in the tape, or it started less than 15 cm before it), so the next mark counted as "slow". At station 1 it then stops at station 2's slow mark and reaches for a cup that is not there; at station 2 it crawls past the stop mark and faults with `lost line` at the end of the tape. Both mean: fix the mark or the start.
- **The fingers land 1–2 cm short or long, a different amount each time.** The stop is not repeatable: lower `CRAWL`, lengthen the gap between the two marks, check the battery.
- **The fingers land off to one side.** Heading: a straight line, a firm caster, and a stop on a straight stretch, never on a bend.
- **The cup slides in the fingers when Pip starts or stops.** Ramps too short for the grip (lesson 5 budgeted 1 m/s²). Smaller `RAMP_STEP`.
- **Pip rocks forwards on the second stop.** That is the cup in the lift pose at the front edge (lesson 9). Lengthen the ramp, or redo lesson 9's weighing with the cup.
- **The board resets mid-job.** Power or ground (lesson 9), or RAM: check every long `Serial.print` has `F()`.

## Going further

- **Stopping by distance, not marks.** Wheel encoders count wheel turns, and the robot's position is worked out from them: [odometry](/atlas/concept/odometry). The marks become a check instead of the only signal.
- **Finding the cup instead of placing it.** Here the cup must be where the five-stop test put it. A camera lets the robot find the cup and adjust the arm, which is where the next course starts.
- **The whole job as a behaviour tree.** Lesson 8's "Going further" showed how retries and timeouts become reusable blocks in a [behaviour tree](/atlas/concept/behavior-trees); a drive-pick-carry-place mission is a sequence of exactly such blocks.
- **Real mobile manipulators.** Many start with the same rule, base still while the arm works; more advanced ones move base and arm together, which is called whole-body control. See [mobile robot](/atlas/concept/mobile-robot) and [pick and place](/atlas/concept/pick-and-place).

## Check yourself

- List the job's steps in order, from `g` to `Jobs in a row`, and say which ones move the wheels and which move the arm.
- Why does a 3° heading error matter more for Ari's hand than for Pip's line sensors?
- Why does Pip slow down before the stop mark instead of stopping from cruise speed?
- What happens if the cup is missed twice, and why is the number of tries limited?
- Why is 5 jobs in a row not enough to call the robot reliable?

## Try it

- **On the course.** Run the five-stop test, place the blocks, then go for 10 jobs in a row, then 30. Log every run.
- **Break it on purpose.** Answer `n` twice; press the bump switch while Pip is carrying the cup; slide it sideways off the line (`lost line`); lift it while it drives (`cliff`, wheels braked). Each should end in `FAULT` with the cup held and the right reason printed.
- **For the final activity**, describe your job step by step, and for each step what can go wrong and what your robot does then. The state table above, with your own reasons and limits, is most of the answer.
- **Read more in the Atlas:** [finite state machine](/atlas/concept/finite-state-machine), [automated guided vehicle](/atlas/concept/automated-guided-vehicle) (factory carts that follow a wire, tape or markers), [differential drive](/atlas/concept/differential-drive) and [pick and place](/atlas/concept/pick-and-place).

## What's next

Ari and Pip do a whole job together, and you can say in numbers how reliably. They still need the cup to be exactly where the test runs put it. In [Robot Vision](/courses/robot-vision), the robot learns to see: starting with [a camera as a grid of numbers](/courses/robot-vision/01-a-camera-is-a-grid-of-numbers), and on to finding a coloured object and working out where it is.

## Sources

1. ElecFreaks, [HC-SR04 Ultrasonic Ranging Module datasheet](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf), hosted by SparkFun (ranging accuracy, 15° measuring angle, target area and surface).
2. Texas Instruments, [DRV8833 Dual H-Bridge Motor Driver datasheet](https://www.ti.com/lit/ds/symlink/drv8833.pdf), SLVSAR1E (Table 1: coast and brake; Table 2: PWM on one input, fast decay).
3. Arduino, [PROGMEM reference](https://github.com/arduino/reference-en/blob/master/Language/Variables/Utilities/PROGMEM.adoc) (the `F()` macro; printed strings in RAM).
4. Arduino, [Servo.h](https://github.com/arduino-libraries/Servo/blob/master/src/Servo.h) (`writeMicroseconds`, `attach` with limits), as in lessons 5, 8 and 9.
