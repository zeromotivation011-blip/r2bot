---
updated: 2026-11-29
reviewed: 2026-11-29
---

## The idea in one sentence

Robots work where a job is **repeated, precise or risky for people**: they weld and assemble in factories, carry shelves in warehouses, milk cows and pull weeds on farms, and steady a surgeon's instruments in hospitals, and in almost every case a person still decides what the robot should do.

## Dot's cousins have jobs

Dot, the robot vacuum from earlier lessons, works in a home. Most robots do not. They work in places you rarely see: a car factory, a parcel warehouse at night, a dairy barn, an operating theatre, the outside of a space station.

Those jobs share a pattern. People often call it the "three Ds", **dull, dirty and dangerous**, and a fourth word fits too: **precise**.

- **Dull**: the same movement thousands of times a day, which tires people and strains their bodies.
- **Dirty**: paint fumes, dust, heat, mud.
- **Dangerous**: hot metal, heavy loads, radiation, space.
- **Precise**: placing a part in exactly the same spot every time.

Robots are not better than people at everything, only at *these* things.

## Factories: arms that never get tired

The biggest group of working robots is the [industrial robot](/atlas/concept/industrial-robot): an arm fixed in place and programmed to repeat a task, such as welding car bodies, painting, assembling parts or [pick-and-place](/atlas/concept/pick-and-place) (lifting a part from one spot and putting it down exactly in another). The tool on the end, its [end effector](/atlas/concept/end-effector), changes with the job: a welding torch, a spray gun, a [gripper](/atlas/concept/gripper).

