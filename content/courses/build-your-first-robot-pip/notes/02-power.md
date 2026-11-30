---
updated: 2026-11-30
reviewed: 2026-11-30
---

## The idea in one sentence

Every battery has a **positive (+)** and a **negative (−)** end, called its **polarity**; connect them the right way round, check the marks every time, and if a wire or battery ever feels hot, disconnect the power and find out why.

## Plus and minus

Pip's box of parts from lesson 1 came with a battery clip. A battery pushes electricity out of one end, through your circuit and back into the other, and the two ends are not the same. One is marked **+** (positive), the other **−** (negative). Colour is a second check: FIRST Tech Challenge asks builders to put a **red** connector housing on the positive wire and a **black** one on the negative ([FIRST Tech Challenge](https://ftc-docs.firstinspires.org/robot_building/wiring_guide/wiring-guide.html)).

Plugs have polarity too. Arduino boards with a round barrel jack are centre-positive: the pin in the middle is + and the outer sleeve is − ([Arduino](https://docs.arduino.cc/learn/electronics/power-pins/)).

The first habit: **find the + and − marks on the battery, the holder and the board, and match them before you connect.**

## Voltage, current and capacity in plain words

- **Voltage** (volts, V) is how hard the battery pushes. Every part has an operating voltage range; as the micro:bit's makers put it, you "should never exceed" it ([micro:bit](https://tech.microbit.org/hardware/powersupply/)).
- **Current** (amps, A, or milliamps, mA) is how much electricity flows. The part decides how much it takes: a motor straining against a wall takes far more than one spinning freely (figures below).
- **Capacity** (milliamp-hours, mAh) is how much the battery holds. SparkFun's example: a 2,000 mAh battery can supply 2 A for one hour ([SparkFun](https://learn.sparkfun.com/tutorials/how-to-power-a-project/all)).

Cells joined end to end, + to −, are **in series**: their voltages add and the capacity stays the same, so four 1.5 V alkaline cells make 6 V ([Battery University](https://batteryuniversity.com/article/serial-and-parallel-battery-configurations)).

## The cells you will meet

| Cell | Chemistry | Nominal voltage | Rechargeable? |
|---|---|---|---|
| AA | alkaline | 1.5 V | no |
| AA (Energizer NH15) | nickel-metal hydride (NiMH) | 1.2 V | yes |
| 9 V block (Energizer 522) | alkaline | 9.0 V | no |
| 18650 (Panasonic NCR18650B) | lithium-ion | 3.6 V | yes |
| LiPo pouch cell | lithium polymer | 3.7 V | yes |

Alkaline AA from [Battery University](https://batteryuniversity.com/article/serial-and-parallel-battery-configurations); Energizer datasheets: [NH15](https://data.energizer.com/pdfs/nh15-2300gl1220.pdf) and [522](https://data.energizer.com/pdfs/522.pdf); [NCR18650B specification](https://files.batteryjunction.com/frontend/files/Panasonic-NCR18650B.pdf); LiPo from [Adafruit](https://learn.adafruit.com/li-ion-and-lipoly-batteries?view=all).

"Nominal" means typical. A LiPo cell reads 4.2 V when full, sits near 3.7 V for most of its use and falls towards a minimum of around 3.0 V ([Adafruit](https://learn.adafruit.com/li-ion-and-lipoly-batteries?view=all)). Battery University gives lithium-ion as 3.60 V a cell and notes that some makers mark the same kind of cell 3.70 V ([BU-303](https://batteryuniversity.com/article/bu-303-confusion-with-voltages)).

Alkaline AAs usually hold 1.5 to 2.5 Ah ([SparkFun](https://learn.sparkfun.com/tutorials/how-to-power-a-project/all)); the NH15 is rated at 2,300 mAh. The 9 V block suits small loads: Energizer charts its capacity only for drains of 10 to 50 mA, and Adafruit is blunt: "You cannot power motors from a 9V battery" ([Adafruit](https://learn.adafruit.com/adafruit-motor-shield-v2-for-arduino/powering-motors?view=all)). Lithium cells are "extremely power dense" but need the most care ([Adafruit](https://learn.adafruit.com/li-ion-and-lipoly-batteries?view=all); see below).

## What reverse polarity does

Connect a battery backwards and current tries to flow the wrong way through parts built for one direction. Designers must keep that "reverse current flow and reverse bias voltage" low enough "to prevent damage to either the battery itself or the equipment's internal electronics" ([Texas Instruments](https://www.ti.com/lit/pdf/slva139)). Not every input is protected. An Arduino Uno's VIN pin goes straight to the voltage regulator, so it "does not have reverse polarity protection"; nor do the 5V and 3V3 pins, and Arduino says to use VIN carefully "to avoid damaging your Arduino board" ([Arduino](https://docs.arduino.cc/learn/electronics/power-pins/)). Even protected inputs are not immune: the REV Robotics Hubs used in FIRST Tech Challenge have built-in reverse-polarity protection, yet "it is still possible to damage Hubs when reverse polarity power is applied" ([FIRST Tech Challenge](https://ftc-docs.firstinspires.org/robot_building/wiring_guide/wiring-guide.html)).

### Three ways designers protect against it

1. **Shape.** A 9 V battery's two terminals differ, and rechargeable packs are shaped to fit one way ([Texas Instruments](https://www.ti.com/lit/pdf/slva139)). For wires, some FIRST Tech Challenge teams fit Anderson Powerpole connectors, with a red housing on + and a black one on −, that snap together red to red and black to black ([FIRST Tech Challenge](https://ftc-docs.firstinspires.org/robot_building/wiring_guide/wiring-guide.html)).
2. **A diode in series.** It passes current one way only, so a backwards battery does nothing. The cost is a voltage drop: TI's two-alkaline pack at 1.8 V delivers only 1.8 − 0.6 = **1.2 V** after the diode. A Schottky diode drops less ([Texas Instruments](https://www.ti.com/lit/pdf/slva139)). The micro:bit's makers advise one, "preferably with a low Vf rating", when powering it from its 3V pads ([micro:bit](https://tech.microbit.org/hardware/powersupply/)).
3. **A MOSFET.** A P-channel MOSFET in the + line (or an N-channel in the − line) switches on only when the battery is the right way round. Its drop is its on-resistance times the current ([Texas Instruments](https://www.ti.com/lit/pdf/slva139)). With the 68 mΩ P-channel part in TI's table at 0.5 A: 0.068 × 0.5 = **0.034 V**, against about 0.6 V for the ordinary diode. Pololu's DRV8833 [motor driver](/atlas/concept/motor-driver) board adds "a FET for reverse battery protection" ([Pololu](https://www.pololu.com/product/2130)).

## Two supplies, one ground

[DC motors](/atlas/concept/dc-motor) are greedy. One small Pololu 6 V gearmotor draws 100 mA spinning freely and an extrapolated 1.6 A if it stalls ([Pololu](https://www.pololu.com/product/1093)). That surge can drag the supply down and reset the board: Adafruit says motors "can cause 'brownouts' that reset the Arduino", and that "99% of 'weird motor problems'" come from noise on the power line from sharing a supply, or from a supply that is not powerful enough ([Adafruit](https://learn.adafruit.com/adafruit-motor-shield-v2-for-arduino/powering-motors?view=all)).

The fix is a **split supply**: one battery for the motors (through the motor driver), another for the board, which gets a steady voltage from its [voltage regulator](/atlas/concept/voltage-regulator). An Uno's VIN pin, which feeds that regulator, takes 7 to 12 V ([Arduino](https://docs.arduino.cc/learn/electronics/power-pins/)).

Two batteries still need **one ground**. The board's signals are measured against −, so join the two − wires; the DRV8833 board's GND pins serve as both the motor-supply ground and the "control ground reference" ([Pololu](https://www.pololu.com/product/2130)).

## Fuses and switches

A **fuse** is "an intentional weak link": its metal element melts and opens the circuit when the current gets too high, as in a short circuit ([DigiKey/Littelfuse](https://www.digikey.com/en/articles/littelfuse-fuseology)).

A **power switch** lets you cut everything at once. FIRST Tech Challenge robots must have one, mounted where it is easy to reach and protected from being knocked off by accident; power runs from the fused battery, through the switch, to the electronics ([FIRST Tech Challenge](https://ftc-docs.firstinspires.org/robot_building/wiring_guide/wiring-guide.html)). The same guide warns that bare battery wires "that touch will short out and damage the battery and may create a fire hazard".

## Lithium batteries: extra care

Adafruit calls [LiPo](/atlas/concept/lipo-battery) and Li-ion cells "not 'safe' batteries": charged or used wrongly, they can catch fire or explode ([Adafruit](https://learn.adafruit.com/li-ion-and-lipoly-batteries?view=all)). If you are young, have an adult in charge of charging.

- **Never short-circuit, puncture, crush or solder a cell**, and never store or carry one with loose metal objects ([MIT EHS](https://ehs.mit.edu/wp-content/uploads/2019/09/Lithium_Battery_Safety_Guidance.pdf); [Adafruit](https://learn.adafruit.com/li-ion-and-lipoly-batteries?view=all)).
- **Charge only with a charger made for that battery**, set to the right voltage and current, on a non-flammable surface, never unobserved; balance-charge packs of two or more cells, and do not charge above 4.2 V or run below 3 V for most cells ([MIT EHS](https://ehs.mit.edu/wp-content/uploads/2019/09/Lithium_Battery_Safety_Guidance.pdf)). The NCR18650B's spec charges to 4.20 V ([Panasonic](https://files.batteryjunction.com/frontend/files/Panasonic-NCR18650B.pdf)).
- **Look for a protection circuit.** A small board on many cells stops over-charging, over-discharging and excess current; RC hobby packs are often bare cells without one ([Adafruit](https://learn.adafruit.com/li-ion-and-lipoly-batteries?view=all)). Laptop packs carry a full [battery management system](/atlas/concept/battery-management-system) ([MIT EHS](https://ehs.mit.edu/wp-content/uploads/2019/09/Lithium_Battery_Safety_Guidance.pdf)).
- **Store part-charged.** MIT advises 60 to 70% of rated capacity, about 3.8 V a cell, and never fully charged ([MIT EHS](https://ehs.mit.edu/wp-content/uploads/2019/09/Lithium_Battery_Safety_Guidance.pdf)).
- **Retire puffy packs.** Never use a damaged or swollen battery. Disconnect it at once if it gives off a strange smell, gets hot or changes shape ([MIT EHS](https://ehs.mit.edu/wp-content/uploads/2019/09/Lithium_Battery_Safety_Guidance.pdf)).

## A worked power budget

How long will Pip drive? **Battery life ≈ capacity ÷ average current.**

- **Battery:** four NiMH AAs in series. Voltage: 4 × 1.2 = **4.8 V**, inside the DRV8833 board's 2.7 to 10.8 V range ([Pololu](https://www.pololu.com/product/2130)). Capacity stays at one cell's **2,300 mAh**, because series cells add voltage, not capacity.
- **Motors:** two of the Pololu gearmotors above. Pololu suggests keeping a brushed motor at 25% or less of its stall current ([Pololu](https://www.pololu.com/product/1093)): 0.25 × 1.6 A = 400 mA. Assume each averages **250 mA** on a flat floor, between its 100 mA free-running draw and that ceiling. Two motors: 2 × 250 = **500 mA**. (They are rated at 6 V; Pololu says such motors can run below their nominal voltage, though lower voltages might not be practical.)
- **The board** runs from its own battery (the split supply), so it is not in this sum.

Ideal life: 2,300 mAh ÷ 500 mA = **4.6 hours**. SparkFun advises "derating", assuming less than the ideal; its worked example takes 75% ([SparkFun](https://learn.sparkfun.com/tutorials/how-to-power-a-project/all)), so 4.6 × 0.75 ≈ **3.5 hours** of driving.

Why less? Real current is not steady, and a battery gives less when drained fast: "a higher C rate will produce a lower capacity reading" ([Battery University](https://batteryuniversity.com/article/bu-402-what-is-c-rate)). The C rate compares current with capacity: 1C empties a 1 Ah battery in one hour, 0.5C in two (same source). Here 500 ÷ 2,300 ≈ 0.22C, close to the 460 mA (0.2C) at which Energizer rates the NH15, so 2,300 mAh is fair. If both motors stalled at once at their rated 6 V, they would pull an extrapolated 2 × 1.6 = 3.2 A, about 1.4C. Stalls can also damage these motors, "potentially on the order of seconds" ([Pololu](https://www.pololu.com/product/1093)).

## Before you connect: a checklist

1. Match the **+** and **−** marks on battery, holder and board: red to +, black to −.
2. Check the voltage is within what the board and driver accept, and that no bare wire ends can touch.
3. Use matching cells in a holder: the same type, voltage and capacity, never mixing makes or sizes ([Battery University](https://batteryuniversity.com/article/serial-and-parallel-battery-configurations)).
4. Switch off, connect, switch on, watch.
5. **If any wire, battery or part feels hot, switch off and disconnect, then check** for a short, a reversed connection or a stalled motor before trying again.

## Try it

- Quick Lesson: [why robots run out of battery so quickly](/shorts/robot-battery-life).
- Watch speed change as a motor is driven in the [motor control simulator](/visualizer/motor).
- Read more in the Atlas: [battery and power systems](/atlas/concept/battery-power-systems) and [robot safety](/atlas/concept/robot-safety).

## What's next

In lesson 3, [The Brain](/courses/build-your-first-robot-pip/03-the-brain), you connect the control board, look for its first light and run a first program.

## Sources

1. Arduino, [Powering Alternatives for Arduino Boards](https://docs.arduino.cc/learn/electronics/power-pins/).
2. Energizer, product datasheets: [NH15 AA NiMH 2300 mAh](https://data.energizer.com/pdfs/nh15-2300gl1220.pdf) and [522 9 V alkaline](https://data.energizer.com/pdfs/522.pdf).
3. Panasonic, [NCR18650B lithium-ion cell specification](https://files.batteryjunction.com/frontend/files/Panasonic-NCR18650B.pdf).
4. Battery University, [BU-303: Confusion with Voltages](https://batteryuniversity.com/article/bu-303-confusion-with-voltages), [BU-302: Series and Parallel Battery Configurations](https://batteryuniversity.com/article/serial-and-parallel-battery-configurations) and [BU-402: What Is C-rate?](https://batteryuniversity.com/article/bu-402-what-is-c-rate)
5. Adafruit, [Li-Ion & LiPoly Batteries](https://learn.adafruit.com/li-ion-and-lipoly-batteries?view=all) and ["Powering Motors"](https://learn.adafruit.com/adafruit-motor-shield-v2-for-arduino/powering-motors?view=all), Adafruit Motor Shield V2 guide.
6. J. Falin, [Reverse Current/Battery Protection Circuits](https://www.ti.com/lit/pdf/slva139), Texas Instruments application report SLVA139, June 2003.
7. Pololu, [DRV8833 Dual Motor Driver Carrier](https://www.pololu.com/product/2130) and [30:1 Micro Metal Gearmotor HP 6V](https://www.pololu.com/product/1093).
8. SparkFun, [How to Power a Project](https://learn.sparkfun.com/tutorials/how-to-power-a-project/all).
9. Micro:bit Educational Foundation, [Power Supply](https://tech.microbit.org/hardware/powersupply/).
10. MIT Environment, Health & Safety, [Lithium Battery Safety Guidance](https://ehs.mit.edu/wp-content/uploads/2019/09/Lithium_Battery_Safety_Guidance.pdf).
11. FIRST, [FIRST Tech Challenge Robot Wiring Guide](https://ftc-docs.firstinspires.org/robot_building/wiring_guide/wiring-guide.html).
12. DigiKey, [Littelfuse Fuseology](https://www.digikey.com/en/articles/littelfuse-fuseology).
