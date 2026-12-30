---
updated: 2026-11-29
reviewed: 2026-11-29
---

## The idea in one sentence

A robot acts through **actuators**, the parts that turn energy into movement: a motor turns electricity into spin, gears trade that speed for strength, joints let an arm bend, a gripper holds things, and a battery pays for all of it.

## From a decision to a movement

In the last lesson, Dot the robot vacuum sensed, thought and decided: "battery low, head for the dock". But a decision is only a number inside a computer. Something has to turn it into a push on the floor.

That something is an [actuator](/atlas/concept/actuator). Your muscles are your actuators; a robot's are usually electric motors, though some use air ([pneumatic](/atlas/concept/pneumatic-actuator)) or oil ([hydraulic](/atlas/concept/hydraulic-actuator)). Without one, the smartest decision moves nothing.

## Motors: electricity becomes spin

In an electric motor, current through coils of wire makes a magnetic field that pushes against magnets, and the shaft turns. For a [DC motor](/atlas/concept/dc-motor), the turning force, called [torque](/atlas/concept/torque), rises in step with the current: double the current, double the torque ([Lynch and Park, §8.9](http://hades.mech.northwestern.edu/index.php/Modern_Robotics)).

Dot has two drive wheels, each with its own motor, and nothing that steers. This is [differential drive](/atlas/concept/differential-drive): equal speeds go straight, a faster right wheel curves left, opposite directions spin on the spot. Two speeds are enough to go anywhere on a flat floor.

With wheel speeds *v*ᵣ and *v*ₗ and the wheels *w* apart, the robot moves forward at (*v*ᵣ + *v*ₗ) ÷ 2 and turns at (*v*ᵣ − *v*ₗ) ÷ *w* radians a second ([ros2_control](https://control.ros.org/master/doc/ros2_controllers/doc/mobile_robot_kinematics.html)). Wheels 0.2 m apart at 0.3 and 0.1 m/s: Dot drives at 0.2 m/s, turning 1 radian (about 57°) a second.

## Gears: speed for strength

A small motor spins fast but weakly. One 12 V motor sold by Pololu turns at about 10,000 rpm with no load, but its stall torque is only about 0.5 kg·cm (Pololu's extrapolated figure) ([Pololu](https://www.pololu.com/category/271/12v-37d-metal-gearmotors)). A bare motor is usually too weak to drive a robot directly.

A **gear reduction** fixes this: a small gear on the motor drives a bigger one on the output, which turns slower but stronger. A perfect gearbox of ratio *G* divides speed by *G* and multiplies torque by *G*; a real one loses some to friction, so output torque = η × *G* × motor torque, with efficiency η below 1 ([Lynch and Park, §8.9](http://hades.mech.northwestern.edu/index.php/Modern_Robotics)).

**Worked example.** Put that same motor behind a 50:1 [gearbox](/atlas/concept/gear-train):

- Speed: 10,000 ÷ 50 = **200 rpm**. Pololu lists 200 rpm.
- Ideal torque: 0.5 × 50 = **25 kg·cm**. Pololu lists 21 kg·cm, so by these listed figures η ≈ 21 ÷ 25 = 0.84: about 16% is lost in the gears.

Pololu recommends under 10 kg·cm for continuous loads. Even that (about 0.98 N·m) lets a wheel of 4 cm radius push with 0.98 ÷ 0.04 ≈ 25 N, so a geared robot can climb a ramp that would stall the bare motor. The [gear ratio](/atlas/concept/gear-ratio) is a choice: the same motor is sold from 6.3:1 (1,600 rpm) to 150:1 (67 rpm).

## Joints and degrees of freedom

An arm needs **joints** that bend to an angle and stop. Each [joint](/atlas/concept/joint) is usually a motor, a gearbox and an angle sensor ([encoder](/atlas/concept/encoder)).

Each simple joint, one that bends or slides along one axis, adds one way to move, called a [degree of freedom](/atlas/concept/degrees-of-freedom). An object floating in space has six: it can slide along three directions and rotate about three axes ([Lynch and Park, ch. 2](http://hades.mech.northwestern.edu/index.php/Modern_Robotics)). That is why many industrial [robot arms](/atlas/concept/robot-arm) have six rotating joints: six is the fewest that lets the hand reach a point *and* point in any direction, within the arm's reach ([Lynch and Park, §4.1](http://hades.mech.northwestern.edu/index.php/Modern_Robotics)). A seventh joint adds spare ways to reach the same pose, as your elbow can swing while your hand stays still.

## Grippers

At the end of the arm sits the [end effector](/atlas/concept/end-effector), the robot's hand. Three common kinds:

- **Two-finger [parallel-jaw grippers](/atlas/concept/parallel-jaw-gripper)** that close like pliers.
- **[Suction grippers](/atlas/concept/suction-gripper)** that lift smooth, flat things such as boxes and glass.
- **Soft grippers** that wrap around odd shapes. One research design presses a rubber balloon of ground coffee onto an object, then sucks the air out so the grains jam into a solid that holds it ([Brown et al., 2010](https://doi.org/10.1073/pnas.1003250107)).

The hard part is squeezing the right amount: gently for an egg, firmly for a brick. A [gripper](/atlas/concept/gripper) senses how hard it is squeezing, with a force sensor or from its motor's current, and stops at the target. Robotiq's 2F-85 can be set anywhere from 20 N to 235 N and detects when it has caught an object ([Robotiq](https://robotiq.com/products/adaptive-grippers)).

## The battery

Every motor draws on the [battery](/atlas/concept/battery-power-systems), and moving is expensive. A Raspberry Pi Pico microcontroller board running a video demo averaged under 90 mA at 5 V, less than half a watt ([Pico datasheet](https://datasheets.raspberrypi.com/pico/pico-datasheet.pdf)). The 12 V gearmotor above draws 2.4 W spinning freely and an extrapolated 66 W at stall, and Dot has two of them. When the brain is a small board like this, the motors, not the computer, decide how long the battery lasts.

## Going further

- **Four kinds of motor.** A *brushed DC* motor switches current between its coils with sliding brushes. A *[brushless](/atlas/concept/brushless-motor)* motor switches electronically: no brush wear, and with its coils usually on the housing it sheds heat better and gives more continuous torque ([Lynch and Park, §8.9](http://hades.mech.northwestern.edu/index.php/Modern_Robotics)). A *[stepper](/atlas/concept/stepper-motor)* moves in fixed steps, commonly 1.8° (200 a turn) ([Pololu](https://www.pololu.com/product/1200)), so a controller counts pulses without a sensor but never knows if one was skipped. A *[servo](/atlas/concept/servo-motor)* is motor, gearbox, sensor and controller in one: the ROBOTIS XM430-W350 has a 353.5:1 gearbox, a 12-bit absolute encoder and a processor running PID control, and has a stall torque of 4.1 N·m at 12 V ([ROBOTIS](https://emanual.robotis.com/docs/en/dxl/x/xm430-w350/)).
- **Motor drivers and the H-bridge.** A computer pin cannot supply amps, so a [motor driver](/atlas/concept/motor-driver) sits in between. Inside is an [H-bridge](/atlas/concept/h-bridge): four switches around the motor. One diagonal pair drives it forward, the other reverses it, and shorting both leads brakes it. TI's DRV8833 holds two H-bridges (two DC motors or one stepper) at up to 1.5 A RMS each (in its larger packages) and takes [PWM](/atlas/concept/pwm-signal) for speed ([TI datasheet](https://www.ti.com/lit/ds/symlink/drv8833.pdf)).
- **The torque–speed line.** A DC motor is fastest at zero load and strongest at zero speed (stall); in between, speed falls linearly as load rises. Coil heat grows with current squared (*I*²*R*), so motors have a continuous-torque limit, and robot joints often use gear ratios of 100 or more ([Lynch and Park, §8.9](http://hades.mech.northwestern.edu/index.php/Modern_Robotics)).
- **Force through current.** Because torque follows current, limiting current limits the squeeze; the XM430 has a current-control mode for this. [Force control](/atlas/concept/force-control) with a [force sensor](/atlas/concept/force-sensor) goes further.
- **When thinking is not cheap.** On a Pioneer 3DX research robot carrying an onboard PC, the computer drew an estimated 8–15 W against 2.8–10.6 W for motion, so motion was at most 44.6% of the total ([Mei et al., 2005](https://engineering.purdue.edu/HELPS/Publications/conference.html/papers/MeiLuHuLee2005ICAR.pdf)). The bigger the brain, the more thinking costs.

## Try it

- Size a motor and gearbox: [Motor torque calculator](/tools/motor-torque-calculator); see PWM change speed: [Motor control simulator](/visualizer/motor).
- Short lessons: [gears](/shorts/gears), [servo motor](/shorts/servo-motor), [stepper motor](/shorts/stepper-motor), [PWM](/shorts/pwm-motor-speed), [six-motor robot arm](/shorts/robot-arm-six-motors) and [soft grippers](/shorts/soft-grippers).
- Read more in the Atlas: [planetary gearbox](/atlas/concept/planetary-gearbox), [inverse kinematics](/atlas/concept/inverse-kinematics) and [LiPo battery](/atlas/concept/lipo-battery).

## Sources

1. K. M. Lynch and F. C. Park, [*Modern Robotics: Mechanics, Planning, and Control*](http://hades.mech.northwestern.edu/index.php/Modern_Robotics), Cambridge University Press, 2017, section 2.1 (six degrees of freedom of a rigid body), section 4.1 (six-dof arms as the minimum for full end-effector motion) and section 8.9 (DC motors, brushed and brushless, speed–torque curve, gearing and efficiency).
2. Pololu, [12V 37D Metal Gearmotors](https://www.pololu.com/category/271/12v-37d-metal-gearmotors), product family table (no-load speed and stall torque by gear ratio; recommended continuous load).
3. ros2_control documentation, [Wheeled Mobile Robot Kinematics](https://control.ros.org/master/doc/ros2_controllers/doc/mobile_robot_kinematics.html) (differential drive forward and inverse kinematics).
4. Texas Instruments, [DRV8833 Dual H-Bridge Motor Driver datasheet](https://www.ti.com/lit/ds/symlink/drv8833.pdf), SLVSAR1E, July 2015 (H-bridge logic table, 1.5 A RMS per bridge).
5. ROBOTIS, [DYNAMIXEL XM430-W350 e-Manual](https://emanual.robotis.com/docs/en/dxl/x/xm430-w350/) (gear ratio, encoder, PID control, operating modes).
6. Pololu, [Stepper Motor: Unipolar/Bipolar, 200 Steps/Rev, 42×48mm, 4V, 1.2 A/Phase](https://www.pololu.com/product/1200).
7. Robotiq, [Adaptive Grippers](https://robotiq.com/products/adaptive-grippers) (2F-85 specifications: grip force 20–235 N, object detection).
8. E. Brown et al., ["Universal robotic gripper based on the jamming of granular material"](https://doi.org/10.1073/pnas.1003250107), *PNAS* 107 (44): 18809–18814, 2010.
9. Raspberry Pi Ltd, [Raspberry Pi Pico Datasheet](https://datasheets.raspberrypi.com/pico/pico-datasheet.pdf), section 3.1 (power consumption, "Popcorn" demo; the figures include the VGA demo board).
10. Y. Mei, Y.-H. Lu, Y. C. Hu and C. S. G. Lee, ["A Case Study of Mobile Robot's Energy Consumption and Conservation Techniques"](https://engineering.purdue.edu/HELPS/Publications/conference.html/papers/MeiLuHuLee2005ICAR.pdf), 12th International Conference on Advanced Robotics (ICAR), 2005, pp. 492–497, [doi:10.1109/ICAR.2005.1507454](https://doi.org/10.1109/ICAR.2005.1507454) (Table I and section IV-E: motion at most 44.6% of total power).
