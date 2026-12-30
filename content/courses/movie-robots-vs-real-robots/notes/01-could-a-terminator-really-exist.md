---
updated: 2026-12-05
reviewed: 2026-12-05
---

## The idea in one sentence

The hardest part of building a real Terminator is not its looks but its power: today's humanoid robots run for a few hours on a battery (Figure says about five for its Figure 03), and a battery big enough to keep one going for a year with no recharge would weigh around 17 tonnes.

## What the film shows

In the *Terminator* films, the T-800 is a metal skeleton covered in living tissue. It walks, runs, lifts, fights and drives for days at a time. It never stops to eat, and nobody ever plugs it in. Whatever powers it simply never seems to run out.

That last detail is the one to question. Strength, speed and a human face all make for good cinema, but every one of them needs energy, and energy has to be carried somewhere inside the robot.

## What a real humanoid carries

Figure AI, a company building humanoid robots for factory and warehouse work, published the details of the battery for its Figure 03 robot in July 2025. The company says the pack stores **2.3 kilowatt-hours (kWh)** and gives **about 5 hours of run time at peak performance**. It fast-charges at 2 kW, so even at full speed a full charge would take more than an hour (Figure does not publish a charge time).

Two quick sums make those numbers easier to feel:

- **Average power.** 2.3 kWh spread over 5 hours is about **460 watts**, if the battery drains evenly. That is roughly the power of a small kitchen appliance, running the whole time the robot works.
- **A day of food.** The food-label guide of 2,000 kilocalories a day works out to about 2.3 kWh. So one full Figure 03 battery holds about the same energy as a whole day of an adult's food. The robot uses it up in five hours of hard work. A person spreads it over 24 hours, at an average of about 100 watts.

So the real robot is not weak, and it recharges in an hour or more. It simply runs on what it can carry, and what it can carry is a few hours.

## How much battery would a Terminator need?

Let's take the Figure 03's 460 watts as our robot's appetite and ask how much battery it would carry for longer and longer missions with no recharge.

A good lithium-ion cell stores roughly **240 watt-hours per kilogram** (a 2012 study for the US National Petroleum Council measured 236 for a commercial cell; better cells exist today, and the *Going further* section shows what doubling it would change). A finished battery pack, with its casing, wiring and cooling, stores less than that per kilogram, so these are best-case weights.

| Time without recharging | Energy needed at 460 W | Lithium-ion cells alone | Petrol (gasoline), if all its energy could be used |
|---|---|---|---|
| One 8-hour shift | 3.7 kWh | about 15 kg | about 0.3 kg |
| One day | 11 kWh | about 46 kg | about 0.8 kg |
| One week | 77 kWh | about 320 kg | about 6 kg |
| One year | 4,000 kWh | about 17,000 kg (17 tonnes) | about 300 kg |

An adult person weighs somewhere around 60 to 90 kg. A robot carrying a week of batteries would be hauling roughly four times an average adult's weight in cells, and moving all that extra weight would itself burn more energy. A year of batteries is about 17 tonnes.

## Why fuel looks so much better (and why it isn't a free win)

The last column of the table is the reason the comparison in the video is "about 50 times". The same 2012 study gives petrol (gasoline) a theoretical energy of about **13,200 watt-hours per kilogram**. Divide that by 240 and you get about 55: per kilogram, petrol holds roughly fifty times more energy than a lithium-ion cell.

But that is not the whole story, and the same study says why. An engine wastes most of the fuel as heat. The study estimates that a petrol car turns only about **17%** of its fuel's energy into motion, giving a practical figure of about 2,200 Wh per kilogram. An electric drive wastes far less: the study put battery-to-wheels efficiency for electric cars at about **50%**, and they have improved since. On those numbers petrol still wins, but by something like ten to twenty times rather than fifty, and an engine brings noise, exhaust, heat and a lot of extra weight of its own. That is one big reason nearly every humanoid robot being built today runs on batteries and electric motors; another is that they are meant to work indoors, next to people.

## What about a nuclear power source?

Science fiction often hand-waves the problem with "a power cell that lasts for decades". Long-lived power sources do exist. NASA's Perseverance rover on Mars runs on a **Multi-Mission Radioisotope Thermoelectric Generator (MMRTG)**, which turns the heat of decaying plutonium-238 into electricity using thermocouples, with no moving parts.

Here is what that buys you, from NASA's own figures:

- It produces about **110 watts** at launch, and slowly less each year (about 72 W at the end of its 17-year design life, a figure that counts three years of storage before launch).
- It weighs about **45 kilograms** and holds 4.8 kg of plutonium dioxide fuel.
- That is roughly **2.4 watts per kilogram**. To supply our robot's 460 watts you would need five of them (four give only 440 W), about **225 kg** of generators, and more as their output fades over the years.

