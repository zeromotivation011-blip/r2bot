---
updated: 2026-11-29
reviewed: 2026-11-29
---

## The idea in one sentence

A small robot is a few parts wired into the sense-think-act loop: **sensors** to notice, a **control board** to decide, a **motor driver, motors and wheels** to move, a **battery** to power it all and a **chassis** to hold it together; your first one should do **one simple job well**.

## Dot, taken apart

For nine lessons Dot the robot vacuum has sensed, thought, acted and learned. Open up Dot, or any small robot you could build, and you find the same parts:

| Part | Its step in the loop | Examples |
|---|---|---|
| Sensors | Sense | bumper switch, distance sensor, line sensors |
| Control board | Think | Arduino Uno, BBC micro:bit, ESP32, Raspberry Pi |
| Motor driver, motors, wheels | Act | an H-bridge chip and two small gearmotors |
| Battery | Powers every step | a pack of cells |
| Chassis | Holds it all | a plastic or metal frame |

## The brain: a control board

The [control board](/atlas/concept/microcontroller) runs your program: it reads the sensors, decides, and tells the motors what to do. Beginners meet two kinds.

**Microcontroller boards** are built around a microcontroller: a whole small computer on one chip. They are good at quick, simple jobs like reading a sensor and switching a motor.

- The [Arduino](/atlas/concept/arduino) Uno R3 has an ATmega328P chip at 16 MHz, 32 KB of program memory, 2 KB of working memory and 14 digital pins, 6 of which can do PWM. It works at 5 V ([Arduino](https://store.arduino.cc/products/arduino-uno-rev3)).
- The BBC micro:bit V2 has an Arm Cortex-M4 at 64 MHz, plus a built-in accelerometer, compass, microphone, speaker, two buttons, a 5×5 grid of LEDs and Bluetooth ([micro:bit](https://tech.microbit.org/hardware/2-0-revision/)).
- An [ESP32](/atlas/concept/esp32-robotics) module adds Wi-Fi and Bluetooth to two processor cores at up to 240 MHz ([Espressif](https://documentation.espressif.com/esp32-wroom-32e_esp32-wroom-32ue_datasheet_en.html)).

A **[single-board computer](/atlas/concept/single-board-computer)** such as a [Raspberry Pi](/atlas/concept/raspberry-pi-robotics) runs a full Linux operating system ([Raspberry Pi](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html)). It can run bigger programs, such as ones using a camera or a map, but is more to set up. Bigger robots often carry both.

## The muscles: motor driver, motors and wheels

Two small [DC motors](/atlas/concept/dc-motor), each turning one wheel, give you [differential drive](/atlas/concept/differential-drive) from lesson 6. But you cannot wire a motor straight to the board. An Uno pin is rated for 20 mA ([Arduino](https://store.arduino.cc/products/arduino-uno-rev3)); one small Pololu 6 V gearmotor draws about 100 mA spinning freely and an estimated 1.6 A if it stalls ([Pololu](https://www.pololu.com/product/1093)).

So a **[motor driver](/atlas/concept/motor-driver)** sits in between. The board sends weak signals; the driver switches current from the battery through the motors, forwards or backwards, using an [H-bridge](/atlas/concept/h-bridge). Pololu's DRV8833 board drives two motors at 1.2 A each continuously (2 A peaks for a few seconds) and accepts both 3 V and 5 V signals ([Pololu](https://www.pololu.com/product/2130)).

## The senses: three beginner sensors

- **Bumper switch.** A switch that closes when the robot touches something. Simple, and it only reacts after contact.
- **[Ultrasonic distance sensor](/atlas/concept/ultrasonic-sensor).** The popular HC-SR04 sends a burst of 40 kHz sound and times the echo; distance = echo time × speed of sound ÷ 2, because the sound goes there and back. It measures from 2 cm to 4 m and runs on 5 V ([HC-SR04 manual](https://www-users.york.ac.uk/~mjf5/roach/Datasheets/HCSR04_Manual.pdf); [SparkFun](https://sparkfun.com/products/retired/13959)).
- **Line sensors.** An [infrared](/atlas/concept/infrared-sensor) LED shines at the floor and a light sensor next to it measures what bounces back: white tape reflects a lot, black tape very little. Pololu's QTR-8RC has eight such pairs and works best about 3 mm above the floor ([Pololu](https://www.pololu.com/product/961)).

## The battery and the chassis

The [battery](/atlas/concept/battery-power-systems) powers everything, but motors are greedy and noisy. When they start or stall they pull big gulps of current, the battery voltage dips, and the board can reset. Adafruit says that "99% of 'weird motor problems' are due to noise on the power line from sharing power supplies", and suggests one supply for the board and one for the motors ([Adafruit](https://learn.adafruit.com/adafruit-motor-shield-v2-for-arduino/powering-motors?view=all)). With two supplies, still join their grounds (GND): the signals need a shared reference, and the DRV8833 board's GND pins serve as both the motor-supply ground and the "control ground reference" ([Pololu](https://www.pololu.com/product/2130)). A [voltage regulator](/atlas/concept/voltage-regulator) gives the board the steady voltage it needs.

The [chassis](/atlas/concept/chassis) holds everything in place. Keep the battery low and between the wheels so the robot does not tip.

## Choosing your first job

The course's final activity asks you to choose a small job for a robot, write it in one sentence, then say what it must **sense**, **decide** and **do**. Pick one job, done well. "A robot that tidies my room" is a hundred jobs; "a robot that stops before it hits a wall" is one.

**Example 1: the wall-stopper**

- **Job:** Drive across the floor and stop before hitting a wall.
- **Sense:** the distance ahead, with an ultrasonic sensor.
- **Decide:** if the wall is closer than 20 cm, stop; otherwise keep going.
- **Do:** run both wheel motors forward, or stop them both.

**Example 2: the line-follower**

- **Job:** Follow a black tape line from the door to the bookshelf.
- **Sense:** whether the left and right line sensors, one on each side of the tape, see it.
- **Decide:** if the left sensor sees tape, the line has drifted left, so steer left; if the right one does, steer right; if neither (the line is between them), go straight; if both (a cross line marking the end), stop.
- **Do:** slow one wheel and keep the other going to steer (differential drive).

Each decision is a short rule, like Dot's rules in lesson 5. Now write your own.

## Build safely

- **Check polarity before you connect.** The Uno's VIN power pin has no reverse-polarity protection ([Arduino](https://docs.arduino.cc/learn/electronics/power-pins/)).
- **Never put 5 V into a 3.3 V pin.** Raspberry Pi pins "aren't 5 V tolerant", and 5 V can permanently damage the chip ([Raspberry Pi](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html)).
- **Do not stall motors.** A stall can overheat a small gearmotor's windings and brushes, potentially within seconds ([Pololu](https://www.pololu.com/category/60/micro-metal-gearmotors)).
- **Treat [LiPo batteries](/atlas/concept/lipo-battery) with care**, and have an adult in charge if you are young. Use a charger made for them (a balance charger), never leave one charging unwatched, and charge on a non-flammable surface. Stop using a pack that is damaged or puffed up, never puncture or crush one, check packs after a crash, and store them part-charged rather than full ([MIT EHS](https://ehs.mit.edu/wp-content/uploads/2019/09/Lithium_Battery_Safety_Guidance.pdf); [Queen Mary University of London](https://www.qmul.ac.uk/hsd/a-z/lithium-battery-safety/research-labs-and-drones/)).

## The future, honestly

- **[Humanoids](/atlas/concept/humanoid-robot)** get the headlines. The International Federation of Robotics (IFR) reports strong interest in using them in logistics and manufacturing in the United States and in service jobs such as customer service in China, but says "if and when a mass adoption of humanoids will take place remains uncertain", expecting them to complement today's robots, not replace them ([IFR, 2025](https://ifr.org/ifr-press-releases/news/humanoid-robots-vision-and-reality-paper-published-by-ifr)). Industrial makers are focusing on humanoids that do single-purpose tasks ([IFR trends 2025](https://ifr.org/news/top-5-global-robotics-trends-2025/)).
- **Learning.** Among its top trends IFR highlights "physical AI": robots that train themselves in virtual environments and "operate by experience, rather than programming", as you saw in lesson 8 ([IFR trends 2025](https://ifr.org/news/top-5-global-robotics-trends-2025/)).
- **Cheaper robots.** High up-front cost still holds small companies back, and IFR points to low-cost robots aimed at a "good enough" segment (same source).

What to learn next: **programming** ([Python for robotics](/atlas/concept/python-robotics), [robot programming basics](/atlas/concept/robot-programming-basics)), **electronics** (voltage, current, the parts above), **maths** ([kinematics](/atlas/concept/kinematics) is where geometry meets motion) and, later, **[ROS 2](/atlas/concept/ros2)**, "a set of software libraries and tools for building robot applications" used on much bigger robots ([ROS 2 docs](https://docs.ros.org/en/jazzy/index.html)).

## Going further

- **5 V and 3.3 V logic.** An Uno works at 5 V; a Raspberry Pi's pins at 3.3 V; an ESP32 module runs from 3.0–3.6 V; a micro:bit V2 from at most 3.6 V. A sensor powered from 5 V, such as the HC-SR04, can send back an echo pulse above what a 3.3 V pin can take, so on a 3.3 V board bring that signal down first with a voltage divider (two resistors) or a level shifter. Driver inputs like the DRV8833's that accept both levels avoid the problem on the motor side.
- **PWM for speed.** A board pin is either on or off; it cannot output "half". Instead it switches fully on and off very fast. Arduino's `analogWrite(pin, value)` sets the **duty cycle** from 0 (always off) to 255 (always on), at 490 Hz on most Uno R3 pins and 980 Hz on pins 5 and 6, and Arduino lists driving "a motor at various speeds" as a use ([Arduino reference](https://github.com/arduino/reference-en/blob/master/Language/Functions/Analog%20IO/analogWrite.adoc)). Feed that signal to the driver and `value = 128` gives the motor power about half the time. See [PWM](/atlas/concept/pwm-signal).
- **A power budget.** Battery life ≈ capacity ÷ average current. Take two of the Pololu motors above. Pololu suggests keeping a brushed motor at 25% or less of its stall current, here 0.25 × 1.6 A = 400 mA ([Pololu](https://www.pololu.com/category/60/micro-metal-gearmotors)). Assume each averages 300 mA on a flat floor (somewhere between its 100 mA free-running draw and that ceiling): 600 mA in total. From a motor pack rated, say, 2,000 mAh: 2,000 ÷ 600 ≈ **3.3 hours**, at best. Real robots get less: starts, turns and bumps draw extra current, you should stop before a pack is fully empty, and the faster you draw current the less capacity you get ("a higher C rate will produce a lower capacity reading", [Battery University](https://www.batteryuniversity.com/article/bu-402-what-is-c-rate/)). The micro:bit's guide budgets 30 mA for its on-board parts at worst ([micro:bit](https://tech.microbit.org/hardware/powersupply/)), a twentieth of the motors: as lesson 6 found, the motors set the battery life.

## Try it

- Run the loop yourself: [Sense–Think–Act demo](/visualizer/sense-think-act); see PWM change a motor's speed in the [motor control simulator](/visualizer/motor); size your motors with the [motor torque calculator](/tools/motor-torque-calculator).
- Quick Lessons: [ultrasonic sensor](/shorts/ultrasonic-sensor), [line follower](/shorts/line-follower) and [PWM](/shorts/pwm-motor-speed).
- Read more in the Atlas: [sense–think–act loop](/atlas/concept/sense-think-act-loop), [encoder](/atlas/concept/encoder) and [robot safety](/atlas/concept/robot-safety).

## What's next

You have finished Robotics Foundations. In the next course, [Build Your First Robot](/courses/build-your-first-robot-pip), you build Pip, a small wheeled robot, step by step: power, control board, motors, a distance sensor to decide near a wall, debugging and line following. Bring the job you wrote today.

## Sources

1. Arduino, [Arduino UNO Rev3](https://store.arduino.cc/products/arduino-uno-rev3), tech specs.
2. Arduino, [Powering Alternatives for Arduino Boards](https://docs.arduino.cc/learn/electronics/power-pins/).
3. Arduino Language Reference, [analogWrite()](https://github.com/arduino/reference-en/blob/master/Language/Functions/Analog%20IO/analogWrite.adoc).
4. Micro:bit Educational Foundation, [2.0 micro:bit revision](https://tech.microbit.org/hardware/2-0-revision/) and [Power Supply](https://tech.microbit.org/hardware/powersupply/).
5. Espressif, [ESP32-WROOM-32E & ESP32-WROOM-32UE Datasheet](https://documentation.espressif.com/esp32-wroom-32e_esp32-wroom-32ue_datasheet_en.html).
6. Raspberry Pi Ltd, [Raspberry Pi hardware documentation](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html).
7. Pololu, [30:1 Micro Metal Gearmotor HP 6V](https://www.pololu.com/product/1093) and [Micro Metal Gearmotors](https://www.pololu.com/category/60/micro-metal-gearmotors).
8. Pololu, [DRV8833 Dual Motor Driver Carrier](https://www.pololu.com/product/2130).
9. Adafruit, ["Powering Motors"](https://learn.adafruit.com/adafruit-motor-shield-v2-for-arduino/powering-motors?view=all), Adafruit Motor Shield V2 guide.
10. AccuDIY, [HC-SR04 Ultrasonic Ranging Module manual](https://www-users.york.ac.uk/~mjf5/roach/Datasheets/HCSR04_Manual.pdf), and SparkFun, [Ultrasonic Distance Sensor HC-SR04](https://sparkfun.com/products/retired/13959).
11. Pololu, [QTR-8RC Reflectance Sensor Array](https://www.pololu.com/product/961).
12. MIT Environment, Health & Safety, [Lithium Battery Safety Guidance](https://ehs.mit.edu/wp-content/uploads/2019/09/Lithium_Battery_Safety_Guidance.pdf), and Queen Mary University of London, [Lithium battery safety: research labs and drones](https://www.qmul.ac.uk/hsd/a-z/lithium-battery-safety/research-labs-and-drones/).
13. Battery University, [BU-402: What Is C-rate?](https://www.batteryuniversity.com/article/bu-402-what-is-c-rate/)
14. International Federation of Robotics, ["Humanoid Robots: 'Vision and Reality' Paper Published by IFR"](https://ifr.org/ifr-press-releases/news/humanoid-robots-vision-and-reality-paper-published-by-ifr), 14 August 2025, and ["Top 5 Global Robotics Trends 2025"](https://ifr.org/news/top-5-global-robotics-trends-2025/).
15. [ROS 2 Documentation](https://docs.ros.org/en/jazzy/index.html) (Jazzy).
