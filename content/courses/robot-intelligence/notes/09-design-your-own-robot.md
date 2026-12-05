---
updated: 2026-12-05
reviewed: 2026-12-05
---

## The idea in one sentence

A good robot design starts from **a real need written as one clear sentence**, turns that sentence into requirements you can check with numbers, compares several ways of meeting them before building anything, and then tests the **riskiest guess first** with the smallest, quickest test that could prove it wrong.

## The plan

The quiz for this lesson asks four things: what a good design starts with (a real need or job), why you write the job in one sentence (it keeps the design focused), what you list after the job (the parts the robot needs to sense, decide and act) and what a first test should be (simple and quick to try). This note turns each answer into a method you can use on your own idea, and works one real-sized example all the way through, with numbers.

We go step by step:

1. **Start with the need, not the robot.** Who has the problem, and what would "solved" look like?
2. **Turn the sentence into requirements.** Numbers you can check, and the difference between "must" and "would be nice".
3. **Sense, decide, act.** List the parts, then come up with several different ways to do the job and try them in a simulation.
4. **Choose.** Throw out every idea that misses a "must", then score the rest, and check how much the winner depends on your own opinions.
5. **Budgets.** Weight, motor torque, battery and stopping distance, worked out before you buy parts.
6. **The first small test.** Find the guess that would hurt most if it were wrong, and test that first, with enough tries to mean something.
7. **Learn and loop.** Feed the test results back into the numbers and see whether the choice still stands.

Then: how ROS 2 helps you build and test a design, what the simulation leaves out, the common ways design goes wrong, and things to try.

Every result below comes from running the code shown, top to bottom as one script, or from simple arithmetic worked out beside it. It needs only Python 3 and its standard library. The court and ball sizes come from the official rules of tennis. The coach, her 80 balls, the robot's speed, its parts' power and the test results are made up for this note, and the note says so where they appear. The methods are the real ones that engineers use; the numbers are there to show how the methods behave.

## The set-up

All through this course you have met the ideas a robot needs: a map (lesson 1), knowing where it is (lesson 2), planning a route (lesson 3), dodging people (lesson 4), understanding a request (lesson 5), learning (lesson 6), being safe (lesson 7) and sharing work (lesson 8). Each lesson started from a robot that already existed. This lesson starts from the other end: a problem, and no robot yet.

Our example is a tennis coach at a club. After every group session, 80 balls lie scattered around the court, and she and the players spend about a quarter of an hour picking them up before the next group starts. She asks: "Could a robot do this?"

That is a good start for a design project, because it has a real person, a real place and a job that happens again and again. It also has a trap: the question already assumes the answer is a robot. Step 1 is about not falling into it.

## Step 1: start with the need, not the robot

The most common way to begin a robot project is with a picture of the robot: "a robot with a camera and an arm that picks up balls". That is a solution. It has skipped the question of what the problem actually is, so there is no way to tell whether the arm is a good idea, or the camera, or a robot at all.

NASA's systems engineering handbook puts the rule plainly. A **need** is "a single statement that drives everything else. It should relate to the problem that the system is supposed to solve but not be the solution", and "the need statement is singular" ([NASA SE Handbook](#sources), section 4.1.1.2.3, page 49). One need, written as a problem, not a machine.

To find the real need, ask the person who has it, and watch the job being done before you design anything:

- **Who** has the problem? The coach, and the players who wait.
- **What** exactly goes wrong? Picking up balls takes about 15 minutes of a session that the players paid to spend playing.
- **Where?** One outdoor hard court with a fence round it.
- **When?** After every session, several times a day, in sun and under the court lights.
- **How will we know it is solved?** The balls are back in the basket before the next group starts.

Now write the job in one sentence. Compare three versions:

- "Build a cool robot for tennis." No one can tell when this is done, or what it should do.
- "Build a robot with a camera and a roller that picks up tennis balls." This is a machine, not a need. It has decided the answer before asking the question.
- **"Get at least 95% of the balls from one court back into the basket within 15 minutes of the end of a session, without anyone stopping play to help."** This one is a need. You can check it with a stopwatch. It says nothing about cameras, rollers or even robots.

The one-sentence version keeps the design focused, which is exactly what the quiz says. Every later choice can be checked against it: does this part help get 95% of the balls back in 15 minutes? If not, why is it here?

### Is a robot even the answer?

A clear need also lets you ask the question that saves the most time: does this need a robot at all? Tennis clubs already have simple hand tools for this, such as tubes and wire baskets that pick a ball up when pressed down onto it. A rota where every player collects five balls might solve the problem in two minutes. Many needs that look like robot jobs are better solved by something simpler. A robot that patrols an office at night to check that windows are shut, for example, loses to one small switch on each window.

Write the simple alternatives down. If one of them meets the need, that is a success, not a failure. In our example the coach says the players should be playing, not collecting, so the simple fixes do not meet her need. We carry on with a robot, and we know why.

## Step 2: turn the sentence into requirements

The one-sentence need is still too loose to design with. "Back into the basket" from where? How big is the court? How many balls can the robot carry? Step 2 turns the sentence into **requirements**: short statements, each with a number, that the finished robot can be checked against.

Engineers use three words with exact meanings, from NASA's checklist for writing requirements ([NASA SE Handbook](#sources), Appendix C.1):

- **shall** is a requirement: the robot must do it, and you will test that it does;
- **will** states a fact or a purpose;
- **should** is a goal: nice to have, and you will trade it away if you must.

The same checklist gives the rules that make a requirement useful. Each one should express "only one thought per requirement statement". It should state "WHAT is needed, NOT HOW to provide it". It should be "Complete with tolerances", with a number and a limit. And for every requirement, ask the checklist's question: "What is the worst that could happen if the requirement was not included?" If the answer is "nothing much", it is a wish, not a requirement ([NASA SE Handbook](#sources), Appendix C.2 and C.4).

For the ball robot:

| Id | Requirement | Where the number comes from |
|---|---|---|
| R1 | The robot **shall** collect at least 95% of the balls inside the fence within 15 minutes. | The need sentence |
| R2 | The robot **shall** carry at least 80 balls without being emptied. | One coaching basket |
| R3 | The robot **shall** be stopped before any person in front of it comes within 0.3 m. | Our margin; lessons 4 and 7 show how to size it |
| R4 | The robot **shall** work in daylight and under the court lights. | When sessions happen |
| R5 | The robot **shall** be emptied into the basket in under one minute. | Players should not wait |
| G1 | The robot **should** fit in the boot of a small car. | The coach drives between clubs |