Even Perseverance cannot run on its generator alone when it is busy. JPL explains that the generator charges two lithium-ion batteries, and the batteries cover the moments when the rover's demand climbs, which can reach **900 watts** during science activities. So the most famous long-life power source on another planet works like a hybrid car: a small, steady source keeps a battery topped up, and the battery handles the bursts.

## Power is only the first wall

Suppose someone did solve power. A Terminator would still need three other things to work together at human level, all day, every day:

1. **Actuators** (the robot's muscles). Electric motors and gearboxes must be strong enough to lift and fast enough to react, but light enough that the robot is not mostly motor. Every extra kilogram of motor needs more battery, and every extra kilogram of battery needs a stronger motor.
2. **Heat.** A body that turns hundreds of watts into movement also turns part of it into heat, which must leave the body somehow. Batteries heat up too: Figure pairs its 2 kW fast charge with active cooling.
3. **Control.** Balancing on two legs, catching a slip, gripping a soft object without crushing it: each is a feedback loop that must run many times a second, for hours, without failing.

Real humanoids are making steady progress on all three. Companies such as Figure are building them for factory and warehouse jobs, and in trials they walk, carry and handle parts, then stop to charge. What they do not do is run for days on end. Looking human is the easier part; behaving like a tireless human is the unsolved part.

## Going further

If you like numbers, here is how to check any "it runs forever" claim yourself.

- **Energy is power times time.** Watts × hours = watt-hours. A 460 W robot for 5 hours needs 2,300 Wh = 2.3 kWh. Every row of the table above is that one multiplication.
- **Then divide by energy per kilogram.** Watt-hours ÷ (watt-hours per kilogram) = kilograms. Change the 240 to a much better battery, say 480, and every battery weight in the table halves. A year would still be about 8.5 tonnes. That is why a better battery helps a robot work longer shifts, but no foreseeable battery gets you to "never recharge".
- **Power density is a different question from energy density.** Energy density says how *long* you can run. Power density says how *hard* you can push at one moment. An MMRTG has enormous energy (JPL expects it to run for at least 14 years) but very little power (110 W). A battery has modest energy but can deliver big bursts. Real machines, including Perseverance, combine the two.
- **Where does the 2,000 kcal come from?** 1 kilocalorie = 4,184 joules, and 1 kWh = 3,600,000 joules. So 2,000 kcal = 8,368,000 J ≈ 2.32 kWh. Spread over a day of 86,400 seconds, that is about 97 watts.

## Try it

- Work out how much torque a robot's motors actually need for a given load: [motor torque calculator](/tools/motor-torque-calculator).
- Read more in the Atlas: [battery and power systems](/atlas/concept/battery-power-systems), [LiPo batteries](/atlas/concept/lipo-battery), [actuators](/atlas/concept/actuator), [humanoid robots](/atlas/concept/humanoid-robot), the company [Figure AI](/atlas/company/figure-ai), and the nuclear-powered [Perseverance rover](/atlas/robot/perseverance-rover).

## Sources

1. Figure AI, "F.03 Battery Development", [figure.ai](https://figure.ai/news/f-03-battery-development), 17 July 2025 (2.3 kWh, about 5 hours of run time at peak performance, 2 kW fast charge with active cooling).
2. US Food and Drug Administration, "Calories on the Nutrition Facts Label", [fda.gov](https://www.fda.gov/food/nutrition-facts-label/calories-nutrition-facts-label) (2,000 calories a day as a general guide).
3. W. H. Woodford, R. A. Ransil and Y.-M. Chiang (MIT), "Advanced Batteries", topic paper for the National Petroleum Council Future Transportation Fuels Study, 1 August 2012, hosted by the US Department of Energy at [energy.gov](https://www.energy.gov/sites/default/files/2022-10/17-Advanced_Batteries.pdf) (236 Wh/kg commercial lithium-ion cell; petrol 13,200 Wh/kg theoretical, 2,244 Wh/kg practical at about 17% tank-to-wheels; electric-car battery-to-wheels about 50%).
4. NASA, "Multi-Mission Radioisotope Thermoelectric Generator (MMRTG)" fact sheet NF-2020-05, [science.nasa.gov](https://science.nasa.gov/wp-content/uploads/2024/02/mmrtg-factsheet-updated-5-18-20-1.pdf) (about 110 W at launch, about 45 kg, 4.8 kg plutonium dioxide, 72 W at the end of a 17-year design life including 3 years of storage).
5. NASA Jet Propulsion Laboratory, "Mars 2020 Perseverance landing press kit: Power", [jpl.nasa.gov](https://www.jpl.nasa.gov/news/press_kits/mars_2020/landing/mission/spacecraft/power) (two lithium-ion batteries cover demand above the generator's output; demand up to 900 W during science activities).
