---
updated: 2026-12-01
reviewed: 2026-12-01
---

## The idea in one sentence

A hobby servo is a motor, a gearbox, a **position sensor** and a small control circuit in one case: a **control signal** says which angle you want, the sensor says where the shaft really is, and the circuit drives the motor until the two match, so the servo **moves to an angle and holds it**, and **pushes back** if you push it away.

## A motor that knows where it is

Pip's [DC gearmotors](/atlas/concept/dc-motor) spin as long as they have power. Tell one to stop at 90° and it cannot: it has no idea where its shaft is. An arm joint needs the opposite. It must go to an angle and stay there while gravity pulls on it.

That is what a [servo](/atlas/concept/servo-motor) does. Pololu puts it simply: a servo "takes care of getting the output to the commanded position by monitoring the output and applying power accordingly", and "if you push against a servo, it will push back to try to maintain its position" ([Pololu](https://www.pololu.com/blog/12/introduction-to-servos)).

## What is inside

SparkFun took a hobby servo apart and found "the gears, DC motor, position potentiometer, and a small PCB" ([SparkFun](https://learn.sparkfun.com/tutorials/526)). Four parts, four jobs:

1. **A small DC motor.** It spins fast with little [torque](/atlas/concept/torque), like the motor inside each of Pip's gearmotors.
2. **A gearbox.** It trades speed for torque. The FS5115M on Ari's shoulder has a gear ratio of 1/300, with copper gears ([FEETECH](https://www.pololu.com/file/0J1270/FS5115M-specs.pdf)); the little FS90 on the gripper uses nylon and POM plastic gears ([FEETECH](https://www.pololu.com/file/0J1435/FS90-specs.pdf)). See [gear ratio](/atlas/concept/gear-ratio).
3. **A position sensor.** A **potentiometer** "attached to the rotating shaft to sense the position" (SparkFun). Turn the shaft and its reading changes, so the circuit always knows the angle.
4. **A control circuit.** A chip, plus transistors that SparkFun suspects are "probably in an H-bridge configuration", so current can flow either way and the motor can turn either way: the same [H-bridge](/atlas/concept/h-bridge) idea as Pip's motor driver, shrunk inside the case.

Three wires come out. Arduino's Servo library page gives the usual colours: power "typically red", ground "typically black or brown", and signal "typically yellow, orange or white" ([Arduino](https://reference.arduino.cc/reference/en/libraries/servo)). Check before you connect: Pololu warns "You are almost guaranteed to instantly destroy a servo if you connect power backwards" ([Pololu](https://www.pololu.com/blog/16/electrical-characteristics-of-servos-and-introduction-to-the-servo-control-interface)).

A positional servo does not spin all the way round. "Most servos have about 150 to 200 degrees of range" ([Pololu](https://www.pololu.com/blog/12/introduction-to-servos)). The FS5115M travels 180° over its pulse range, against a mechanical limit of 200° (FEETECH datasheet); the FS90 travels about 120° ([Pololu](https://www.pololu.com/product/2818)), which FEETECH also lists as its mechanical limit.

## The loop: how it holds an angle

The circuit runs a **closed loop**, a [feedback loop](/atlas/concept/feedback-loop) like Pip's line follower, but inside one part:

1. **Read the command.** The signal says "go to 90°".
2. **Read the sensor.** The potentiometer says the shaft is at 60°.
3. **Compare.** The difference, 30°, is the **error**.
4. **Act.** Drive the motor towards the target.
5. **Repeat**, until the error is gone. Then stop driving.

SparkFun's description: the circuit "measures the width of the incoming pulse and applies current to the motor to turn the shaft, until the potentiometer indicates that the position corresponds to the incoming pulse width" ([SparkFun](https://learn.sparkfun.com/tutorials/526)).

In a classic analog servo the comparison is done with pulses. "A potentiometer turned by the output shaft sets the pulse duration of a monostable triggered by the input control pulse. The two pulses are compared and the difference in duration between them provides an error signal" ([DesignSpark](https://www.rs-online.com/designspark/microcontroller-interfaces-rc-servos)). And: "The longer the error pulse, the faster the motor turns, slowing down as the error shrinks until it stops when the error reaches zero." A big error means a hard push; a small one, a gentle push.

**Now push it.** Twist the horn while the servo holds 90° and the shaft moves, say to 85°. The potentiometer sees it, an error appears, and the circuit drives the motor back. That is why it **pushes back**, and why it is the right part for an arm joint: when gravity pulls the arm down a little, the servo lifts it back.

## The control signal

How does the board tell the servo which angle? With a **pulse**: the signal wire goes high for a short time, then low, over and over. The **width** of each pulse is the command.

- **The pulse width.** "The normal pulse width range is 1.0 ms to 2.0 ms", "with 1.5 ms corresponding to the servo's 'neutral' point" ([Pololu](https://www.pololu.com/blog/16/electrical-characteristics-of-servos-and-introduction-to-the-servo-control-interface)).
- **How often.** "The typical pulse period is around 20 ms, which corresponds to a frequency of 50 Hz" ([Pololu](https://www.pololu.com/blog/17/servo-control-interface-in-detail)). And "the exact frequency does not matter" (Pololu, blog 16): the servo reads the width, not the gaps between pulses.

That is a form of [PWM](/atlas/concept/pwm-signal), but read differently from Pip's motor speed. A 1.5 ms pulse every 20 ms is on for only 1.5 ÷ 20 = 7.5% of the time; the servo does not care about that percentage, only the 1.5 ms.

**There is no standard range.** Pololu: "there is no standard minimum and maximum pulse width", and "moving from 1.0 ms to 2.0 ms will yield about 90 degrees of servo movement" on a typical servo (blog 17). So read your datasheet:

| Servo | Pulse range | Travel over that range | Neutral |
|---|---|---|---|
| FEETECH FS5115M (Ari's base, shoulder, elbow) | 500–2,500 µs | 180° | 1,500 µs |
| FEETECH FS90 (Ari's gripper) | 900–2,100 µs | about 120° | 1,500 µs |

Sources: FEETECH [FS5115M](https://www.pololu.com/file/0J1270/FS5115M-specs.pdf) and [FS90](https://www.pololu.com/file/0J1435/FS90-specs.pdf) datasheets; the FS90's travel is from [Pololu](https://www.pololu.com/product/2818), as FEETECH leaves it blank. (1,000 µs = 1 ms.)

### Worked example: angle to pulse

For the FS5115M, 2,000 µs of pulse range covers 180°, so each degree is 2,000 ÷ 180 ≈ **11.1 µs**:

- 90° → 500 + 90 × 11.1 ≈ **1,500 µs**, the neutral point.
- 45° → 500 + 45 × 11.1 ≈ **1,000 µs**.
- 1 µs → 180 ÷ 2,000 = **0.09°**.

For the FS90, 1,200 µs covers 120°: **10 µs per degree**. Same idea, different numbers. That is why the code below tells the library each servo's range.

## The Arduino Servo library

You do not have to time pulses yourself. Arduino's Servo library does it in the background, and "supports up to 12 motors on most Arduino boards" ([Arduino](https://reference.arduino.cc/reference/en/libraries/servo)). Its source file, `Servo.h`, sets the defaults ([arduino-libraries/Servo](https://github.com/arduino-libraries/Servo/blob/master/src/Servo.h)):

| Setting | Value | Meaning |
|---|---|---|
| `MIN_PULSE_WIDTH` | 544 µs | "the shortest pulse sent to a servo" |
| `MAX_PULSE_WIDTH` | 2,400 µs | "the longest pulse sent to a servo" |
| `DEFAULT_PULSE_WIDTH` | 1,500 µs | "default pulse width when servo is attached" |
| `REFRESH_INTERVAL` | 20,000 µs | "minimum time to refresh servos in microseconds" |

The commands you need, in the library's own words:

- `attach(pin, min, max)` "Attaches to a pin setting min and max values in microseconds"; without them, "default min is 544, max is 2400".
- `write(angle)` "Sets the servo angle in degrees", from 0 to 180.
- `writeMicroseconds(us)` "Sets the servo pulse width in microseconds".
- `read()` "Gets the last written servo pulse width as an angle between 0 and 180." Note the word *written*: the board only knows what it **asked for**, not where the shaft really is. The feedback stays inside the servo.
- `detach()` "Stops an attached servos from pulsing its I/O pin."

Why give `min` and `max`? With the defaults, 0° to 180° is spread over 544 to 2,400 µs, so `write(90)` sends about 544 + 90 × (2,400 − 544) ÷ 180 = **1,472 µs**, not the FS5115M's 1,500 µs neutral. With `attach(pin, 500, 2500)`, the library's 0–180 matches the FS5115M's own 500–2,500 µs, and `write(90)` sends 1,500 µs. (On the Uno the library stores `min` and `max` in 4 µs steps; 500 and 2,500 fit exactly, and so do the FS90's 900 and 2,100.)

One catch for later: "On boards other than the Mega, use of the library disables analogWrite() (PWM) functionality on pins 9 and 10, whether or not there is a Servo on those pins" (Arduino). On the Uno the library times its pulses with Timer1, the timer behind those two pins ([ServoTimers.h](https://github.com/arduino-libraries/Servo/blob/master/src/avr/ServoTimers.h)). Pip's motor sketch in [First Moves](/courses/build-your-first-robot-pip/04-first-moves) uses `analogWrite` on pins 9 and 10. Remember that when Ari joins Pip in lesson 9.

## First program: move slowly, then hold

Wire one FS5115M: signal to Uno pin 5, red to the servo pack's +, black or brown to the pack's −, and the pack's − to the Uno's GND (the **one ground** from lesson 1). Clamp the servo down, horn free.

```cpp
// Ari: move one servo slowly between two angles, and hold
#include <Servo.h>

const int SHOULDER_PIN = 5;
const int STEP_MS = 20;    // one degree per 20 ms = 50 degrees a second

Servo shoulder;
int angle = 90;            // the angle we last asked for

// Step one degree at a time towards target
void moveSlowly(Servo &s, int &current, int target) {
  target = constrain(target, 0, 180);
  while (current != target) {
    current += (target > current) ? 1 : -1;
    s.write(current);
    delay(STEP_MS);
  }
}

void setup() {
  shoulder.attach(SHOULDER_PIN, 500, 2500);  // FS5115M: 500-2500 us = 180 degrees
  shoulder.write(angle);                     // start at 90 degrees (1500 us)
  delay(1000);
}

void loop() {
  moveSlowly(shoulder, angle, 45);
  delay(2000);             // hold: push the horn gently and feel it push back
  moveSlowly(shoulder, angle, 135);
  delay(2000);
}
```

Read it as the board does. `setup()` attaches the servo with the FS5115M's own range and asks for 90°. Then `loop()` steps towards 45°, one degree every 20 ms, waits two seconds, and steps to 135°.

Why step at all? `write(45)` on its own works, but the servo then goes as fast as it can: 0.25 seconds per 60° at 4.8 V with no load for the FS5115M (FEETECH). On an arm, that jerk shakes the cup loose. Our steps make 50° a second, much slower than the servo's limit, so it follows each step smoothly. A 20 ms step also matches the library's 20,000 µs refresh, so each angle goes out as at least one pulse before the next one replaces it. Lesson 4 makes this smoother still.

During the `delay(2000)`, nothing in the code is moving the servo, yet it holds. The library keeps sending the same pulse, and the loop inside the servo does the rest.

## Power, briefly

Lesson 1 did the sums. FEETECH gives the FS5115M's stall current as 1.3 A at 4.8 V and the FS90's as 700 mA, while the Uno's USB fuse opens above 500 mA ([Arduino](https://store.arduino.cc/products/arduino-uno-rev3)). So servo power comes from Ari's own 4.8 V pack, never from the Uno's 5V pin. Pololu's FS5115M page notes that it "can work with both 5 V and 3.3 V servo signals" ([Pololu](https://www.pololu.com/product-info-merged/3426)), so the Uno's signal pin drives it directly.

## Positional or continuous rotation?

Some servos look identical but spin all the way round. In a **continuous-rotation** servo the pulse sets **speed and direction**, not angle: its nulling trimpot is "typically set so that a 1.5 mSec pulse stops the motor" ([SparkFun](https://learn.sparkfun.com/tutorials/526)). FEETECH's FS90R, the FS90's continuous cousin, stops at 1,500 µs, turns one way from 1,500 down to 700 µs and the other way from 1,500 up to 2,300 µs, at up to 80 RPM at 4.8 V ([FEETECH](https://www.pololu.com/file/0J1867/FS90R.pdf)).

It cannot be told "go to 90° and stay", so it is a small wheel motor, not an arm joint. Ari's four servos are all **positional**.

## Analog or digital?

Both kinds take the same pulses. The difference is inside:

- **Analog** servos, like the FS90 (its datasheet says "Analog comparator"), do the comparison with analog circuits, timed by your pulses. Pololu found that each command pulse is "immediately followed by a pulse of current as the servo tries to push back", so at slower pulse rates "its torque also goes down" ([Pololu](https://www.pololu.com/blog/17/servo-control-interface-in-detail)).
- **Digital** servos "have an internal microcontroller" (Pololu, same source), and drive the motor in much quicker pulses of their own: DesignSpark gives "300Hz, up from the original 50Hz" ([DesignSpark](https://www.rs-online.com/designspark/microcontroller-interfaces-rc-servos)).

The FS5115M is not clear-cut: Pololu sells it as an "analog servo" ([Pololu](https://www.pololu.com/product-info-merged/3426)), but FEETECH's own datasheet lists its control system as a "Digital comparator".

They also differ when the signal stops. For analog servos, "if you stop sending pulses, the servos will stop trying to hold a position and effectively turn off", while "some digital servos continue holding the most recent position even if the control signal goes away" (Pololu, blog 17). For Ari that matters: after `detach()`, a crash or a reset, the analog FS90 gripper lets go, and neither source says whether the FS5115M keeps holding. **Assume the shoulder lets go** and the arm drops.

## When it goes wrong

- **The servo twitches while it should be still.** Pololu: "any slight jitter in the pulse width will cause corresponding twitching in the servo output" (blog 17). Check the wiring, the one ground and the supply. SparkFun adds that underpowered servos hunt back and forth near the target and "might also audibly hum, or repeatedly reset".
- **It hums or grinds at one end.** It is pushing against its end stop: SparkFun warns servos driven too far "hum, or grind their gears". Reduce the angle; lesson 7 finds each joint's safe limits.
- **The arm leaps at power-up.** On power-up a servo "will instantly try with all its might to head for the position" (Pololu, blog 12). Start in a pose close to the first command, and keep hands clear.
- **The arm drops when the sketch stops.** The servos have lost their pulses and stopped holding. Support the arm before uploading or resetting.
- **The board resets as the servo moves.** Servo power is coming from the board. Use the pack and join the grounds.
- **It turns the wrong way for your design.** Mirror it in code: send `180 - angle`.

## Going further

- **Deadband, in numbers.** The circuit does not chase every tiny error. DesignSpark: "the motor drive is cut off when a certain minimum error pulse width is achieved, introducing a short 'deadband' zone around the target position", which "stops the motor jittering once it has stopped". FEETECH gives the deadband width as **≤ 4 µs** for the FS5115M and **10 µs** for the FS90. With 11.1 µs per degree, 4 µs is about **0.36°**; with 10 µs per degree, 10 µs is about **1°**. The FS90R's is 90 µs, so on a continuous servo "stop" is a band, not a point. Pololu notes that the term "gets used sloppily" (blog 17, comments), so compare datasheets with care.
- **A proportional controller, roughly.** "The longer the error pulse, the faster the motor turns" is **proportional control**: the push grows with the error, the P in a [PID controller](/atlas/concept/pid-controller). Pololu cautions that "Servos are usually not going to just have proportional control" (blog 17, comments), so treat P as a model, not a wiring diagram.
- **Why a loaded servo buzzes.** Inside the deadband there is "no 'holding force'" (DesignSpark). Hang Ari's forearm off the shoulder and gravity pulls the shaft until the error leaves the deadband; then the circuit pushes back. So the servo holds the arm **slightly short of the target**, pushing in bursts. Pololu measured it: "As I pushed harder, the servo pushes back for a longer time after each command pulse", and at slow pulse rates "the output torque has enough ripple that it is easy to feel" (blog 17). Those bursts are the buzz you hear from a servo holding a load, and that small steady error is typical of proportional control.
- **Torque costs current.** FEETECH lists the FS5115M's torque constant as 9 kg·cm per amp (FEETECH). As a rough estimate, holding lesson 1's worst-case 2.06 kg·cm at the shoulder takes about 2.06 ÷ 9 ≈ **0.23 A** on top of the 6 mA idle. Check it with a multimeter in series with the servo's power lead.
- **Stall versus rated.** At 4.8 V, Ari's pack voltage, the FS5115M's stall torque is 14 kg·cm, but its rated torque is 4.5 kg·cm, at a rated current of 450 mA (FEETECH). Lesson 1's margin rule came from that gap.
- **Servos that report back.** The feedback normally stays inside. Pololu's FS5115M-FB is an FS5115M "specially modified to provide access to the feedback potentiometer through a fourth (green) wire", so the board can "directly measure the position of the output" ([Pololu](https://www.pololu.com/product/3443/specs)): the start of [calibration](/courses/robot-arms-build-ari/07-calibration) by measurement, not by eye.

## Try it

- **Feel the loop.** Run the sketch and, during the hold, push the horn gently. Feel it push back, then let go and watch it return.
- **Compare the ranges.** Change `attach` to plain `attach(SHOULDER_PIN)`, upload, and compare where the horn sits at 45° and 135° with the 500–2500 version.
- **Watch it.** The Quick Lessons [Servo Motor Explained](/shorts/servo-motor), [Feedback Control Explained](/shorts/feedback-control) and [Gain and Damping](/shorts/gain-and-damping).
- **On screen.** Tune a loop in the [PID visualizer](/visualizer/pid): turn the gain up and watch it overshoot.
- **Read more in the Atlas:** [servo motor](/atlas/concept/servo-motor), [feedback loop](/atlas/concept/feedback-loop), [PWM](/atlas/concept/pwm-signal), [encoder](/atlas/concept/encoder) and [stepper motor](/atlas/concept/stepper-motor), a different way to hold a position.

## What's next

Ari has four servos, but how many ways can it move? In [Joints and Degrees of Freedom](/courses/robot-arms-build-ari/03-joints-and-degrees-of-freedom) you count them.

## Sources

1. Pololu, [Introduction to servos](https://www.pololu.com/blog/12/introduction-to-servos) (monitors output; pushes back; 150–200° range; full force at power-up).
2. Pololu, [Electrical characteristics of servos and introduction to the servo control interface](https://www.pololu.com/blog/16/electrical-characteristics-of-servos-and-introduction-to-the-servo-control-interface) (reversed power; 1.0–2.0 ms, 1.5 ms neutral; 50 Hz, exact frequency does not matter).
3. Pololu, [Servo control interface in detail](https://www.pololu.com/blog/17/servo-control-interface-in-detail) (20 ms period; no standard range; analog and digital behaviour; pulses stopping; jitter; push-back measurements; comments on deadband and proportional control).
4. SparkFun, [Hobby Servo Tutorial](https://learn.sparkfun.com/tutorials/526) (inside a servo; the feedback loop; continuous rotation; hunting, humming, end stops).
5. B. Marshall, [Microcontroller Interfaces: RC Servos](https://www.rs-online.com/designspark/microcontroller-interfaces-rc-servos), DesignSpark (RS), 29 April 2024 (error pulse, deadband, no holding force, 300 Hz digital servos).
6. Arduino, [Servo library reference](https://reference.arduino.cc/reference/en/libraries/servo) (12 servos; pins 9 and 10; wire colours) and [Servo.h](https://github.com/arduino-libraries/Servo/blob/master/src/Servo.h) in arduino-libraries/Servo (pulse defaults, refresh interval, method descriptions), with [Servo.cpp](https://github.com/arduino-libraries/Servo/blob/master/src/avr/Servo.cpp) (angle-to-pulse mapping) and [ServoTimers.h](https://github.com/arduino-libraries/Servo/blob/master/src/avr/ServoTimers.h) (Timer1 on the Uno).
7. FEETECH, [FS5115M product specification](https://www.pololu.com/file/0J1270/FS5115M-specs.pdf), edition A/0, 2021 (gear ratio, copper gears, "Digital comparator", pulse range, travel, deadband, speed, stall and rated torque and current, torque constant).
8. FEETECH, [FS90 product specification](https://www.pololu.com/file/0J1435/FS90-specs.pdf) (plastic gears, analog comparator, pulse range, 120° mechanical limit, deadband) and [FS90R product specification](https://www.pololu.com/file/0J1867/FS90R.pdf) (continuous rotation: stop at 1,500 µs, 700–2,300 µs, 80 RPM at 4.8 V, 90 µs deadband).
9. Pololu, [FEETECH High-Torque Servo FS5115M](https://www.pololu.com/product-info-merged/3426) (sold as analog; 5 V and 3.3 V signals), [FEETECH FS90 Micro Servo](https://www.pololu.com/product/2818) (about 120° over 900–2,100 µs) and [FS5115M-FB with Position Feedback](https://www.pololu.com/product/3443/specs) (fourth wire to the feedback potentiometer).
10. Arduino, [Arduino UNO Rev3](https://store.arduino.cc/products/arduino-uno-rev3), store page (500 mA USB polyfuse).