The International Federation of Robotics (IFR) reports that factories worldwide installed more than 600,000 industrial robots in 2025, and that the number at work reached a record 5 million. China installed 354,000, the United States almost 38,500, Japan 36,219, and India almost 10,500, sixth in the world ([IFR, 2026](https://ifr.org/ifr-press-releases/news/five-million-robots-now-operate-in-factories-globally)).

Big arms are fast and strong, so they usually work behind fences and stop if a person walks in. A [collaborative robot](/atlas/concept/collaborative-robot), or **cobot**, is built to work *beside* people instead, which is only allowed under strict safety rules (see "Going further"). Compare a classic factory arm, the [KUKA KR](/robots/kuka-kr), with a classic cobot, the [UR5](/robots/ur5).

## Warehouses: the shelf comes to you

In an online shop's warehouse, people used to walk the aisles to fetch every item. In many warehouses today, [autonomous mobile robots](/atlas/concept/autonomous-mobile-robot) carry shelves to a person who picks the item, or move carts and parcels around the building.

Amazon runs the largest fleet. At the end of June 2025 it said it had deployed its one millionth robot across "more than 300 facilities worldwide", and that an AI model coordinating the fleet, DeepFleet, cut the robots' travel time by 10% ([Amazon, 2025](https://www.aboutamazon.com/news/operations/amazon-million-robots-ai-foundation-model)). One of its robots is [Proteus](/robots/proteus-amazon). More in [warehouse robotics](/atlas/concept/warehouse-robotics).

## Farms: milking, weeding and the hard job of picking

Farms are harder than factories because nothing stays put: plants grow, animals move, weather changes. Still, robots already help plant, water and pick.

- **Milking.** A milking robot lets each cow walk in "whenever they like"; a sensor tracks the cow and lasers guide the arm as it attaches the milking cups. Lely's Astronaut came to market in 1994, and by 2019 about 30,000 were in use around the world ([European Patent Office, 2019](https://epo.org/learning-events/european-inventor/finalists/2019/van-der-lely.html)).
- **Weeding.** A [weeding robot](/atlas/concept/weeding-robot) must tell a weed from a crop. Carbon Robotics' LaserWeeder uses 42 cameras and deep-learning vision to find weeds, then kills each one with a laser aimed with "millimeter accuracy", without chemicals ([Carbon Robotics](https://carbonrobotics.com/laserweeding-technology)).
- **Picking.** This is still the hardest. A review of 50 [harvesting robots](/atlas/concept/harvesting-robot) found that on average they successfully picked 66% of the fruit they attempted, took 33 seconds per fruit, and that none had been commercialised ([Bac et al., 2014](https://doi.org/10.1002/rob.21525)). A 2021 review still judged the success and speed of greenhouse picking robots "too low for commercial application": leaves hide the fruit, every fruit differs, and most are "very delicate" ([Kootstra et al., 2021](https://doi.org/10.1007/s43154-020-00034-1)).

## Hospitals: steady hands and tireless porters

The best-known hospital robot is the [da Vinci surgical system](/atlas/robot/da-vinci-surgical-system), and the quiz point matters: **it assists the surgeon, it does not replace them.** The surgeon sits at a console with a magnified 3D view and moves the controls; the robot copies those movements with small instruments inside the patient. In the maker's words, "Your surgeon performs the surgery, not a robot", and stays "in full control of the camera and instruments" ([Intuitive](https://intuitive.com/en-us/patients/da-vinci-robotic-surgery/about-the-systems)). A person steering a robot from a distance like this is [teleoperation](/atlas/concept/teleoperation).

At 30 September 2026 there were 12,094 da Vinci systems installed, and da Vinci procedures in that quarter were about 14% higher than a year earlier ([Intuitive, 2026](https://www.sec.gov/Archives/edgar/data/0001035267/000103526726000067/q326ex-991earningsrelease.htm)). See the [da Vinci profile](/robots/da-vinci).

Away from patients, delivery robots such as Aethon's [TUG](/robots/aethon-tug) carry medicines, linens and meals through corridors and ride the lifts, using sensors to steer around people ([Mercy](https://www.mercy.net/about/mercy-technology-services/tug-robot); [Aethon](https://www.aethon.com/tug/tughealthcare/)).

## Dangerous places

Where a place is too risky for people, a robot goes first, usually driven by a person far away.

- **Nuclear sites and disasters.** In 2022, the operator of Japan's damaged Fukushima Daiichi plant sent a remote-controlled submersible robot into the containment vessel of reactor Unit 1 to look for melted fuel, in areas "too dangerous for humans to reach" ([Associated Press, 2022](https://www.claimsjournal.com/news/international/2022/02/09/308552.htm)). See [search-and-rescue robotics](/atlas/concept/search-and-rescue-robotics) and [inspection robots](/atlas/concept/inspection-robot).
- **Space.** [Canadarm2](/robots/canadarm2), a 17-metre arm on the International Space Station since 2001, helped build the station and catches visiting spacecraft; astronauts or ground teams operate it ([Canadian Space Agency](https://asc-csa.gc.ca/eng/iss/canadarm2/about.asp)). More in [space robotics](/atlas/concept/space-robotics) and [underwater robots](/atlas/concept/underwater-robot).

## What robots still cannot do well

- **Messy, changing places.** Robots do best where the world is arranged for them. Lesson 2's Unimate would carry on blindly if a part arrived in the wrong place; fruit picking shows the same limit outdoors.
- **Clever hands.** Picking a ripe strawberry or folding a shirt is easy for a child and still hard for a robot: the problem of [dexterous manipulation](/atlas/concept/dexterous-manipulation).
- **Cost.** A robot must pay for itself, which is harder for a small workshop making many different products in small batches.

## How work changes for people

The evidence points both ways, so read it carefully rather than trusting a headline. In the United States, Daron Acemoglu and Pascual Restrepo found that in local areas more exposed to robots, "one more robot per thousand workers reduces the employment-to-population ratio by 0.2 percentage points and wages by 0.42%" ([Acemoglu and Restrepo, 2020](https://doi.org/10.1086/705716)). In Germany, another team found manufacturing job losses "fully offset by new jobs in services"; workers already in the most exposed industries tended to keep their jobs, "taking over new tasks in their original plants", and the cost fell mostly on young people just entering the labour market ([Dauth et al., 2021](https://doi.org/10.1093/jeea/jvab012)).

So jobs shift. Amazon says its next-generation fulfilment centre in Shreveport, Louisiana, needs 30% more employees in reliability, maintenance and engineering roles ([Amazon, 2025](https://www.aboutamazon.com/news/operations/amazon-million-robots-ai-foundation-model)). Someone has to install, program and repair every robot. More in [robots and the future of work](/atlas/concept/future-of-work-robots).

## Going further

- **Robot density.** To compare countries of different sizes, the IFR counts working industrial robots per 10,000 manufacturing employees. The world average is 152; South Korea leads with 1,066, then Singapore (873), Germany (469) and Japan (452); the United States has 323 ([IFR, 2026](https://ifr.org/news/robot-density-highest-in-south-korea-singapore-and-germany/)). China, the world's largest market for industrial robots, has 193 and ranks 19th; the IFR notes that this figure is based on employment data from China's National Economic Census. A density depends on the worker count it is divided by as well as on the robots.
- **Does a robot pay off?** Two checks, with made-up numbers. *Cycle time*: if the line finishes a car body every 60 s and the robot's weld sequence takes 52 s, it keeps up with 8 s to spare. *Payback period* is cost ÷ yearly savings: a cell costing 150,000 (any currency) that saves 50,000 a year pays back in 3 years. See [automation economics](/atlas/concept/automation-economics).
- **Cobot safety.** The industrial robot safety standard [ISO 10218](/atlas/concept/iso-10218) got its first major revision since 2011 in 2025, folding in the collaborative requirements of [ISO/TS 15066](/atlas/concept/iso-ts-15066) ([Control Engineering](https://www.controleng.com/revised-industrial-robot-safety-standards-now-available/)). Four ways of sharing space are recognised ([SICK](https://www.sick.com/be/en/blog-safety-collaborative-robot-applications)): [safety-rated monitored stop](/atlas/concept/safety-rated-monitored-stop) (the robot halts, still powered, while a person is in the shared zone), hand guiding (the person moves the robot), [speed and separation monitoring](/atlas/concept/speed-and-separation-monitoring) (sensors track people; the robot slows, then stops, as they approach) and [power and force limiting](/atlas/concept/power-and-force-limiting) (contact is allowed, within limits on contact force and pressure tabulated in ISO/TS 15066).
- **How far is far enough?** ISO 13855's rule for placing a safety sensor is S = K × T + C: safe distance equals the person's approach speed times the total stopping time, plus an allowance for reaching in. For whole-body detection K is 1,600 mm/s, a walking pace ([Keyence](https://www.keyence.com/ss/products/safetyknowledge/caution/)). If sensor and robot need 0.4 s to stop (an example figure), a walker covers 1,600 × 0.4 = 640 mm first. Speed and separation monitoring evaluates a fuller version of this continuously ([Marvel and Norcross, 2016](https://doi.org/10.1016/j.rcim.2016.08.001)).

## Try it

- Short lessons: [warehouse robots](/shorts/warehouse-robots), [what is a cobot?](/shorts/cobot), [why surgical robots never shake](/shorts/surgical-robots) and [robot surgery and teleoperation](/shorts/robot-surgery-teleoperation).
- Read more in the Atlas: [agricultural robot](/atlas/concept/agricultural-robot), [surgical robot](/atlas/concept/surgical-robot), [collaborative robot safety](/atlas/concept/collaborative-robot-safety) and [delivery robot](/atlas/concept/delivery-robot); meet an inspection robot: [Spot](/robots/spot).
- Next: what goes into building your own robot, in [the final lesson](/courses/robotics-foundations/10-future-and-your-first-robot).

## Sources

1. International Federation of Robotics, ["Five Million Robots now Operate in Factories Globally"](https://ifr.org/ifr-press-releases/news/five-million-robots-now-operate-in-factories-globally), World Robotics 2026 press release, 24 September 2026.
2. International Federation of Robotics, ["Robot Density Highest in South Korea, Singapore and Germany"](https://ifr.org/news/robot-density-highest-in-south-korea-singapore-and-germany/), 2026 (density for 2025).
3. Amazon, [announcement of its 1 millionth robot and DeepFleet](https://www.aboutamazon.com/news/operations/amazon-million-robots-ai-foundation-model), 30 June 2025.
4. European Patent Office, ["Alexander van der Lely and Karel van den Berg"](https://epo.org/learning-events/european-inventor/finalists/2019/van-der-lely.html), European Inventor Award 2019.
5. Carbon Robotics, ["LaserWeeding technology"](https://carbonrobotics.com/laserweeding-technology).
6. C. W. Bac, E. J. van Henten, J. Hemming and Y. Edan, ["Harvesting Robots for High-value Crops: State-of-the-art Review and Challenges Ahead"](https://doi.org/10.1002/rob.21525), *Journal of Field Robotics* 31 (6): 888–911, 2014.
7. G. Kootstra, X. Wang, P. M. Blok et al., ["Selective Harvesting Robotics: Current Research, Trends, and Future Directions"](https://doi.org/10.1007/s43154-020-00034-1), *Current Robotics Reports* 2: 95–104, 2021.
8. Intuitive, ["About da Vinci Systems"](https://intuitive.com/en-us/patients/da-vinci-robotic-surgery/about-the-systems), and [third-quarter 2026 earnings release](https://www.sec.gov/Archives/edgar/data/0001035267/000103526726000067/q326ex-991earningsrelease.htm), 20 October 2026.
9. Mercy, ["TUG robot"](https://www.mercy.net/about/mercy-technology-services/tug-robot); Aethon, [TUG in healthcare](https://www.aethon.com/tug/tughealthcare/).
10. M. Yamaguchi, Associated Press, [report on the robot probe of Fukushima Daiichi Unit 1](https://www.claimsjournal.com/news/international/2022/02/09/308552.htm), via *Claims Journal*, 9 February 2022.
11. Canadian Space Agency, ["About Canadarm2"](https://asc-csa.gc.ca/eng/iss/canadarm2/about.asp).
12. D. Acemoglu and P. Restrepo, ["Robots and Jobs: Evidence from US Labor Markets"](https://doi.org/10.1086/705716), *Journal of Political Economy* 128 (6): 2188–2244, 2020.
13. W. Dauth, S. Findeisen, J. Suedekum and N. Woessner, ["The Adjustment of Labor Markets to Robots"](https://doi.org/10.1093/jeea/jvab012), *Journal of the European Economic Association* 19 (6): 3104–3153, 2021.
14. Control Engineering, ["Revised industrial robot safety standards now available"](https://www.controleng.com/revised-industrial-robot-safety-standards-now-available/) (ISO 10218:2025).
15. SICK, ["Safety for collaborative robot applications"](https://www.sick.com/be/en/blog-safety-collaborative-robot-applications).
16. Keyence, ["Introduction to Safety Standards"](https://www.keyence.com/ss/products/safetyknowledge/caution/) (ISO 13855: S = K × T + C).
17. J. A. Marvel and R. J. Norcross, ["Implementing Speed and Separation Monitoring in Collaborative Robot Workcells"](https://doi.org/10.1016/j.rcim.2016.08.001), *Robotics and Computer-Integrated Manufacturing* 44: 144–155, 2016.
