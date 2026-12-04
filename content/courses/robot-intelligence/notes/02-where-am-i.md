---
updated: 2026-12-04
reviewed: 2026-12-04
---

## The idea in one sentence

**Localisation** is how a robot works out where it is on its map: it keeps a running guess from counting its own wheel turns, which slowly drifts, and keeps pulling that guess back into place by checking what its sensors see against the map.

## The plan

The last lesson built a map and quietly assumed the robot always knew where it stood. This note removes that assumption. A robot has two ways to know where it is, and each is weak alone:

1. **Counting wheel turns** (odometry): smooth and fast, but every small error adds to the last one.
2. **Recognising the surroundings**: a wall here, a cupboard there. This does not drift, but one view can match several places.

The note builds both, step by step, and then combines them the way most indoor robots do:

1. **Dead reckoning**: drive laps of a room by counting wheel turns, and watch the robot lose itself while it believes it is exactly back at the start.
2. **One landmark**: combine two uncertain guesses into one better one.
3. **A particle filter**: thousands of guesses at once, the method behind AMCL, the default localiser in the ROS 2 navigation stack. It can find the robot from nothing, most of the time.
4. **Tracking**: what changes when you tell the robot roughly where it starts.
5. **A symmetric room**: why a bare rectangle fools the filter.
6. **The kidnapped robot**: picked up and moved, and how a filter notices it is lost.

Every number below comes from running the code shown, top to bottom as one script (Python 3 with NumPy 2.5). The random seeds are fixed, so you get the same numbers.

## Two questions, not one

