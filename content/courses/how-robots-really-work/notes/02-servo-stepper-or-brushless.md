---
updated: 2027-01-01
reviewed: 2027-01-01
---

## The idea in one sentence

A servo checks its own position, a stepper counts its moves without checking, and a brushless motor gives the most power for its weight but needs extra parts before it can hold a position.

## One question separates them: does the motor know where it is?

Imagine walking to a door in a dark room.

- **Servo:** you keep a hand on the wall and correct yourself until you reach the door.
- **Stepper:** you know the door is ten steps away, so you take ten steps and stop. If you trip, you end up in the wrong place and do not know it.
- **Brushless:** you are a sprinter. You are quick and strong, but someone has to tell you where the door is.

Engineers call the first way **closed loop**, because the result is measured and fed back. The second way is **open loop**, because nothing is measured.

## The three at a glance

| Motor | How it knows its position | Good at | The price you pay |
|---|---|---|---|
| Hobby servo | A sensor on the output shaft | Holding an angle with almost no setup | Limited range of turn, small force |
| Stepper | It does not. The controller counts steps | Accurate, repeatable moves at low speed | Loses force at high speed, can miss steps without noticing |
| Brushless | It needs an added sensor and a controller | High power for its weight, long life | More parts, more cost, more to set up |

"Servo" is really a name for the method, not for one kind of motor. Any motor with a position sensor and a controller that corrects errors is a servo system. A hobby servo is a small, ready-made one.

## Servo: ask for an angle

Inside a hobby servo are a small motor, gears, a circuit, and a **potentiometer**, which is a knob-like sensor turned by the output shaft. The circuit compares the angle you asked for with the angle it reads, and it drives the motor until the two match.

You ask with a pulse of electricity, repeated every **20 milliseconds**. The length of the pulse is the message. A pulse of about **1.5 milliseconds** means "go to the middle". A shorter or longer pulse means one side or the other.

The common SG90 servo shows what you get for very little weight:

- It weighs **9 grams**.
- It turns 60 degrees in **0.12 seconds**.
- It stalls at **1.8 kgf·cm**. In plain words, at the end of a 1 cm arm it can just about hold 1.8 kg, and at the end of a 10 cm arm only 180 grams.

That last line is why a servo that feels strong in your fingers can fail to lift a long robot arm.

## Stepper: count the steps

A standard stepper motor has a rotor with **50 teeth** and moves **1.8 degrees** per step. A full turn is 360 ÷ 1.8 = **200 steps**.

Oriental Motor, a large maker of steppers, gives the accuracy of each step as **±0.05 degrees**, and it adds that this error **does not accumulate**. After a thousand steps you are still within about 0.05 degrees of the right place.

Here is what that means on a 3D printer. Suppose the motor pulls a belt that moves 40 mm for each full turn:

- One step moves the print head 40 ÷ 200 = **0.2 mm**.
- An error of 0.05 degrees is 40 × 0.05 ÷ 360, or about **0.006 mm**, thinner than a human hair.

No sensor was needed for any of it. The catch is in the same maker's words: there is "no way to know if the motor made its commanded move." If the print head hits a blob of plastic and skips, the printer carries on, and every layer after that is printed in the wrong place.

Some machines now watch for this. Prusa says the motor drivers in its MK3 printers can detect skipped steps, so the printer can stop, find its starting point again and continue.

## Brushless: power first, position later

A brushed motor uses small contacts that rub as it turns. A brushless motor replaces them with electronics that switch the current, so there is nothing there to wear out.

On its own, a brushless motor only spins. To use it in a robot joint you add a position sensor and a controller, and you have built a servo.

The actuator Benjamin Katz designed at MIT for small, fast legged robots is a good example. It uses a brushless motor of the kind made in large numbers for radio-controlled drones, and it adds the rest:

- The whole unit weighs **480 grams**.
- It can push with up to **17 newton-metres**, and with **6.9** continuously.
- Its gears have a ratio of only **6 to 1**.
- Its controller corrects the motor **40,000 times a second**.
- The parts cost about **300 US dollars** each when made in small batches.

