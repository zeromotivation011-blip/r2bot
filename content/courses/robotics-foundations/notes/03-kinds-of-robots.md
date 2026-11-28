---
updated: 2026-11-28
reviewed: 2026-11-28
---

## The idea in one sentence

The simplest way to sort robots is by how they get around: some stay **fixed** in one place and reach, some **roll** on wheels or tracks, some **walk** on legs, and some **fly** (or swim), and each way of moving is good at some jobs and bad at others.

## Why sort robots by how they move?

You could sort robots by what they look like, what they cost or what job they do. Sorting by movement is more useful when you are starting out, because the way a robot moves decides almost everything else about it: where it can go, how much it can carry, how long its battery lasts and how hard it is to control.

A useful test: if a robot's whole body can travel from place to place under its own control, it is a **mobile robot**. That is close to the wording of the international robotics vocabulary standard, ISO 8373 (2012 edition), as quoted by the International Federation of Robotics (IFR). If only an arm moves while the base stays put, it is a fixed robot.

## Fixed robots: reach, don't travel

A fixed robot is bolted to the floor, a table or a wall, and does its work within the reach of its arm. Most factory robots are like this: they weld car bodies, paint parts, pack boxes and move parts between machines.

Being fixed is a strength, not a weakness. A heavy base bolted down can hold a heavy load steady and return to the same spot again and again with very high precision. Power comes from a cable, so there is no battery to run out. The cost is obvious: the robot can only work on what is brought to it.

The IFR counted about 4.66 million industrial robots in use worldwide at the end of 2024. Almost all of them stay in one place: the IFR counts wheeled autonomous mobile robots separately, as service robots.

## Rolling robots: wheels and tracks

Rolling robots move on wheels or tracks. A robot vacuum, a warehouse robot carrying shelves, a delivery robot on a pavement and the Mars rovers are all rolling robots.

On flat ground, wheels are usually the most energy-efficient way to move, and they are simple: a motor turns a wheel, the robot moves. That is why most mobile robots roll. The weakness is the ground itself. A step, a kerb, a pile of rubble or a staircase can stop a wheeled robot completely. Tracks, like a tank's, spread the weight and cope better with mud and rough ground, but they drag and scrub when turning.

## Walking robots: legs for rough ground

Walking robots move on legs: two (like humanoids), four (like robot dogs) or six (like insects). Legs can step over things that would stop a wheel, climb stairs and place each foot on a safe spot.

