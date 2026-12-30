---
updated: 2026-12-05
reviewed: 2026-12-05
---

## The idea in one sentence

A **safe robot** is one whose designers listed everything that could hurt someone, removed what they could, guarded against the rest, and made sure that when something breaks (a sensor, a wire, the Wi-Fi, the software) the robot ends up stopped rather than carrying on.

## The plan

The video lists the basic ideas: an emergency stop, moving slowly and keeping a distance near people, testing safety features regularly, and stopping when a sensor fails. This note turns each idea into numbers you can check, and shows where it comes from in the safety standards that real robots are built to.

We build it up in four steps and test each one:

1. **What could go wrong?** Listing the dangers, scoring them, and dealing with them in the right order.
2. **How fast near a person?** Working out the speed at which the robot can still stop before a person walking towards it reaches it.
3. **When the messages stop coming.** What a robot should do when its commands or its sensor data stop arriving, and the price of being too careful.
4. **Two channels, and testing them.** Why an emergency stop is wired twice, and why that is not enough unless someone checks it.

Then: the emergency stop itself, robot arms that work beside people, how a learnt behaviour from lesson 6 is kept safe, which safety standards apply to which robots, and how ROS 2 fits in.

Every number below comes from running the code shown, top to bottom as one script. It needs only Python 3 and its standard library. Where the code uses random numbers it starts from a fixed seed, so you get the same numbers. All scores, failure rates and Wi-Fi figures in the code are made up for this note, and the note says so where they appear. The method is the real one; the numbers are there to show how it behaves.

## The set-up

The robot is the one from the earlier lessons: round, 44 cm across, driving with Nav2 in an office or a home. Its limits are the ones from lesson 4: a top speed of 0.5 m/s, braking at 1.0 m/s², and a brain that runs 20 times a second. As in lesson 4, it takes 0.1 s from "something is there" to the brakes starting.

People are what make this hard. A robot alone in a locked room only has to avoid breaking itself. A robot in a corridor shares the floor with people who walk towards it, step out of doors, carry things that hide their feet, and do not read its mind. Everything below is about them.

A word on the standards. Safety on machines, robots included, is written down in international standards from ISO and IEC, the result of decades of accidents and the rules learnt from them. They are long, technical and sold, not free. This note quotes only what their publishers make public (catalogue pages and free previews) and explains the ideas in plain words. If you build a robot that will be sold or used at work, the full standards, and someone qualified who has read them, are not optional.

## Step 1: what could go wrong?

