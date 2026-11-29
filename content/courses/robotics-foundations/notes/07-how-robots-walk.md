---
updated: 2026-11-29
reviewed: 2026-11-29
---

## The idea in one sentence

A rolling robot is steady by default, but a walking robot has to **keep its balance at every moment**: it senses how it is tilting, then shifts its weight or puts a foot down in the right place, many times a second, so that walking becomes a fall it keeps catching.

## Dot meets the stairs

Dot, the robot vacuum from the last two lessons, cleans a flat floor all morning without ever worrying about falling over. Its wheels never leave the ground, and its body sits low between them. If Dot stops, it simply stays where it is.

Then Dot reaches the stairs, and its cliff sensors make it turn back. A robot that has to climb stairs, step over a cable or cross a rocky field needs [legs](/atlas/concept/gait). The video for this lesson shows why legs are so much harder: each time a foot lifts, the robot is standing on less, and it can fall.

## Balance: where the weight is, and what holds it up

Two ideas explain almost all of balance.

- The **[centre of mass](/atlas/concept/center-of-mass)** is the point where the robot's weight acts as if it were all gathered in one spot. For a humanoid it sits somewhere around the hips.
- The **support polygon** is the shape on the ground drawn around every foot (or wheel) that is touching it. Stand with your feet apart and it is a wide shape; stand on one foot and it shrinks to the size of that foot.

If the point straight below the centre of mass stays inside the support polygon, a robot standing still will not tip over. That is **static balance**, and Dot has it for free: its two drive wheels and a small caster wheel make a wide triangle, and its weight sits low in the middle.

