---
updated: 2026-12-31
reviewed: 2026-12-31
---

## The idea in one sentence

An actuator is the part of a robot that turns stored energy into movement, and the choice between electricity, oil and air decides how strong, how precise and how messy that movement will be.

## Two things go in, one comes out

Every actuator needs two inputs:

- **A signal**, which says what to do. It carries very little energy.
- **A supply of energy**, which does the work: a battery, a pump pushing oil, or a tank of compressed air.

Out comes motion. Think of a tap. Your fingers supply the signal, and the water pressure behind the tap does the work.

## The three families

| Family | Energy comes from | Good at | The price you pay |
|---|---|---|---|
| Electric motor | Battery or mains | Precise, clean, easy to control | Spins fast but weakly, so it usually needs gears |
| Hydraulic | Oil under high pressure | Very large force from a small cylinder | Needs a pump, hoses and seals, and oil can leak |
| Pneumatic | Compressed air | Simple, quick push and pull | Hard to stop at an exact point, and wastes a lot of energy |

## Electric: small motor, many gears

The Dynamixel XM430-W350 is a "smart servo" used in research robots and robot arms. Its maker, ROBOTIS, lists these figures:

- It weighs **82 grams**.
- Its gears have a ratio of **353.5 to 1**. The motor inside turns about 353 times for each turn of the output.
- At 12 volts it can push with up to **4.1 newton-metres** before it stalls.
- With no load, the output turns at only **46 revolutions per minute**.

Gears are a trade. They give up speed and return turning force. At the end of a 10 cm arm, 4.1 newton-metres is the pull of about 4 kg. That is the stall limit, the point where the motor can no longer move, so a real design should work well below it.

The servo also reports its position in **4,096 steps per turn**. That is why electric actuators suit robot arms: the controller can ask for an angle and check that it got there.

## Hydraulic: the same cylinder, a lot more push

HyQ is a four-legged robot built at the Italian Institute of Technology. Its designers used electric motors for the joints that swing the legs sideways. For the hip and knee joints that carry the robot forward, they chose hydraulic cylinders, because those joints need speed, high power for their weight, and toughness when a foot hits the ground.

Each cylinder has a piston only **16 mm** across, about the width of a finger. The oil reaches **16 megapascals**, roughly 160 times normal air pressure. The force is one multiplication:

**force = pressure × area of the piston**

A 16 mm circle has an area of about 201 square millimetres. Multiply by 16 megapascals and you get about **3,200 newtons**, the weight of roughly 330 kg.

Now fill the *same cylinder* with compressed air at 0.6 megapascals, an ordinary workshop pressure:

| Same 16 mm cylinder | Pressure | Push |
|---|---|---|
| Compressed air | 0.6 MPa | about 120 N (the weight of 12 kg) |
| HyQ's oil | 16 MPa | about 3,200 N (the weight of 330 kg) |

Nothing changed except the pressure. Oil can be used at high pressure because it barely compresses, and that is the main reason diggers and presses are hydraulic.

The price is the plumbing. HyQ weighs **70 kg** with its pump standing beside it, and **91 kg** when it carries the hydraulic system on board.

## Pneumatic: quick, simple and springy

Air is a good choice when a machine only needs two positions, such as open and closed. Many factory grippers work this way.

Two things hold it back:

1. **Air is springy.** Push on an air cylinder and it gives. That is kind to fragile objects, but it makes stopping halfway at an exact point difficult.
2. **Compressed air is expensive energy.** The US Department of Energy's guide for industry puts the typical overall efficiency at **10 to 15 percent**. It adds that leaks sometimes waste **20 to 30 percent** of a compressor's output.

## With the right actuator, and without it

- **A gripper that picks eggs.** With air or a gentle electric gripper, a small error in position is absorbed. With a stiff actuator and no force sensing, the same error cracks the egg.
- **An arm that draws a line.** With geared electric motors that report their angle, it can follow the line. With a basic air cylinder, it can reach either end but not the points between.
- **A machine that lifts a car.** With hydraulics, a hand-sized cylinder is enough. An electric motor can do it too, but it needs a large gearbox or screw.

## Why Atlas changed its muscles

Boston Dynamics' humanoid Atlas was the best-known hydraulic robot. In April 2024 the company retired it and showed an electric Atlas. It said the electric version "will be stronger, with a broader range of motion than any of our previous generations."

So "hydraulic is strong, electric is weak" is out of date as a rule. At very high forces oil still has the edge. At the size of a person, good electric actuators now compete, without the hoses.

## Going further

- **Pushing and pulling are not equal.** On the pull side, the rod takes up part of the piston. HyQ's rod is 10 mm across, which leaves about 123 square millimetres. At the same pressure the pull is about 1,960 N, against 3,200 N for the push.
- **From force to turning force.** Torque is force times the lever arm. HyQ's hydraulic joints peak at 145 newton-metres. Divide by 3,217 N and the lever arm is about 4.5 cm. In the real leg this distance changes as the joint bends, so the torque changes too.
- **Comparing families fairly.** Huber, Fleck and Ashby compared actuators by the stress they can produce. They list 20 to 70 MPa for hydraulic and 0.5 to 0.9 MPa for pneumatic. Human muscle is listed at 0.1 to 0.4 MPa.

## Try it

- Work out the turning force your own robot needs with the [motor torque calculator](/tools/motor-torque-calculator).
- Read more in the Atlas: [actuators](/atlas/concept/actuator), [servo motors](/atlas/concept/servo-motor), [hydraulic actuators](/atlas/concept/hydraulic-actuator), [pneumatic actuators](/atlas/concept/pneumatic-actuator), [torque](/atlas/concept/torque) and [grippers](/atlas/concept/gripper).
- Next lesson: [servo, stepper or brushless](/courses/how-robots-really-work/02-servo-stepper-or-brushless).

## Sources

1. ROBOTIS, "XM430-W350" e-Manual, [emanual.robotis.com](https://emanual.robotis.com/docs/en/dxl/x/xm430-w350/) (82 g, 353.5:1 gear ratio, 4.1 N·m stall torque and 46 rev/min no-load speed at 12 V, 4,096 pulses per turn).
2. C. Semini and others, "Design of HyQ, a Hydraulically and Electrically Actuated Quadruped Robot", Journal of Systems and Control Engineering, 2011, [author copy](https://iit-dlslab.github.io/papers/semini11jsce.pdf) (16 mm piston, 10 mm rod, 16 MPa, 145 N·m, 70 kg and 91 kg, reasons for choosing hydraulics).
3. US Department of Energy, "Improving Compressed Air System Performance: A Sourcebook for Industry", [energy.gov](https://www.energy.gov/sites/default/files/2014/05/f16/compressed_air_sourcebook.pdf) (10 to 15 percent typical overall efficiency, leaks).
4. Boston Dynamics, "An Electric New Era for Atlas", April 2024, [bostondynamics.com](https://bostondynamics.com/blog/electric-new-era-for-atlas/).
5. J. E. Huber, N. A. Fleck and M. F. Ashby, "The selection of mechanical actuators based on performance indices", Proceedings of the Royal Society A 453, 1997, [copy at MIT](https://fab.cba.mit.edu/classes/865.21/topics/motion/papers/ashby-actuators.pdf) (Table 3: stress ranges).

The forces, areas and the 4 kg figure are our own sums from these numbers.