Walking is much harder to build and control. Every leg needs several motors, the robot has to keep its balance at every moment, and a mistake means a fall. That is why capable four-legged robots for real work only became something businesses could buy recently: Boston Dynamics leased its Spot robot to early customers from 2019 and began selling it to businesses in the US in June 2020. (Toy robot dogs such as Sony's AIBO have been on sale since 1999.)

## Flying robots: a view from above

Flying robots are drones. Most are multirotors (several spinning propellers); some have fixed wings like a small plane. They can see a whole field, roof or bridge from above and cross ground no wheel or leg could.

The price is energy. A multirotor must keep spinning its propellers just to stay up, so a battery drone usually flies for minutes rather than hours, and it can carry very little. Flight also works beyond Earth: NASA's Ingenuity helicopter made the first powered, controlled flight on another planet, on Mars, on 19 April 2021.

## The groups overlap

Real robots often mix groups. Robots that swim (underwater robots) are a fifth group: like drones they move in three dimensions, but water holds them up, so their problems are drag, pressure and the fact that radio does not work underwater. A **mobile manipulator** is an arm mounted on a rolling or walking base, so it can travel and then reach. And the International Space Station's arm, Canadarm2, has no permanent base: it can let go with one end, grab a new fixture and "walk" end over end along the station.

## How to choose

Ask three questions about the job:

1. **Does the robot need to travel, or can the work come to it?** If the work comes to it, a fixed arm is usually the best choice.
2. **What is the ground like?** Flat floors suit wheels; stairs and rubble suit legs; no usable ground at all suits flying or swimming.
3. **How long and how heavy?** Long working hours and heavy loads favour fixed and rolling robots; short trips with light loads are fine for drones.

## Going further

- **Robot or not?** IFR's guide to the ISO 8373 definitions draws a line between an AGV (automated guided vehicle), which follows a path set by markers or external guidance, and an AMR (autonomous mobile robot), which works out its own path. Only the AMR counts as a robot at all under these definitions; IFR calls an AGV a "robotic device", because it cannot choose its own path. IFR counts AMRs as professional service robots, not industrial robots, because on their own they cannot manipulate anything; if an AMR carries an arm, IFR counts the arm as an industrial robot and the base as a service robot.
- **Holonomic or not.** A robot with two driven wheels (differential drive) cannot slide sideways, just as a car cannot; it must turn and drive. Engineers call this a non-holonomic constraint. With several mecanum wheels or omni-wheels arranged around the base, the constraint disappears and the robot can move in any direction without turning first.
- **Static against dynamic balance.** A six-legged robot that always keeps three feet on the ground (a tripod gait) is statically stable as long as its centre of mass stays over the triangle formed by the three feet: freeze it mid-step and it stays up. A two-legged robot running, or a four-legged robot trotting, is only dynamically stable: it stays up because it keeps moving and correcting, the way you do when you run.
- **Cost of transport.** To compare the energy cost of moving across very different machines, engineers use the cost of transport: the energy used, divided by the machine's own weight (plus any load) and the distance travelled. Because it has no units, it lets you compare a wheeled robot, a walking robot, an animal and a vehicle on one scale.

## Try it

- Compare the robot groups side by side: [Robot Types explorer](/visualizer/robot-types).
- Read more in the Atlas: [mobile robot](/atlas/concept/mobile-robot), [robot arm](/atlas/concept/robot-arm), [autonomous mobile robot](/atlas/concept/autonomous-mobile-robot), [quadruped robot](/atlas/concept/quadruped-robot), [hexapod robot](/atlas/concept/hexapod-robot), [drone](/atlas/concept/drone), [underwater robot](/atlas/concept/underwater-robot), [differential drive](/atlas/concept/differential-drive), [mecanum wheel](/atlas/concept/mecanum-wheel), [Spot](/robots/spot) and [Ingenuity](/robots/ingenuity).

## Sources

1. International Federation of Robotics, [Definitions of service robots, World Robotics 2021](https://ifr.org/img/worldrobotics/Definitions_WR_Service_Robots_2021.pdf) (mobile robot, AGV against AMR, ISO 8373).
2. International Federation of Robotics, "Global robot demand in factories doubles over 10 years", [World Robotics 2025 press release](https://ifr.org/ifr-press-releases/news/global-robot-demand-in-factories-doubles-over-10-years), 25 September 2025.
3. The Robot Report, ["Spot's commercial availability a milestone for quadrupeds"](https://www.therobotreport.com/spot-commercial-availability-a-milestone-for-quadrupeds/), 16 June 2020.
4. NASA JPL, ["NASA's Ingenuity Mars Helicopter Succeeds in Historic First Flight"](https://www.jpl.nasa.gov/news/nasas-ingenuity-mars-helicopter-succeeds-in-historic-first-flight/), 19 April 2021.
5. Canadian Space Agency, [About Canadarm2](https://asc-csa.gc.ca/eng/iss/canadarm2/about.asp).
6. K. M. Lynch and F. C. Park, [*Modern Robotics: Mechanics, Planning, and Control*](http://hades.mech.northwestern.edu/index.php/Modern_Robotics), Cambridge University Press, 2017, chapter 13 (wheeled mobile robots, non-holonomic constraints, omniwheels and mecanum wheels).
7. "Cost of transport", [Wikipedia](https://en.wikipedia.org/wiki/Cost_of_transport).
8. "AIBO", [Wikipedia](https://en.wikipedia.org/wiki/AIBO) (on sale from 1999).
