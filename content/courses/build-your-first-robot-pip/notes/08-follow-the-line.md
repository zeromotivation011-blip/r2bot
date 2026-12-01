---
updated: 2026-12-01
reviewed: 2026-12-01
---

## The idea in one sentence

A line-following robot shines infrared light at the floor and measures how much bounces back: a **dark line reflects less than a pale floor**, so with **two sensors**, one each side of the line, Pip can tell *which side* the line has drifted to and **steer towards it**, repeating this **sense, decide, steer** loop hundreds of times a second.

## From walls to lines

In [Decisions](/courses/build-your-first-robot-pip/06-decisions) Pip looked *ahead* and turned away from walls. Now it looks *down*. The [sense–think–act loop](/atlas/concept/sense-think-act-loop) is the same, but instead of one big turn away from a wall, Pip makes a stream of small corrections.

## How a reflective infrared sensor works

A reflective sensor is two parts side by side, pointing the same way: an **infrared LED** and a **phototransistor**, which passes more current the more infrared light falls on it. The common Vishay TCRT5000 puts both in one package "which blocks visible light". Its feature list gives the emitter wavelength as 950 nm and its characteristics table a peak wavelength of at least 940 nm: infrared, invisible to the eye ([Vishay datasheet](https://www.vishay.com/docs/83760/tcrt5000.pdf)).

A pale floor sends a lot of the LED's light back to the phototransistor; black tape absorbs most of it. So the sensor does not see colour: it measures **how much of its own light comes back**.

**Height matters.** The TCRT5000's output peaks at **2.5 mm** from the surface and stays above 20% of that peak from 0.2 mm to 15 mm ([Vishay datasheet](https://www.vishay.com/docs/83760/tcrt5000.pdf)). Pololu gives its QTR-1A an optimal sensing distance of **3 mm** and a recommended maximum of **6 mm** ([Pololu](https://www.pololu.com/product/2458)). Over a black line on white, the QTR-1A's line and floor readings are far apart at 1/8 in (about 3 mm) but much closer at 3/8 in (about 9.5 mm), where a simple on/off reading "will probably fail" (same source). Pip needs a bracket that holds the sensors a few millimetres above the floor, on a chassis that does not rock.

### Analog, digital and timed outputs

- **Analog.** The QTR-1A's phototransistor and a pull-up resistor form a voltage divider whose output runs from 0 V to the supply, so a dark line reads high: "Lower output voltage is an indication of greater reflection" ([Pololu](https://www.pololu.com/product/2458)). On an Uno, `analogRead()` turns 0–5 V into 0–1023, about 4.9 mV per step, in about 100 µs ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Analog%20IO/analogRead.adoc)), so reading two sensors takes about 0.2 ms.
- **Digital.** SunFounder's TCRT5000 module compares the sensor voltage with a level set by a small potentiometer, using an LM393 comparator; `digitalRead()` gives 0 on white and 1 on a black line ([SunFounder](https://docs.sunfounder.com/projects/sf-components/en/latest/component_track_module.html)). Modules differ, so test the polarity over tape and floor before trusting it.
- **Timed.** The board drives the QTR-1RC's output pin high, then switches it to an input and times how long the voltage takes to fall: "Shorter decay time is an indication of greater reflection", from "several dozen microseconds" with strong reflection to "a few milliseconds" with none ([Pololu](https://www.pololu.com/product/2459)).

This lesson uses **analog sensors**, because seeing real numbers is the best way to understand thresholds. Wire each QTR-1A's VIN to 5 V, GND to GND, and OUT to an analog pin: **left sensor to A0, right sensor to A1**. Each draws about 17 mA ([Pololu](https://www.pololu.com/product/2458)).

## Thresholds and calibration

Line or floor? The dividing number is the **threshold**. Do not guess it, because every sensor, height, floor and room reads differently. **Calibrate** instead: record the lightest and darkest reading each sensor sees, and put the threshold between them.

Pololu's library works this way: you "slide it across the line" for about 5 seconds, and afterwards readings run from 0 for the brightest surface seen to 1000 for the darkest ([Pololu QTRSensors usage notes](https://pololu.github.io/qtr-sensors-arduino/md_usage.html)).

### Worked example (example numbers: measure your own)

During calibration Pip's left sensor reads **60** at lowest, on white card (60 × 4.9 mV ≈ 0.29 V), and **900** at highest, on black tape (about 4.41 V). The threshold halfway between is (60 + 900) ÷ 2 = **480**: above it, "line"; below, "floor".

The right sensor reads 110 and 780, so its threshold is **445**. One shared number would make one side more eager than the other, so each sensor gets its own.

The gap, 840 counts on the left, is your **contrast**: room for readings to wobble without crossing the threshold. If it is small, lower the sensors or find a darker line.

## One sensor or two

**One sensor** knows only "on the line or not": over the middle of the line it reads "dark" whether Pip drifts left or right. So it rides one **edge** instead (dark, steer out; light, steer back), always zig-zagging.

**Two sensors** reveal the direction. Mount them slightly wider apart than the line, so that when Pip is centred **both see floor**. If the **left** sensor sees the line, the line has drifted left, so Pip **steers left** to get back over it. Pololu builds its courses from 3/4 in (about 19 mm) black electrical tape on white posterboard ([Pololu course guide](https://www.pololu.com/docs/0J22/all)); with that tape, sensors 25 mm apart sit 3 mm outside each edge.

## The two-sensor sketch

Motor wiring and helpers are unchanged from [Decisions](/courses/build-your-first-robot-pip/06-decisions): DRV8833 AIN1/AIN2 (left motor) on pins 9 and 10, BIN1/BIN2 (right motor) on pins 3 and 11. The ultrasonic sensor can stay on pins 7 and 8; this sketch ignores it.

```cpp
// Pip follows a dark line with two analog reflectance sensors (bang-bang)
const int AIN1 = 9;   // left motor
const int AIN2 = 10;
const int BIN1 = 3;   // right motor
const int BIN2 = 11;
const int LEFT_SENSOR  = A0;   // dark = high reading (QTR-1A style)
const int RIGHT_SENSOR = A1;

int leftTrim  = 0;             // your values from lesson 5
int rightTrim = 0;
const int BASE = 110;          // start slow; raise it once it works

int leftMin = 1023, leftMax = 0, rightMin = 1023, rightMax = 0;
int leftThreshold, rightThreshold;

void setMotor(int in1, int in2, int speed) {
  if (speed >= 0) { analogWrite(in1, speed); analogWrite(in2, 0); }
  else            { analogWrite(in1, 0);     analogWrite(in2, -speed); }
}

void drive(int left, int right) {
  setMotor(AIN1, AIN2, left);
  setMotor(BIN1, BIN2, right);
}

// For 5 s, slide Pip by hand so both sensors pass over tape and floor
void calibrate() {
  unsigned long start = millis();
  while (millis() - start < 5000) {
    int l = analogRead(LEFT_SENSOR);
    int r = analogRead(RIGHT_SENSOR);
    if (l < leftMin)  leftMin  = l;
    if (l > leftMax)  leftMax  = l;
    if (r < rightMin) rightMin = r;
    if (r > rightMax) rightMax = r;
    delay(20);
  }
  leftThreshold  = (leftMin + leftMax) / 2;
  rightThreshold = (rightMin + rightMax) / 2;
}

void setup() {
  Serial.begin(115200);
  delay(2000);                       // get ready to sweep
  calibrate();
  Serial.print("L "); Serial.print(leftMin);  Serial.print("-"); Serial.println(leftMax);
  Serial.print("R "); Serial.print(rightMin); Serial.print("-"); Serial.println(rightMax);
  delay(3000);                       // three seconds to put Pip on the line
}

void loop() {
  bool leftOnLine  = analogRead(LEFT_SENSOR)  > leftThreshold;    // SENSE
  bool rightOnLine = analogRead(RIGHT_SENSOR) > rightThreshold;

  if (leftOnLine && !rightOnLine) {          // THINK: line drifted left
    drive(0, BASE);                          // ACT: steer left
  } else if (rightOnLine && !leftOnLine) {   // line drifted right
    drive(BASE, 0);                          // steer right
  } else if (!leftOnLine && !rightOnLine) {  // line between the sensors
    drive(BASE + leftTrim, BASE + rightTrim);
  } else {                                   // both dark: a crossing or a finish bar
    drive(0, 0);
  }
}
```

- **Check the printout.** If a sensor's minimum and maximum are close together, it never saw both surfaces: sweep again, or lower it towards 3 mm.
- **Steering by stopping one wheel.** `drive(0, BASE)` stops the left wheel, so Pip pivots about it: the point midway between the wheels moves on a circle of radius *l*/2, where *l* is the distance between the wheels ([Columbia University notes](https://www.cs.columbia.edu/~allen/F17/NOTES/icckinematics.pdf)). That is the tightest curve this sketch can follow.
- **Both dark means stop.** Straddling the line, both sensors see dark only at a crossing, a wide patch or a finish bar.

Test with the wheels in the air first, as in lesson 5: slide tape under each sensor and check that the correct wheel stops. Then try a gentle oval.

## Why bang-bang wobbles, and speed against curvature

On a straight, Pip zig-zags: every correction is either nothing or a full pivot. This is [bang-bang control](/atlas/concept/bang-bang-control). Pololu's simple 3pi follower, which also turns by stopping one wheel, follows the curves "without ever completely losing the line", but with "a lot of unnecessary shaking on the curves" ([Pololu 3pi guide](https://www.pololu.com/docs/0J21/all), §7.b).

There is a worse failure. With the sensors outside the line, **"both see floor" means centred, but also means completely lost**. If Pip cannot turn fast enough, the line passes under a sensor and out the other side; Pip then reads "centred" and drives straight off the track.

### Worked example

How long does Pip have? Assume Pip, centred, meets a curve of radius *R* = 15 cm (about the 6 in radius curves in Pololu's 3pi guide, §7.c) bending towards the left sensor, which sits 3 mm outside the 19 mm tape, and does not turn. After Pip travels *s*, the line has moved sideways by *d*, where *s* = √(2*Rd* − *d*²).

- The line must move **3 mm** before the sensor sees it: *s* ≈ **3.0 cm**.
- The sensor loses it when the line has moved **22 mm** (3 mm plus the 19 mm tape): *s* ≈ **7.8 cm**.

So Pip has about **4.8 cm** of travel between "I see it" and "I've lost it" in which to turn. At the 40 cm/s of lesson 6's example, that is about **120 ms**; at 100 cm/s, about **48 ms**, part of which the motors need just to respond. Double the speed and you halve the time.

The wheels set a second limit. During a pivot about one wheel, the robot turns at the moving wheel's speed ÷ *l*, while its centre moves at half that wheel's speed ([Columbia University notes](https://www.cs.columbia.edu/~allen/F17/NOTES/icckinematics.pdf)). If Pip mixes pivots with straight runs at the same wheel speed, the fraction of the time it must pivot to follow a curve of radius *R* works out as *l* ÷ (*R* + *l*/2). With wheels *l* = 9 cm apart (measure yours) that is 9 ÷ 19.5 ≈ **46%** at *R* = 15 cm. Below *R* = *l*/2 = 4.5 cm it would need more than 100%, and no code will get it round.

Both sums say: **slow down for tight curves**, or steer more smoothly.

## Step up: a row of sensors and proportional steering

Two sensors say *which side*. A row says *how far*. Pololu's QTR-8A has eight sensors 9.525 mm apart, each with its own analog output, and two of them can be broken off to make a six-sensor and a two-sensor module ([Pololu](https://www.pololu.com/product/960)). Six suits an Uno, which has six analog inputs, A0 to A5 ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Analog%20IO/analogRead.adoc)).

Number the sensors 0 to 5 from left to right, calibrate each to 0 (floor) to 1000 (line), and take a weighted average of their positions ([Pololu QTR library](https://www.pololu.com/docs/0J19/all), §3):

**position = (0 × v₀ + 1000 × v₁ + 2000 × v₂ + …) ÷ (v₀ + v₁ + v₂ + …)**

0 means the line is under sensor 0, 1000 under sensor 1, and so on; with six sensors the middle is **2500**.

**Worked example.** Readings, left to right: 0, 0, 200, 900, 100, 0. Top: 2000 × 200 + 3000 × 900 + 4000 × 100 = **3,500,000**. Bottom: 200 + 900 + 100 = **1,200**. Position ≈ **2917**, so the **error** is 2917 − 2500 = **+417**: the line is a little to the right.

Now the turn can match the error: **left = base + Kp × error**, **right = base − Kp × error**. With *Kp* = 0.1, Pololu's suggested starting value, the correction is about 42: left wheel 152, right 68 at a base of 110, a gentle curve back to the line. This is the **P** of a [PID controller](/atlas/concept/pid-controller). Pololu adds a derivative term, which reacts to how fast the error changes and damps the swing; it finds "the integral term is usually not necessary for line following", and notes that *Kd* is usually much bigger than *Kp*, suggesting about 5 to start ([Pololu QTRSensors usage notes](https://pololu.github.io/qtr-sensors-arduino/md_usage.html)).

Keep the motor pins, `setMotor()` and `drive()` from the two-sensor sketch, and replace the rest with:

```cpp
const int N = 6;
const int SENSOR_PIN[N] = {A0, A1, A2, A3, A4, A5};  // sensor 0 on Pip's left
int minRaw[N], maxRaw[N];
long lastPosition = 2500;

const int   BASE = 110;
const float KP = 0.1;            // Pololu's suggested starting points:
const float KD = 5.0;            // tune both on your own robot
long lastError = 0;
unsigned long lastTick = 0;

void setup() {
  for (int i = 0; i < N; i++) { minRaw[i] = 1023; maxRaw[i] = 0; }
  delay(2000);                   // then sweep all six for 5 s
  unsigned long start = millis();
  while (millis() - start < 5000) {
    for (int i = 0; i < N; i++) {
      int raw = analogRead(SENSOR_PIN[i]);
      if (raw < minRaw[i]) minRaw[i] = raw;
      if (raw > maxRaw[i]) maxRaw[i] = raw;
    }
    delay(20);
  }
  delay(3000);                   // put Pip on the line
}

long readPosition() {
  long weighted = 0, total = 0;
  bool seen = false;
  for (int i = 0; i < N; i++) {
    if (maxRaw[i] <= minRaw[i]) continue;   // not calibrated: skip
    long v = map(analogRead(SENSOR_PIN[i]), minRaw[i], maxRaw[i], 0, 1000);
    v = constrain(v, 0, 1000);
    if (v > 200) seen = true;    // our choice: "clearly on the line"
    weighted += v * 1000L * i;
    total += v;
  }
  if (!seen) return (lastPosition < 2500) ? 0 : 5000;  // lost: head for the last side
  lastPosition = weighted / total;
  return lastPosition;
}

void loop() {
  if (millis() - lastTick < 5) return;   // fixed 5 ms period keeps D consistent
  lastTick = millis();

  long error = readPosition() - 2500;    // + means the line is to the right
  int correction = KP * error + KD * (error - lastError);
  lastError = error;

  drive(constrain(BASE + correction, 0, 255),
        constrain(BASE - correction, 0, 255));
}
```

- **`map()` then `constrain()`.** `map()` rescales with integer maths but does not limit the result, hence `constrain()` ([Arduino reference: map()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Math/map.adoc), [constrain()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Math/constrain.adoc)). It divides by maximum minus minimum, so an uncalibrated sensor is skipped rather than divided by zero; and `total` is never zero when used, because `seen` needs a reading above 200.
- **Remembering the line.** When no sensor sees the line, `readPosition()` returns the end it was last seen at, so Pip turns back towards it, as Pololu's library does: if sensor 4 is the rightmost and the robot ends up completely off the line to the left, it "will continue to return 4000" ([Pololu QTR library](https://www.pololu.com/docs/0J19/all), §3). That cures the two-sensor "lost looks like centred" problem.
- **Signs and timing.** Pololu warns "it is very important you get your signs right, or else the control loop will be unstable" ([Pololu QTRSensors usage notes](https://pololu.github.io/qtr-sensors-arduino/md_usage.html)): if Pip swings *away* from the line, swap the signs. The D term is a difference between readings, so a fixed loop period keeps it consistent.

Tune at a slow speed, then raise it and retune: that is how Pololu ran its 3pi at maximum speed on 6 in radius curves, "all by finding the right PID parameters" ([Pololu 3pi guide](https://www.pololu.com/docs/0J21/all), §7.c).

## When the light changes

A reflectance sensor measures *all* the infrared reaching it. Vishay: "any light that reaches the detector will cause unwanted current and falsify the results", and "Daylight filters are insufficient" where "stable, accurate results" are needed ([Vishay application note](https://www.vishay.com/docs/80229/highresolutiondetection.pdf)). A visible-light filter must still pass infrared, or the sensor could not see its own LED.

- **Sunlight and some lamps** add infrared, and on the QTR-1A more light means a *lower* reading. If sunlight pulls the left sensor's reading over black tape down from 900 to 400, the line now sits below the 480 threshold: Pip takes it for floor and drives off the line.
- **Emitters off, then on.** Pololu's library can combine readings with the LEDs on and off to "reduce the amount of interference from uneven ambient lighting" ([Pololu QTR library](https://www.pololu.com/docs/0J19/all), §3). The QTR-8A's LEDs can be switched off through a control pin ([Pololu](https://www.pololu.com/product/960)).
- **Gloss.** A rough surface scatters light in all directions (**diffuse** reflection); a smooth one reflects it at one angle, like a mirror (**specular** reflection) ([The Physics Classroom](https://www.physicsclassroom.com/tutorial/reflection-and-mirrors/reflection/specular-vs-diffuse-reflection)). So a shiny patch, such as vinyl tape or a polished floor, can send the LED's light straight back or away from the detector, and read paler or darker than it looks.

The first defence is to **calibrate where you run**, in the light you run in. Lesson 9 takes this further.

## Common faults

| What you see | Likely cause | Fix |
|---|---|---|
| Turns away from the line | Sensors swapped, or a module that reads *low* on dark | Tape under the left sensor should stop the left wheel; flip `>` to `<` for that module |
| Fine at the desk, lost by the window | Sunlight pulling the line's reading below the threshold | Recalibrate there; shade the sensors; read emitters off and on |
| Runs off on tight curves | Too fast for the curve, or a radius below *l*/2 | Slow down; widen the curve |
| P control swings wider and wider | *Kp* too high, or a sign wrong | Halve *Kp*; check the sign; add a little *Kd* |

If none fits, use the method from [When Things Go Wrong](/courses/build-your-first-robot-pip/07-when-things-go-wrong): print what Pip reads and decides, and change one thing at a time.

## Going further

- **Lines in industry.** Automated guided vehicles follow fixed guide paths, such as a wire in the floor or magnetic tape: see [automated guided vehicle](/atlas/concept/automated-guided-vehicle).
- **Line mazes.** Add junctions and dead ends, and the robot must learn the maze to "follow the fastest possible path" ([Pololu 3pi guide](https://www.pololu.com/docs/0J21/all), §8).

## Try it

- **Watch it.** The Quick Lessons on [how a line follower follows a line](/shorts/line-follower) and [feedback control](/shorts/feedback-control).
- **Tune on screen.** Drag *P* and *D* in the [PID visualizer](/visualizer/pid), and switch off a stage in the [Sense–Think–Act demo](/visualizer/sense-think-act).
- **On the floor.** Run the two-sensor sketch round a tape oval at `BASE` 90, 130 and 170, and note where Pip first loses the line.
- **Read more in the Atlas:** [infrared sensor](/atlas/concept/infrared-sensor), [bang-bang control](/atlas/concept/bang-bang-control), [PID controller](/atlas/concept/pid-controller) and [differential drive](/atlas/concept/differential-drive).

## What's next

Real places are harder than your desk: sunlight, carpet, and things you did not plan for. In [Pip Meets the World](/courses/build-your-first-robot-pip/09-pip-meets-the-world) you prepare it for all three.

## Sources

1. Vishay Semiconductors, [TCRT5000, TCRT5000L Reflective Optical Sensor with Transistor Output](https://www.vishay.com/docs/83760/tcrt5000.pdf), document 83760, Rev. 1.7, August 2009 (package, 950 nm and 940 nm wavelength figures, 2.5 mm peak, 0.2–15 mm range).
2. R. Schaar, Vishay Semiconductors, [High Resolution Detection: Specification, Calibration, and Design-In](https://www.vishay.com/docs/80229/highresolutiondetection.pdf), application note 80229, December 2019 (ambient light, daylight filters).
3. Pololu, [QTR-1A Reflectance Sensor (2-Pack)](https://www.pololu.com/product/2458), [QTR-1RC Reflectance Sensor (2-Pack)](https://www.pololu.com/product/2459) and [QTR-8A Reflectance Sensor Array](https://www.pololu.com/product/960).
4. Pololu, [QTRSensors library usage notes](https://pololu.github.io/qtr-sensors-arduino/md_usage.html) and [Arduino Library for the Pololu QTR Reflectance Sensors](https://www.pololu.com/docs/0J19/all), §3.
5. Pololu, [Pololu 3pi Robot User's Guide](https://www.pololu.com/docs/0J21/all), §7.b–7.c and §8.
6. Pololu, [Building Line Following and Line Maze Courses](https://www.pololu.com/docs/0J22/all).
7. SunFounder, [Line Tracking Module](https://docs.sunfounder.com/projects/sf-components/en/latest/component_track_module.html).
8. Arduino Language Reference: [analogRead()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Analog%20IO/analogRead.adoc), [map()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Math/map.adoc) and [constrain()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Math/constrain.adoc).
9. CS W4733 notes, [Differential Drive Robots](https://www.cs.columbia.edu/~allen/F17/NOTES/icckinematics.pdf), Columbia University, compiled from G. Dudek and M. Jenkin, *Computational Principles of Mobile Robotics*.
10. The Physics Classroom, [Specular vs. Diffuse Reflection](https://www.physicsclassroom.com/tutorial/reflection-and-mirrors/reflection/specular-vs-diffuse-reflection).
