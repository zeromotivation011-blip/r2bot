---
updated: 2026-11-30
reviewed: 2026-11-30
---

## The idea in one sentence

A robot that only follows a timer drives **blind**: it keeps going when it should stop and drifts off its line, so it needs **sensors**, its "eyes", to tell it about the world, and the first test of any drive is on a clear floor, where you can see how it moves before anything else is added.

## A first drive: timed and blind

In [First Moves](/courses/build-your-first-robot-pip/04-first-moves) you fitted the motors and wheels and wired the DRV8833. Now Pip drives. The simplest program sets both motors to a speed, waits, then stops. A speed is a PWM value from 0 to 255, as in First Moves: PWM on each motor's IN1 with IN2 held low drives it forwards.

```cpp
// Same wiring as First Moves: DRV8833 AIN1/AIN2 = left motor, BIN1/BIN2 = right motor
const int AIN1 = 9;
const int AIN2 = 10;
const int BIN1 = 3;
const int BIN2 = 11;
int leftTrim  = 0;           // change these after your first test
int rightTrim = 0;

void setup() {
  delay(3000);                           // three seconds to put Pip down
  analogWrite(AIN2, 0);                  // IN2 low: forwards
  analogWrite(BIN2, 0);
  analogWrite(AIN1, 150 + leftTrim);     // PWM on IN1 sets the speed
  analogWrite(BIN1, 150 + rightTrim);
  delay(2000);                           // drive for 2,000 ms...
  analogWrite(AIN1, 0);                  // ...then both inputs low: coast to a stop
  analogWrite(BIN1, 0);
}

void loop() {}                           // nothing: one run per reset
```

The whole drive sits in `setup()`, so it happens once each time you press reset, not over and over.

**Test in two steps.** First, prop Pip up so the wheels spin in the air: check that both turn, both turn forwards, and both stop after two seconds. Then put it on a **clear, flat floor** with space all round and nothing to fall off. Starting simple makes problems easy to spot.

This kind of program is called **open-loop** control: the robot acts, but never checks what happened. See [open-loop control](/atlas/concept/open-loop-control).

## Why it drives crooked, and keeps going

Run it a few times and you will notice two things.

