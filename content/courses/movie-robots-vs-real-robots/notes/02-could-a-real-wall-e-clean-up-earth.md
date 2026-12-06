---
updated: 2026-12-06
reviewed: 2026-12-06
---

## The idea in one sentence

WALL-E cleans up Earth alone, one trash cube at a time, but the real job is far too big and too varied for one kind of robot: the world makes about 2.56 billion tonnes of municipal solid waste (rubbish from homes, shops and offices) a year, and the robots that already handle it are specialists, each built for one step, such as picking recyclables off a conveyor belt at up to 80 items a minute.

## What the film shows

Pixar describes WALL-E (Waste Allocation Load Lifter Earth-Class) as "the last robot left on Earth, programmed to clean up the planet, one trash cube at a time". He has been at it for 700 years. He drives over the rubbish on tracks, scoops it up, squeezes it into a neat cube inside his own body and stacks the cubes into towers.

It is a lovely idea: one small, tough, patient machine that does every part of the job. It is also the opposite of how real waste robots are built. To see why, start with the size of the job.

## How big is the job?

The World Bank's *What a Waste* study puts the world's municipal solid waste (the rubbish from homes, shops and offices) at **2.56 billion tonnes in 2022**, rising to **3.86 billion tonnes by 2050** if nothing changes. In much of Sub-Saharan Africa and South Asia, the study says, "the vast majority of waste is openly dumped".

Loose rubbish is also bulky and full of gaps. The US Environmental Protection Agency's conversion factors give mixed household and commercial waste a density of about **250 to 300 pounds per cubic yard** when it is loose, and **1,200 to 1,700 pounds per cubic yard** once it has been compacted in a small, well-run landfill. Squeezing it is a big part of the job, which is exactly what WALL-E's cubes are about.

## How many WALL-Es would it take?

The film gives no numbers for WALL-E, so here is a rough model with the assumptions written out. Change any of them and run it again.

```python
# How many WALL-Es would it take just to keep up with the world's new waste?
LB_PER_KG, M3_PER_YD3 = 2.20462, 0.764555

def kg_per_m3(lb_per_yd3):
    return lb_per_yd3 / LB_PER_KG / M3_PER_YD3

world_waste_t = 2.56e9            # tonnes of municipal solid waste in 2022 (World Bank)
loose  = kg_per_m3(275)           # EPA: uncompacted mixed MSW, 250-300 lb/yd3
packed = kg_per_m3(1450)          # EPA: small, well-run landfill, 1,200-1,700 lb/yd3

# Our assumptions about one WALL-E (the film gives no numbers):
cube_side_m    = 0.5              # a 50 cm trash cube
minutes_a_cube = 5                # gather, squash and stack one cube every 5 minutes
hours_a_day    = 12               # works while the sun is up

cube_kg = packed * cube_side_m ** 3
loose_volume_m3 = cube_kg / loose
tonnes_a_year = cube_kg * (60 / minutes_a_cube) * hours_a_day * 365 / 1000
robots = world_waste_t / tonnes_a_year

print(f"loose waste {loose:.0f} kg/m3, packed {packed:.0f} kg/m3 ({packed / loose:.1f}x denser)")
print(f"one 50 cm cube: {cube_kg:.0f} kg, squeezed from {loose_volume_m3:.2f} m3 of loose trash")
print(f"one WALL-E: {tonnes_a_year:,.0f} tonnes a year")
print(f"WALL-Es needed for one year of the world's new waste: {robots:,.0f}")
```

Output:

```
loose waste 163 kg/m3, packed 860 kg/m3 (5.3x denser)
one 50 cm cube: 108 kg, squeezed from 0.66 m3 of loose trash
one WALL-E: 5,652 tonnes a year
WALL-Es needed for one year of the world's new waste: 452,949
```

So even a hard-working WALL-E, squashing a 108 kg cube every five minutes for twelve hours a day, handles about 5,700 tonnes a year. Keeping up with the world's *new* waste would take roughly **450,000 of them**, and they would only be compacting it. None of that rubbish would be sorted, recycled or made safe, and the mountains of rubbish already lying around in the film would still be there.

## What real waste robots look like

Real waste handling is a chain of steps, and robots are being added to the steps where a machine clearly beats a person. One of the best-developed is **sorting**: picking the useful materials out of a fast-moving stream of mixed rubbish at a recycling plant.

| | AMP Robotics Cortex (launched 2019) | ZenRobotics Heavy Picker (2023 brochure) |
|---|---|---|
| Job | Picking recyclables from a conveyor belt | Picking heavy items from construction, demolition and commercial waste |
| Speed | 160 picks a minute from two robots in one unit (about 80 each) | Up to 2,300 picks an hour per arm (depends on how the material is fed) |
| What it picks / heaviest item | Recyclables such as plastic bottles, cans and cardboard; maximum weight not published | Heavy pieces, up to 40 kg and 1,500 × 500 × 400 mm |
| How it sees | Computer vision and machine learning that recognise colours, textures, shapes, sizes and patterns | AI recognition trained on about 500 material categories ("and counting"), with a sensor unit before each arm |
| How many arms | Two per unit | As many as the line needs |

Two things stand out. First, each robot does **one thing**, in **one place**, with the rubbish brought to it on a belt. Neither drives around a city. Second, they keep going. In an interview with *The Robot Report* around the 2019 launch, AMP put each robot at about 80 picks a minute. People can match that for a while, the company said, "but they get tired, and the industry average is closer to 40". Sorting is dirty, repetitive and sometimes dangerous work, which is exactly the kind of job robots took on first in factories, as [lesson 2 of the Robotics Foundations course](/courses/robotics-foundations/02-rules-to-robots-at-work) shows.