Safety starts with a list, not with a sensor. Before anyone chooses a bumper or a scanner, the people designing the robot write down every way it could hurt someone. This is called a **[risk assessment](/atlas/concept/risk-assessment-robotics)**, and ISO 12100, the basic safety standard for all machinery, sets out how to do it ([ISO 12100](#sources)).

Two words matter:

- A **hazard** is something that can cause harm: a moving robot, a hot battery, the top of a staircase.
- **Risk** is how much that hazard matters. ISO 12100 defines it as the "combination of the probability of occurrence of harm and the severity of that harm" ([ISO 12100, 3.12](#sources)). A hazard that could kill but almost never happens and one that happens every day but only causes a bruise can both be serious.

The standard does not say how to combine the two. One simple way is to score each from 1 to 4 and multiply. A score above some line, agreed before the scoring starts, means more must be done.

Then comes the part beginners usually skip: **the order** in which you reduce a risk. ISO 12100 has three steps, and the designer works through them in order ([ISO 12100](#sources), [ISO 13849-1](#sources)):

1. **Inherently safe design.** Change the robot itself so the hazard goes away or shrinks: make it lighter, slower, rounder. The standard defines this as a measure that "either eliminates hazards or reduces the risks associated with hazards by changing the design or operating characteristics of the machine without the use of guards or protective devices" ([ISO 12100, 3.20](#sources)).
2. **Safeguarding and complementary protective measures.** Add guards and protective devices: sensors that stop the robot, covers over moving parts, an emergency stop.
3. **Information for use.** Warn people: labels, lights, sounds, the manual.

Step 3 comes last for a reason. A sign that says "keep clear" works only if someone reads it and obeys it. A robot that is too light to hurt anyone works whether they read it or not. ISO 13849-1, which builds on ISO 12100, states the order plainly: risk reduction "is accomplished by applying, in the following sequence, inherently safe design measures, safeguarding and/or complementary risk reduction measures and information for use" ([ISO 13849-1, introduction](#sources)). ISO 12100 adds that what the designer builds in comes before what the user must do: "Measures which can be incorporated at the design stage are preferable to those implemented by the user and usually prove more effective" ([ISO 12100, clause 4](#sources)).

Here is a risk assessment for our robot, done that way.

```python
import math
import random

print("Step 1: what could go wrong, and how bad is it?")

# The robot from lessons 1-6 in a home or office. Severity and likelihood are
# scored 1 (low) to 4 (high) by the people doing the assessment. These scores
# are made up for this note; a real assessment argues about every one.
HAZARDS = [
    # hazard,                               severity, likelihood
    ("drives into a person's legs",               2, 4),
    ("runs over a bare foot",                     2, 3),
    ("trips someone who does not see it",         3, 3),
    ("drives off the top of the stairs",          4, 2),
    ("keeps driving when its software hangs",     3, 2),
    ("battery overheats while charging",          4, 2),
]

# Measures, in the order the designer must try them (ISO 12100's three
# steps). Each one changes the severity or the likelihood of some hazards.
MEASURES = [
    ("1 design: 10 kg, 0.5 m/s top speed, soft round bumper", "severity",
     {"drives into a person's legs": 1, "runs over a bare foot": 1}),
    ("1 design: tall bright mast with a light",                "likelihood",
     {"trips someone who does not see it": 2}),
    ("2 safeguard: cliff sensors that cut the drive",          "likelihood",
     {"drives off the top of the stairs": 1}),
    ("2 safeguard: speed zones round people (Step 2)",         "likelihood",
     {"drives into a person's legs": 2, "runs over a bare foot": 1}),
    ("2 safeguard: command watchdog (Step 3)",                 "likelihood",
     {"keeps driving when its software hangs": 1}),
    ("2 safeguard: battery management chip, fused pack",       "likelihood",
     {"battery overheats while charging": 1}),
    ("3 information: sound when it starts, a label, a manual", "likelihood",
     {"trips someone who does not see it": 1}),
]
ACCEPTABLE = 4      # this team's line: a score above 4 needs more work

def table(scores, title):
    print(f"  {title}")
    for name, (sev, lik) in scores.items():
        risk = sev * lik
        flag = "" if risk <= ACCEPTABLE else "  <- too high"
        print(f"    {name:39s} S{sev} x L{lik} = {risk:2d}{flag}")

scores = {name: (s, l) for name, s, l in HAZARDS}
table(scores, "before any measures:")
for measure, what, changes in MEASURES:
    for name, new in changes.items():
        sev, lik = scores[name]
        scores[name] = (new, lik) if what == "severity" else (sev, new)
table(scores, "after the measures:")

print("\n  energy the robot carries, 1/2 m v^2:")
for mass, speed in ((10, 0.5), (10, 1.5), (30, 0.5), (30, 1.5)):
    print(f"    {mass:2d} kg at {speed:.1f} m/s: {0.5 * mass * speed ** 2:5.2f} J")
```

```
Step 1: what could go wrong, and how bad is it?
  before any measures:
    drives into a person's legs             S2 x L4 =  8  <- too high
    runs over a bare foot                   S2 x L3 =  6  <- too high
    trips someone who does not see it       S3 x L3 =  9  <- too high
    drives off the top of the stairs        S4 x L2 =  8  <- too high
    keeps driving when its software hangs   S3 x L2 =  6  <- too high
    battery overheats while charging        S4 x L2 =  8  <- too high
  after the measures:
    drives into a person's legs             S1 x L2 =  2
    runs over a bare foot                   S1 x L1 =  1
    trips someone who does not see it       S3 x L1 =  3
    drives off the top of the stairs        S4 x L1 =  4
    keeps driving when its software hangs   S3 x L1 =  3
    battery overheats while charging        S4 x L1 =  4

  energy the robot carries, 1/2 m v^2:
    10 kg at 0.5 m/s:  1.25 J
    10 kg at 1.5 m/s: 11.25 J
    30 kg at 0.5 m/s:  3.75 J
    30 kg at 1.5 m/s: 33.75 J
```

Every hazard started above the line. Look at which measure fixed which hazard:

- **The legs and the foot** were dealt with first by design: a light, slow robot with a soft bumper turns "injury" into "a nudge". That lowered the severity, which no sensor can do. A sensor only makes the bump less likely; a light, slow robot makes the bump that still happens a smaller one.
- **The stairs** could not be designed away (the robot has to drive near them), so a safeguard does the work: sensors that look down, see the floor disappear and cut the motors. The severity stays at 4: if those sensors ever fail, the fall is still serious. That is why this hazard ends exactly on the line, and why the cliff sensors need the kind of checking in Step 4.
- **Tripping** was cut by making the robot easy to see (design), then by warning sounds (information). Information comes last and is the weakest, so here it only finishes a job the design started.

The last lines show why speed and weight come first. The energy a moving robot carries is ½mv². Make it three times heavier and it carries three times the energy; make it three times faster and it carries **nine** times the energy. The same 10 kg robot carries 1.25 J at 0.5 m/s and 11.25 J at 1.5 m/s. A slow, light robot is safer before anyone writes a line of code. This is also why a 30 kg delivery robot that drives at 1.5 m/s needs much more serious safeguarding than a robot vacuum of a few kilograms.

Two warnings about the method. First, the scores are judgements, so a risk assessment is only as good as the people arguing about it. Use people who know the place the robot will work, not only the engineers. Second, after the measures the risks are smaller, not zero. ISO 12100 calls what is left **residual risk**, and the third step, information for use, is where users are told about it.

## Step 2: how fast near a person?

Lesson 4 worked out how far our robot needs to stop: 5 cm of reacting and 12.5 cm of braking at 0.5 m/s. That was for a box or a person standing still. Now the person is walking **towards** the robot, which is what people in corridors do.

The idea behind the answer is simple: **the robot must have stopped before the person reaches it.** If a person then walks into a robot standing still, that is like walking into a table: possible, but the robot did not do it. Robots that share space with people this way use a method called **[speed and separation monitoring](/atlas/concept/speed-and-separation-monitoring)**: they measure the distance to the nearest person all the time, and never move faster than the speed from which they could still stop in time.

How fast do people walk towards machines? ISO 13855, the standard for placing protective devices on machines, assumes **1.6 m/s** for a person walking, and 2.0 m/s for hands and arms reaching towards a danger zone ([ISO 13855](#sources)). In the time it takes our robot to notice the person and brake to a stop, the person covers 1.6 m/s × that time. The robot also moves while it stops. Add a margin for sensor error, and the gap the robot needs is:

gap needed = robot's stopping distance + person's distance in the same time + margin

ISO 13855's own formula has the same core (approach speed × the time the machine needs to stop) plus terms for how its sensor detects a person; this is a simplified version for a robot that also moves.

```python
print("Step 2: how fast may it drive when a person is near?")

REACT = 0.10     # s, sensing + deciding + reaching the motors (as in lesson 4)
DEC = 1.0        # m/s^2, our robot's braking
WALK = 1.6       # m/s, the walking speed ISO 13855 uses for a person approaching
MARGIN = 0.10    # m, for sensor error and the robot's shape

def needed(v):
    """Gap needed so the robot has stopped before a walking person reaches it."""
    t_stop = REACT + v / DEC                     # time until the robot stands still
    robot = v * REACT + v * v / (2 * DEC)        # how far the robot moves meanwhile
    person = WALK * t_stop                       # how far the person moves meanwhile
    return robot + person + MARGIN

def max_speed(gap):
    """Largest speed with needed(v) <= gap (bisection; needed() grows with v)."""
    if needed(0.0) > gap:
        return 0.0
    lo, hi = 0.0, 5.0
    for _ in range(60):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if needed(mid) <= gap else (lo, mid)
    return lo

print(f"  a person walking towards it at {WALK} m/s; robot reacts in {REACT} s, brakes at {DEC} m/s^2")
for v in (0.0, 0.25, 0.5, 1.0):
    print(f"    at {v:4.2f} m/s it must see the person {needed(v):.2f} m away")
for gap in (0.5, 1.0, 1.5, 2.0, 2.5):
    print(f"    person {gap:.1f} m away: top speed {max_speed(gap):.2f} m/s")

def speed_limit(gap):
    """The speed-and-separation rule: never faster than max_speed(gap)."""
    return min(0.5, max_speed(gap))

def meet(policy, dt=0.01):
    """Robot drives at 0.5 m/s towards a person 4 m away who walks at WALK.
    Returns the robot's speed when they touch, the time, and the gap when the
    robot came to a stop (None if it never did)."""
    gap, v, t, stop_gap = 4.0, 0.5, 0.0, None
    seen = []                                  # (time, gap) the sensor reported
    while gap > 0:
        seen.append((t, gap))
        # the robot acts on what it saw REACT seconds ago
        old = [g for (ts, g) in seen if ts <= t - REACT + 1e-9]
        g_seen = old[-1] if old else 4.0
        target = policy(g_seen)
        v = max(target, v - DEC * dt) if target < v else min(target, v + DEC * dt)
        if v < 1e-9 and stop_gap is None:
            stop_gap = gap
        gap -= (v + WALK) * dt
        t += dt
    return v, t, stop_gap

stop_box = lambda g: 0.0 if g < 0.35 + 0.0 else 0.5   # lesson 4's 35 cm stop box
for name, pol in (("lesson 4 stop box only", stop_box), ("speed limit from the gap", speed_limit)):
    v, t, stop_gap = meet(pol)
    state = (f"standing still since the gap was {stop_gap:.2f} m" if v < 1e-9
             else f"still moving at {v:.2f} m/s")
    print(f"  {name:24s}: they touch at t = {t:.2f} s, robot {state}")
```

```
Step 2: how fast may it drive when a person is near?
  a person walking towards it at 1.6 m/s; robot reacts in 0.1 s, brakes at 1.0 m/s^2
    at 0.00 m/s it must see the person 0.26 m away
    at 0.25 m/s it must see the person 0.72 m away
    at 0.50 m/s it must see the person 1.24 m away
    at 1.00 m/s it must see the person 2.46 m away
    person 0.5 m away: top speed 0.14 m/s
    person 1.0 m away: top speed 0.39 m/s
    person 1.5 m away: top speed 0.62 m/s
    person 2.0 m away: top speed 0.82 m/s
    person 2.5 m away: top speed 1.01 m/s
  lesson 4 stop box only  : they touch at t = 1.91 s, robot still moving at 0.43 m/s
  speed limit from the gap: they touch at t = 1.98 s, robot standing still since the gap was 0.09 m
```

Read the first block from the top: even at a crawl the robot needs to see the person 26 cm away: 16 cm that the person walks during the 0.1 s reaction time, plus the 10 cm margin. So a stopped robot must not move off while someone is within 26 cm. At 0.5 m/s it needs 1.24 m. At 1.0 m/s it needs 2.46 m, two and a half metres of clear view for a robot that has to stop before someone walks into it.

The second block turns it round. If the robot can see a person 1.0 m away, it must not drive faster than 0.39 m/s. Our robot's top speed of 0.5 m/s is only allowed when the nearest person is at least 1.24 m away. In a busy corridor, that means a careful robot spends much of its time below top speed, and this, not the motors, is what limits how quickly it gets anywhere.

The last two lines run the scene: the robot drives towards a person who walks towards it from 4 m.

- **Lesson 4's stop box** (stop when something is within 35 cm) is fine for a box on the floor. Against a person walking at 1.6 m/s, the box is reached too late: they meet with the robot still moving at 0.43 m/s.
- **The speed limit from the gap** starts slowing down while the person is still more than a metre away, and the robot is standing still by the time they touch. Notice what was left: it stopped with a 9 cm gap, almost exactly the 10 cm margin and nothing more. In a real robot, that margin is what sensor noise and timing eat into. Without it (try `MARGIN = 0.0`), this run ends with the robot still creeping forward at contact.

Many robots do not compute a new speed limit every tick from a formula like this. Instead, the safety sensor often holds a few fixed **fields**, larger at higher speed: a warning field that slows the robot and a protective field that stops it, switched according to how fast the robot is going ([safety scanner](/atlas/concept/safety-scanner)). Nav2's Collision Monitor does the same in software with a "VelocityPolygon", which "allow[s] switching of polygons based on the command velocity", for example "a larger safety zone when moving at 1.0 m/s than when moving at 0.5 m/s" ([Collision Monitor README](#sources)). The fields are sized with a sum like the one above, plus the scanner's own measurement tolerances.

Two limits of this step. It assumes the sensor sees the person: a laser scanner at shin height misses a person's foot under a table, and a child is shorter than the adult the designers pictured. And it assumes the person walks no faster than 1.6 m/s. People do run. The margin, slower speeds in known busy areas (lesson 4's speed zones) and the energy argument from Step 1 are what cover the cases the sum does not.

## Step 3: when the messages stop coming

The quiz asks what a safe robot does when a sensor fails. The answer, "stop or go into a safe mode", sounds obvious. The hard part is **noticing** that something has failed, because a failed part is usually silent.

Think about how the robot moves. Nav2's controller sends a speed command 20 times a second. The motor driver obeys the latest command until a new one arrives. Now suppose the commands stop: the Wi-Fi drops out, a program crashes, a cable comes loose. A motor driver that simply keeps obeying the last command keeps the robot driving at 0.5 m/s, possibly into whatever the planner was about to steer round. Nothing reports an error; the robot is just doing what it was last told.

The defence is a **watchdog**, also called a timeout: if no new command has arrived for a set time, stop. A component that stops when it hears nothing is called **fail-safe**: losing the signal leads to the safe state. ROS 2's standard controller for differential-drive robots, `diff_drive_controller`, has exactly this setting, `cmd_vel_timeout`, with a default of 0.5 s: after that a command is "considered stale" ([ros2_controllers](#sources)).

How short should the timeout be? Too long, and the robot drives a long way on an old command. Too short, and every small hiccup in the Wi-Fi stops the robot for no reason. Here is an hour on a made-up busy Wi-Fi link: 3% of commands lost at random, and about once a minute a dropout lasting between 0.2 and 3 seconds.

```python
print("Step 3: when the messages stop coming")

RATE = 20                      # commands per second, as from Nav2's controller

def run_link(timeout, seconds=3600, seed=7):
    """An hour of Wi-Fi: commands every 50 ms. Each is lost with 3% chance, and
    about once a minute the link drops out for 0.2-3 s. Count how often the
    watchdog stops the robot, and the longest time it drove on an old command."""
    rng = random.Random(seed)
    limit = None if timeout is None else round(timeout * RATE)   # in ticks
    last_ok, stops, stopped, worst = 0, 0, False, 0               # in ticks
    outage_until = -1.0
    for k in range(1, seconds * RATE + 1):     # count whole ticks: no rounding drift
        t = k / RATE
        if t > outage_until and rng.random() < 1 / (60 * RATE):
            outage_until = t + rng.uniform(0.2, 3.0)
        if t > outage_until and rng.random() > 0.03:              # command arrived
            last_ok, stopped = k, False
        elif not stopped:
            worst = max(worst, k - last_ok)                       # still driving on it
            if limit is not None and k - last_ok >= limit:
                stops += 1
                stopped = True
    return stops, worst / RATE

print("  one hour on a busy Wi-Fi link:")
for timeout in (0.1, 0.25, 0.5, 1.0, None):
    stops, blind = run_link(timeout)
    label = "no watchdog" if timeout is None else f"timeout {timeout:.2f} s"
    print(f"    {label:15s}: {stops:3d} stops, longest on an old command {blind:4.2f} s"
          f" = {0.5 * blind:.2f} m at 0.5 m/s")

print("  if the laser scanner freezes, the robot drives on what it last saw:")
for st in (2.0, 0.5, 0.2):
    blind_m = 0.5 * st + 0.5 * REACT + 0.5 ** 2 / (2 * DEC)
    print(f"    stale data allowed for {st:.1f} s: {blind_m:.2f} m before it stands still")
```

```
Step 3: when the messages stop coming
  one hour on a busy Wi-Fi link:
    timeout 0.10 s : 129 stops, longest on an old command 0.10 s = 0.05 m at 0.5 m/s
    timeout 0.25 s :  62 stops, longest on an old command 0.25 s = 0.12 m at 0.5 m/s
    timeout 0.50 s :  56 stops, longest on an old command 0.50 s = 0.25 m at 0.5 m/s
    timeout 1.00 s :  42 stops, longest on an old command 1.00 s = 0.50 m at 0.5 m/s
    no watchdog    :   0 stops, longest on an old command 3.00 s = 1.50 m at 0.5 m/s
  if the laser scanner freezes, the robot drives on what it last saw:
    stale data allowed for 2.0 s: 1.18 m before it stands still
    stale data allowed for 0.5 s: 0.42 m before it stands still
    stale data allowed for 0.2 s: 0.28 m before it stands still
```

The trade is in plain view:

- **No watchdog**: the robot never stops for no reason. And during the worst dropout it drove 1.5 m on a command that nobody was checking any more.
- **0.1 s**: at most 5 cm on an old command, but 129 stops in an hour. Losing just two commands in a row is enough, and with 3% lost at random that happens often. A robot that stops about every 28 seconds annoys people, and annoyed people switch safety features off. That is a real failure mode, not a joke.
- **0.5 s**: 56 stops, every one of them a real dropout that lasted longer than half a second, and at most 25 cm on an old command. This is the default in `diff_drive_controller`, and here you can see why it is a reasonable choice for a robot at walking pace.

Sensor data needs the same treatment. If the laser scanner freezes, its last scan still says "the corridor is clear", and every layer that reads it believes it. Nav2's Collision Monitor checks the age of its data: if a source's data is older than `source_timeout` (2.0 s by default), the current Nav2 source (main branch) stops the robot and reports an "invalid source" ([Collision Monitor source](#sources)). It judges age by the time stamp on each message, so it catches a scanner that stops publishing, but not a driver that keeps re-sending an old scan with new time stamps. A value of 0 turns the check off. The last three lines show what the timeout means in distance at 0.5 m/s: 1.18 m with the default, before the robot has stopped. For a robot near people, setting it closer to the scanner's own update period makes sense.

The general rule: **every safety function must decide what to do when its input is missing, and for a ground robot like ours the answer is "stop"** (for a drone, stopping dead can itself be the hazard, which is why ISO 13850 asks for a stop "without creating additional hazards"). A safety sensor wired so that a broken cable reads as "obstacle" (often done by having the sensor hold a circuit closed while all is well, so a break opens it) fails safe. A sensor wired so that a broken cable reads as "all clear" fails dangerously, and nobody finds out until the day it matters.

## Step 4: two channels, and testing them

The quiz's third question asks why safety features must be tested regularly. This step answers it with numbers.

Take the **[emergency stop](/atlas/concept/emergency-stop)** button. Pressing it opens a switch contact; a safety relay or safety controller reads that and stops the motors, cutting their power at once or after a controlled stop (see the stop categories in the next section). The button's own contacts are built to be forced open when it is pressed, even if they have stuck ("positive opening", [Leuze](#sources)). But the rest of the circuit can still fail dangerously: a contact block can come loose from the button, a wire can short round it, or a relay further along can weld shut. Then pressing the button does nothing. Nobody notices, because nobody presses an emergency stop on an ordinary day.

Safety engineers use two ideas against this:

- **Redundancy.** Wire two channels instead of one: two contacts in the button, each able to cut the power on its own. Both must fail before the button stops working ([redundancy](/atlas/concept/redundancy)).
- **Diagnostics.** Check the channels. A simple check is to compare them every time the robot starts: if one says "pressed" and the other says "not pressed", something is broken, and the robot refuses to start until it is fixed.

The code below follows 20,000 robots for ten years each, with a made-up failure rate for one channel (one dangerous failure per channel every 50 years, on average). It measures how often the emergency stop would fail **if someone pressed it at a random moment**.

```python
print("Step 4: two channels, and checking them")

LAM = 0.02       # dangerous failures of one channel per year (made up)
YEARS = 10
ROBOTS = 20000

def dead_fraction(two, cross_check, beta, proof_test, seed=11):
    """Fraction of time the emergency stop would NOT stop the robot, averaged
    over a fleet. A channel fails 'dangerously' (stays closed). With two
    channels, a fraction beta of failures hit both at once (common cause).
    cross_check: daily start-up check that the two channels agree; it finds a
    single failed channel but not a shared one. proof_test: once a month
    someone presses the button and checks that the motors stop; it finds any
    failure. Anything found is repaired that day."""
    rng = random.Random(seed)
    day = 1 / 365
    dead_time = 0.0
    for _ in range(ROBOTS):
        t = 0.0
        while t < YEARS:
            # time to the next failure of each kind, from a fresh, working state
            if two:
                lam_one = LAM * (1 - beta)
                t1 = t + rng.expovariate(lam_one)
                t2 = t + rng.expovariate(lam_one)
                tc = t + (rng.expovariate(LAM * beta) if beta > 0 else math.inf)
                first = min(t1, t2, tc)
                if tc == first:
                    dead_from = tc                       # both gone at once
                    cross_finds = math.inf               # channels still agree
                else:
                    other = max(t1, t2)
                    cross_finds = (math.floor(first / day) + 1) * day if cross_check else math.inf
                    dead_from = min(other, tc)           # second channel goes
                    if cross_finds <= dead_from:
                        t = cross_finds                  # repaired in time
                        continue
            else:
                first = t + rng.expovariate(LAM)
                dead_from = first
            if dead_from >= YEARS:
                break
            month = 1 / 12
            found = (math.floor(dead_from / month) + 1) * month if proof_test else math.inf
            end = min(found, YEARS)
            dead_time += end - dead_from
            t = end
    return dead_time / (ROBOTS * YEARS)

for label, args in (
    ("one channel",                             (False, False, 0.0, False)),
    ("two channels, never checked",             (True, False, 0.0, False)),
    ("two channels + daily cross-check",        (True, True, 0.0, False)),
    ("  ... with 10% common-cause failures",    (True, True, 0.1, False)),
    ("  ... and a monthly proof test",          (True, True, 0.1, True)),
):
    f = dead_fraction(*args)
    print(f"    {label:38s}: fails if pressed {f * 100:7.4f}% of the time")
```

```
Step 4: two channels, and checking them
    one channel                           : fails if pressed  9.4122% of the time
    two channels, never checked           : fails if pressed  1.1564% of the time
    two channels + daily cross-check      : fails if pressed  0.0000% of the time
      ... with 10% common-cause failures  : fails if pressed  0.9604% of the time
      ... and a monthly proof test        : fails if pressed  0.0080% of the time
```

Read it line by line:

- **One channel**: the button would fail about 9.4% of the time. A failed contact stays failed, and over ten years quite a few contacts fail.
- **Two channels, never checked**: 1.16%, eight times better, but not good. Once one channel has failed, the robot is running on a single channel without knowing it, and it stays that way until the second one fails too.
- **Two channels plus a daily check**: no failures at all in 200,000 simulated robot-years (rare, not impossible). A failed channel is noticed the next morning and repaired, so both would have to fail on the same day.
- **Common-cause failures** bring it back to 0.96%. Suppose 10% of failures hit both channels at once: one over-current welds both relays, one crushed cable shorts both wires. Both channels then agree, wrongly, and a check that compares them sees nothing. This is called a **common-cause failure**, and it is why good designs use two **different** kinds of channel where they can, routed apart.
- **A monthly test** brings it down to 0.008%: once a month someone presses the button and checks that the motors really stop. That finds every kind of failure, including the shared ones, within a month.

This is the reason behind the quiz answer. Two channels are better than one, but the big gains come from **checking**: automatically where possible (the start-up comparison), and by a person pressing the button where nothing else can tell (the monthly test). A safety feature nobody tests is a guess.

Safety standards turn this into requirements. ISO 13849-1 rates a safety function by how reliably it works: "The ability of safety-related parts of control systems to perform a safety function under foreseeable conditions is allocated one of five levels, called performance levels (PL)", named PL a (lowest) to PL e (highest), each standing for a range of the average frequency of dangerous failure per hour ([ISO 13849-1](#sources)). Reaching a high level takes exactly the things you just measured: redundancy, diagnostics, measures against common-cause failures, and reliable parts. A risk assessment decides which level each safety function needs; ISO 13849-1 gives its own method for this ([functional safety](/atlas/concept/functional-safety)). ISO 13849-1 also says it was written for stationary factory machines, "without considering if certain machinery (e.g. mobile machinery) has specific requirements" ([ISO 13849-1](#sources)), so a mobile robot's designers also look for the standards written for their kind of machine.

## The emergency stop

The emergency stop is the safety feature everyone knows, and it is often misunderstood. ISO 13850, the standard for emergency stop functions, sets the rules ([ISO 13850](#sources)):

- **One action.** It must be "initiated by a single human action": one press, no menus, no confirmation.
- **It latches.** It "shall be maintained until it is manually reset". Letting go of the button does not restart anything.
- **Reset is not start.** "The reset shall not initiate machine start up." Resetting the emergency stop only allows a person to start the robot again, deliberately, after checking it is safe.
- **It is a back-up, not a plan.** "The emergency stop function is a complementary protective measure and shall not be applied as a substitute for safeguarding measures and other functions or safety functions." A robot that relies on someone reaching the red button in time is not a safe robot. The speed limits of Step 2 and the watchdogs of Step 3 must already be there.

How it stops matters too. IEC 60204-1, the standard for the electrical equipment of machines, defines three **stop categories** ([stop categories](#sources)): category 0 cuts the power to the motors at once; category 1 brakes the robot under control with the power on, then cuts the power once it is standing still; category 2 brakes under control and keeps the power on. An emergency stop uses category 0 or 1. Which one is chosen is a result of the risk assessment: ISO 13850 requires that hazardous motion is stopped "in an appropriate manner, without creating additional hazards", which can include choosing the stop category ([ISO 13850, 4.1.1.5](#sources)). For a mobile robot without mechanical brakes, cutting the power at once lets it coast, which can take further than braking actively, so category 1 is common. But category 1 relies on the motor drives and their control still working, so a category 1 stop is normally designed to cut the power after a fixed time anyway, whether or not the robot has stopped. On a slope, a robot without brakes may not stay stopped at all. For a robot arm, an arm whose joints sag, or whose gripper lets go, when its power is cut has a hazard of its own, which the risk assessment must catch.

Lesson 5 made a related point: a robot that understands a spoken "stop" still needs a real button. Speech can fail at exactly the moment it is needed. The emergency stop is a wire and a switch, and that is its strength.

## Robot arms beside people

Industrial robot arms used to work inside fences, and the gate stopped the robot when it opened. **[Collaborative robots](/atlas/concept/collaborative-robot)**, or cobots, work in the same space as people without a fence. ISO/TS 15066 (2016), the technical specification for them, describes four main techniques for this ([ISO/TS 15066](#sources), [A3 summary](#sources)):

1. **[Safety-rated monitored stop](/atlas/concept/safety-rated-monitored-stop)**: the robot stops, and is watched by its safety system to make sure it stays stopped, while a person is in the shared space.
2. **Hand guiding**: a person moves the robot by hand, using a device on the arm.
3. **[Speed and separation monitoring](/atlas/concept/speed-and-separation-monitoring)**: Step 2 of this note. The robot slows and stops as a person gets closer.
4. **[Power and force limiting](/atlas/concept/power-and-force-limiting)**: the robot is allowed to touch a person, but limits its force and speed so that contact stays below the levels the standard sets for each body area. The limits come from a study on pain onset at 29 areas of the human body, and ISO/TS 15066 lists maximum force and pressure values for 29 body areas ([A3 summary](#sources)).

The fourth is the one that makes cobots different, and it is Step 1's energy argument in its strictest form: a robot light and slow enough that, where contact can happen, it stays below the onset of pain measured for that body area. A pointed tool on the end of the same arm changes everything, because the same force on a small area is a much higher pressure. The safety comes from the whole **application** (the robot, its tool, what it carries, how fast, and where people stand), not from the robot alone.

That is also how the standards now see it. ISO 10218, the safety standard for industrial robots, was revised in 2025. Its introduction says: "Because human-robot collaboration relates to the application and not to the robot alone, most of the requirements of ISO/TS 15066 have been incorporated into ISO 10218-2:2025", and "the terms 'collaborative operation' and 'collaborative robot' are not used in this document" ([ISO 10218-1:2025](#sources)). The 2025 edition also adds requirements for cybersecurity "to the extent that it applies to industrial robot safety", and the reason is easy to see: a robot whose safety settings can be changed over the network is only as safe as that network ([ISO 10218-1:2025](#sources)). "Cobot" is still a useful everyday word; to a safety engineer, what is collaborative is the job, not the arm. See [ISO 10218](/atlas/concept/iso-10218), [ISO/TS 15066](/atlas/concept/iso-ts-15066) and [collaborative robot safety](/atlas/concept/collaborative-robot-safety).

## Safe robots that learn

Lesson 6 ended with robots that learn their behaviour from practice. How can a behaviour nobody wrote by hand be safe?

The answer used in practice is to keep the safety layer **separate** from the learnt part, and simple enough to check. The learnt controller suggests a speed; a small, independent safety layer checks it against rules people can read, such as Step 2's speed limit and Step 3's watchdogs, and overrides it if it breaks them. Researchers call this a **shield**. In the paper that brought shields to reinforcement learning, "The shield monitors the actions from the learner and corrects them only if the chosen action causes a violation of the specification" ([Alshiekh et al.](#sources)). On a ROS 2 robot, Nav2's Collision Monitor already sits in this place: it filters the speed commands from whatever controller is upstream, learnt or not (lesson 6 showed how a learnt policy is connected).

The rule that follows: **never let the learnt part be the only thing keeping people safe.** It can be clever about how to do the job; it must not be trusted to know where the limits are. That applies just as much to a large language model planning a task, as in lesson 5.

## Which rules apply to which robot

Different robots fall under different standards, because they meet people in different ways:

- **Industrial robots** (arms in factories) fall under ISO 10218-1 ("Industrial robots") for the robot itself and ISO 10218-2 ("Industrial robot applications and robot cells") for the whole installation, both updated in 2025 ([ISO 10218-1:2025](#sources), [ISO 10218-2:2025](#sources)).
- **Personal care robots**, which work near the public rather than trained workers, fall under ISO 13482:2014. It covers three types: "mobile servant robot", "physical assistant robot" (such as exoskeletons that help a person move) and "person carrier robot" ([ISO 13482](#sources)). ISO lists it as current and due to be revised.
- **All machinery**, robots included, rests on ISO 12100 for risk assessment, ISO 13849-1 for how reliable safety functions must be, and ISO 13850 for the emergency stop ([ISO 12100](#sources), [ISO 13849-1](#sources), [ISO 13850](#sources)).

Which ones apply in law depends on the country and on what the robot is for, and the list changes as standards are revised. For a robot you build and use yourself at home, these standards are usually not what the law holds you to (this depends on the country, and changes once you sell it or someone uses it at work), but every idea in this note still applies: list what could go wrong, design out what you can, add a watchdog, and give it a real off switch.

## How ROS 2 does it

A ROS 2 robot usually has safety in layers, from the most clever and least trusted to the simplest and most trusted:

- **Planning (Nav2's planners and controllers).** Avoids obstacles and people in normal driving (lessons 3 and 4). Most of the time this is all that is needed, but it is a large program, and large programs have bugs.
- **The Collision Monitor.** Sits between the controller and the motors, works directly from the sensors, "bypassing the costmap and trajectory planners", and can stop, slow or limit the robot. Its README is clear about where it stands: it "does not provide hard real-time safety certifications", and is meant for robots that do not have "safety-rated laser sensors, safety-rated controllers" ([Collision Monitor README](#sources)).
- **Timeouts in the drivers.** `diff_drive_controller`'s `cmd_vel_timeout` stops the wheels when commands go stale (Step 3) ([ros2_controllers](#sources)). Check that your motor driver has its own timeout too, in case the computer running ROS 2 hangs completely.
- **Safety hardware, outside ROS 2.** On robots that work around people for a living, the layer that is relied on is not software on the main computer at all: a safety-rated laser scanner with protective fields, a safety controller, and an emergency stop circuit that cuts the motor power directly. ROS 2 can read their state and show it, but does not sit in their path.

The order matters. Each lower layer must work even if every layer above it has failed: if Nav2 crashes, the timeout stops the wheels; if the main computer catches fire, the emergency stop still opens the circuit. Design the layers so that none of them depends on the one above it.

## When it goes wrong

- **Safety added at the end.** The risk assessment is done after the robot is built, when only stickers and sensors are left to choose. Do it first, while the weight, speed and shape can still change (Step 1).
- **Sized for a box, not a person.** A stop distance that is fine for a box on the floor is too short for a person walking towards the robot at 1.6 m/s (Step 2).
- **Silent failures.** A frozen sensor or a lost connection that looks exactly like "all clear". Every safety input needs a timeout and a safe answer when it is missing (Step 3).
- **Nuisance stops.** A safety feature that stops the robot for no reason gets switched off or worked round. A safety feature that is switched off protects nobody. Tune it with real data (Step 3's trade-off).
- **Untested redundancy.** Two channels that nobody checks give a false sense of security, and a shared fault can take out both at once (Step 4).
- **The emergency stop as the plan.** It is the last line, for when everything else has failed, not a reason to skip the rest.
- **Changed after the assessment.** A faster software setting, a heavier payload, a sharper tool, a new place to drive. Each one changes the risks. Redo the assessment.

## Going further

- **The method.** [Robot safety](/atlas/concept/robot-safety), [risk assessment](/atlas/concept/risk-assessment-robotics) and [functional safety](/atlas/concept/functional-safety) in the Atlas.
- **Sensors that keep people safe.** [Safety laser scanners](/atlas/concept/safety-scanner) and [safety light curtains](/atlas/concept/safety-light-curtain).
- **Robots beside people.** [Cobots](/atlas/concept/cobot), [power and force limiting](/atlas/concept/power-and-force-limiting) and [speed and separation monitoring](/atlas/concept/speed-and-separation-monitoring).
- **Safe learning.** The shield paper ([Alshiekh et al.](#sources)) and "Concrete Problems in AI Safety" ([Amodei et al.](#sources)), which lesson 6 also used.

## Try it

- **A heavier, faster robot.** In Step 2, set the top speed to 1.5 m/s (change `0.5` in `speed_limit`, `meet` and `stop_box`). How far away must it see a person before it may drive that fast? Is that realistic in a corridor?
- **Worse brakes.** Set `DEC = 0.5`. How much does the gap needed at 0.5 m/s grow? Which costs more distance: slow reactions or weak brakes?
- **A runner.** Set `WALK = 3.0`. Does the speed limit from the gap still stop the robot in time? What would you change?
- **A smaller margin.** Set `MARGIN = 0.0` and run Step 2's scene again. What is the robot's speed when they touch?
- **A cleaner Wi-Fi link.** In Step 3, lose 1% of commands instead of 3%. Which timeout would you choose now?
- **Different channels.** In Step 4, set the common-cause fraction to 2% (two different kinds of switch, routed apart) and to 30% (two identical contacts in one cable). How much does it change the result with a daily check?
- **Your own assessment.** Pick a robot you know (a robot vacuum, a delivery robot, a lawn mower robot) and write its hazard list. For each hazard, can you find a step 1 measure before you reach for a sensor?

## What's next

The robot now knows how to be safe around people: it has a list of what could go wrong, a speed that lets it stop in time, watchdogs on everything it listens to, and a tested way to be stopped. Next, in [Robots in teams](/courses/robot-intelligence/08-robots-in-teams), more than one robot shares the same space, and they have to work together without getting in each other's way, or anyone else's.

## Sources

1. ISO 12100:2010, [*Safety of machinery: General principles for design, Risk assessment and risk reduction*](https://www.iso.org/standard/51528.html) (catalogue page); read in the publicly available [preview](https://cdn.standards.iteh.ai/samples/51528/510735adf40846879b3a026ecf6956a2/ISO-12100-2010.pdf): risk is the "combination of the probability of occurrence of harm and the severity of that harm" (3.12); inherently safe design measure (3.20); the three steps "inherently safe design, safeguarding and complementary protective measures, information for use" (listed in 3.19; the order is set out in clause 6, which is not in the preview: see the ISO 13849-1 introduction, source 5); "Measures which can be incorporated at the design stage are preferable to those implemented by the user and usually prove more effective" (clause 4).
2. ISO 13855:2024, positioning of safeguards with respect to approach speeds, as summarised by Pilz, [EN ISO 13855](https://www.pilz.com/en-BE/support/law-standards-norms/iso-standards/efficiency-guards/en-iso-13855) (in force from November 2024; "S = (K x T) + DDS + Z"; "K is either 2000 mm/s for the speed of the upper limbs or 1600 mm/s for walking speed"; T is the overall system response time).
3. ISO 13850:2015, [*Safety of machinery: Emergency stop function, Principles for design*](https://www.iso.org/standard/59970.html) (catalogue page); read in the publicly available [preview](https://cdn.standards.iteh.ai/samples/59970/06ad76004ab746ff90b82cf44a8b0752/ISO-13850-2015.pdf): "initiated by a single human action" (3.1); "maintained until it is manually reset", "The reset shall not initiate machine start up" (4.1.1.2); hazardous motion stopped "in an appropriate manner, without creating additional hazards", including the selection of the stop category (4.1.1.5); "a complementary protective measure and shall not be applied as a substitute for safeguarding measures and other functions or safety functions" (4.1.1.3).
4. Leuze, [Emergency stop (E-Stop)](https://www.leuze.com/en-us/index.php/navigation/d1b3383b3d694042ac8d8eb0557d7cc8) (stop categories after IEC 60204-1: category 0 "Stopping through immediate interruption of the energy supply", category 1 "Controlled stopping while retaining the energy supply until standstill, then interruption of the energy supply", category 2 "Controlled standstill with permanent retention of the energy supply"; categories 0 and 1 for the E-Stop function; electrical E-stop devices "must be designed to be positive opening with interlock").
5. ISO 13849-1:2023, [*Safety of machinery: Safety-related parts of control systems, Part 1: General principles for design*](https://www.iso.org/standard/73481.html), 4th edition (catalogue page); introduction read in the publicly available [sample](https://cdn.standards.iteh.ai/samples/73481/53161c0051c842dfa32a139fd0729a4c/ISO-13849-1-2023.pdf): "Risk reduction according to ISO 12100:2010, Clause 6, is accomplished by applying, in the following sequence, inherently safe design measures, safeguarding and/or complementary risk reduction measures and information for use"; "For each safety function, this failure characteristic is expressed as the frequency of dangerous failure per hour (PFH)"; NOTE 3, "allocated one of five levels, called performance levels (PL)"; NOTE 1, its content "is based on stationary machines in factory applications" and "was written without considering if certain machinery (e.g. mobile machinery) has specific requirements".
6. ISO 10218-1:2025, [*Robotics: Safety requirements, Part 1: Industrial robots*](https://www.iso.org/standard/73933.html), 3rd edition (catalogue page); foreword and introduction read in the publicly available [preview](https://webstore.ansi.org/preview-pages/ISO/preview_ISO+10218-1-2025.pdf): replaces ISO 10218-1:2011; "adding requirements for cybersecurity to the extent that it applies to industrial robot safety"; "incorporating safety requirements for industrial robots intended for use in collaborative applications (formerly, the content of ISO/TS 15066)"; "most of the requirements of ISO/TS 15066 have been incorporated into ISO 10218-2:2025"; the terms "collaborative operation" and "collaborative robot" "are not used in this document".
7. ISO 10218-2:2025, [*Robotics: Safety requirements, Part 2: Industrial robot applications and robot cells*](https://www.iso.org/standard/73934.html), 2nd edition (catalogue page).
8. ISO/TS 15066:2016, [*Robots and robotic devices: Collaborative robots*](https://www.iso.org/standard/62996.html) (catalogue page: "specifies safety requirements for collaborative industrial robot systems and the work environment").
9. A3 (Association for Advancing Automation), [ISO/TS 15066 Explained](https://www.automate.org/tech-papers/iso-ts-15066-explained) (a Robotiq e-book excerpt; "four main techniques for collaborative operation": safety-rated monitored stop, hand-guiding, speed and separation monitoring, power and force limiting; force and pressure limits from a pain-onset study on "29 body areas").
10. ISO 13482:2014, [*Robots and robotic devices: Safety requirements for personal care robots*](https://www.iso.org/standard/53820.html) (catalogue page: "mobile servant robot", "physical assistant robot", "person carrier robot"; confirmed in 2020, to be revised).
11. ros2_controllers, [`diff_drive_controller` parameters](https://github.com/ros-controls/ros2_controllers/blob/master/diff_drive_controller/src/diff_drive_controller_parameter.yaml) (`cmd_vel_timeout`, default 0.5 s: "Timeout in seconds after which a command received on the cmd_vel topic is considered stale. A value of 0.0 disables the timeout.").
12. Nav2, [Collision Monitor README](https://github.com/ros-navigation/navigation2/blob/main/nav2_collision_monitor/README.md) ("bypassing the costmap and trajectory planners"; "does not provide hard real-time safety certifications"; stop, slowdown and approach models; VelocityPolygon "allow[s] switching of polygons based on the command velocity") and [source](https://github.com/ros-navigation/navigation2/blob/main/nav2_collision_monitor/src/collision_monitor_node.cpp) (`source_timeout` default 2.0 s; a source with data older than that makes the monitor stop the robot with the reason "invalid source").
13. M. Alshiekh, R. Bloem, R. Ehlers, B. Könighofer, S. Niekum and U. Topcu, "Safe Reinforcement Learning via Shielding", [arXiv:1708.08611](https://arxiv.org/abs/1708.08611), 2017 ("The shield monitors the actions from the learner and corrects them only if the chosen action causes a violation of the specification").
14. D. Amodei, C. Olah, J. Steinhardt, P. Christiano, J. Schulman and D. Mané, "Concrete Problems in AI Safety", [arXiv:1606.06565](https://arxiv.org/abs/1606.06565), 2016 (safe exploration and reward hacking as practical research problems).