The low gear ratio is deliberate. With only a few gears in the way, the leg can be pushed back by the ground. It gives a little on landing, and the motor can feel the force.

## With the right motor, and without it

- **A camera that pans left and right.** A hobby servo does this with one wire for the signal. With a plain brushless motor you would first have to add a sensor and a controller.
- **A 3D printer.** Steppers give repeatable moves at a low price. With hobby servos, the print head could not travel far enough, because most of them turn only part of a circle.
- **A drone.** Brushless motors spin fast for their weight, with no contacts to wear out. A stepper would be too heavy, and its force fades as it speeds up.
- **A robot dog that jumps.** A brushless motor with few gears absorbs the landing. A small servo with many gears can break its gear teeth.

## How an engineer picks

Ask these in order:

1. **Does it need to hold an angle within half a turn, with a light load?** Start with a hobby servo.
2. **Does it repeat the same moves at low speed, with a load that never surprises it?** Use a stepper.
3. **Does it need speed, high power for its weight, or contact with people and the ground?** Use a brushless motor with a sensor, and allow time for setup.

Then check the force. Work out the turning force at the worst moment, and choose a motor with a good margin above it.

## Going further

- **Microstepping is not free accuracy.** A driver can split each 1.8 degree step into smaller ones. The motion becomes smoother, but the ±0.05 degree error is still there.
- **Peak is not continuous.** The MIT actuator gives 17 newton-metres for a short time and 6.9 all day. The difference is heat. Choose for the continuous figure, and keep the peak for short pushes.
- **Steppers can have sensors too.** A "closed-loop stepper" adds an encoder. It costs more, but it knows when it has slipped.

## Try it

- Work out the turning force you need with the [motor torque calculator](/tools/motor-torque-calculator).
- Read more in the Atlas: [servo motors](/atlas/concept/servo-motor), [stepper motors](/atlas/concept/stepper-motor), [brushless motors](/atlas/concept/brushless-motor), [encoders](/atlas/concept/encoder), [gear ratio](/atlas/concept/gear-ratio) and [field-oriented control](/atlas/concept/field-oriented-control).
- Previous lesson: [actuators, the muscles of a robot](/courses/how-robots-really-work/01-actuators-the-muscles-of-a-robot).
- Next lesson: [gyroscopes and accelerometers](/courses/how-robots-really-work/03-gyroscopes-and-accelerometers).

## Sources

1. SparkFun, "Hobby Servo Tutorial", [learn.sparkfun.com](https://learn.sparkfun.com/tutorials/hobby-servo-tutorial/servo-motor-background) (potentiometer, 20 ms interval, 1.5 ms centre pulse).
2. SG90 servo data sheet, [copy at the University of Tokyo](https://www.brain.rcast.u-tokyo.ac.jp/aad/wp-content/uploads/2024/12/SG90_a.pdf) (9 g, 0.12 s per 60 degrees, 1.8 kgf·cm).
3. Oriental Motor, "Basics of Stepper Motors", [orientalmotor.com](https://www.orientalmotor.com/stepper-motors/technology/stepper-motor-basics.html) (50 teeth, 1.8 degrees ±0.05 degrees, error does not accumulate, open loop).
4. Oriental Motor, "Everything You Need to Know About Stepper Motors", [orientalmotor.com](https://orientalmotor.com/stepper-motors/technology/everything-about-stepper-motors.html) (force falls at high speed).
5. Prusa, "Crash detection", [help.prusa3d.com](https://help.prusa3d.com/article/crash-detection_2100) (drivers that detect skipped steps).
6. B. Katz, "A low cost modular actuator for dynamic robots", MIT thesis, 2018, [dspace.mit.edu](https://dspace.mit.edu/bitstream/handle/1721.1/118671/1057343368-MIT.pdf) (480 g, 17 and 6.9 N·m, 6:1, 40 kHz, about 300 dollars).

The 40 mm belt is our own example, and the belt and arm figures are our own sums from these numbers.
