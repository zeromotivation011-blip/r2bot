---
updated: 2027-01-01
reviewed: 2027-01-01
---

## The idea in one sentence

A gyroscope tells a robot how fast it is turning, an accelerometer tells it which way is down, and a robot needs both because each one goes wrong in a way the other can fix.

## Your own inner ear does the same job

Close your eyes and tilt your head. You still know you are tilted. Your inner ear has two kinds of sensor for this:

- The **semicircular canals** sense your head turning. They are your gyroscope.
- The **utricle and saccule** sense tilt and straight-line movement. They are your accelerometer.

A robot gets both on one chip, called an **inertial measurement unit**, or **IMU**. A popular one, the MPU-6050, is 4 mm by 4 mm and holds three gyroscopes and three accelerometers, one of each for every direction.

## What each one measures

| | Gyroscope | Accelerometer |
|---|---|---|
| Question it answers | How fast am I turning? | What push do I feel, and from where? |
| Unit | Degrees per second | g, where 1 g is the pull of gravity on Earth |
| Lying still and flat | 0 on all three axes | 0, 0 and 1 g |
| Good at | Quick movements | Knowing "down" over a long time |
| Goes wrong because | Small errors add up | Every bump and push looks like tilt |

Neither one measures an angle directly. The angle has to be worked out.

## How the gyroscope works

There is no spinning wheel inside the chip. A tiny mass is made to vibrate back and forth. When the chip turns, the mass is pushed sideways. This is the **Coriolis effect**, and the chip measures the sideways movement electrically.

To get an angle, the robot multiplies speed by time and keeps a running total. Turn at 30 degrees per second for 2 seconds and you have turned 60 degrees.

The trouble is in the running total. Suppose the sensor reads half a degree per second too high, all the time:

- After 1 second the angle is wrong by 0.5 degrees. Nobody notices.
- After 1 minute it is wrong by **30 degrees**, and the robot has not moved at all.

This slow slide is called **drift**. It is also why good robot code asks you to keep the robot still for a moment at start-up. The MPU-6050 data sheet allows a reading of up to **20 degrees per second** while the chip is standing still. The code measures that false reading first, then subtracts it from everything that follows.

## How the accelerometer works

Picture a small weight on a spring. Push the box and the weight lags behind. The chip measures how far it moved.

Gravity pulls on that weight too. So a chip lying flat on a table reads 1 g on its vertical axis, and a chip in free fall reads zero. When the robot is still, the direction of that 1 g tells you which way is down, and from that you get the tilt.

It does not drift, because gravity is always there to check against. But it cannot tell gravity from any other push. If a level robot speeds up at 2 metres per second every second, its accelerometer reports a tilt of about **11.5 degrees** that is not there.

## Putting them together

The simplest mix is called a **complementary filter**. Many times a second, the robot does this:

**new angle = 0.98 × (old angle + turn rate × time step) + 0.02 × accelerometer angle**

In words: trust the gyroscope for the quick changes, and let the accelerometer pull the answer gently back towards the truth.

Take the same faulty gyroscope, half a degree per second too high, and run this 100 times a second on a robot that is standing still. The error no longer grows to 30 degrees in a minute. It settles at about **0.25 degrees** and stays there.

## With both sensors, and without them

- **A two-wheeled balancing robot.** With both, it knows its tilt and drives its wheels to stay under itself. With only the gyroscope, it slowly starts to lean, because its idea of "upright" drifts. With only the accelerometer, its own jerky driving looks like tilt, and it shakes.
- **A drone.** With both, it holds level in wind. With only the accelerometer, motor vibration fills the tilt reading with noise.
- **A phone screen.** It turns when you turn the phone, which needs only the accelerometer, because you hold the phone fairly still. Not every job needs both.
- **A robot that drives into a room.** The IMU tells it how far it turned when a wheel slips. Wheel sensors alone would count a slipping wheel as real movement.

## What an IMU cannot do

- **It cannot tell you which way is north.** Gravity points down, so turning on the spot does not change the accelerometer reading at all. The heading from the gyroscope drifts with nothing to correct it. Robots add a compass chip, a camera or a laser scanner for that.
- **It cannot tell you where you are for long.** Going from acceleration to position means adding up twice, so errors grow very fast. In a Cambridge University test, a commercial IMU that was not moving at all "travelled" more than **150 metres** in 60 seconds, mostly because of tiny angle errors from its gyroscopes.

## Going further

- **The mixing number is a choice.** A larger accelerometer share removes drift faster but lets in more shaking. V. Hunter Adams, who teaches this with a balancing arm, suggests starting near 0.01 for the accelerometer and 0.99 for the gyroscope.
- **Pick the range to fit the robot.** The MPU-6050 can measure up to 250 or up to 2000 degrees per second. The small range shows finer detail. The large one does not run out when a drone flips.
- **A Kalman filter changes the mix as it goes.** It works out how much to trust each sensor at each moment, instead of using one fixed number.

## Try it

- Open the [sensor fusion simulator](/visualizer/fusion). It mixes GPS with an IMU. Let the IMU run alone and watch the drift, then bring the second sensor back.
- Read more in the Atlas: [gyroscope](/atlas/concept/gyroscope), [accelerometer](/atlas/concept/accelerometer), [IMU](/atlas/concept/imu), [complementary filter](/atlas/concept/complementary-filter), [Kalman filter](/atlas/concept/kalman-filter) and [dead reckoning](/atlas/concept/dead-reckoning).
- Previous lesson: [servo, stepper or brushless](/courses/how-robots-really-work/02-servo-stepper-or-brushless).
- Next lesson: [degrees of freedom](/courses/how-robots-really-work/04-degrees-of-freedom).

## Sources

1. InvenSense, MPU-6000 and MPU-6050 data sheet, [copy at the University of Pennsylvania](https://alliance.seas.upenn.edu/~medesign/wiki/uploads/Guides/MPU6050_datasheet.pdf) (4 x 4 mm, ranges, reading when flat, up to 20 degrees per second when still).
2. VectorNav, "Inertial Navigation Primer: MEMS Operation", [vectornav.com](https://vectornav.com/resources/inertial-navigation-primer/theory-of-operation/theory-mems) (mass on a spring, zero in free fall, Coriolis effect).
3. VectorNav, "Attitude and Heading Reference System", [vectornav.com](https://vectornav.com/resources/inertial-navigation-primer/theory-of-operation/theory-ahrs) (tilt from gravity, error when moving, no heading from an accelerometer).
4. O. J. Woodman, "An introduction to inertial navigation", University of Cambridge, 2007, [UCAM-CL-TR-696](https://www.cl.cam.ac.uk/techreports/UCAM-CL-TR-696.pdf) (drift grows with time, more than 150 metres in 60 seconds).
5. V. Hunter Adams, "Complementary Filters", [vanhunteradams.com](https://vanhunteradams.com/Pico/ReactionWheel/Complementary_Filters.html) (the filter and its starting weights).
6. Michigan State University, "Introduction to Neuroscience: Vestibular System", [openbooks.lib.msu.edu](https://openbooks.lib.msu.edu/introneuroscience1/chapter/vestibular-system/) (parts of the inner ear).

The half-degree error, the 2 metres per second example and the 0.25 degree result are our own sums.