Frank Dellaert, Dieter Fox, Wolfram Burgard and Sebastian Thrun, who introduced the particle filter method this note builds, split localisation into two problems ([Dellaert et al., 1999](#sources)):

- **Global localisation** (the paper calls it global position estimation): "the ability to determine the robot's position in an a priori or previously learned map, given no other information than that the robot is somewhere on the map". The robot has just been switched on and has no idea where it is.
- **Local tracking** (often called **position tracking**): "Once a robot has been localized in the map, local tracking is the problem of keeping track of that position over time."

Tracking is the everyday job. Global localisation is the hard one, and as Step 3 shows, it needs far more effort.

A **pose** here means three numbers: **x** and **y** in metres on the map, and the **heading** θ (theta), the direction the robot faces. Heading matters as much as position: a robot that knows where it is standing but is wrong about which way it faces will set off in the wrong direction, and the error grows with every metre it drives.

## The set-up

There is no real robot, so the code pretends to be one, in the same 4 m × 3 m room as the last lesson: 5 cm squares (80 × 60 of them), walls around the edge, a chair (20 cm × 20 cm, seen from above) and a low cupboard. This time the robot **already has the map**: `world` is both the real room and the robot's map of it, which is the situation after mapping.

The pretend lidar is a little different from the last lesson's. It takes 36 readings, one every 10°, and beam 0 points the way the robot faces, so a reading only makes sense once you know the heading:

```python
import math
import numpy as np

RES = 0.05                     # 5 cm per cell
W, H = 80, 60                  # 80 x 60 cells = a 4 m x 3 m room
rng = np.random.default_rng(2)

def make_room(furniture=True):
    world = np.zeros((H, W), dtype=bool)          # world[row=y, col=x]; True = solid
    world[0, :] = world[-1, :] = True             # walls
    world[:, 0] = world[:, -1] = True
    if furniture:
        world[30:34, 20:24] = True                # the chair, 20 cm x 20 cm
        world[10:14, 55:65] = True                # the low cupboard, 50 cm x 20 cm
    return world

world = make_room()

def to_cell(x_m, y_m):
    return int(x_m / RES), int(y_m / RES)

def scan(world, x, y, th, n_beams=36, max_range=3.5, noise=0.01):
    """A pretend 2D lidar: n_beams readings spread around the robot, 1 cm noise.
    Beam 0 points where the robot faces (heading th)."""
    ranges = []
    for i in range(n_beams):
        a = th + 2 * math.pi * i / n_beams
        r = 0.0
        while r < max_range:
            r += RES / 4
            cx, cy = to_cell(x + r * math.cos(a), y + r * math.sin(a))
            if world[cy, cx]:
                break
        ranges.append(min(r + rng.normal(0, noise), max_range))
    return np.array(ranges)
```

## Step 1: counting wheel turns

The simplest way to know where you are is to start somewhere known and add up every move. This is **dead reckoning**, and when the moves come from the wheels it is called **wheel odometry**. A wheel **encoder** counts how far each wheel has turned; multiply by the wheel's radius and you get how far it rolled.

For a **differential-drive** robot (two driven wheels, steered by turning them at different speeds, see [differential drive](/atlas/concept/differential-drive)), two numbers per small step are enough:

- the robot moves forward by the **average** of the two wheel distances, d = (d_left + d_right) ÷ 2;
- it turns by the **difference** divided by the distance between the wheels (the **track**), Δθ = (d_right − d_left) ÷ track.

```python
R_ASSUMED = 0.033              # wheel radius the robot's software uses (m)
R_LEFT, R_RIGHT = 0.033, 0.0331   # the real wheels: the right one is 0.3% bigger
TRACK = 0.16                   # distance between the wheels (m)
SLIP = 0.02                    # random slip: 2% of each small move (an assumption)

def odometry_step(pose, dl, dr):
    """Dead reckoning for a differential-drive robot: wheel distances -> new pose."""
    x, y, th = pose
    d = (dl + dr) / 2
    dth = (dr - dl) / TRACK
    x += d * math.cos(th + dth / 2)
    y += d * math.sin(th + dth / 2)
    return (x, y, th + dth)
```

Real wheels are never exactly the size the software believes. Johann Borenstein and Liqiang Feng, who studied odometry errors in detail, separated them into **systematic** errors, such as unequal wheel diameters or an uncertain wheel spacing, which push the robot the same wrong way every time, and **non-systematic** ones, such as uneven floors and wheel slip, which are random ([Borenstein & Feng, 1996](#sources)). The code has one of each: the right wheel is 0.3% bigger than the software thinks (0.1 mm on a 33 mm radius, the kind of difference uneven tyre wear or a slightly different load can make), and every small move slips by a random 2% (an assumed figure for this example).

The robot drives laps of a 2.5 m × 1.5 m rectangle, 8 m a lap. It plans each lap by its own numbers, and its odometry is computed from what the encoders report, exactly as on a real robot:

```python
def drive(true_pose, odom_pose, rot_l, rot_r, steps):
    """Turn each wheel by rot (radians) in `steps` small pieces."""
    for _ in range(steps):
        al, ar = rot_l / steps, rot_r / steps            # what the encoders measure
        real_l = al * R_LEFT * (1 + rng.normal(0, SLIP))  # what the ground sees
        real_r = ar * R_RIGHT * (1 + rng.normal(0, SLIP))
        true_pose = odometry_step(true_pose, real_l, real_r)
        odom_pose = odometry_step(odom_pose, al * R_ASSUMED, ar * R_ASSUMED)
    return true_pose, odom_pose

def lap(true_pose, odom_pose):
    """A 2.5 m x 1.5 m rectangle, as planned with the assumed wheel size."""
    for side in (2.5, 1.5, 2.5, 1.5):
        rot = side / R_ASSUMED
        true_pose, odom_pose = drive(true_pose, odom_pose, rot, rot, 200)
        turn = (math.pi / 2) * (TRACK / 2) / R_ASSUMED  # wheel rotation for a 90-degree turn
        true_pose, odom_pose = drive(true_pose, odom_pose, -turn, turn, 50)
    return true_pose, odom_pose

start = (0.75, 0.75, 0.0)
true_pose, odom_pose = start, start
print("Step 1: dead reckoning around a 2.5 m x 1.5 m rectangle (8 m a lap)")
for n in range(1, 6):
    true_pose, odom_pose = lap(true_pose, odom_pose)
    if n in (1, 2, 3, 5):
        err = math.hypot(true_pose[0] - odom_pose[0], true_pose[1] - odom_pose[1])
        dth = math.degrees((true_pose[2] - odom_pose[2] + math.pi) % (2 * math.pi) - math.pi)
        print(f"  lap {n:2d}: thinks ({odom_pose[0]:.2f}, {odom_pose[1]:.2f}), "
              f"really ({true_pose[0]:.2f}, {true_pose[1]:.2f}): off by {err*100:5.1f} cm, "
              f"heading off by {dth:5.1f} deg")

print("  1 deg of heading error over 10 m:", f"{10 * math.sin(math.radians(1)) * 100:.1f} cm sideways")
```

```
Step 1: dead reckoning around a 2.5 m x 1.5 m rectangle (8 m a lap)
  lap  1: thinks (0.75, 0.75), really (0.86, 0.69): off by  12.7 cm, heading off by   6.2 deg
  lap  2: thinks (0.75, 0.75), really (1.06, 0.46): off by  42.9 cm, heading off by  17.0 deg
  lap  3: thinks (0.75, 0.75), really (1.41, 0.22): off by  84.8 cm, heading off by  31.1 deg
  lap  5: thinks (0.75, 0.75), really (1.92, 0.14): off by 131.5 cm, heading off by  53.7 deg
  1 deg of heading error over 10 m: 17.5 cm sideways
```

Three things to notice:

- **The robot is sure it is home.** After every lap its odometry says (0.75, 0.75), exactly the start. The encoders counted the turns they were told to make; they cannot see that one wheel is bigger. Odometry alone cannot detect its own systematic error.
- **The error keeps growing, lap after lap.** 12.7 cm after one lap, 42.9 cm after two, 84.8 cm after three, 131.5 cm after five. Nothing in odometry ever pulls it back. (In this pretend world nothing stops the robot at the walls; a real one would have run into one by lap 5.)
- **Heading is the killer.** On its own, without the random slip, the 0.1 mm bigger wheel turns the robot about 9° a lap, and a robot pointing the wrong way turns every metre it drives into sideways error. The last line shows the scale on a straight line: just 1° of heading error over 10 m puts the robot 17.5 cm off to the side.

That is why REP 105, the ROS convention for mobile-robot frames that ROS 2 and its navigation stack still follow, says the pose in the odometry frame "can drift over time, without any bounds", yet is still useful because it is "guaranteed to be continuous": it never jumps, so it is an "accurate, short-term local reference" ([REP 105](#sources)). Good for the next metre, useless for the next hour. See [odometry](/atlas/concept/odometry) and [dead reckoning](/atlas/concept/dead-reckoning).

## Step 2: one landmark fixes one guess

To stop the drift, the robot must look at something that does not move: a wall, a door frame, a marker on a post. Such a thing is a **landmark**. But a sensor reading is also uncertain, so the robot should not simply throw its odometry away and believe the landmark. It should combine both, trusting each according to how certain it is.

Take one direction only. Odometry says the robot is 2.10 m along the corridor, give or take 20 cm (that "give or take" is one standard deviation, σ). The lidar sees a door frame and says 2.00 m, give or take 5 cm. The best combined guess weights each by **1 ÷ σ²**:

```python
x_odo, s_odo = 2.10, 0.20     # odometry: 2.10 m, give or take 20 cm
x_lmk, s_lmk = 2.00, 0.05     # the door frame says: 2.00 m, give or take 5 cm
w_odo, w_lmk = 1 / s_odo**2, 1 / s_lmk**2
x_best = (w_odo * x_odo + w_lmk * x_lmk) / (w_odo + w_lmk)
s_best = math.sqrt(1 / (w_odo + w_lmk))
print(f"\nStep 2: combined estimate {x_best:.3f} m, give or take {s_best*100:.1f} cm "
      f"(weights {w_odo:.0f} and {w_lmk:.0f})")
```

```
Step 2: combined estimate 2.006 m, give or take 4.9 cm (weights 25 and 400)
```

The landmark is four times more precise, so it gets 16 times the weight (400 against 25), and the answer lands close to it, at 2.006 m. The combined guess is also **more certain than either one alone** (4.9 cm), because it combines two independent pieces of evidence. (The formula trusts both σ values completely: it grows more certain even when the two readings disagree badly, which is why a wrong σ is dangerous.) This one formula is the heart of the **Kalman filter** ([Kalman filter](/atlas/concept/kalman-filter)): predict with the motion, correct with the measurement, weight by certainty. Repeat that every time the robot moves and sees something, and the drift from Step 1 stays bounded.

There is a catch the formula hides: it assumes the robot knows **which** door frame it is looking at. A corridor of identical doors breaks that. Dellaert and his co-authors name the limit directly: "a Kalman filter cannot represent ambiguities and lacks the ability to globally (re-)localize the robot in the case of localization failures" ([Dellaert et al., 1999](#sources)). A Kalman filter holds one guess with a bell-shaped spread around it. When the evidence says "either here or over there", it cannot hold both. The next method can.

## Step 3: a particle filter

Instead of one guess, keep **thousands**. Each guess is a full pose (x, y, heading) called a **particle**. In the words of the paper that introduced the method, Monte Carlo Localisation (MCL), instead of describing the probability itself "we represent it by maintaining a set of samples that are randomly drawn from it" ([Dellaert et al., 1999](#sources)). Where the particles crowd together, the robot is probably there. Because particles can sit in several places at once, the filter can hold "here or over there" until the evidence decides.

Every update repeats three steps:

1. **Move** every particle by the odometry reading, adding a little random noise to each, because odometry is not exact. The cloud spreads out.
2. **Weigh** every particle: if the robot were really at this particle's pose, how well would the lidar scan fit the map? Good fits get high weights.
3. **Resample**: draw a new set of particles, copying the heavy ones and dropping the light ones. The cloud shrinks around the places that fit.

### Weighing: the likelihood field

To weigh a particle, imagine the robot standing at that particle's pose and drawing each lidar beam out from there. If the pose is right, the end of every beam should land on a wall. The **likelihood field** model scores each beam by how far its end point lands from the nearest wall on the map, using a bell curve: right on a wall scores high, 20 cm away noticeably lower, 40 cm away much lower. The distances to the nearest wall are worked out once, for every square, in advance:

```python
# ---------------- Step 3: a particle filter ----------------
def distance_field(world):
    """For every cell: distance (m) to the nearest solid cell."""
    occ = np.argwhere(world)                              # (row, col) of solid cells
    rows, cols = np.mgrid[0:H, 0:W]
    pts = np.stack([rows.ravel(), cols.ravel()], axis=1)
    d = np.full(len(pts), np.inf)
    for chunk in np.array_split(occ, 20):
        dd = np.sqrt(((pts[:, None, :] - chunk[None, :, :]) ** 2).sum(-1)).min(1)
        d = np.minimum(d, dd)
    return (d * RES).reshape(H, W)

SIGMA, Z_HIT, Z_RAND, MAX_R = 0.2, 0.5, 0.5, 3.5     # Nav2's default sigma_hit, z_hit, z_rand

def weigh(parts, ranges, dist, world):
    """Likelihood field: how well each particle's beam endpoints land on walls."""
    n = len(ranges)
    a = parts[:, 2:3] + 2 * np.pi * np.arange(n)[None, :] / n
    ok = ranges < MAX_R                                   # max-range readings say nothing here
    ex = parts[:, 0:1] + ranges[None, :] * np.cos(a)
    ey = parts[:, 1:2] + ranges[None, :] * np.sin(a)
    cx = np.clip((ex / RES).astype(int), 0, W - 1)
    cy = np.clip((ey / RES).astype(int), 0, H - 1)
    d = dist[cy, cx]
    outside = (ex < 0) | (ex >= W * RES) | (ey < 0) | (ey >= H * RES)
    d = np.where(outside, 1.0, d)
    pz = Z_HIT * np.exp(-d**2 / (2 * SIGMA**2)) + Z_RAND / MAX_R
    logw = np.where(ok[None, :], np.log(pz), 0.0).sum(1)
    pcx = np.clip((parts[:, 0] / RES).astype(int), 0, W - 1)
    pcy = np.clip((parts[:, 1] / RES).astype(int), 0, H - 1)
    logw[world[pcy, pcx]] = -np.inf                       # a robot cannot stand inside a wall
    fit = np.where(ok[None, :], pz, np.nan)
    return logw, np.nanmean(fit, axis=1)
```

Two details matter. The `Z_RAND` term adds a small constant to every beam's score, so one odd reading (a passing leg, a reflection) cannot by itself wipe out a particle that is otherwise right. And the numbers are not invented for this note: σ = 0.2 m, z_hit = 0.5 and z_rand = 0.5 are the defaults in the parameter file that ships with Nav2, the ROS 2 navigation stack ([Nav2 parameters](#sources)). Here the scores of all the beams are multiplied (added as logarithms, so the numbers do not become too small for the computer). AMCL's default `likelihood_field` model combines them differently: its source calls it "an ad-hoc weighting scheme" and adds up the cubes of the beam scores, which makes it less harsh on a few bad beams; its `likelihood_field_prob` variant multiplies, as here ([Nav2 AMCL source](#sources)).

### Moving and resampling

```python
def move(parts, d, dth):
    """Motion model: apply the odometry move to every particle, with noise."""
    n = len(parts)
    dd = d + rng.normal(0, 0.1 * abs(d) + 0.01, n)
    tt = dth + rng.normal(0, 0.1 * abs(dth) + 0.03, n)
    parts[:, 2] += tt / 2
    parts[:, 0] += dd * np.cos(parts[:, 2])
    parts[:, 1] += dd * np.sin(parts[:, 2])
    parts[:, 2] += tt / 2
    return parts

def resample(parts, logw):
    """Low-variance resampling: copy good particles, drop bad ones."""
    if not np.isfinite(logw.max()):                      # every particle impossible
        w = np.full(len(parts), 1 / len(parts))
    else:
        w = np.exp(logw - logw.max())
        w /= w.sum()
    n = len(parts)
    pos = (rng.random() + np.arange(n)) / n
    idx = np.minimum(np.searchsorted(np.cumsum(w), pos), n - 1)
    return parts[idx].copy()

def random_particles(world, n):
    free = np.argwhere(~world)
    pick = free[rng.integers(0, len(free), n)]
    x = (pick[:, 1] + rng.random(n)) * RES
    y = (pick[:, 0] + rng.random(n)) * RES
    return np.stack([x, y, rng.uniform(-np.pi, np.pi, n)], axis=1)

def estimate(parts):
    x, y = parts[:, 0].mean(), parts[:, 1].mean()
    th = math.atan2(np.sin(parts[:, 2]).mean(), np.cos(parts[:, 2]).mean())
    spread = math.sqrt(parts[:, 0].var() + parts[:, 1].var())
    return x, y, th, spread
```

The motion noise is the filter's honest admission that odometry is imperfect: each 30 cm move gets about 4 cm of random error, each 90° turn about 10°, and even a straight move a degree or two of heading. The resampler uses one random number and evenly spaced picks ("low-variance" resampling), which keeps good particles from being lost by bad luck. (AMCL draws each particle independently instead, because its adaptive particle count does not combine easily with this trick, as a comment in its source explains.) The `estimate` averages the particles; the **spread** says how scattered they are. A small spread means the filter is confident, which, as Step 4 shows, is not the same thing as being right.

### Finding the robot from nothing

The robot starts at (0.6, 0.5), facing along x, and follows a route of 17 updates: six 30 cm moves along the bottom of the room, a left turn, three moves up, another left turn and six moves back. The particles start spread evenly over every free square with random headings: the robot has no idea where it is.

```python
# the robot's route: (forward metres, turn radians) per update
ROUTE = [(0.3, 0.0)] * 6 + [(0.0, math.pi / 2)] + [(0.3, 0.0)] * 3 + \
        [(0.0, math.pi / 2)] + [(0.3, 0.0)] * 6

def true_move(pose, d, dth):
    x, y, th = pose
    th += dth / 2
    x += d * math.cos(th); y += d * math.sin(th)
    return (x, y, th + dth / 2)

def run_filter(world, true_pose, parts, route, recover=False, report=(), label="",
               alpha_slow=0.001, alpha_fast=0.1, avg=None):
    dist = distance_field(world)
    avg = {} if avg is None else avg                      # the slow and fast averages, kept between calls
    w_slow, w_fast = avg.get("slow"), avg.get("fast")
    for k, (d, dth) in enumerate(route, 1):
        true_pose = true_move(true_pose, d, dth)
        parts = move(parts, d, dth)
        ranges = scan(world, *true_pose)
        logw, fit = weigh(parts, ranges, dist, world)
        injected = 0
        if recover:
            w_avg = float(np.nanmean(np.where(np.isfinite(logw), fit, 0.0)))
            w_slow = w_avg if w_slow is None else w_slow + alpha_slow * (w_avg - w_slow)
            w_fast = w_avg if w_fast is None else w_fast + alpha_fast * (w_avg - w_fast)
        parts = resample(parts, logw)
        if recover:
            p_random = max(0.0, 1 - w_fast / w_slow)
            mask = rng.random(len(parts)) < p_random
            injected = int(mask.sum())
            if injected:
                parts[mask] = random_particles(world, injected)
                w_slow = w_fast = None                    # AMCL resets both averages after injecting
            avg["slow"], avg["fast"] = w_slow, w_fast
        if k in report:
            x, y, th, spread = estimate(parts)
            err = math.hypot(x - true_pose[0], y - true_pose[1])
            extra = f", random particles added: {injected}" if recover else ""
            print(f"  {label}update {k:2d}: error {err*100:6.1f} cm, spread {spread*100:6.1f} cm{extra}")
    return true_pose, parts

def trial(world, n, seed, report=()):
    """Global localisation from nothing: n particles spread over the whole room."""
    global rng
    rng = np.random.default_rng(seed)
    parts = random_particles(world, n)
    tp, parts = run_filter(world, (0.6, 0.5, 0.0), parts, ROUTE, report=report)
    x, y, th, spread = estimate(parts)
    mirror = (W * RES - tp[0], H * RES - tp[1])
    if math.hypot(x - tp[0], y - tp[1]) < 0.2:
        return "right"
    if math.hypot(x - mirror[0], y - mirror[1]) < 0.2:
        return "mirror"
    return "elsewhere"
```

(The `recover` part of `run_filter` is switched off until Step 6.) First, how many particles does global localisation need? A particle is only useful at the start if it is roughly right: say within 20 cm and 10° of the truth. The code counts how many of the initial particles should land that close, then runs the filter:

```python
print("\nStep 3: global localisation, robot starts at (0.6, 0.5) facing +x")
free_area = (~world).sum() * RES * RES
for n in (2000, 20000):
    near = n * (math.pi * 0.2**2 / free_area) * (20 / 360)
    print(f"  {n:6d} particles: expected within 20 cm and 10 deg of the truth at the start: {near:.1f}")
print("  one run with 20,000 particles:")
trial(world, 20000, seed=7, report=(1, 2, 3, 4, 6, 10, 16))
for n in (2000, 20000):
    res = [trial(world, n, seed) for seed in range(20)]
    print(f"  {n:6d} particles, 20 runs: right {res.count('right')}, mirror {res.count('mirror')}, "
          f"elsewhere {res.count('elsewhere')}")
```

```
Step 3: global localisation, robot starts at (0.6, 0.5) facing +x
    2000 particles: expected within 20 cm and 10 deg of the truth at the start: 1.3
   20000 particles: expected within 20 cm and 10 deg of the truth at the start: 12.5
  one run with 20,000 particles:
  update  1: error   39.5 cm, spread   87.3 cm
  update  2: error    5.6 cm, spread    8.7 cm
  update  3: error    1.5 cm, spread    2.0 cm
  update  4: error    1.1 cm, spread    1.8 cm
  update  6: error    0.9 cm, spread    2.3 cm
  update 10: error    0.2 cm, spread    2.3 cm
  update 16: error    0.4 cm, spread    2.1 cm
    2000 particles, 20 runs: right 14, mirror 4, elsewhere 2
   20000 particles, 20 runs: right 18, mirror 2, elsewhere 0
```

The single run is the textbook picture: the cloud covers the room (87 cm spread), collapses in two updates, and from the third update on the estimate is within 2 cm of the truth.

The 20 runs are the honest picture. With 2,000 particles, only about **one** starts close to the truth, so the filter is betting on a lucky draw: it found the right place in 14 of 20 runs. In 4 runs it settled confidently on the **mirror** pose, the spot you get by turning the room through 180°, and in 2 somewhere else. Ten times the particles gives about 12 good starters and 18 of 20 right. The two mirror results are a clue for Step 5: this room is almost symmetric, and only the chair and cupboard tell the two halves apart.

This is why real localisers adapt the number of particles. Nav2's default localiser, **AMCL** (Adaptive Monte Carlo Localisation), uses a method by Dieter Fox called **KLD-sampling** ([Fox, 2001 and 2003](#sources)): many particles while the cloud is spread out, few once it has collapsed. Its source code says the sample-count formula "is taken directly from Fox et al.", and Nav2's default parameter file bounds the count between `min_particles: 500` and `max_particles: 2000` ([Nav2 AMCL source, Nav2 parameters](#sources)). For a large building, 2,000 particles is far too few for a reliable start from nothing, which is why the usual practice is Step 4.

## Step 4: tell it roughly where it starts

In practice AMCL is rarely asked to search a whole building. A person gives it a rough starting pose: in the ROS 2 visualiser RViz, the "2D Pose Estimate" tool, which publishes to the `initialpose` topic that AMCL listens to. AMCL can also take a starting pose from its `set_initial_pose` and `initial_pose` parameters, or through a `set_initial_pose` service ([Nav2 AMCL source](#sources)). Then the filter only has to **track**, and a few hundred particles are plenty.

Here the rough guess is 36 cm and 20° off, and 500 particles are scattered around it with about half a metre and 30° of spread:

```python
print("\nStep 4: tracking from a rough starting guess (the RViz '2D Pose Estimate')")
rng = np.random.default_rng(3)
guess = np.array([0.6 + 0.3, 0.5 + 0.2, math.radians(20)])   # 36 cm and 20 deg off
parts = np.column_stack([rng.normal(guess[0], 0.5, 500), rng.normal(guess[1], 0.5, 500),
                         rng.normal(guess[2], 0.5, 500)])
run_filter(world, (0.6, 0.5, 0.0), parts, ROUTE, report=(1, 2, 3, 6, 16))
```

```
Step 4: tracking from a rough starting guess (the RViz '2D Pose Estimate')
  update  1: error    9.3 cm, spread    1.3 cm
  update  2: error    3.1 cm, spread    3.1 cm
  update  3: error    2.2 cm, spread    2.0 cm
  update  6: error    1.2 cm, spread    1.8 cm
  update 16: error    1.0 cm, spread    2.3 cm
```

A quarter of the particles of the smaller global run, and the error is down to about 2 cm by the third update and stays there.

Look at update 1, though: the error is 9.3 cm but the spread is only 1.3 cm. After its first resample the filter is **more confident than it has any right to be**: it kept only the few particles that fitted best, and they all happened to sit close together. Here the next scans pull it back. If the motion noise were set too small, it might not recover: the cloud would stay tight around a wrong pose with no spare particles near the truth. This is called **particle deprivation**, and it is why the motion model's noise should be honest rather than flattering. In Nav2 the noise levels are the `alpha` parameters, all 0.2 by default; the differential-drive model uses `alpha1` to `alpha4` ([Nav2 parameters](#sources)).

## Step 5: an empty rectangle

Now remove the chair and the cupboard and run global localisation 20 times again, with the larger 20,000 particles:

```python
print("\nStep 5: an empty rectangular room, 20,000 particles, 20 runs")
empty = make_room(furniture=False)
res = [trial(empty, 20000, seed) for seed in range(20)]
print(f"  right {res.count('right')}, mirror {res.count('mirror')}, elsewhere {res.count('elsewhere')}")
```

```
Step 5: an empty rectangular room, 20,000 particles, 20 runs
  right 8, mirror 11, elsewhere 1
```

No amount of particles helps. A bare rectangle looks **exactly** the same from a pose and from its mirror pose turned through 180°, so every scan fits both equally well. The filter ends up at one of them more or less at random: right 8 times, mirror 11 times. Put back a 20 cm chair and a cupboard, and the score in Step 3 was 18 right, 2 mirror.

The lesson for real robots: **localisation needs the world to be different in different places.** Long identical corridors, rows of identical shelves in a warehouse and large empty halls are the hard cases. Engineers respond by adding features that break the symmetry (reflective markers, printed tags on posts), by fusing other sensors, or by keeping good odometry so that the filter never has to choose between two far-apart places in the first place.

## Step 6: the kidnapped robot

A particle filter that is sure where it is has thrown away almost every particle elsewhere. So what happens if someone picks the robot up and puts it down across the room? This is called the **kidnapped robot problem**, and it also covers a robot that is switched off, moved and switched on again, or one whose wheels slipped badly on a wet floor.

The code first lets the filter lock on (starting near the truth and driving the Step 3 route), then "kidnaps" the robot about 3 m away to (3.4, 2.4), still facing along −x, and drives a new route. Without help, nothing brings the particles back.

The fix used by AMCL watches how well the particles fit the scans, with two running averages of the fit: a **slow** one that changes very little and a **fast** one that follows the last few scans. If the fast average falls below the slow one, the scans have suddenly started fitting worse than usual, so the robot is probably lost, and the filter replaces a share of its particles, 1 − fast ÷ slow, with random ones spread over the map. After adding random particles it resets both averages, so it does not keep pouring in randomness. That is the `recover` code above. In AMCL's particle filter code the same logic carries a comment pointing to the textbook *Probabilistic Robotics* (the "augmented" MCL in [Thrun, Burgard & Fox, 2005](#sources)), and the two averaging rates are the `recovery_alpha_slow` and `recovery_alpha_fast` parameters. This note uses 0.001 and 0.1: the slow average must move much more slowly than the fast one.

```python
print("\nStep 6: kidnapped. The filter is sure; then the robot is carried to (3.4, 2.4)")
SHORT = [(0.3, 0.0)] * 6 + [(0.0, math.pi / 2)] + [(0.3, 0.0)] * 3 + \
        [(0.0, math.pi / 2)] + [(0.3, 0.0)] * 5

def kidnap(seed, recover, report=()):
    global rng
    rng = np.random.default_rng(seed)
    parts = np.column_stack([rng.normal(0.6, 0.1, 2000), rng.normal(0.5, 0.1, 2000),
                             rng.normal(0.0, 0.1, 2000)])
    avg = {}                                              # the averages carry on across the kidnap
    tp, parts = run_filter(world, (0.6, 0.5, 0.0), parts, ROUTE, recover=recover, avg=avg)
    tp = (3.4, 2.4, math.pi)                              # picked up and put down elsewhere
    tp, parts = run_filter(world, tp, parts, SHORT, recover=recover, report=report, avg=avg)
    x, y, th, spread = estimate(parts)
    return math.hypot(x - tp[0], y - tp[1]) < 0.2

print("  one run without recovery:")
kidnap(1, False, report=(1, 5, 10, 15))
print("  one run with recovery:")
kidnap(1, True, report=(1, 2, 3, 4, 5, 6, 8, 10, 15))
for recover in (False, True):
    ok = sum(kidnap(seed, recover) for seed in range(10))
    print(f"  10 runs {'with' if recover else 'without'} recovery: found again by update 15 in {ok}")
```

```
Step 6: kidnapped. The filter is sure; then the robot is carried to (3.4, 2.4)
  one run without recovery:
  update  1: error  296.6 cm, spread    4.8 cm
  update  5: error  289.3 cm, spread   10.2 cm
  update 10: error  288.1 cm, spread   23.2 cm
  update 15: error  223.5 cm, spread    6.1 cm
  one run with recovery:
  update  1: error  296.2 cm, spread    4.8 cm, random particles added: 0
  update  2: error  289.4 cm, spread    3.8 cm, random particles added: 0
  update  3: error  289.6 cm, spread    5.9 cm, random particles added: 0
  update  4: error  267.0 cm, spread   84.2 cm, random particles added: 194
  update  5: error   31.6 cm, spread   26.8 cm, random particles added: 0
  update  6: error   21.0 cm, spread    5.5 cm, random particles added: 0
  update  8: error    4.7 cm, spread    4.7 cm, random particles added: 0
  update 10: error    0.3 cm, spread    1.8 cm, random particles added: 0
  update 15: error    0.4 cm, spread    2.0 cm, random particles added: 0
  10 runs without recovery: found again by update 15 in 0
  10 runs with recovery: found again by update 15 in 4
```

Without recovery, the filter stays 2.2 to 3 m wrong for all 15 updates, with a spread that never exceeds 25 cm: lost and confident.

With recovery, nothing happens for three updates, and the reason is worth knowing. The slow average still sits at the level of the very first scan of the route, a fairly poor fit of about 0.42, because at a rate of 0.001 it has barely moved. While the filter was locked on, the fast average climbed to about 0.54. After the kidnap the fit collapses, but the fast average has to fall all the way below 0.42 before the filter decides it is lost. At update 4 it does, 194 random particles go in, the cloud spreads over the room (84 cm), and by update 8 the filter has found the robot again to within 5 cm.

But only **4 of 10** runs recovered within 15 updates. With 2,000 particles and a few hundred random ones per update, the filter depends on luck again, exactly as in Step 3. One more detail matters in practice: in Nav2's default parameter file both recovery rates are set to **0.0**, and with both at 0.0 the two averages stay equal, so no random particles are ever added: recovery is switched off unless you turn it on ([Nav2 parameters, AMCL source](#sources)). The practical fix when a robot is lost is often to give it a fresh starting pose, or to call AMCL's `reinitialize_global_localization` service, which scatters the particles over the whole map and starts the search again. One more real-world source of kidnapping: AMCL regularly writes its last pose to a file (every 2 s with the default `save_pose_rate` of 0.5 per second) and, with `initialize_at_saved_pose` turned on, starts from that pose next time. A robot that was carried somewhere while switched off then starts from a pose that is no longer true.

## How ROS 2 puts it together: map, odom, base_link

Real robots use both kinds of position at once, and the ROS frame convention REP 105, gives each a name ([REP 105](#sources)):

- **`base_link`** is attached to the robot itself. (Nav2's default configuration uses `base_footprint`, the point on the floor under the robot, for the same job.)
- **`odom`**: the robot's pose in this frame is where odometry says it is. It is smooth, with no jumps, but it drifts: Step 1.
- **`map`**: the robot's pose in this frame is where localisation says it is. It "should not significantly drift over time", but it "can change in discrete jumps at any time" when new sensor information arrives: Steps 3 to 6.

REP 105 also fixes the order: "The `map` frame is the parent of `odom`, and `odom` is the parent of `base_link`." So AMCL does not publish the robot's pose directly as a frame. It publishes the **correction** between `map` and `odom`, the accumulated drift. The driver keeps publishing smooth odometry and AMCL keeps nudging the map-to-odom correction. Each program then reads the part of the chain it needs: one that needs smooth motion, such as the controller following a path over the next second, uses odom to base_link; one that needs to be right on the map, such as the route planner, uses map to base_link, which stays right over an hour but jumps slightly at each correction. REP 105 says the same: the map frame's jumps make it "a poor reference frame for local sensing and acting". (See [ROS 2 TF](/atlas/concept/ros2-tf) for how the chain of frames is stored.)

A few more details from Nav2's AMCL source ([Nav2 AMCL source](#sources)):

- It publishes its pose estimate, with its uncertainty, on `amcl_pose`, and the particles themselves on `particle_cloud`, which is how RViz can draw the cloud as arrows.
- It does not update on every scan. It waits until odometry says the robot has moved more than `update_min_d` (0.25 m by default) along x or y, or turned more than `update_min_a` (0.2 rad, about 11.5°). The benefit, in our explanation rather than the source's: it saves computing power, and a parked robot does not keep re-weighing the same view. (The 30 cm moves in this note were chosen to match.)
- By default it uses at most `max_beams: 60` of the lidar's readings per scan, the `likelihood_field` sensor model (the same idea as this note, with the different way of combining beams described in Step 3) and a differential-drive motion model ([Nav2 parameters](#sources)).

Other sources of position fit into the same picture. Outdoors, satellite positioning (GPS and similar systems) gives a position that does not drift but is noisy, typically metres rather than centimetres without correction services, and its signals are blocked or bounced by buildings, which is one reason indoor robots rely on maps and lidar. An **IMU** (accelerometer and gyroscope, see [IMU](/atlas/concept/imu)) measures turning very well over short times and is often fused with wheel odometry, which is the job of [sensor fusion](/atlas/concept/sensor-fusion) and the [extended Kalman filter](/atlas/concept/extended-kalman-filter). Cameras can provide [visual odometry](/atlas/concept/visual-odometry).

## When it goes wrong

- **Wrong starting pose.** A common failure in practice. If the "2D Pose Estimate" arrow is placed facing the wrong way, the filter may track a wrong pose confidently for a while. Watch the particle cloud in RViz after setting it.
- **Symmetric or featureless places.** Step 5: long corridors, rows of shelving, empty halls. Add features, keep odometry good, or use other sensors.
- **The map no longer matches the world.** Moved furniture, pallets, parked cars, crowds. A few changes are tolerated (that is what `Z_RAND` is for), but a heavily changed area makes every particle fit badly. Live obstacle layers on top of the saved map, as the last lesson described, keep the robot from hitting new things, but they do not help localisation: AMCL compares scans with the saved map. Localisation needs an updated map, or enough features that have not moved.
- **Glass and mirrors.** A lidar often sees through glass and is misled by mirrors, so the scan contradicts the map exactly where the map is least reliable.
- **Too few particles, too little noise.** Steps 3 and 4: the filter gets confident too early and has nothing left near the truth when it needs it.
- **Bad odometry.** Wrong wheel size or track in the robot's configuration makes every prediction wrong in the same way, so the filter is always correcting. Measure and calibrate them; Borenstein and Feng's UMBmark test (driving squares clockwise and anticlockwise and measuring where the robot ends up) was designed for exactly this ([Borenstein & Feng, 1996](#sources)).

## Going further

- **Kalman filters for tracking.** When the start is known and the world has distinct landmarks, an extended Kalman filter is lighter than a particle filter. Many robots use one for odometry fusion and a particle filter for map localisation.
- **Localisation and mapping together.** The last lesson assumed the pose was known; this one assumes the map is known. Doing both at once is [SLAM](/atlas/concept/slam), and recognising a place seen before is [loop closure](/atlas/concept/loop-closure).
- **Better sensor models.** The likelihood field ignores what lies between the robot and the beam end. A "beam model" traces each ray and handles readings that stop short (a person in the way). Nav2 offers the beam model and two likelihood-field variants; the `likelihood_field_prob` variant can also skip beams that most particles disagree with (`do_beamskip`, off by default, and only once the filter has converged).

## Try it

- **Run the script** and change `R_RIGHT` back to `R_ASSUMED` in Step 1. How far off is the robot after five laps when only the random slip is left?
- **Change the landmark** in Step 2 to give or take 20 cm. Where does the combined estimate land now, and how certain is it?
- **Make the furniture symmetric**: in `make_room`, delete the cupboard line and move the chair to the exact centre of the room (`world[28:32, 38:42] = True`). Rerun the 20 global runs of Step 3. Why does the score look like Step 5's?
- **Shrink the motion noise** in `move` from `0.1 * abs(d) + 0.01` to `0.01 * abs(d) + 0.001` and rerun Step 4. Does the filter still settle on the right pose?
- **Change `alpha_fast`** in `run_filter` to 0.5 and rerun Step 6. Does recovery start sooner, and does it ever add random particles when the robot was not kidnapped?
- **Explore it live:** the [mapping demo](/visualizer/slam) builds the kind of map this lesson localises on, and the [sensor fusion demo](/visualizer/fusion) shows two uncertain readings being combined.
- **Read more in the Atlas:** [localisation](/atlas/concept/localisation), [Monte Carlo localisation](/atlas/concept/monte-carlo-localization), [particle filter](/atlas/concept/particle-filter), [AMCL](/atlas/concept/amcl) and [odometry](/atlas/concept/odometry).

## What's next

The robot now has a map and knows where it is on it. In [Planning a route](/courses/robot-intelligence/03-planning-a-route) it uses both to find a way from where it is to where it wants to be.

## Sources

1. F. Dellaert, D. Fox, W. Burgard and S. Thrun, "Monte Carlo Localization for Mobile Robots", IEEE International Conference on Robotics and Automation (ICRA), 1999 ([PDF](https://www.ri.cmu.edu/pub_files/pub1/dellaert_frank_1999_2/dellaert_frank_1999_2.pdf)) (global position estimation and local tracking defined; the density represented "by maintaining a set of samples that are randomly drawn from it"; "a Kalman filter cannot represent ambiguities and lacks the ability to globally (re-)localize the robot").
2. D. Fox, "KLD-Sampling: Adaptive Particle Filters", *Advances in Neural Information Processing Systems* 14 (NIPS 2001), and "Adapting the Sample Size in Particle Filters Through KLD-Sampling", *The International Journal of Robotics Research* 22(12), 2003 (the adaptive particle count used by AMCL).
3. S. Thrun, W. Burgard and D. Fox, *Probabilistic Robotics*, MIT Press, 2005 (Monte Carlo localisation, the kidnapped robot problem, and augmented MCL with slow and fast averages of the measurement likelihood).
4. J. Borenstein and L. Feng, "Measurement and Correction of Systematic Odometry Errors in Mobile Robots", *IEEE Transactions on Robotics and Automation* 12(6), 1996 (systematic versus non-systematic odometry errors; the UMBmark calibration test).
5. ROS, [REP 105: Coordinate Frames for Mobile Platforms](https://www.ros.org/reps/rep-0105.html) ([source](https://github.com/ros-infrastructure/rep/blob/master/rep-0105.rst)) (`base_link`, `odom` and `map`; odometry drifts "without any bounds" but is "guaranteed to be continuous"; the map pose can "change in discrete jumps" and is "a poor reference frame for local sensing and acting"; `map` is the parent of `odom`, `odom` the parent of `base_link`).
6. Nav2, [`nav2_amcl/src/amcl_node.cpp`](https://github.com/ros-navigation/navigation2/blob/main/nav2_amcl/src/amcl_node.cpp) (`initialpose`, `amcl_pose` and `particle_cloud` topics; `reinitialize_global_localization` service; `set_initial_pose` and `initial_pose` parameters and `set_initial_pose` service; pose saved to a file at `save_pose_rate` and reloaded with `initialize_at_saved_pose`; `beam`, `likelihood_field` and `likelihood_field_prob` laser models; updates only after `update_min_d` 0.25 m or `update_min_a` 0.2 rad of motion), [`nav2_amcl/src/pf/pf.c`](https://github.com/ros-navigation/navigation2/blob/main/nav2_amcl/src/pf/pf.c) (KLD sample-count limit "taken directly from Fox et al."; random particles added with probability 1 − w_fast ÷ w_slow, citing *Probabilistic Robotics*, and both averages reset afterwards; independent draws rather than low-variance resampling) and [`likelihood_field_model.cpp`](https://github.com/ros-navigation/navigation2/blob/main/nav2_amcl/src/sensors/laser/likelihood_field_model.cpp) (beam scores combined by "an ad-hoc weighting scheme", a sum of cubes).
7. Nav2, [`nav2_bringup/params/nav2_params.yaml`](https://github.com/ros-navigation/navigation2/blob/main/nav2_bringup/params/nav2_params.yaml) (AMCL defaults: `alpha1`–`alpha5` 0.2, `laser_model_type: likelihood_field`, `sigma_hit` 0.2, `z_hit` 0.5, `z_rand` 0.5, `max_beams` 60, `min_particles` 500, `max_particles` 2000, `recovery_alpha_slow` and `recovery_alpha_fast` 0.0, `update_min_d` 0.25, `update_min_a` 0.2, `do_beamskip: false`, `base_frame_id: base_footprint`).