A six-legged robot can walk this way too. It lifts three legs at a time, front and back on one side with the middle on the other, so a triangle of three feet always holds it up. It can stop mid-step and stay standing. Slow, careful walking like this is called *statically stable*: at every instant the robot is balanced ([Raibert, 1986](https://mitpress.mit.edu/9780262181174/legged-robots-that-balance/)).

## Walking is controlled falling

Two-legged robots can walk like that only very slowly, with big feet, and four-legged robots that trot cannot do it at all. When a humanoid lifts one foot, the support polygon shrinks to the other foot, which is only about as big as a shoe. The centre of mass is high above it, so the robot behaves like a broomstick balanced on a hand: the higher the weight and the narrower the base, the smaller the lean it can take before it starts to topple.

So fast walkers use **dynamic balance**. They are allowed to be out of balance for a moment, because the next foot lands in time to catch them. Marc Raibert's hopping machines at Carnegie Mellon and MIT showed in the 1980s that a robot can stay up this way even with one leg ([Raibert, 1986](https://mitpress.mit.edu/9780262181174/legged-robots-that-balance/)). Raibert went on to found Boston Dynamics in 1992, and those hoppers are the ancestors of its robots ([MIT CBMM](https://cbmm.mit.edu/about/people/raibert)).

## Sensing the tilt

A robot cannot catch a fall it cannot feel. Walking robots carry three kinds of balance sense, much like your inner ear, your muscles and the soles of your feet:

- An **[IMU](/atlas/concept/imu)** (inertial measurement unit) in the body. Its gyroscopes measure how fast the body is rotating and its accelerometers sense which way gravity pulls (mixed with the jolts of each step), so together they tell the robot how far it is leaning and how fast that lean is growing.
- **Joint encoders** on every motor say exactly how each leg is bent, so the robot can work out where its feet are relative to its body.
- **Force sensors** in the feet or ankles measure how hard each foot is pressing and where on the sole the pressure is centred, the **[centre of pressure](/atlas/concept/center-of-pressure)**.

These readings run through the sense-think-act loop from lesson 5, but far faster than Dot needs: a balance controller often updates hundreds of times a second.

## Three ways to catch a lean

When you are pushed on a bus, you react in one of three ways, depending on how hard the push is. Walking robots use the same three.

1. **Ankle.** For a small push, press harder with your toes or heels. This moves the centre of pressure inside the foot and pushes the body back upright without moving your feet.
2. **Hips and arms.** For a bigger push, bend at the hips or swing your arms. Turning part of the body quickly pushes the rest the other way and buys time.
3. **Step.** For a big push, take a step. The important question is *where*. Researchers call the spot where a step would bring the robot to a complete stop the **[capture point](/atlas/concept/capture-point)** ([Pratt et al., 2006](https://doi.org/10.1109/ICHR.2006.321385)). The faster the robot is falling, the further away that spot is.

Normal walking is the third strategy done on purpose, again and again: lean forward, catch yourself with a step, repeat.

## Planning the steps: the zero-moment point

For the first humanoids that walked well, engineers planned each step so that the robot would never tip over its foot. The tool was the **[zero-moment point](/atlas/concept/zero-moment-point)** (ZMP), first described by Miomir Vukobratović and Davor Juričić in 1968 and named a few years later: the point on the ground where the forces from the floor produce no turning effect that would tip the robot ([Vukobratović and Borovac, 2004](https://doi.org/10.1142/S0219843604000083)). As long as the ZMP stays inside the support polygon, the foot stays flat instead of tipping over its edge.

Honda's humanoid robots, the line that led to [ASIMO](/robots/asimo), were built around this rule ([Hirai et al., 1998](https://doi.org/10.1109/ROBOT.1998.677288)). It works, but it helps explain their careful walk: keeping the ZMP well inside a flat foot means short, cautious steps, and planning the hips at a constant height keeps the knees bent.

## Wheels or legs?

The quiz asks why wheels win on smooth floors. Wheels are simpler (one motor each instead of several per leg), steadier (no balance to keep) and usually more efficient on flat ground. Legs pay for their reach with complexity and energy. In 2005, researchers estimated that Honda's ASIMO used at least ten times as much energy as a person, for its weight, to walk the same distance, while a walker built to swing its legs naturally used about as little as a person ([Collins et al., 2005](https://doi.org/10.1126/science.1107799); [Cornell](https://news.cornell.edu/stories/2005/02/robots-walk-close-human-efficiency)).

So the choice depends on the ground. Flat factory and warehouse floors suit wheels; stairs, rubble and forests suit legs. Some robots, such as wheeled-legged quadrupeds, carry both. The [wheels vs legs short lesson](/shorts/wheels-vs-legs) compares them side by side.

## Going further

- **The cart-table model.** Model the robot as its centre of mass at a constant height *h*, moving horizontally. Then the ZMP is *p* = *x* − (*h* ⁄ *g*)·*ẍ*, where *x* is the centre of mass position, *ẍ* its acceleration and *g* = 9.81 m/s² ([Kajita et al., 2003](https://doi.org/10.1109/ROBOT.2003.1241826), eq. 9). Worked example: with *h* = 0.8 m and a forward acceleration of 1 m/s², the ZMP sits 0.8 ÷ 9.81 × 1 ≈ 0.08 m, about 8 cm, behind the centre of mass. Accelerate harder and it moves further back; if it would have to leave the heel, the foot starts to roll and the robot tips.
- **Preview control.** Kajita and colleagues generate walking by choosing the centre-of-mass motion that keeps the ZMP on a planned path. Their controller combines feedback on the present state and on the accumulated ZMP error with "the preview action using the future reference", meaning it looks at the next footsteps before reaching them, as a driver looks down the road ([Kajita et al., 2003](https://doi.org/10.1109/ROBOT.2003.1241826)).
- **The capture point in numbers.** For the same simplified model (a linear inverted pendulum), the capture point lies a distance *ẋ*·√(*h* ⁄ *g*) ahead of the centre of mass, where *ẋ* is its speed ([Pratt et al., 2006](https://doi.org/10.1109/ICHR.2006.321385)). With *h* = 0.9 m and *ẋ* = 0.5 m/s: √(0.9 ÷ 9.81) ≈ 0.30 s, so the robot must step about 0.15 m ahead to stop.
- **Passive dynamics.** The Cornell biped in [Collins et al. (2005)](https://doi.org/10.1126/science.1107799) let its legs swing like pendulums and added only a small push-off at the ankles. It averaged 11 W of total power, giving an energetic cost of transport of about 0.2 (energy used ÷ (weight × distance walked)), roughly a human's, against at least ten times more for ASIMO.
- **Learned walking.** Many recent quadrupeds and humanoids do not use a hand-written balance controller at all. They learn one by practising in simulation, which is the subject of the [next lesson](/courses/robotics-foundations/08-how-robots-learn).

## Try it

- Watch balance in action: [how Boston Dynamics robots keep their balance](/shorts/boston-dynamics-balance), [humanoid walking and the ZMP](/shorts/humanoid-walking-zmp), [four-legged robots](/shorts/quadruped-robot-four-legs) and [standing on a moving bus](/shorts/balance-moving-bus).
- See how a gyroscope senses rotation: [gyroscope and IMU](/shorts/gyroscope-imu).
- Read more in the Atlas: [bipedal robot](/atlas/concept/bipedal-robot), [quadruped locomotion](/atlas/concept/quadruped-locomotion), [whole-body control](/atlas/concept/whole-body-control) and [humanoid robot](/atlas/concept/humanoid-robot); meet real walkers in the robot database: [Spot](/robots/spot), [ANYmal](/robots/anymal), [Cassie](/robots/cassie) and [Atlas](/robots/atlas).

## Sources

1. M. H. Raibert, [*Legged Robots That Balance*](https://mitpress.mit.edu/9780262181174/legged-robots-that-balance/), MIT Press, 1986 (static and dynamic balance; the hopping machines).
2. J. Pratt, J. Carff, S. Drakunov and A. Goswami, ["Capture Point: A Step toward Humanoid Push Recovery"](https://doi.org/10.1109/ICHR.2006.321385), 6th IEEE-RAS International Conference on Humanoid Robots, 2006, pp. 200–207.
3. M. Vukobratović and B. Borovac, ["Zero-Moment Point — Thirty Five Years of its Life"](https://doi.org/10.1142/S0219843604000083), *International Journal of Humanoid Robotics* 1 (1): 157–173, 2004.
4. K. Hirai, M. Hirose, Y. Haikawa and T. Takenaka, ["The development of Honda humanoid robot"](https://doi.org/10.1109/ROBOT.1998.677288), IEEE International Conference on Robotics and Automation, 1998, vol. 2, pp. 1321–1326; Honda's account of the same control: [P2 posture control](https://global.honda/en/tech/robotics/P2/IEEE/).
5. S. Kajita et al., ["Biped Walking Pattern Generation by using Preview Control of Zero-Moment Point"](https://doi.org/10.1109/ROBOT.2003.1241826), IEEE International Conference on Robotics and Automation, 2003, pp. 1620–1626 (cart-table model, eq. 9; preview control, section 3.3).
6. S. Collins, A. Ruina, R. Tedrake and M. Wisse, ["Efficient Bipedal Robots Based on Passive-Dynamic Walkers"](https://doi.org/10.1126/science.1107799), *Science* 307 (5712): 1082–1085, 2005, and its [Supporting Online Material](https://faculty.washington.edu/minster/bio_inspired_robotics_2018/papers/Collins_science_suppmaterial2005.pdf) (Cornell biped: 11 W average, energetic cost of transport 0.2).
7. Cornell Chronicle, ["Robots that simulate life by walking with close-to-human efficiency described by researchers at Cornell, MIT and Delft"](https://news.cornell.edu/stories/2005/02/robots-walk-close-human-efficiency), 16 February 2005 (ASIMO estimated at least 10 times a human's energy).
