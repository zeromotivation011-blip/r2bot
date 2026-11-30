---
updated: 2026-12-01
reviewed: 2026-12-01
---

## The idea in one sentence

A distance sensor tells Pip **how far away** the nearest thing ahead is, and one simple rule, **"if the wall is close, turn away"**, turns that number into a decision; the skill is choosing *how close* counts as close, so that Pip still has room to stop and turn in time, and this measure-decide-move pattern is the **sense–think–act** loop at the heart of every robot.

## From driving blind to deciding

In [First Eyes](/courses/build-your-first-robot-pip/05-first-eyes) you had two separate programs. One drove Pip on a timer and crashed into whatever was in the way. The other read the HC-SR04 ultrasonic sensor and printed a distance. Neither did anything with the other.

This lesson joins them. Every time round `loop()`, Pip does three things:

1. **Sense:** measure the distance ahead.
2. **Think:** compare it with a limit you chose. Is the wall close?
3. **Act:** if it is, turn away; if not, keep driving forwards.

Then it goes round again, many times a second. That is the [sense–think–act loop](/atlas/concept/sense-think-act-loop). Because Pip now checks the result of what it does, it is **closed-loop** control ([feedback loop](/atlas/concept/feedback-loop)), the opposite of the open-loop timer drive from lesson 5.

## The whole decision in one `if`

Wiring is unchanged from lessons 4 and 5: the DRV8833 inputs AIN1/AIN2 (left motor) on pins 9 and 10, BIN1/BIN2 (right motor) on pins 3 and 11, and the HC-SR04 with **Trig** on pin 7 and **Echo** on pin 8. All four motor pins can do PWM: on an Uno, `analogWrite()` works on pins 3, 5, 6, 9, 10 and 11 ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Analog%20IO/analogWrite.adoc)).

```cpp
// Pip decides: drive forwards, turn away from anything closer than STOP_CM
const int AIN1 = 9;   // left motor
const int AIN2 = 10;
const int BIN1 = 3;   // right motor
const int BIN2 = 11;
const int TRIG = 7;   // HC-SR04
const int ECHO = 8;

int leftTrim  = 0;    // your values from lesson 5
int rightTrim = 0;
const long STOP_CM = 20;   // "close" means nearer than this (see below)

// speed from -255 (full reverse) to 255 (full forward), as in lesson 4
void setMotor(int in1, int in2, int speed) {
  if (speed >= 0) {
    analogWrite(in1, speed);
    analogWrite(in2, 0);
  } else {
    analogWrite(in1, 0);
    analogWrite(in2, -speed);
  }
}

void drive(int left, int right) {
  setMotor(AIN1, AIN2, left);
  setMotor(BIN1, BIN2, right);
}

void forward()  { drive(150 + leftTrim, 150 + rightTrim); }
void spinLeft() { drive(-120, 120); }

void brake() {                 // both inputs high = brake on the DRV8833
  analogWrite(AIN1, 255); analogWrite(AIN2, 255);
  analogWrite(BIN1, 255); analogWrite(BIN2, 255);
}

// distance in cm, or -1 if no complete echo came back in time
long readCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);    // a 10 µs pulse starts one measurement
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH, 30000);
  if (echo == 0) return -1;
  return echo / 58;            // datasheet shortcut: µs / 58 = cm
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  delay(3000);                 // three seconds to put Pip down
}

void loop() {
  long cm = readCm();                  // SENSE
  if (cm >= 0 && cm < STOP_CM) {       // THINK: is the wall close?
    brake();                           // ACT: stop...
    delay(100);
    spinLeft();                        // ...and turn away
    delay(400);
  } else {
    forward();                         // ACT: nothing close, keep going
  }
  delay(60);                           // datasheet: over 60 ms between measurements
}
```

The helpers are the ones from [First Moves](/courses/build-your-first-robot-pip/04-first-moves), given names so `loop()` reads almost like the rule in words. Three details are worth knowing:

- **Brake, then turn.** With both inputs of a motor high, the DRV8833 brakes it; with both low, it coasts ([Texas Instruments](https://www.ti.com/lit/ds/symlink/drv8833.pdf), Table 1). `analogWrite(pin, 255)` means "always on" ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Analog%20IO/analogWrite.adoc)), so `brake()` holds all four inputs high. That shorts each motor's winding (same TI source, §7.3.2), which usually stops Pip in a shorter distance than letting it coast.
- **Spinning in place.** Equal speeds in opposite directions turn a differential-drive robot about the point halfway between its wheels, so it turns without moving forwards ([Columbia University notes](https://www.cs.columbia.edu/~allen/F17/NOTES/icckinematics.pdf)). Close to a wall, that is usually the safest way to turn.
- **The `-1` case.** `pulseIn()` returns 0 if no complete pulse arrives within the timeout ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Advanced%20IO/pulseIn.adoc)). `readCm()` turns that into −1 so it can never be mistaken for "0 cm, right in front". More on what it means below.

Test it the way lesson 5 taught: wheels in the air first, then a clear floor with a wall or a large box at one end.

## How close is "close"? Choosing the reaction distance

`STOP_CM = 20` is not magic. The number has to leave enough room for three things that happen *after* the wall is already near.

**1. The time Pip takes to notice.** Pip only knows about the wall when a measurement finishes. Each trip round `loop()` measures, acts, then waits 60 ms. A measurement takes from about a millisecond up to the 30,000 µs (30 ms) timeout. So if the wall comes within range just after a measurement, up to about 60 + 30 = 90 ms can pass before Pip reacts. Meanwhile Pip keeps rolling.

**2. The distance Pip needs to stop.** Motors and wheels do not stop instantly.

**3. Room to turn.** Spinning in place, Pip's front corners sweep a circle. If the front of the robot is right against the wall, the corners can scrape it.

You can estimate the first two from measurements of *your* Pip. Its real speed depends on its battery, weight and floor: lesson 4 worked out about 1.7 m/s as a no-load ceiling at 6 V ([Pololu](https://www.pololu.com/product/1093)), and a loaded robot on a 4.8 V pack is slower.

### Worked example (with example numbers: measure your own)

- **Speed.** Mark 1 m on the floor and time Pip across it with the `forward()` speed above. Say it takes 2.5 s: speed = 1 ÷ 2.5 = **0.4 m/s = 40 cm/s**.
- **Reaction distance.** In 0.09 s Pip rolls 40 × 0.09 ≈ **3.6 cm** before it reacts.
- **Stopping distance.** Drive Pip with the same `forward()` speed, call `brake()` as it crosses a line, and measure how far it slides. Say **4 cm**.
- **Turning room.** Say Pip is 12 cm long and 10 cm wide, with its wheels in the middle, so it spins about its centre. The front edge is 6 cm from the centre, but the front corners are √(6² + 5²) ≈ 7.8 cm away, so as Pip spins they reach about **2 cm** further forwards than the front edge.

Total: 3.6 + 4 + 2 ≈ **10 cm**. Roughly double it for safety, because readings wobble, walls are often met at a slant and your own numbers will differ, to get **20 cm**. That is also well clear of the HC-SR04's 2 cm minimum range ([datasheet](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf)).

The lesson in that sum: **double the speed and the reaction and stopping distances both grow**, so a faster robot must react from further away. If you speed Pip up, raise `STOP_CM` too. A threshold that is too small means bumps; one that is too large means Pip turns away from every doorway.

## Why the first version is crude

Run the sketch and Pip avoids walls. Watch it for a minute and you will see its limits.

**It is blind while turning.** `delay(400)` stops everything. The Arduino reference warns that during `delay()`, "No other reading of sensors, mathematical calculations, or pin manipulation can go on" ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Time/delay.adoc)). The motors keep spinning, because PWM values are maintained (same source), but nothing checks what the turn is doing.

**The turn angle is a guess.** A 400 ms spin is open-loop, like the timed drive in lesson 5. It turns further on a fresh battery than on a tired one, and less on carpet than on wood. Sometimes it is not enough, Pip still faces the wall, and the next loop turns it again. That works, but jerkily.

**It dithers at the boundary.** Park Pip about 20 cm from a wall. Readings wobble by a centimetre or so: 19, 21, 20, 19. Each one below 20 triggers a brake-and-turn; each one at or above it drives forwards. One threshold, noisy readings, twitchy robot.

## A better version: states and two thresholds

Both problems have the same cure: let Pip remember what it is doing. It is either driving **forwards** or **turning**, and each state has its own rule for when to switch. That is a small [finite-state machine](/atlas/concept/finite-state-machine):

| State | What Pip does | Switch when… | …to |
|---|---|---|---|
| FORWARD | drives forwards | the wall is nearer than **20 cm** | TURNING |
| TURNING | spins left | the way ahead is clearer than **30 cm** | FORWARD |
| TURNING | spins left | it has turned for 3 s without finding a way out | STOPPED |
| STOPPED | stays still | (press reset) | — |

Two thresholds instead of one: Pip starts turning below 20 cm but does not stop turning until it sees more than 30 cm. A reading that wobbles between 19 and 21 can no longer flip it back and forth, because it has to change by 10 cm to switch. This gap between the "switch on" and "switch off" levels is called **hysteresis**. And Pip now turns until the sensor *sees* open space, rather than for a guessed time.

Replace `loop()` from the first sketch (keep everything above it) with:

```cpp
enum State { FORWARD, TURNING, STOPPED };
State state = FORWARD;

const long NEAR_CM  = 20;    // closer than this: start turning
const long CLEAR_CM = 30;    // turn until the way ahead is farther than this
const unsigned long MAX_TURN_MS = 3000;

unsigned long lastPing  = 0;
unsigned long turnStart = 0;

void loop() {
  unsigned long now = millis();
  if (now - lastPing < 60) return;     // no delay(): just come back later
  lastPing = now;

  long cm = readCm();                  // SENSE
  bool near  = (cm >= 0 && cm < NEAR_CM);
  bool clear = (cm < 0 || cm > CLEAR_CM);   // -1 = no echo: treat as open

  switch (state) {                     // THINK and ACT
    case FORWARD:
      if (near) { state = TURNING; turnStart = now; spinLeft(); }
      else forward();
      break;
    case TURNING:
      if (clear) { state = FORWARD; forward(); }
      else if (now - turnStart > MAX_TURN_MS) { state = STOPPED; drive(0, 0); }
      break;
    case STOPPED:
      break;                           // boxed in: wait for a human
  }
}
```

`millis()` returns the milliseconds since the program started, as an `unsigned long` ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Time/millis.adoc)). Instead of pausing, `loop()` checks whether 60 ms have passed and, if not, returns at once and comes straight back. (`readCm()` itself can still wait up to 30 ms for an echo: that is the `pulseIn()` timeout.) The same page warns that "logic errors may occur" if you do this arithmetic with a smaller type such as `int`, and that the counter wraps round to 0 after about 49 days. With `unsigned long`, the subtraction `now - lastPing` still gives the right answer across the wrap, because C++ does unsigned arithmetic modulo 2³², so it wraps round in the same way ([cppreference](https://en.cppreference.com/w/cpp/language/operator_arithmetic)).

The STOPPED state is a safety net. In a narrow corner Pip might spin forever, never seeing 30 cm of space. After three seconds it gives up and stops, much like the STUCK state of the robot vacuum on the [finite-state machine](/atlas/concept/finite-state-machine) page.

## What the sensor cannot see

A decision is only as good as the reading behind it. Lesson 5 listed the HC-SR04's weak spots; here is what each means for avoiding walls.

- **A narrow cone.** The datasheet gives a measuring angle of 15° ([datasheet](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf)) but does not say whether that is the full width of the cone or the angle either side of its centre line. If it is the full width, the cone is only 2 × 20 × tan(7.5°) ≈ **5.3 cm** wide at 20 cm, likely narrower than Pip itself; if it is each side, 2 × 20 × tan(15°) ≈ **10.7 cm**, still about Pip's width. Either way, a chair leg off to one side can pass the sensor and still catch a wheel.
- **Soft and slanted surfaces.** Sound can be soaked up by a soft surface, and a smooth wall met at a steep angle can reflect it away so that "no return signal is received at all" ([Borenstein et al.](https://courses.cs.duke.edu/spring06/cps296.1/handouts/robot%20positioning%2096.pdf), §4.1). Approaching a wall at a slant is exactly when Pip needs a reading most.
- **What −1 means.** No echo can mean open space beyond the sensor's 4 m range, a surface that sent the sound away, or a loose Echo wire. Both sketches treat it as "clear", the usual case in an open room. That is a choice with a risk, and it is why real robots never rely on one sensor.
- **Things below or above the beam.** A low cable or a table top above the sensor may never reflect the sound back.

When Pip does hit something it missed, it may push against it with its wheels gripping. A stalled motor draws the most current, and Pololu warns that stalls can cause thermal damage "potentially on the order of seconds" ([Pololu](https://www.pololu.com/product/1093)). Watch Pip's early runs and keep the power switch within reach.

## Going further

- **A bump switch as a backup.** The bump switch from lesson 5 reports a collision after it happens, which makes it the last line of defence for everything the ultrasonic sensor misses. Add it as a check that wins over everything else: if pressed, reverse briefly and turn, whatever state Pip is in. See [sensor fusion](/atlas/concept/sensor-fusion) for combining sensors properly.
- **Reactive control.** Pip's rule uses only the latest reading: no map, no plan. That is **reactive** control. A well-known thought experiment shows how much it can do: in his 1984 book *Vehicles: Experiments in Synthetic Psychology* (MIT Press), Valentino Braitenberg imagined simple vehicles whose sensors are wired straight to their wheels. Change only the wiring and one vehicle turns away from a light while another turns towards it and speeds up; Braitenberg named them after the feelings they seem to show, such as fear and aggression.
- **Layers of behaviour.** In 1986 Rodney Brooks proposed building a robot's control system from layers of behaviour, instead of the usual chain of sensing, building a model of the world, planning, and only then acting ([Brooks, 1986](https://ieeexplore.ieee.org/document/1087032); free earlier version: [MIT AI Memo 864](https://people.csail.mit.edu/brooks/papers/AIM-864.pdf), 1985). His lowest level of competence was to "Avoid contact with objects (whether the objects move or are stationary)"; the next made the robot wander, and the one above that made it explore. Higher layers could take over by suppressing the outputs of the layers below, while those lower layers kept running. Pip's obstacle rule does the same job as that lowest layer, in a much simpler way. Letting the bump switch override it is a simple form of one behaviour taking priority over another, though in Brooks's design it is the higher layers that override the lower ones.
- **Planning instead of reacting.** A robot that knows where the walls are can plan a path round them before it moves, which is what a [costmap](/atlas/concept/costmap) and the [A* algorithm](/atlas/concept/a-star-algorithm) are for. Larger systems organise many behaviours with [behaviour trees](/atlas/concept/behavior-trees).
- **Smoother reactions.** Instead of "close: spin, far: go", make the speed depend on the distance: slower as the wall gets nearer. That is the first step from on/off decisions towards [PID control](/atlas/concept/pid-controller).

## Try it

- **Tune the threshold.** Try `NEAR_CM` at 10, 20 and 40 cm and watch where Pip turns. Then raise the speed in `forward()` and see which threshold now causes bumps.
- **See the dither.** Run the first sketch with Pip parked about 20 cm from a wall, then the second. The difference is hysteresis at work.
- **Break the loop on screen.** In the [Sense–Think–Act demo](/visualizer/sense-think-act), switch off one stage and watch the robot fail.
- **Revisit the sensor.** The Quick Lesson on [how an ultrasonic sensor measures distance](/shorts/ultrasonic-sensor), and the Atlas entries on the [ultrasonic sensor](/atlas/concept/ultrasonic-sensor) and the [sense–think–act loop](/atlas/concept/sense-think-act-loop).

## What's next

Pip now drives, sees and decides. It will also, sooner or later, do something you did not expect. In [When Things Go Wrong](/courses/build-your-first-robot-pip/07-when-things-go-wrong) you learn to find the cause step by step instead of guessing.

## Sources

1. ElecFreaks, [HC-SR04 Ultrasonic Ranging Module datasheet](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf), hosted by SparkFun (2 cm to 4 m range, 15° measuring angle, 10 µs trigger, µs / 58 = cm, 60 ms measurement cycle).
2. Arduino Language Reference: [analogWrite()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Analog%20IO/analogWrite.adoc), [pulseIn()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Advanced%20IO/pulseIn.adoc), [delay()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Time/delay.adoc) and [millis()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Time/millis.adoc).
3. Texas Instruments, [DRV8833 Dual H-Bridge Motor Driver datasheet](https://www.ti.com/lit/ds/symlink/drv8833.pdf), SLVSAR1E, revised July 2015 (§7.3.2, Table 1: coast, reverse, forward, brake).
4. Pololu, [30:1 Micro Metal Gearmotor HP 6V](https://www.pololu.com/product/1093) (no-load speed at 6 V, stall warning).
5. CS W4733 notes, [Differential Drive Robots](https://www.cs.columbia.edu/~allen/F17/NOTES/icckinematics.pdf), Columbia University, compiled from G. Dudek and M. Jenkin, *Computational Principles of Mobile Robotics*.
6. J. Borenstein, H. R. Everett and L. Feng, [*Where am I? Sensors and Methods for Mobile Robot Positioning*](https://courses.cs.duke.edu/spring06/cps296.1/handouts/robot%20positioning%2096.pdf), University of Michigan, April 1996 (§4.1 ultrasonic error sources).
7. R. A. Brooks, [A robust layered control system for a mobile robot](https://ieeexplore.ieee.org/document/1087032), *IEEE Journal of Robotics and Automation* 2(1), 1986, pp. 14–23; earlier version as [MIT AI Memo 864](https://people.csail.mit.edu/brooks/papers/AIM-864.pdf), September 1985 (§2.1, levels of competence).
8. V. Braitenberg, *Vehicles: Experiments in Synthetic Psychology*, MIT Press, 1984.
9. cppreference.com, [Arithmetic operators](https://en.cppreference.com/w/cpp/language/operator_arithmetic) (unsigned overflow wraps modulo 2ⁿ).