Notice what is not there. Nothing says "camera" or "roller". R4 says when it must work, not which sensor makes that possible. That leaves room to compare designs in Step 3.

Some of the numbers come from the real world, and we can look them up. The official rules of tennis set the court at 23.77 m long and, for doubles, 10.97 m wide, and recommend at least 5.48 m of space behind each baseline and 3.05 m beside each sideline for club play. A standard ball (type 1 or 2) must weigh 56.0 to 59.4 grams and be 6.54 to 6.86 cm across; the slower type 3 ball is larger, 7.00 to 7.30 cm ([ITF Rules of Tennis 2026](#sources), Rule 1 and Appendices I and X). Balls end up anywhere inside the fence. We assume the fence sits at exactly these recommended minimum distances (many courts have more room), so the robot's working area is the court plus that space round it:

```python
# Step 2: turn the job into numbers.
# Court and ball sizes from the ITF Rules of Tennis; the rest is our design.
COURT_L, COURT_W = 23.77, 10.97      # doubles court, metres
RUNOFF_END, RUNOFF_SIDE = 5.48, 3.05 # club-play minimum space behind and beside it
L = COURT_L + 2 * RUNOFF_END         # the fenced area the balls end up in
W = COURT_W + 2 * RUNOFF_SIDE
N_BALLS = 80                         # one coaching basket (our coach's number)
BALL_MASS_MAX = 0.0594               # kg, top of the ITF range
BALL_DIAM_MAX = 0.0686               # m, top of the range for type 1 and 2 balls

print(f"Fenced area: {L:.2f} m x {W:.2f} m = {L * W:.0f} m^2")
print(f"Load when full: {N_BALLS} balls x {BALL_MASS_MAX * 1000:.1f} g = "
      f"{N_BALLS * BALL_MASS_MAX:.2f} kg")

import math
ball_volume = 4 / 3 * math.pi * (BALL_DIAM_MAX / 2) ** 3   # m^3
for packing in (0.55, 0.60, 0.64):
    litres = N_BALLS * ball_volume / packing * 1000
    print(f"Hopper if the balls fill {packing:.0%} of it: {litres:.1f} litres")
```

```text
Fenced area: 34.73 m x 17.07 m = 593 m^2
Load when full: 80 balls x 59.4 g = 4.75 kg
Hopper if the balls fill 55% of it: 24.6 litres
Hopper if the balls fill 60% of it: 22.5 litres
Hopper if the balls fill 64% of it: 21.1 litres
```

Two of these numbers already shape the design. A full load is **4.75 kg** of balls, which is heavier than many small hobby robots, so the drive motors must be sized for it. And 80 balls need a hopper of more than **20 litres**, about the size of a large bucket. The exact size depends on how tightly balls settle when they fall into a box, which the code can only guess. So this is the first thing to measure rather than assume: pour 80 balls into a box and mark the level. It takes two minutes and replaces a guess with a fact. (With the larger type 3 balls the hopper would need about 20% more room.)

## Step 3: sense, decide, act

The quiz's third answer is the sense–think–act idea from the [Robotics Foundations](/courses/robotics-foundations) course: after the job, list the parts the robot needs to **sense**, to **decide** and to **act**. Do it requirement by requirement, so that every part is there for a reason:

| Requirement | Sense | Decide | Act |
|---|---|---|---|
| R1: 95% of balls in 15 min | where balls are, or where the robot has been | which way to drive next | drive wheels, ball intake |
| R2: 80 balls | how full the hopper is | when to go and empty it | hopper |
| R3: 0.3 m from people | people in front | when to slow or stop | brakes, motor stop |
| R4: day and lights | whatever R1 uses must work in both | | |
| R5: empty in 1 min | that it is at the basket | when to open the hopper | hopper door |

The "decide" column for R1 is where the real design choice lies. There are several quite different ways to make sure a robot passes over every ball, and they need different sensors. Good design means writing down **several** ideas before picking one. Here are four:

- **A: random bounce.** Drive straight until you reach the fence or the net, turn to a random new direction, repeat. No map, no camera: only a bump sensor. Some floor-cleaning robots have relied on this. As one survey of coverage planning puts it, "if the floor is swept randomly for long enough, it should become cleaned", and the main advantage is that "no complex sensors for localization nor expensive computational resources are needed" ([Galceran and Carreras](#sources)).
- **B: lanes.** Drive back and forth in straight, side-by-side lanes, like mowing a lawn, until the whole area has been swept once. This needs the robot to know where it is well enough to keep its lanes straight and touching (lesson 2). Planners for this kind of path split an area into simple pieces and cover each with back-and-forth lanes; the classic version is the **boustrophedon** decomposition, from the ancient Greek for "the way of the ox", "the pattern in which an ox drags a plow back and forth" ([Galceran and Carreras](#sources)).
- **C: camera, nearest ball.** Look for balls with a camera, remember where each one is (a tiny map, as in lesson 1), and always drive to the nearest ball you know about. If you know of none, drive to the nearest part of the court you have not looked at yet. This needs vision (the Robot Vision course) and localisation.
- **D: wide lanes.** Like B, but with a 1.0 m intake instead of 0.6 m, so there are fewer lanes to drive.

Talking about which idea is best gets nowhere until we can measure. So we build the smallest useful model of each one: a simulated court with the net across the middle (the robot has to go round the end of it), 80 balls, a robot that drives at 1 m/s and turns at 90 degrees a second, an intake that collects any ball whose centre passes within half its width of the robot's path, and (for C) a camera that we assume sees every ball within 8 m. We try each idea on 20 different random layouts of balls.

```python
# Step 3: three ways to do the job, tried in a simple simulation.
import random

NET_X = L / 2                          # the net runs across the court here
NET_Y0 = RUNOFF_SIDE - 0.914           # net posts sit 0.914 m outside the doubles lines
NET_Y1 = W - RUNOFF_SIDE + 0.914       # so there is a gap at each end of the net
SPEED = 1.0                            # m/s, our design speed
TURN_RATE = math.radians(90)           # rad/s when turning on the spot
REQUIRED = math.ceil(0.95 * N_BALLS)   # 95% of 80 = 76 balls

def uniform_balls(seed):
    rng = random.Random(seed)
    return [(rng.uniform(0.05, L - 0.05), rng.uniform(0.05, W - 0.05))
            for _ in range(N_BALLS)]

def crosses_net(p, q):
    """Does the straight line p->q pass through the net (not a gap)?"""
    (x0, y0), (x1, y1) = p, q
    if (x0 - NET_X) * (x1 - NET_X) >= 0:
        return False
    y = y0 + (y1 - y0) * (NET_X - x0) / (x1 - x0)
    return NET_Y0 <= y <= NET_Y1

def route(p, q):
    """Waypoints from p to q, going round the end of the net if needed."""
    if not crosses_net(p, q):
        return [q]
    gaps = [(NET_X, NET_Y0 / 2), (NET_X, (NET_Y1 + W) / 2)]
    g = min(gaps, key=lambda g: math.dist(p, g) + math.dist(g, q))
    return [g, q]

class Robot:
    def __init__(self, balls, width, start=(1.0, 1.0)):
        self.left = list(balls)
        self.width = width                  # intake width, metres
        self.pos, self.heading, self.t = start, None, 0.0
        self.got = 0
        self.t95 = None

    def _collect(self, p, q):
        """Take every ball whose centre passes within width/2 of segment p->q,
        in the order the intake meets them."""
        (x0, y0), (x1, y1) = p, q
        dx, dy = x1 - x0, y1 - y0
        seg2 = dx * dx + dy * dy
        hits = []
        for b in self.left:
            s = 0.0 if seg2 == 0 else max(0.0, min(1.0,
                ((b[0] - x0) * dx + (b[1] - y0) * dy) / seg2))
            if math.dist(b, (x0 + s * dx, y0 + s * dy)) <= self.width / 2:
                hits.append((s, b))
        for s, b in sorted(hits):
            self.left.remove(b)
            self.got += 1
            if self.got == REQUIRED and self.t95 is None:
                self.t95 = self.t + s * math.sqrt(seg2) / SPEED

    def drive_to(self, q):
        p = self.pos
        if p == q:
            return
        h = math.atan2(q[1] - p[1], q[0] - p[0])
        if self.heading is not None:
            turn = abs((h - self.heading + math.pi) % (2 * math.pi) - math.pi)
            self.t += turn / TURN_RATE
        self._collect(p, q)
        self.t += math.dist(p, q) / SPEED
        self.pos, self.heading = q, h

def run_lanes(balls, width):
    """Back-and-forth lanes parallel to the net, one half, round the net, the other half."""
    r = Robot(balls, width)
    for lo, hi in ((0.0, NET_X), (NET_X, L)):
        n = math.ceil((hi - lo) / width)
        xs = [lo + width / 2 + k * (hi - lo - width) / (n - 1) for k in range(n)]
        if lo > 0:
            xs.reverse()
        for k, x in enumerate(xs):
            ys = (0.0, W)                   # until the intake touches the fence
            if k % 2:
                ys = ys[::-1]
            start = (x, ys[0])
            for wp in route(r.pos, start):
                r.drive_to(wp)
            r.drive_to((x, ys[1]))
    return r

def ray_to_wall(p, h):
    """Where a straight drive from p at heading h meets the fence or the net."""
    x, y = p
    dx, dy = math.cos(h), math.sin(h)
    best = float("inf")
    for edge, d, lo in ((0, dx, 0.0), (0, dx, L), (1, dy, 0.0), (1, dy, W)):
        if d != 0:
            s = (lo - (x if edge == 0 else y)) / d
            if s > 1e-9:
                best = min(best, s)
    if dx != 0:
        s = (NET_X - x) / dx
        if 1e-9 < s < best and NET_Y0 <= y + s * dy <= NET_Y1:
            best = s
    return (x + best * dx, y + best * dy)

def run_random(balls, width, seed, limit=3600):
    """Drive straight until the fence or the net, turn to a random new
    direction, repeat. No map, no camera."""
    rng = random.Random(seed)
    r = Robot(balls, width)
    h = rng.uniform(0, 2 * math.pi)
    while r.left and r.t < limit:
        q = ray_to_wall(r.pos, h)
        back = 0.3                            # stop 0.3 m short of what we hit
        q = (q[0] - back * math.cos(h), q[1] - back * math.sin(h))
        r.drive_to(q)
        h = rng.uniform(0, 2 * math.pi)
    return r

def run_camera(balls, width, see=8.0):
    """See balls up to `see` metres away and remember them; always drive to the
    nearest ball it knows of. If it knows of none, drive to the nearest lookout
    point not yet visited."""
    r = Robot(balls, width)
    spacing = see
    lookouts = [(spacing / 2 + i * spacing, spacing / 2 + j * spacing)
                for i in range(math.ceil(L / spacing))
                for j in range(math.ceil(W / spacing))]
    lookouts = [(min(x, L - 0.5), min(y, W - 0.5)) for x, y in lookouts]
    # A lookout counts as visited only when every point of its square was
    # within camera range: corner distance spacing/sqrt(2), so within this.
    close = see - spacing / math.sqrt(2)
    def path_len(p, q):
        pts = [p] + route(p, q)
        return sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))
    known = set()                       # every ball seen so far: a tiny map
    while r.left:
        known |= {b for b in r.left if math.dist(r.pos, b) <= see}
        known &= set(r.left)            # forget the ones already collected
        if known:
            target = min(known, key=lambda b: path_len(r.pos, b))
        else:
            lookouts = [lk for lk in lookouts if math.dist(r.pos, lk) > close]
            if not lookouts:
                break
            target = min(lookouts, key=lambda lk: path_len(r.pos, lk))
        for wp in route(r.pos, target):
            r.drive_to(wp)
        lookouts = [lk for lk in lookouts if math.dist(r.pos, lk) > close]
    return r

def summary(name, runs):
    ok = [r.t95 / 60 for r in runs if r.t95 is not None]
    done = [r.t / 60 for r in runs if not r.left]
    line = f"{name:<18} 95% of balls: "
    if len(ok) == len(runs):
        line += f"{sum(ok) / len(ok):4.1f} min on average (worst {max(ok):4.1f})"
    else:
        line += f"reached in {len(ok)} of {len(runs)} layouts within an hour"
    line += f"; every ball: {len(done)} of {len(runs)} layouts"
    print(line)
    return max(ok) if len(ok) == len(runs) else None     # the worst layout

INTAKE = 0.60   # metres: what we hope the intake can sweep
layouts = [uniform_balls(seed) for seed in range(20)]
print(f"Balls spread evenly, intake {INTAKE:.2f} m, 20 different layouts:")
res_uniform = {
    "A random bounce": summary("A random bounce",
                               [run_random(b, INTAKE, seed=i) for i, b in enumerate(layouts)]),
    "B lanes": summary("B lanes", [run_lanes(b, INTAKE) for b in layouts]),
    "C camera, nearest": summary("C camera, nearest", [run_camera(b, INTAKE) for b in layouts]),
}
```

```text
Balls spread evenly, intake 0.60 m, 20 different layouts:
A random bounce    95% of balls: reached in 12 of 20 layouts within an hour; every ball: 0 of 20 layouts
B lanes            95% of balls: 18.2 min on average (worst 19.2); every ball: 20 of 20 layouts
C camera, nearest  95% of balls:  4.0 min on average (worst  4.7); every ball: 20 of 20 layouts
```

The numbers say a lot:

- **Random bounce is far too slow.** It reached 95% within an hour in only 12 of the 20 layouts, and it never found every ball within the hour. There is a simple reason. If a robot wanders at random, more and more of each new metre of driving covers ground it has already been over. After sweeping an area *S* over a court of area *A*, roughly a fraction 1 − e^(−*S*/*A*) of the court has been covered. Getting to 95% needs *S* = *A* × ln 20 ≈ 3.0 × *A*: three full sweeps' worth of driving. One full sweep of 593 m² with a 0.6 m intake is about 988 m, or about 16.5 minutes at 1 m/s, so three sweeps take about 49 minutes before any time for turning. The simulation agrees.
- **Lanes always get every ball**, but they reach 95% of the balls only after 18 to 19 minutes. That misses R1, however carefully the lanes are driven.
- **The camera robot** got 95% of the balls in about 4 minutes, and never more than 4.7. It only drives to where balls are, instead of over every square metre.
- (D, the wide lanes, comes in the next step.)

One more thing the code taught us while it was being written. The first version of the camera robot forgot a ball as soon as it drove out of camera range, and in some layouts it gave up with balls still lying on the court. The fix was to let it **remember** every ball it had seen: a map, exactly as in lesson 1. Building even a rough model of a design finds problems like this cheaply, before any part is bought.

## Step 4: choose with a filter and a matrix

With four ideas and their numbers, how do you choose? Engineers do it in two stages.

**First, the filter.** A "shall" is a must. Any idea that fails one is out, however good it is at everything else.

**Second, the score.** For the ideas that pass, a **weighted decision matrix**: list the things you care about (the criteria), give each a weight for how much it matters, score each idea against each criterion, and add up. NASA's handbook lists "weighted tradeoff matrices" among the usual ways to evaluate options, and adds two warnings. Scores need written rules, "operational definitions of the scale", so that "high" means something you can check (its example: "high" could mean "a probability of 67 percent and above"). And before you report a winner, check "whether the uncertainties are such that reducing them could credibly change the ranking"; if they could, the recommendation "should include all closely ranked alternatives" ([NASA SE Handbook](#sources), section 6.8).

So every score below has a written rule. The code works out the speed and size scores from the simulation and the intake width; the effort and conditions scores are filled in by hand from the rules written in the comments, so anyone can check them:

```python
# A fourth idea: keep the simple lanes, but make the intake wider.
res_uniform["D lanes, 1.0 m"] = summary("D lanes, 1.0 m",
                                        [run_lanes(b, 1.0) for b in layouts])

# Step 4a: the "shall" filter. R1: at least 95% of the balls within 15 minutes.
print("\nR1 check (95% of balls within 15 min, every layout):")
for name, worst in res_uniform.items():
    passes = worst is not None and worst <= 15
    print(f"  {name:<18} {'passes' if passes else 'FAILS'}")

# Step 4b: a weighted decision matrix. Scores 1-5, each with a written rule,
# Speed and size are computed; effort and conditions follow the written rules below.
def speed_score(worst):        # minutes for 95% in the worst layout
    if worst is None: return 1
    return 5 if worst < 5 else 4 if worst < 10 else 3 if worst <= 15 else 1

def size_score(intake):        # 5: fits a car boot easily; 1: needs a van
    return 5 if intake <= 0.7 else 3 if intake <= 0.9 else 1

# Effort: 5 minus the number of new subsystems beyond drive base, bumper, intake
#   (lanes need the robot to know where it is; the camera needs that and vision).
# Conditions: 5 = nothing that depends on light or drifts; 4 = one sensor that
#   drifts but can be reset at a fence; 2 = must see small balls in changing light.
intake = {"A random bounce": 0.6, "B lanes": 0.6, "C camera, nearest": 0.6,
          "D lanes, 1.0 m": 1.0}
effort = {"A random bounce": 5, "B lanes": 4, "C camera, nearest": 3,
          "D lanes, 1.0 m": 4}
conditions = {"A random bounce": 5, "B lanes": 4, "C camera, nearest": 2,
              "D lanes, 1.0 m": 4}
scores = {k: (speed_score(res_uniform[k]), effort[k], conditions[k],
              size_score(intake[k])) for k in res_uniform}
CRITERIA = ("speed", "effort", "conditions", "size")

def ranking(weights):
    total = {k: sum(w * s for w, s in zip(weights, v)) for k, v in scores.items()}
    return sorted(total.items(), key=lambda kv: -kv[1])

print("\nScores (speed, effort, conditions, size) and totals with weights 0.4, 0.2, 0.2, 0.2:")
for name, t in ranking((0.4, 0.2, 0.2, 0.2)):
    print(f"  {name:<18} {scores[name]}  {t:.2f}")

# Sensitivity: how much does the winner depend on the weight we give to speed?
def sweep(label, index, names):
    print(f"\nWinner among {', '.join(n[0] for n in names)} as the {label} weight changes"
          " (the other three share the rest equally):")
    last = None
    for k in range(0, 101, 5):
        w = k / 100
        ws = [(1 - w) / 3] * 4
        ws[index] = w
        best = [n for n, _ in ranking(ws) if n in names][0]
        if best != last:
            print(f"  {label} weight {w:.2f} and up: {best}")
            last = best

sweep("speed", 0, list(scores))
sweep("conditions", 2, ["C camera, nearest", "D lanes, 1.0 m"])
```

```text
D lanes, 1.0 m     95% of balls: 11.6 min on average (worst 12.1); every ball: 20 of 20 layouts

R1 check (95% of balls within 15 min, every layout):
  A random bounce    FAILS
  B lanes            FAILS
  C camera, nearest  passes
  D lanes, 1.0 m     passes

Scores (speed, effort, conditions, size) and totals with weights 0.4, 0.2, 0.2, 0.2:
  C camera, nearest  (5, 3, 2, 5)  4.00
  A random bounce    (1, 5, 5, 5)  3.40
  D lanes, 1.0 m     (3, 4, 4, 1)  3.00
  B lanes            (1, 4, 4, 5)  3.00

Winner among A, B, C, D as the speed weight changes (the other three share the rest equally):
  speed weight 0.00 and up: A random bounce
  speed weight 0.30 and up: C camera, nearest

Winner among C, D as the conditions weight changes (the other three share the rest equally):
  conditions weight 0.00 and up: C camera, nearest
  conditions weight 0.50 and up: D lanes, 1.0 m
```

Three lessons hide in that output.

**The filter matters more than the matrix.** Look at the full ranking: random bounce comes **second** with 3.40, ahead of both lane designs, because it is easy to build and never confused by light. But it cannot do the job; it failed R1. The first sweep makes it worse: if you give speed a weight below 0.30, random bounce wins the matrix outright. A score cannot rescue an idea that fails a "must". Filter first, then score.

**Wider lanes pass, narrow ones do not.** D, the 1.0 m intake, cuts the lanes from 58 to 36 and gets 95% of the balls in at most 12.1 minutes. A simple design change rescued the simple strategy. The cost shows in the size score: we assume a robot more than a metre wide does not fit in a small car's boot (G1).

**The winner depends on an opinion.** Between the two ideas that pass, the camera robot wins with the weights we chose. But if you give working in all conditions a weight of about 0.45 or more (the code steps in 0.05, so it shows 0.50), the wide lanes win. Neither answer is "wrong"; the weights are a judgement about what matters to the coach. This is what NASA's warning is for: our choice of C rests on a guess (that the camera works well enough in sun and shade), and if that guess turns out wrong, D becomes the better design. So we keep D as the backup, and we make the camera guess the first thing we test.

## Step 5: budgets before buying parts

Before choosing motors and batteries, work out roughly how much the robot must be able to push, how much power it uses and how quickly it can stop. These **budgets** catch impossible designs early, and they show which requirements are hard and which are easy. Several values here are assumptions, marked as such in the code; each one is a number to measure or look up in a datasheet before buying.

```python
# Step 5: budgets for the camera robot. Every value marked "assumed" must be
# measured or checked against a datasheet before parts are bought.
G = 9.81
robot_mass = 8.0                         # kg, assumed: chassis, motors, battery, hopper
full_mass = robot_mass + N_BALLS * BALL_MASS_MAX
c_roll = 0.05                            # assumed rolling resistance on a hard court (pessimistic)
accel = 0.5                              # m/s^2, our choice: gentle starts
wheel_r = 0.05                           # m, assumed 10 cm wheels
drive_eff = 0.5                          # assumed motor + gearbox efficiency

f_roll = c_roll * full_mass * G
f_acc = full_mass * accel
torque_each = (f_roll + f_acc) * wheel_r / 2       # two driven wheels
print(f"Full robot: {full_mass:.2f} kg")
print(f"Force to keep rolling: {f_roll:.1f} N; extra to speed up: {f_acc:.1f} N")
print(f"Torque per wheel: {torque_each:.3f} N m = {torque_each / G * 100:.1f} kg cm; "
      f"with a safety factor of 2: {2 * torque_each / G * 100:.1f} kg cm")
print(f"Wheel speed at {SPEED} m/s: {SPEED / (2 * math.pi * wheel_r) * 60:.0f} rpm")

drive_w = f_roll * SPEED / drive_eff
loads = {"driving": drive_w, "computer + camera (assumed)": 10.0,
         "intake roller (assumed)": 8.0}
total_w = sum(loads.values())
battery_wh = 12 * 5.0                     # assumed 12 V, 5 Ah pack
usable_wh = 0.8 * battery_wh              # our rule: plan on 80% of the label
for k, v in loads.items():
    print(f"  {k:<28} {v:5.1f} W")
print(f"Total {total_w:.1f} W; {usable_wh:.0f} Wh usable lasts "
      f"{usable_wh / total_w:.1f} h, enough for {usable_wh / total_w * 60 / 15:.0f} "
      f"collections of 15 min")

# R3: be stopped 0.3 m short of a person in front (lessons 4 and 7).
react = 0.2                               # s, assumed: sensor + decision + motor
decel = 1.0                               # m/s^2, assumed braking on a court
margin = 0.3                              # m, the gap we promise to keep
walk = 1.6                                # m/s, ISO 13855's walking speed, as in lesson 7
need_still = SPEED * react + SPEED ** 2 / (2 * decel) + margin
need_walk = need_still + walk * (react + SPEED / decel)
print(f"To be stopped {margin} m short of a person, at {SPEED} m/s the robot must "
      f"notice them {need_still:.2f} m away if they stand still, "
      f"{need_walk:.2f} m if they walk towards it")
```

```text
Full robot: 12.75 kg
Force to keep rolling: 6.3 N; extra to speed up: 6.4 N
Torque per wheel: 0.316 N m = 3.2 kg cm; with a safety factor of 2: 6.4 kg cm
Wheel speed at 1.0 m/s: 191 rpm
  driving                       12.5 W
  computer + camera (assumed)   10.0 W
  intake roller (assumed)        8.0 W
Total 30.5 W; 48 Wh usable lasts 1.6 h, enough for 6 collections of 15 min
To be stopped 0.3 m short of a person, at 1.0 m/s the robot must notice them 1.00 m away if they stand still, 2.92 m if they walk towards it
```

What the budgets say:

- **Torque.** Each of the two drive wheels needs about 3.2 kg·cm at the wheel, after the gearbox (strictly kgf·cm, the unit hobby motor sellers use), to keep the full robot rolling and speed it up gently, or 6.4 kg·cm with a safety factor of 2, at about 191 rpm. Those two numbers are what you take to a motor and gearbox catalogue, or to the [motor torque calculator](/tools/motor-torque-calculator). Note that the 4.75 kg of balls is more than a third of the full mass; a robot sized for its empty weight would struggle at the end of a session.
- **Energy is not the problem.** Even with pessimistic guesses, the robot uses about 30 W, and a 60 Wh pack (of which we plan to use 80%) lasts about an hour and a half: six collections. The battery is not what drives this design. The time limit (R1) and the hopper (R2) are. Finding out which requirements are hard tells you where to spend your effort.
- **Stopping.** To be stopped 0.3 m short of a person (R3), a robot at 1 m/s that takes 0.2 s to react and brakes at 1 m/s² must notice a person standing in its way 1.0 m ahead. But players walk, and lesson 7 showed that the robot must have stopped before a person walking towards it (1.6 m/s) reaches it: that needs 2.9 m. So the requirement for the safety sensor is to see a person about 3 m ahead, whatever the light, or else the robot must slow right down whenever people are on the court. In the spirit of lesson 7's separate safety layer, that sensor should be independent of the ball camera, so that a bug in the ball-finding code cannot also stop the robot noticing people.

## Step 6: the first small test

You now have a design on paper: C, the camera robot, with D as the backup. The temptation is to build the whole thing. Don't, yet. The design rests on guesses, and some guesses are riskier than others. The quiz's last answer says a first test should be "simple and quick to try". The best first test is the quickest one that could prove your **riskiest** guess wrong.

To find the riskiest guess, list every assumption, and for each ask three questions: how unsure are we (1 to 5)? How bad is it if we are wrong (1 to 5)? How many days would a test take? Then test first the guesses with the most uncertainty and damage per day of testing:

```python
# Step 6: test the riskiest assumption first.
# (assumption, how unsure 1-5, how bad if wrong 1-5, days to test)
assumptions = [
    ("Camera sees a ball 8 m away, sun and shade", 4, 5, 1.0),
    ("Intake takes a ball across all 0.60 m",       3, 4, 1.0),
    ("The coach will really use it",                3, 5, 0.5),
    ("4.75 kg of balls does not stall the drive",   2, 3, 2.0),
    ("The battery lasts an hour",                   1, 2, 0.5),
]
print("Test first (unsure x bad / days):")
for a, unsure, bad, days in sorted(assumptions, key=lambda r: -r[1] * r[2] / r[3]):
    print(f"  {unsure * bad / days:5.1f}  {a}")

# How many tries does a small test need?  We want to show, with 95% confidence,
# that the intake takes at least 90% of the balls it drives over.
def lower_bound(successes, n, conf=0.95):
    """Exact (Clopper-Pearson) one-sided lower confidence bound for a success rate."""
    if successes == 0:
        return 0.0
    def tail(p):                       # P(at least `successes` out of n | p)
        return sum(math.comb(n, k) * p ** k * (1 - p) ** (n - k)
                   for k in range(successes, n + 1))
    lo, hi = 0.0, successes / n
    for _ in range(60):
        mid = (lo + hi) / 2
        if tail(mid) < 1 - conf:
            lo = mid
        else:
            hi = mid
    return lo

for misses in (0, 1, 2):
    n = misses + 1
    while lower_bound(n - misses, n) < 0.90:
        n += 1
    print(f"Allowing {misses} miss(es): {n} tries, then the rate is at least "
          f"{lower_bound(n - misses, n):.3f} with 95% confidence")
print(f"10 out of 10 only shows at least {lower_bound(10, 10):.3f}")
```

```text
Test first (unsure x bad / days):
   30.0  The coach will really use it
   20.0  Camera sees a ball 8 m away, sun and shade
   12.0  Intake takes a ball across all 0.60 m
    4.0  The battery lasts an hour
    3.0  4.75 kg of balls does not stall the drive
Allowing 0 miss(es): 29 tries, then the rate is at least 0.902 with 95% confidence
Allowing 1 miss(es): 46 tries, then the rate is at least 0.901 with 95% confidence
Allowing 2 miss(es): 61 tries, then the rate is at least 0.900 with 95% confidence
10 out of 10 only shows at least 0.741
```

The order is useful:

1. **"The coach will really use it"** comes first, and it is not a technical question at all. Will she wait while a robot drives about the court? Do balls end up where we think? Does the robot need to dodge players who start the next session early? Half a day watching two sessions answers most of this. NASA's handbook says the question "should be continually asked": "Are we building the right product for our users and other stakeholders?" ([NASA SE Handbook](#sources), section 2.4).
2. **"The camera sees a ball 8 m away, in sun and shade"** comes next. You do not need a robot to test it. Put a phone or webcam on a box at robot height, put balls at 2, 4, 6 and 8 m in sun and in the shade of the fence screens, and run the colour-finding code from [Robot Vision lesson 2](/courses/robot-vision/02-finding-colour) and the light checks from [lesson 4](/courses/robot-vision/04-light-and-noise) on the pictures.
3. **"The intake takes a ball across its full 0.60 m"** comes third. Again, no robot needed: build the intake from cardboard and a roller, fix it to a board, push it over balls by hand and count.

### How many tries make a test?

"I tried it a few times and it worked" is not a test result. How many tries are enough depends on what you want to show. Suppose we want to show, with 95% confidence, that the intake takes at least 90% of the balls it drives over. The code above works this out exactly. With no misses allowed you need **29 tries in a row**; if you allow one miss you need 46, and with two misses 61. Ten out of ten sounds convincing, but it only shows a success rate of at least 74%. The bound for zero misses is the same calculation as the "rule of three" in [Pip lesson 10](/courses/build-your-first-robot-pip/10-the-big-day), seen from the other side.

Write the pass rule down **before** you start the test: "29 balls pushed across random points of the intake, all collected". If you decide the rule after seeing the results, it is too easy to choose one that you have already passed.

## Step 7: learn and loop

Suppose the three small tests (made up for this note) came back like this:

- **Watching the sessions:** the balls are not spread evenly. Most end up along the back fences, in front of the net and along the side fences.
- **The camera test:** in the shade by the fence screens, the camera finds balls reliably only out to **5 m**, not 8 m.
- **The intake test:** balls that arrive near the ends of the roller bounce off it. The intake reliably collects only across its middle **0.45 m** of 0.60 m: 75% of its width.

Every one of these changes the numbers. So we put the new facts into the same model and run it again. The lane robot's intake would lose the same share of its width, 1.0 m down to 0.75 m:

```python
# Step 7: what the small tests found (made up for this note), and a re-run.
#  - The camera finds balls reliably only up to 5 m in the shade by the fence.
#  - The intake takes balls reliably only across its middle 0.45 m of 0.60 m.
#  - Watching a session: balls pile up along the back fences and the net.
def coach_balls(seed):
    rng = random.Random(seed)
    balls = []
    for _ in range(N_BALLS):
        u = rng.random()
        if u < 0.40:                                   # along a back fence
            x = rng.uniform(0.05, 1.5)
            balls.append((x if rng.random() < 0.5 else L - x, rng.uniform(0.05, W - 0.05)))
        elif u < 0.65:                                 # in front of the net
            balls.append((NET_X + rng.choice((-1, 1)) * rng.uniform(0.1, 1.0),
                          rng.uniform(NET_Y0, NET_Y1)))
        elif u < 0.80:                                 # along a side fence
            y = rng.uniform(0.05, 1.0)
            balls.append((rng.uniform(0.05, L - 0.05), y if rng.random() < 0.5 else W - y))
        else:                                          # anywhere
            balls.append((rng.uniform(0.05, L - 0.05), rng.uniform(0.05, W - 0.05)))
    return balls

coach = [coach_balls(100 + s) for s in range(20)]
print("Balls where the coach says they end up, with what the tests measured:")
after = {
    "C camera 8 m, 0.60": summary("C as designed", [run_camera(b, 0.60) for b in coach]),
    "C camera 5 m, 0.45": summary("C as tested", [run_camera(b, 0.45, see=5.0) for b in coach]),
    "D lanes, 1.0 -> 0.75": summary("D as tested", [run_lanes(b, 0.75) for b in coach]),
}
for name, worst in after.items():
    print(f"  {name:<22} worst {worst:4.1f} min: R1 {'passes' if worst <= 15 else 'FAILS'}")
```

```text
Balls where the coach says they end up, with what the tests measured:
C as designed      95% of balls:  3.4 min on average (worst  4.0); every ball: 20 of 20 layouts
C as tested        95% of balls:  4.1 min on average (worst  5.1); every ball: 20 of 20 layouts
D as tested        95% of balls: 15.9 min on average (worst 16.0); every ball: 20 of 20 layouts
  C camera 8 m, 0.60     worst  4.0 min: R1 passes
  C camera 5 m, 0.45     worst  5.1 min: R1 passes
  D lanes, 1.0 -> 0.75   worst 16.0 min: R1 FAILS
```

The backup design has failed. Losing a quarter of its intake width pushes the wide-lane robot to 16 minutes, past R1. The camera robot, even with its shorter sight and narrower intake, still finds 95% of the balls in at most 5.1 minutes, partly because balls bunched along fences and the net are quicker to reach one after another. If we had built D first because it looked simpler, without these small tests, we would only have found this out with a finished robot.

This is the loop at the heart of all engineering design: **guess, model, test, learn, change, test again**. Two habits make it work:

- **Change one thing at a time** between tests, so you know which change made the difference.
- **Keep a design log**: each assumption, how it was tested, and the result. When someone asks "why is the intake 0.6 m?", the answer is in the log, not in someone's memory.

NASA's handbook names the two kinds of checking a finished design needs. **Verification** "shows proof of compliance with requirements—that the product can meet each 'shall' statement", by test, analysis, inspection or demonstration. **Validation** "shows that the product accomplishes the intended purpose in the intended environment—that it meets the expectations of the customer and other stakeholders" ([NASA SE Handbook](#sources), section 2.4). The stopwatch test of R1 is verification: we built the robot right. Watching the coach use it on a real evening is validation: we built the right robot. A robot can pass every verification test and still fail validation, for example if the coach finds it too noisy to use near a lesson on the next court. That is why the "coach will use it" assumption came first.

## How ROS 2 helps

You do not have to build every part of a design from scratch. ROS 2 and its tools let you describe, simulate and test a robot before most of it exists:

- **Describe the robot.** URDF, the Unified Robot Description Format, "is a file format for specifying the geometry and organization of robots in ROS" ([ROS 2 URDF tutorials](#sources)). Describe the chassis, wheels, intake and camera in one file, and every tool, from the visualiser to the simulator to the navigation stack, uses the same shapes and sizes. See [URDF](/atlas/concept/urdf) in the Atlas.
- **Test it in simulation.** A simulator such as [Gazebo](/atlas/concept/gazebo-simulator) can run the URDF robot on a model court, with simulated cameras and wheels, before you buy motors. It is a much more detailed version of the little model in this note.
- **Lanes, done properly.** If the lane design had won, you would not need to write lane planning yourself. Open Navigation's Complete Coverage server for Nav2 plans back-and-forth coverage paths with the Fields2Cover library; you give it the outline of the area as a polygon, and it can work in GPS or ordinary map coordinates ([opennav_coverage](#sources), [Fields2Cover](#sources)).
- **Nearest ball, done properly.** For the camera design, each detected ball becomes a goal on the map. Nav2's `NavigateThroughPoses` action takes a list of poses and drives through them in turn, using the same planner, controller and recovery behaviours as lessons 3 and 4 ([NavigateThroughPoses.action](#sources)).

## What the simulation leaves out

The model in this note is deliberately simple, and it is honest to say where:

- **The robot is a point with an intake.** A real one has a body. It cannot drive its centre right up to a ball touching the fence; it must come in nose first. Balls in corners and under the net may need a special move.
- **The camera is perfect within range.** In the model, it sees every ball within 5 or 8 m at once, and never sees a ball that is not there. Real detection misses some balls and reports some false ones (Robot Vision lessons 4 and 8), and the robot must turn to look around.
- **No people, no wind, no rolling balls.** Players walking across, a ball still rolling when the robot arrives, and wind on an outdoor court all cost time.
- **Driving is perfect.** No wheel slip, no drift, no time to speed up or slow down.

None of these makes the model useless. It answered the questions we asked of it: which ideas are hopeless (A, B), which are close (C, D), and which guesses to test first. But a model's answers are only as good as its assumptions, and every limit on this list is a reason to test on the real court.

## When it goes wrong

- **Starting with the robot.** "I want to build a robot arm" is a solution looking for a problem. Start with a person and a need (Step 1).
- **Requirements without numbers.** "Fast", "reliable" and "easy to use" cannot be tested. "At least 95% within 15 minutes" can (Step 2).
- **Only one idea.** If you only write down one design, you have nothing to compare it with, and no backup when a test fails (Step 3).
- **Letting a score override a "must".** A design that fails a requirement is out, however well it scores (Step 4).
- **Forgetting the payload.** A robot sized for its own weight struggles when it is full of balls, books or parcels (Step 5).
- **Building everything before testing anything.** The riskiest guess should be tested first, often without a robot at all (Step 6).
- **Too few tries.** Ten out of ten is not proof of 90% (Step 6).
- **Verifying but never validating.** A robot that passes every test on the bench can still be one that nobody wants to use (Step 7).

## Going further

- **The building blocks.** The [sense–think–act loop](/atlas/concept/sense-think-act-loop), [path planning](/atlas/concept/path-planning), [object detection](/atlas/concept/object-detection) and [differential drive](/atlas/concept/differential-drive) in the Atlas.
- **Power and motors.** [Torque](/atlas/concept/torque), [battery power systems](/atlas/concept/battery-power-systems) and the [motor torque calculator](/tools/motor-torque-calculator).
- **Safety as a requirement.** [Risk assessment in robotics](/atlas/concept/risk-assessment-robotics) and lesson 7 of this course.
- **The design process.** NASA's *Systems Engineering Handbook* is free to download and readable in parts: start with chapter 2 and Appendix C, the requirements checklist ([Sources](#sources)). For coverage planning, the survey by Galceran and Carreras explains random, lane and cell-by-cell methods in more depth.

## Try it

- **A faster robot.** In Step 3, set `SPEED = 1.5`. Does the narrow-lane design B now meet R1? Work it out with arithmetic before you run it: the lanes are about 1,000 m long in total.
- **More balls.** Set `N_BALLS = 120`. Which requirement now becomes hard: R1, R2 or the torque budget?
- **Your own weights.** In Step 4, choose your own weights for the four criteria and run the matrix. Then ask a friend to choose theirs without seeing yours. Do you agree on the winner? Where do you disagree, and why?
- **A blind spot.** In Step 7, set `see=3.0` in the "C as tested" line (and change its label to match). Does the camera design still pass? How short can the range get before it fails?
- **Your own need.** Pick a real, repeated job someone near you does: watering plants, sorting recycling, carrying trays. Write the need in one sentence, three "shall" requirements with numbers, a sense/decide/act table, two different ideas, and the riskiest guess with a small test for it. That page is the start of a real robot project.

## What's next

You have used many of this course's ideas in one design: maps to remember balls, localisation to drive lanes, planning to reach them, safety to keep clear of people, and a fair way to choose between designs. In [Your robotics future](/courses/robot-intelligence/10-your-robotics-future), the last lesson, you plan what to learn next and how people turn this kind of work into a career.

## Sources

1. NASA, *NASA Systems Engineering Handbook*, NASA SP-2016-6105 Rev 2, 2016, [PDF](https://www.nasa.gov/wp-content/uploads/2018/09/nasa_systems_engineering_handbook_0.pdf): section 2.4 on verification ("shows proof of compliance with requirements—that the product can meet each 'shall' statement") and validation ("accomplishes the intended purpose in the intended environment"), and "Are we building the right product for our users and other stakeholders?" (page 11); section 4.1.1.2.3, the definition of a need ("A single statement that drives everything else"; "It should relate to the problem that the system is supposed to solve but not be the solution"; "The need statement is singular", page 49); section 6.8 on decision analysis ("weighted tradeoff matrices"; "operational definitions of the scale"; "high" could mean "a probability of 67 percent and above"; "whether the uncertainties are such that reducing them could credibly change the ranking"; the recommendation "should include all closely ranked alternatives", pages 168–169); Appendix C, How to Write a Good Requirement (shall/will/should; "only one thought per requirement statement"; "WHAT is needed, NOT HOW to provide it"; "Complete with tolerances"; "What is the worst that could happen if the requirement was not included?", pages 197–199).
2. International Tennis Federation, [*ITF Rules of Tennis 2026*](https://www.itftennis.com/media/7221/2026-rules-of-tennis-english.pdf): Rule 1, the court (23.77 m long; 8.23 m wide for singles, 10.97 m for doubles); Appendix I, the ball (mass 56.0–59.4 g; size 6.54–6.86 cm for type 1 and type 2 balls, 7.00–7.30 cm for type 3); Appendix X, the recommended minimum distances for recreational and club play (5.48 m between baseline and backstop, 3.05 m between sideline and sidestop); Rule 1 also places the centres of the net posts 0.914 m (3 feet) outside the doubles court, which leaves a gap at each end of the net.
3. E. Galceran and M. Carreras, "A survey on coverage path planning for robotics", *Robotics and Autonomous Systems* 61(12):1258–1276, 2013, [doi:10.1016/j.robot.2013.09.004](https://doi.org/10.1016/j.robot.2013.09.004); read in the [University of Girona copy](https://dugi-doc.udg.edu/handle/10256/9088): the coverage path planning problem; random coverage in floor-cleaning robots ("if the floor is swept randomly for long enough, it should become cleaned"; "no complex sensors for localization nor expensive computational resources are needed"); back-and-forth paths and the boustrophedon decomposition ("the way of the ox"); lawn mowing among the applications.
4. G. Mier, J. Valente and S. de Bruin, "Fields2Cover: An open-source coverage path planning library for unmanned agricultural vehicles", *IEEE Robotics and Automation Letters*, 2023, [doi:10.1109/LRA.2023.3248439](https://doi.org/10.1109/LRA.2023.3248439), [arXiv:2210.07838](https://arxiv.org/abs/2210.07838); and the [Fields2Cover README](https://github.com/Fields2Cover/Fields2Cover) (headlands, swaths, route and path planning; boustrophedon, snake and spiral patterns; ROS 2 integration via opennav_coverage).
5. Open Navigation, [opennav_coverage README](https://github.com/open-navigation/opennav_coverage) (the Complete Coverage Task Server for Nav2 using Fields2Cover; "It can accept both GPS and Cartesian coordinates"; the `ComputeCoveragePath` and `NavigateCompleteCoverage` actions; field polygons).
6. Nav2, [`nav2_msgs/action/NavigateThroughPoses.action`](https://github.com/ros-navigation/navigation2/blob/main/nav2_msgs/action/NavigateThroughPoses.action) (a goal of several poses and a `behavior_tree` field; error codes and per-waypoint status in the result).
7. ROS 2 documentation, [URDF](https://docs.ros.org/en/jazzy/Tutorials/Intermediate/URDF/URDF-Main.html) (Jazzy; read in the [ros2_documentation source](https://github.com/ros2/ros2_documentation/blob/jazzy/source/Tutorials/Intermediate/URDF/URDF-Main.rst)): "URDF (Unified Robot Description Format) is a file format for specifying the geometry and organization of robots in ROS", and the tutorial series from a visual model to physical and collision properties.