Compaction, WALL-E's own speciality, is done by machines built for nothing else. Caterpillar's 836 landfill compactor, for example, has a dozer blade and spiked "tamping foot" wheels that spread and crush waste to save space in the landfill. It weighs about **56 tonnes** and its engine is rated at **419 kW** (gross). Compare that with the humanoid in lesson 1: the Figure 03 uses about 460 watts on average (2.3 kWh over about 5 hours). The compactor's rated engine power is around 900 times that, because squashing rubbish hard, all day, for years, takes sustained force and very tough parts.

## Why one robot that does everything loses

A planet-cleaning WALL-E would have to do all of these well:

1. **Find and collect** rubbish on any ground: streets, beaches, fields, rubble.
2. **Recognise** what each piece is: plastic, metal, glass, food, batteries, electronics, hazardous waste.
3. **Separate** them, because each goes somewhere different: recycling, composting, safe disposal.
4. **Compact** what is left, with high force, for years, without wearing out.
5. **Power** itself all day while doing all of the above.

Each of those pulls the design in a different direction. A good sorter is fixed, fast and light-handed. A good compactor is heavy and brutally strong. A good collector is mobile and goes anywhere. Putting all of them into one small body means it would do each job worse than a machine built for that job alone, and it would carry the weight of the other four jobs everywhere it went. That is why the real answer looks like a team: collection, then a sorting line with robot pickers and cameras, then compaction and recycling, each machine doing the step it is built for.

## Going further

- **Throughput is the number that matters.** A recycling plant is designed around tonnes per hour on the belt. Picks per minute only tells you how many items an arm can grab; whether that keeps up depends on how much material arrives and how much of it the robot has to remove. ZenRobotics notes that actual picking speed "depends on material feed".
- **Vision is the hard part.** Moving an arm fast is well understood. Grabbing the right object off a moving belt is harder, and deciding in a fraction of a second whether a crushed, dirty, half-hidden object is a clear plastic bottle or a coloured one is harder still. That is why both companies talk mainly about their recognition systems, built on deep learning and trained on large collections of example images.
- **Density changes everything.** The EPA ranges show why compaction is worth doing. Going from the middle of the loose range (about 275 pounds per cubic yard) to the middle of the small-landfill range (about 1,450) makes waste a little over five times denser; across the full ranges it is about four to seven times. The EPA also lists "compacted" waste at 400 to 700 pounds per cubic yard, so squeezing happens in stages, and every stage makes a landfill last longer. The same numbers show why a cube is heavy: at landfill density, a 50 cm cube of rubbish weighs about 108 kg.
- **Check the assumptions.** In the model above, halve the time per cube or double the working hours and the fleet halves; it is still hundreds of thousands of robots. No reasonable change gets it to one.

## Try it

- See how a robot finds objects in a picture: [computer vision](/atlas/concept/computer-vision) and [deep learning](/atlas/concept/deep-learning) in the Atlas.
- Learn how a robot arm grabs things off a belt: [pick and place](/atlas/concept/pick-and-place), [grippers](/atlas/concept/gripper) and [suction grippers](/atlas/concept/suction-gripper).
- Read how WALL-E's tracks work in real robots: [tracked robots](/atlas/concept/tracked-robot).

## Sources

1. Pixar Animation Studios, ["WALL•E"](https://www.pixar.com/wall-e) (Waste Allocation Load Lifter Earth-Class; "the last robot left on Earth, programmed to clean up the planet, one trash cube at a time"; 700 years).
2. World Bank, ["What a Waste 3.0"](https://www.worldbank.org/en/publication/what-a-waste) (2.56 billion tonnes of municipal solid waste in 2022; 3.86 billion tonnes by 2050 under business as usual; open dumping in Sub-Saharan Africa and South Asia).
3. US Environmental Protection Agency, ["Volume-to-Weight Conversion Factors"](https://www.epa.gov/sites/production/files/2016-04/documents/volume_to_weight_conversion_factors_memorandum_04192016_508fnl.pdf), April 2016 (mixed MSW uncompacted 250-300 lb per cubic yard; compacted 400-700 lb per cubic yard; small landfill with best management practices 1,200-1,700 lb per cubic yard).
4. Recycling Today, [launch report on AMP Cortex, AMP Robotics' AI-guided dual-robot system](https://www.recyclingtoday.com/article/amp-robotics-cortex-ai-guided-dual-robot-system-launch) (160 picks a minute from two robots; computer vision and machine learning; MSW, e-scrap, C&D and fiber from paper to cardboard).
5. The Robot Report, [interview with AMP Robotics on AI robots in recycling](https://www.therobotreport.com/amp-robotics-ai-robots-recycling/) (about 80 picks a minute for each of two robots; people can also reach 80 but tire, and the industry average is closer to 40; deep learning; plastics, cans and foil).
6. Terex ZenRobotics, ["Heavy Picker"](https://www.terex.com/zenrobotics/robots/heavy-picker) and [product brochure](https://www.terex.com/docs/zenroboticslibraries/brochures/Heavy-Picker.pdf), December 2023 (up to 2,300 picks an hour per arm, depending on material feed; objects up to 40 kg and 1,500 × 500 × 400 mm; AI recognition trained on "500 and counting" material categories).
7. Caterpillar, ["836 Landfill Compactor"](https://www.cat.com/en_US/products/new/equipment/compactors/landfill-compactors/120420.html) (operating weight 56,275 kg for the Tier 4 Final / Stage V version; 419 kW gross power; dozer blade and tamping foot design).
8. Figure AI, ["F.03 Battery Development"](https://figure.ai/news/f-03-battery-development), 17 July 2025 (2.3 kWh, about 5 hours at peak performance: about 460 W on average, as worked out in lesson 1).