**It does not drive quite straight.** Two motors of the same model are not exactly identical, so given the same PWM value one wheel usually turns a little faster and the robot curves towards the slower side. First Moves showed why so small a difference matters: differential drive is very sensitive to slight differences between the two wheel speeds ([Columbia University notes](https://www.cs.columbia.edu/~allen/F17/NOTES/icckinematics.pdf)). A University of Michigan report on robot positioning adds the wheels' own steady, **systematic** errors, such as "unequal wheel diameters" and "misalignment of wheels", and unpredictable, **non-systematic** ones: uneven floors, objects on the floor, and wheel slip from slippery floors, hard acceleration or fast turns ([Borenstein et al.](https://courses.cs.duke.edu/spring06/cps296.1/handouts/robot%20positioning%2096.pdf), §5.1). The battery matters too: a cell's voltage falls as it empties ([lesson 2](/courses/build-your-first-robot-pip/02-power)), while a motor's speed is rated at one voltage (1,000 RPM with no load **at 6 V** for Pip's example gearmotor, [Pololu](https://www.pololu.com/product/1093)).

**It keeps going.** Put a box in its path and Pip drives into it and keeps pushing until the timer runs out: nothing in the program knows the box is there. If the wheels grip instead of slipping, that is a stall, which lessons 2 and 4 warned can damage these motors within seconds ([Pololu](https://www.pololu.com/product/1093)).

## Trimming it straight

You can correct the steady part of the error by hand, by adding a small offset, a **trim**, to one motor's PWM value.

1. Mark a start line and drive for two seconds.
2. If Pip curves **right**, its left wheel is turning faster: lower `leftTrim` (try −5). If it curves **left**, lower `rightTrim`.
3. Repeat, changing one number at a time, until the path is close to straight.

Lowering the faster side, rather than raising the slower one, keeps both values inside 0–255 even if you later raise the base speed towards 255.

A trim is a patch, not a cure: it holds for one speed, one floor and one battery charge, and "the magnitude of non-systematic errors is unpredictable" ([Borenstein et al.](https://courses.cs.duke.edu/spring06/cps296.1/handouts/robot%20positioning%2096.pdf), §5.1). To stay straight anywhere, the robot has to *measure* what its wheels are doing. That needs sensors.

## What "sensing" means

A sensor turns something about the world, such as touch, light, sound or rotation, into a signal the board can read. You met the idea in [How Robots Sense](/courses/robotics-foundations/04-how-robots-sense). With sensors, `loop()` becomes the [sense–think–act loop](/atlas/concept/sense-think-act-loop): read the sensors, decide, drive the motors, and go round again, many times a second. That is **closed-loop** control: the robot checks the result of what it did. See [feedback loop](/atlas/concept/feedback-loop).

Robotics courses sort sensors in two useful ways ([Harvey Mudd College E160, after Siegwart & Nourbakhsh](https://www.hmc.edu/lair/E160/E160-Lecture05-SensorsI.pdf)):

- **Proprioceptive** sensors "measure values internal to the robot (e.g. motor speed, heading, …)". **Exteroceptive** sensors "obtain information from the robots environment (e.g. distance to objects)".
- **Passive** sensors "use energy coming from the environment"; **active** sensors "emit energy then measure the reaction (e.g. sonar)".

So a robot's "eyes" are its exteroceptive sensors, and a wheel encoder is closer to a sense of its own body.

## A tour of beginner sensors

| Sensor | What it "sees" | What the board gets | Good for |
|---|---|---|---|
| Bump switch (microswitch) | touch | on or off | knowing it has hit something |
| IR reflectance (Pololu QTR-1RC) | how much infrared bounces back from the surface just below | a time: shorter means more reflection | following a line, finding a table edge |
| Ultrasonic (HC-SR04) | the echo of a sound pulse | a pulse whose length is the echo time | distance to a wall, 2 cm to 4 m |
| Laser time-of-flight (ST VL53L0X) | infrared laser light reflected back | a distance in millimetres, over I²C | distance, up to 2 m |
| Wheel encoder | the robot's own wheel turning | pulses on two wires (A and B) | how far each wheel has turned |

- **Bump switch.** A small lever switch on the front closes when pressed. Wire it between a pin and **GND** and set the pin to `INPUT_PULLUP`, which turns on the chip's internal pull-up resistor ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Digital%20IO/pinMode.adoc)): the pin then reads HIGH until the switch closes and connects it to GND, when it reads LOW. That only holds for a switch wired to GND; wired to 5 V instead, it would read HIGH whether pressed or not. It only reports a collision after it has happened.
- **IR reflectance.** The QTR-1RC has one infrared LED and one phototransistor. The board charges its output and times how long it takes to fall: "Shorter decay time is an indication of greater reflection". It works best 3 mm from the surface, with a recommended maximum of 9.5 mm ([Pololu](https://www.pololu.com/product/2459)). See [infrared sensor](/atlas/concept/infrared-sensor).
- **Ultrasonic.** The HC-SR04 times the echo of a sound too high to hear, from 2 cm to 400 cm over a 15° measuring angle ([datasheet](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf)). More below, and in the Atlas: [ultrasonic sensor](/atlas/concept/ultrasonic-sensor).
- **Laser time-of-flight.** The VL53L0X times pulses of 940 nm infrared laser light. It measures "absolute range up to 2 m", is a Class 1 laser device (the eye-safe class) and sees a 25° field of view ([ST datasheet](https://www.st.com/resource/en/datasheet/vl53l0x.pdf)). Pololu calls it "a tiny, self-contained lidar system", gives its resolution as 1 mm and notes that, in its experience, the effective minimum is about 3 cm ([Pololu](https://www.pololu.com/product/2490)). See [time-of-flight sensor](/atlas/concept/time-of-flight-sensor).
- **Wheel encoder.** Pololu's magnetic encoder for these motors gives "12 counts per revolution of the motor shaft" when counting both edges of both channels; for the wheel, "multiply the gear ratio by 12" ([Pololu](https://www.pololu.com/product/3081)). The encoder needs a motor with an extended back shaft; the extended-shaft version of Pip's example motor has a 29.86:1 gearbox ([Pololu](https://www.pololu.com/product/1093)), so one wheel turn is 29.86 × 12 ≈ **358 counts**. See [encoder](/atlas/concept/encoder).

## How an ultrasonic sensor measures distance

The HC-SR04 works in three steps ([datasheet](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf)):

1. The board sends a HIGH pulse of at least **10 µs** to the **Trig** pin.
2. The module sends "an 8 cycle burst of ultrasound at 40 kHz".
3. The **Echo** pin goes HIGH, and stays HIGH for the time from sending the sound to the echo coming back.

The sound goes out *and back*, so the distance is half the trip: **distance = time × speed of sound ÷ 2**.

How fast is sound? In dry air near room temperature it speeds up by about 0.6 m/s for every degree Celsius; HyperPhysics lists **331.5 m/s at 0 °C** and **344 m/s at 20 °C** ([HyperPhysics](http://hyperphysics.phy-astr.gsu.edu/hbase/Sound/souspe.html)). The datasheet itself uses a round 340 m/s and gives a shortcut: "uS / 58 = centimeters".

### Worked example

Pip's Echo pin stays HIGH for **1,166 µs**.

- Speed of sound at 20 °C: 344 m/s = 34,400 cm per second = **0.0344 cm per µs**.
- Round trip: 1,166 × 0.0344 ≈ **40.1 cm**.
- One way: 40.1 ÷ 2 ≈ **20.1 cm**.

Where does 58 come from? One centimetre of distance means 2 cm of travel, which takes 2 ÷ 0.0344 ≈ **58 µs**. So 1,166 ÷ 58 ≈ **20.1 cm**, the same answer.

Temperature matters. At 0 °C, at 331.5 m/s (same source), the same 1,166 µs echo means 1,166 × 0.03315 ÷ 2 ≈ **19.3 cm**. Using the 20 °C figure in a cold room overstates the distance by about 4%.

## Read one sensor

Wire the HC-SR04: **Vcc** to 5 V, **GND** to GND, **Trig** to pin 7, **Echo** to pin 8. It runs on 5 V ([datasheet](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf)), which suits a 5 V board like the Uno; check your board's logic voltage before wiring it to a 3.3 V board. If you ever connect it with power on, the datasheet says to connect GND first.

```cpp
const int TRIG = 7;
const int ECHO = 8;

void setup() {
  Serial.begin(9600);            // open the Serial Monitor at 9600 baud
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}

void loop() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);      // a 10 µs pulse starts one measurement
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  // echo length in µs; 0 if no complete pulse within 30,000 µs
  unsigned long echo = pulseIn(ECHO, HIGH, 30000);

  if (echo == 0) {
    Serial.println("no reading");
  } else {
    Serial.print(echo / 58);     // datasheet shortcut: µs / 58 = cm
    Serial.println(" cm");
  }
  delay(60);                     // datasheet: allow over 60 ms between measurements
}
```

`pulseIn()` waits for the pin to go HIGH, times how long it stays HIGH, and returns that length in microseconds; it gives up and returns 0 if no complete pulse arrives within the timeout, which is one second unless you set your own ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Advanced%20IO/pulseIn.adoc)). The 60 ms pause follows the datasheet, which suggests it to keep the trigger signal from interfering with the echo signal.

Move your hand towards and away from the sensor and watch the numbers change.

## Where sensors get it wrong

Every sensor has blind spots. Knowing them is half of using one.

- **Soft and angled surfaces.** The HC-SR04 datasheet asks for a target of at least 0.5 square metres, "as smooth as possible, otherwise, it will affect the results of measuring" ([datasheet](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf)). Sound can be absorbed by a soft surface, and a smooth surface met at a steep angle can reflect the sound away like a mirror, so that "no return signal is received at all" ([Borenstein et al.](https://courses.cs.duke.edu/spring06/cps296.1/handouts/robot%20positioning%2096.pdf), §4.1). A cushion, a curtain or a wall approached at a slant may be invisible.
- **Sunlight on infrared.** The VL53L0X sees far less outdoors. For a white target, ST gives a typical range of 200 cm+ indoors (in its long-range mode) against 80 cm outdoors in overcast daylight; for a grey target, 80 cm against 50 cm ([ST datasheet](https://www.st.com/resource/en/datasheet/vl53l0x.pdf), Table 12). Pololu adds that its effective range "depend[s] heavily on ambient conditions and target characteristics like reflectance and size" ([Pololu](https://www.pololu.com/product/2490)).
- **Wheels that slip.** An encoder counts turns, not distance. If a wheel slips, "the associated encoder would register wheel revolutions even though these revolutions would not correspond to a linear displacement of the wheel" ([Borenstein et al.](https://courses.cs.duke.edu/spring06/cps296.1/handouts/robot%20positioning%2096.pdf), §5.1).

## Going further

- **Driving straight with encoders.** Count both wheels' encoder pulses; if the left count runs ahead, slow the left motor a little, and keep checking. That is closed-loop control of the drift you trimmed by hand, usually done with a [PID controller](/atlas/concept/pid-controller). Adding up wheel counts to estimate where the robot is gives [odometry](/atlas/concept/odometry), a form of [dead reckoning](/atlas/concept/dead-reckoning), with the error sources listed above.
- **Sound against light.** Ultrasonic and laser sensors both time a round trip, but light is so much faster than sound that, as the Michigan report notes, 1 mm resolution with light "requires a timing accuracy of 3 picoseconds" ([Borenstein et al.](https://courses.cs.duke.edu/spring06/cps296.1/handouts/robot%20positioning%2096.pdf), §4.1). That is why the VL53L0X does its timing inside the chip and hands the board a finished distance in millimetres over I²C ([Pololu](https://www.pololu.com/product/2490)).
- **Several sensors at once.** No single sensor sees everything, so robots combine them, with a bump switch as the last line of defence. Combining readings well is [sensor fusion](/atlas/concept/sensor-fusion).

## Try it

- Quick Lessons: [how an ultrasonic sensor measures distance](/shorts/ultrasonic-sensor) and [how a line follower follows a line](/shorts/line-follower).
- Break the "sense" stage of the loop and watch what the robot does: [Sense–Think–Act demo](/visualizer/sense-think-act). Then see how combining noisy sensors helps in the [sensor fusion simulator](/visualizer/fusion).
- Read more in the Atlas: [sensor](/atlas/concept/sensor), [ultrasonic sensor](/atlas/concept/ultrasonic-sensor), [encoder](/atlas/concept/encoder) and [differential drive](/atlas/concept/differential-drive).

## What's next

Pip can drive and can measure the distance ahead. In [Decisions](/courses/build-your-first-robot-pip/06-decisions) you join the two: read the distance sensor, and if a wall is close, turn away.

## Sources

1. ElecFreaks, [HC-SR04 Ultrasonic Ranging Module datasheet](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf), hosted by SparkFun (range 2–400 cm, 15° measuring angle, 10 µs trigger, 8 × 40 kHz burst, µs / 58 = cm, 60 ms cycle, target size and surface).
2. C. R. Nave, [Speed of Sound in Air](http://hyperphysics.phy-astr.gsu.edu/hbase/Sound/souspe.html), HyperPhysics, Georgia State University.
3. STMicroelectronics, [VL53L0X Time-of-Flight ranging sensor datasheet](https://www.st.com/resource/en/datasheet/vl53l0x.pdf), DS11555 Rev 6 (940 nm VCSEL, Class 1, 2 m, 25° FoV, Table 12 indoor and outdoor ranging).
4. Pololu, [VL53L0X Time-of-Flight Distance Sensor Carrier](https://www.pololu.com/product/2490), [QTR-1RC Reflectance Sensor](https://www.pololu.com/product/2459), [Magnetic Encoder Pair Kit for Micro Metal Gearmotors, 12 CPR](https://www.pololu.com/product/3081) and [30:1 Micro Metal Gearmotor HP 6V](https://www.pololu.com/product/1093).
5. Arduino Language Reference: [pinMode()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Digital%20IO/pinMode.adoc) and [pulseIn()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Advanced%20IO/pulseIn.adoc).
6. J. Borenstein, H. R. Everett and L. Feng, [*Where am I? Sensors and Methods for Mobile Robot Positioning*](https://courses.cs.duke.edu/spring06/cps296.1/handouts/robot%20positioning%2096.pdf), University of Michigan, April 1996 (§4.1 time-of-flight error sources, §5.1 systematic and non-systematic odometry errors).
7. C. Clark, [E160 Lecture 5: Sensors I](https://www.hmc.edu/lair/E160/E160-Lecture05-SensorsI.pdf), Harvey Mudd College, figures courtesy of Siegwart & Nourbakhsh (proprioceptive/exteroceptive, passive/active).
8. CS W4733 notes, [Differential Drive Robots](https://www.cs.columbia.edu/~allen/F17/NOTES/icckinematics.pdf), Columbia University, compiled from G. Dudek and M. Jenkin, *Computational Principles of Mobile Robotics*.
