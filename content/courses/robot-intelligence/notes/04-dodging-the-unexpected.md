---
updated: 2026-12-04
reviewed: 2026-12-04
---

## The idea in one sentence

**Dodging the unexpected** means a robot keeps following its planned route while it watches, many times a second, for things the plan did not know about, and changes its speed and steering in time: it slows or stops for what is in the way, steers round what it can, and goes back to the route, or asks for a new one, once it is past.

## The plan

The last lesson planned a route on the map. A map is a picture of the past: it shows the walls and the furniture, not the person about to step out of a door or the box somebody left on the floor this morning. This note builds the part of a robot that deals with them, step by step, and finds the weak spot of each idea before moving to the next:

1. **Follow the route and nothing else**, to see what happens.
2. **Stopping distance**: why speed matters more than anything else.
3. **A stop zone**: stop when anything is right in front.
4. **Keep time in hand**: slow down so a collision is always at least 1.2 seconds away.
5. **Try many moves, keep the best**: the dynamic window approach, the classic way a robot steers round things.
6. **Predict**: assume a walking person keeps walking.
7. **Back to the plan, or a new plan**: replanning round the box.
8. **Slow down where surprises happen**: a speed limit by the door.

Then the note shows how Nav2, the standard navigation stack for ROS 2 mobile robots, splits this work between its parts.

Every number below comes from running the code shown, top to bottom as one script (Python 3 with NumPy 2.5). Nothing in it is random, so you get the same numbers.

## The set-up

The room is the 4 m × 3 m room from the earlier lessons, with its walls, the chair and the low cupboard (without the partition from lesson 3). The robot is round, 44 cm across, like the robot in the last lesson. It starts at (0.4 m, 2.2 m) on the left and has to get to (3.6 m, 2.2 m) on the right. The planner has already done its job: the route is a straight line between the two, 3.20 m long, clear of everything on the map.

Two surprises are not on the map:

- **A box**, 30 cm square, left on the floor in the middle of the route at x = 1.85 to 2.15 m.
- **A person** who steps through a door in the top wall at x = 2.2 m and walks straight down the room at 1.2 m/s (4.3 km/h), right across the route. Until then they stand in the doorway. We will try two timings: an **early** person who sets off at 2.2 s, and a **later** one who sets off at 2.8 s, 0.6 s later.

The robot's limits are ordinary for a small indoor robot: a top speed of 0.5 m/s, turning at up to 1.9 rad/s, and it can speed up or brake at 1.0 m/s². (Nav2's example settings use the same top speed and turn rate, and allow harder braking, 3.0 m/s², so ours is the more cautious robot.) Its brain runs **20 times a second**, the rate Nav2's controller uses in its example settings ([Nav2 parameters](#sources)). The motors cannot change speed instantly: each tick, the speed can change by at most 5 cm/s.

The robot's sensors see the world as points, like a laser scanner does: the walls, the furniture, the box and the person are all outlines of points 5 cm apart.

```python
import heapq
import math

import numpy as np

DT = 0.05                      # control loop: 20 times a second
RADIUS = 0.22                  # robot radius, m
V_MAX, W_MAX = 0.5, 1.9        # top speed m/s, top turn rate rad/s
ACC, DEC = 1.0, 1.0            # our robot's accel / brake, m/s^2
W_ACC = 3.5                    # turn-rate change, rad/s^2

# ---- the room: walls, chair, cupboard as sensed points every 5 cm ----
def outline(x0, y0, x1, y1, step=0.05):
    xs = np.arange(x0, x1 + 1e-9, step)
    ys = np.arange(y0, y1 + 1e-9, step)
    pts = [(x, y0) for x in xs] + [(x, y1) for x in xs]
    pts += [(x0, y) for y in ys] + [(x1, y) for y in ys]
    return np.array(pts)

WALLS = outline(0.0, 0.0, 4.0, 3.0)
CHAIR = outline(1.0, 1.5, 1.2, 1.7)
CUPBOARD = outline(2.75, 0.5, 3.25, 0.7)
ROOM = np.vstack([WALLS, CHAIR, CUPBOARD])
BOX = outline(1.85, 2.05, 2.15, 2.35)      # a 30 cm box nobody put on the map

START = np.array([0.4, 2.2, 0.0])          # x, y, heading
GOAL = np.array([3.6, 2.2])
PATH = np.stack([np.linspace(0.4, 3.6, 65), np.full(65, 2.2)], axis=1)   # the planned route

PERSON_R = 0.20                            # a person, seen from above, as a 40 cm circle

PERSON_V = np.array([0.0, -1.2])          # walking straight down the room at 1.2 m/s

def person_at(t, start_t):
    """Steps through a door in the top wall at (2.2, 3.2) at start_t and walks across the route."""
    return np.array([2.2, 3.2]) + PERSON_V * max(0.0, t - start_t)

# ---- helpers ----
def clearance(xy, points, person=None):
    """Gap between the robot's edge and the nearest thing (negative = overlap)."""
    d = np.min(np.hypot(points[:, 0] - xy[0], points[:, 1] - xy[1])) - RADIUS
    if person is not None:
        d = min(d, math.dist(xy, person) - PERSON_R - RADIUS)
    return d

def limit(v, w, v_cmd, w_cmd):
    """The motors cannot jump: each tick, speed changes by at most 5 cm/s, turn rate by 0.175 rad/s."""
    dv = np.clip(v_cmd - v, -DEC * DT, ACC * DT)
    dw = np.clip(w_cmd - w, -W_ACC * DT, W_ACC * DT)
    return float(np.clip(v + dv, 0.0, V_MAX)), float(np.clip(w + dw, -W_MAX, W_MAX))

def step(pose, v, w, dt=DT):
    x, y, th = pose
    return np.array([x + v * math.cos(th) * dt, y + v * math.sin(th) * dt, th + w * dt])

def follow(pose, lookahead=0.5):
    """Steer at a point 0.5 m further along the route (pure pursuit)."""
    d = np.hypot(PATH[:, 0] - pose[0], PATH[:, 1] - pose[1])
    i = int(np.argmin(d))
    ahead = np.cumsum(np.r_[0, np.hypot(*np.diff(PATH[i:], axis=0).T)])
    j = i + int(np.searchsorted(ahead, lookahead))
    tx, ty = PATH[min(j, len(PATH) - 1)]
    alpha = math.atan2(ty - pose[1], tx - pose[0]) - pose[2]
    alpha = math.atan2(math.sin(alpha), math.cos(alpha))
    w = 2 * V_MAX * math.sin(alpha) / lookahead   # turn rate for the circle at full speed
    return V_MAX, float(np.clip(w, -W_MAX, W_MAX))

def ring(c, r=PERSON_R, n=24):
    a = np.linspace(0, 2 * math.pi, n, endpoint=False)
    return np.stack([c[0] + r * np.cos(a), c[1] + r * np.sin(a)], axis=1)
```

`follow` is a **pure pursuit** steering rule ([Coulter, 1992](#sources)): pick the point on the route half a metre ahead, and turn along the circle that passes through it. It is how many robots follow a path. It knows about the route and nothing else, and that is the point of Step 1.

## Step 1: follow the route and nothing else

`run` drives the robot until it reaches the goal (within 25 cm, the goal tolerance Nav2 uses in its example settings), touches anything (`HIT`), or makes less than 50 cm of progress in 10 seconds (`STUCK`, more on that below). It reports how close the robot came to the person or the box.

```python
def run(brain, with_box=False, person=None, t_max=40.0):
    pose, v, w, t = START.copy(), 0.0, 0.0, 0.0
    world = np.vstack([ROOM, BOX]) if with_box else ROOM
    min_gap, min_new, log = 9.0, 9.0, []
    last_moved_pose, last_moved_t = pose[:2].copy(), 0.0
    while t < t_max:
        p_now = person_at(t, person) if person is not None else None
        seen = np.vstack([world, ring(p_now)]) if p_now is not None else world
        v_cmd, w_cmd = brain(pose, v, w, seen, p_now)
        v, w = limit(v, w, v_cmd, w_cmd)
        pose = step(pose, v, w)
        t = round(t + DT, 10)
        p_now = person_at(t, person) if person is not None else None
        gap = clearance(pose[:2], world, p_now)
        min_gap = min(min_gap, gap)
        if p_now is not None:
            min_new = min(min_new, math.dist(pose[:2], p_now) - PERSON_R - RADIUS)
        if with_box:
            min_new = min(min_new, clearance(pose[:2], BOX))
        log.append((t, *pose, v, gap))
        if gap < 0:
            return dict(result="HIT", t=t, pose=pose, min_gap=min_gap, min_new=min_new, log=log)
        if math.dist(pose[:2], GOAL) < 0.25:
            return dict(result="goal", t=t, pose=pose, min_gap=min_gap, min_new=min_new, log=log)
        if math.dist(pose[:2], last_moved_pose) > 0.5:
            last_moved_pose, last_moved_t = pose[:2].copy(), t
        elif t - last_moved_t > 10.0:
            return dict(result="STUCK", t=t, pose=pose, min_gap=min_gap, min_new=min_new, log=log)
    return dict(result="timeout", t=t, pose=pose, min_gap=min_gap, min_new=min_new, log=log)

def report(name, r):
    x, y = r["pose"][:2]
    line = f"  {name:<30} {r['result']:<5} at {r['t']:5.2f} s, robot at ({x:.2f}, {y:.2f})"
    if r.get("min_new", 9.0) < 9.0:
        line += f", closest to the person/box {max(r['min_new'], 0) * 100:4.1f} cm"
    print(line)

def blind(pose, v, w, seen, person):
    return follow(pose)

print("Step 1: follow the route and nothing else")
report("empty room", run(blind))
report("a person crosses, early", run(blind, person=2.2))
report("a person crosses, 0.6 s later", run(blind, person=2.8))
report("a box on the route", run(blind, with_box=True))
```

```
Step 1: follow the route and nothing else
  empty room                     goal  at  6.15 s, robot at (3.36, 2.20)
  a person crosses, early        HIT   at  3.00 s, robot at (1.79, 2.20), closest to the person/box  0.0 cm
  a person crosses, 0.6 s later  HIT   at  3.35 s, robot at (1.96, 2.20), closest to the person/box  0.0 cm
  a box on the route             HIT   at  2.70 s, robot at (1.64, 2.20), closest to the person/box  0.0 cm
```

In an empty room, the route works: 6.15 s to the goal. With either surprise, the robot drives straight into it at full speed, because nothing in `follow` looks at the sensors. The quiz with the video has the obvious answer: when a person steps into the robot's path, it should slow or stop and avoid them. The rest of this note is about how.

## Step 2: how far does a robot need to stop?

Before a robot can react, two things eat distance:

- **Reacting.** The sensor has to see the thing, the software has to decide, and the command has to reach the motors. During that time the robot carries on at full speed. We assume 0.1 s here.
- **Braking.** At a steady braking rate *a*, a robot moving at speed *v* needs *v*² / (2*a*) to stop. This is the same formula as for a car.

```python
print("\nStep 2: how far does the robot need to stop?")
REACT = 0.10      # seconds from 'something is there' to the brakes starting
for spd in (0.25, 0.5, 1.0, 1.5, 2.0):
    d_react = spd * REACT
    d_brake = spd ** 2 / (2 * DEC)
    print(f"  at {spd:4.2f} m/s: {d_react * 100:4.1f} cm reacting + {d_brake * 100:5.1f} cm braking "
          f"= {(d_react + d_brake) * 100:5.1f} cm")
```

```
Step 2: how far does the robot need to stop?
  at 0.25 m/s:  2.5 cm reacting +   3.1 cm braking =   5.6 cm
  at 0.50 m/s:  5.0 cm reacting +  12.5 cm braking =  17.5 cm
  at 1.00 m/s: 10.0 cm reacting +  50.0 cm braking =  60.0 cm
  at 1.50 m/s: 15.0 cm reacting + 112.5 cm braking = 127.5 cm
  at 2.00 m/s: 20.0 cm reacting + 200.0 cm braking = 220.0 cm
```

The braking part grows with the **square** of the speed: double the speed and the robot needs four times as far to stop. At 0.5 m/s our robot needs 17.5 cm. At 2 m/s it would need 2.2 m. This one formula explains most of what follows: speed is what turns a surprise into a collision.

## Step 3: a stop zone

The simplest reaction: draw a box on the floor in front of the robot, and stop whenever anything is inside it. Here the box reaches 35 cm beyond the robot's front edge, twice the 17.5 cm it needs to stop from full speed, and is 4 cm wider than the robot. Nav2's Collision Monitor calls this the **stop model**: if more than a set number of sensor points appear inside the zone, the robot stops until they are gone ([Collision Monitor README](#sources)).

```python
def in_robot_frame(pose, pts):
    c, s = math.cos(pose[2]), math.sin(pose[2])
    dx, dy = pts[:, 0] - pose[0], pts[:, 1] - pose[1]
    return np.stack([c * dx + s * dy, -s * dx + c * dy], axis=1)

def stop_zone(pose, v, w, seen, person, length=0.35):
    """Collision Monitor 'stop' model: anything in a box in front of the robot -> stop."""
    p = in_robot_frame(pose, seen)
    inside = (p[:, 0] > 0) & (p[:, 0] < RADIUS + length) & (np.abs(p[:, 1]) < RADIUS + 0.02)
    v_cmd, w_cmd = follow(pose)
    return (0.0, 0.0) if inside.any() else (v_cmd, w_cmd)

print("\nStep 3: stop if anything is in a 35 cm box in front")
report("empty room", run(stop_zone))
report("a person crosses, early", run(stop_zone, person=2.2))
report("a person crosses, 0.6 s later", run(stop_zone, person=2.8))
report("a box on the route", run(stop_zone, with_box=True))
```

```
Step 3: stop if anything is in a 35 cm box in front
  empty room                     goal  at  6.15 s, robot at (3.36, 2.20)
  a person crosses, early        goal  at  6.90 s, robot at (3.36, 2.20), closest to the person/box  3.8 cm
  a person crosses, 0.6 s later  HIT   at  3.35 s, robot at (1.96, 2.20), closest to the person/box  0.0 cm
  a box on the route             STUCK at 11.30 s, robot at (1.40, 2.20), closest to the person/box 23.0 cm
```

- **The early person is safe.** The robot stops, the person walks past 3.8 cm from it, and the robot carries on. It arrives 0.75 s later than in the empty room.
- **The later person still hits it.** A stop zone only sees what is already in front of the robot. The person comes from the side at 1.2 m/s, more than twice the robot's speed, and is inside the robot's path before the zone sees them. The robot was still moving at 0.45 m/s.
- **The box stops the robot for good.** It stops 23 cm short of the box and waits for the box to go away, which boxes do not do. The run ends when the robot has made less than 50 cm of progress in 10 seconds. That is the rule Nav2's **progress checker** uses in its example settings (`required_movement_radius: 0.5`, `movement_time_allowance: 10.0`): a robot that has not moved half a metre in 10 seconds is declared stuck, and its recovery actions start ([Nav2 parameters](#sources)).

Stopping is the right reaction to a person. It is useless against anything that will not move.

## Step 4: keep time in hand

A stop zone is all or nothing: full speed, then a sudden stop. A smoother rule: work out how long it would take to hit the nearest thing straight ahead at the current speed, and slow down so that time never drops below a set value. Collision Monitor calls this the **approach model**: it estimates the time to collision from the robot's current speed and, if that is less than a set time, slows the robot until the collision is at least that far away ([Collision Monitor README](#sources)). Its example settings use 1.2 s ([Nav2 parameters](#sources)). If the free distance ahead is *d*, keeping 1.2 s in hand means a speed of at most *d* / 1.2.

```python
def free_ahead(pose, seen):
    """How far the robot can drive straight on before its edge touches something."""
    p = in_robot_frame(pose, seen)
    lane = (p[:, 0] > 0) & (np.abs(p[:, 1]) < RADIUS)
    if not lane.any():
        return math.inf
    return float(np.min(p[lane, 0] - np.sqrt(RADIUS ** 2 - p[lane, 1] ** 2)))

def approach(pose, v, w, seen, person, keep=1.2):
    """Collision Monitor 'approach' model: never be less than 1.2 s from a collision."""
    v_cmd, w_cmd = follow(pose)
    return min(v_cmd, free_ahead(pose, seen) / keep), w_cmd

print("\nStep 4: slow down so that a collision is always at least 1.2 s away")
report("empty room", run(approach))
report("a person crosses, early", run(approach, person=2.2))
report("a person crosses, 0.6 s later", run(approach, person=2.8))
r = run(approach, with_box=True)
report("a box on the route", r)
for t_, x_, y_, th_, v_, gap_ in r["log"][39::40][:6]:
    box_gap = clearance((x_, y_), BOX)
    print(f"    t = {t_:5.2f} s  speed {v_:.3f} m/s  gap to the box {box_gap * 100:5.1f} cm")
```

```
Step 4: slow down so that a collision is always at least 1.2 s away
  empty room                     goal  at  6.20 s, robot at (3.36, 2.20)
  a person crosses, early        goal  at  6.70 s, robot at (3.36, 2.20), closest to the person/box  3.8 cm
  a person crosses, 0.6 s later  HIT   at  3.35 s, robot at (1.96, 2.20), closest to the person/box  0.0 cm
  a box on the route             STUCK at 12.75 s, robot at (1.63, 2.20), closest to the person/box  0.0 cm
    t =  2.00 s  speed 0.337 m/s  gap to the box  38.7 cm
    t =  4.00 s  speed 0.061 m/s  gap to the box   7.1 cm
    t =  6.00 s  speed 0.011 m/s  gap to the box   1.3 cm
    t =  8.00 s  speed 0.002 m/s  gap to the box   0.2 cm
    t = 10.00 s  speed 0.000 m/s  gap to the box   0.0 cm
    t = 12.00 s  speed 0.000 m/s  gap to the box   0.0 cm
```

- **The early person is safe, and sooner**: 6.70 s instead of 6.90 s, because the robot slows gently instead of braking hard.
- **The later person still hits it**, for the same reason as before: they come from the side.
- **The box shows the catch.** The speed is proportional to the distance left, so the robot slows exponentially: 7.1 cm from the box at 4 s, 1.3 cm at 6 s, 0.2 cm at 8 s. It never quite touches the box, and never gets past it. It is declared stuck after 12.75 s, almost touching.

The robot in steps 3 and 4 can only go faster or slower along its route. To get past the box it has to **leave the route**.

## Step 5: try many moves, keep the best

The **dynamic window approach** (DWA), published in 1997 by Dieter Fox, Wolfram Burgard and Sebastian Thrun, is the classic way to let a robot steer round things while still heading for its goal ([Fox, Burgard & Thrun, 1997](#sources)). The idea fits in four lines. Many times a second:

1. **List the moves the robot can actually make.** A move is a pair: a forward speed and a turn rate. Only the pairs the motors can reach soon, given the robot's acceleration limits, are considered. That small range of reachable speeds is the "dynamic window". Here it is everything the motors can reach in half a second: 7 speeds × 21 turn rates = 147 candidate moves.
2. **Imagine each move.** If the robot kept that speed and turn rate for the next 2 seconds, where would it go? For a two-wheeled robot the answer is an exact arc of a circle (or a straight line when the turn rate is 0).
3. **Throw out the dangerous ones.** The paper's rule: a move is allowed only if the robot could still brake to a stop before it hits anything on that arc, *v* ≤ √(2 × braking × distance), the stopping-distance formula from Step 2 turned round. (The paper applies the same test to the turn rate; we check the speed only.) Here "hits" means coming within 5 cm, a small safety margin.
4. **Score the rest and pick the best.** The paper scores each move on three things: heading towards the goal, distance from the nearest obstacle, and speed. Ours swaps the first for staying on the route: how close the arc ends to a point 1 m further along the route, how far the arc ends from the route, how much room it leaves (counting up to 30 cm), and how fast it goes.

Only the first part of the best move is used: 0.05 s later, the whole thing is done again with fresh sensor data.

```python
HORIZON, SIM_DT = 2.0, 0.1
TAU = np.arange(SIM_DT, HORIZON + 1e-9, SIM_DT)          # 20 look-ahead times

def carrot(pose, ahead=1.0):
    d = np.hypot(PATH[:, 0] - pose[0], PATH[:, 1] - pose[1])
    i = int(np.argmin(d))
    s = np.cumsum(np.r_[0, np.hypot(*np.diff(PATH[i:], axis=0).T)])
    return PATH[min(i + int(np.searchsorted(s, ahead)), len(PATH) - 1)]

def make_dwa(predict=False, weights=(1.0, 0.3, 1.0, 1.0), margin=0.05, cap=0.3, window=0.5, nv=7, nw=21, v_limit=None):
    track = {"last": None}
    w_goal, w_path, w_clear, w_speed = weights

    def dwa(pose, v, w, seen, person):
        # 1. the dynamic window: speeds and turn rates the motors can reach within 0.5 s
        top = V_MAX if v_limit is None else v_limit(pose)
        vs = np.linspace(max(0.0, min(v - DEC * window, top)), min(top, v + ACC * window), nv)
        ws = np.linspace(max(-W_MAX, w - W_ACC * window), min(W_MAX, w + W_ACC * window), nw)
        V, Wr = [a.ravel() for a in np.meshgrid(vs, ws)]
        # 2. roll each pair forward 2 s (exact arcs of a differential-drive robot)
        th = pose[2] + np.outer(Wr, TAU)
        safe_w = np.where(np.abs(Wr) < 1e-6, 1e-6, Wr)[:, None]
        X = pose[0] + np.where(np.abs(Wr)[:, None] < 1e-6, V[:, None] * np.cos(pose[2]) * TAU,
                               V[:, None] / safe_w * (np.sin(th) - np.sin(pose[2])))
        Y = pose[1] + np.where(np.abs(Wr)[:, None] < 1e-6, V[:, None] * np.sin(pose[2]) * TAU,
                               -V[:, None] / safe_w * (np.cos(th) - np.cos(pose[2])))
        # 3. clearance along each rollout: room and boxes stay put ...
        static = seen if person is None else seen[:-24]
        d = np.hypot(X[..., None] - static[:, 0], Y[..., None] - static[:, 1]).min(axis=2) - RADIUS
        # ... and the person is either frozen where seen, or moved on at its measured velocity
        if person is not None:
            vel = np.zeros(2)
            if predict and track["last"] is not None:
                vel = (person - track["last"]) / DT
            track["last"] = person
            px = person[0] + vel[0] * TAU
            py = person[1] + vel[1] * TAU
            d = np.minimum(d, np.hypot(X - px, Y - py) - PERSON_R - RADIUS)
        # 4. admissible: the robot could still brake to a stop before it gets within
        #    5 cm of anything on this rollout (Fox, Burgard and Thrun's rule)
        hit = d <= margin
        first = np.where(hit.any(axis=1), hit.argmax(axis=1), -1)
        room_to_stop = np.where(first >= 0, V * TAU[first] - V * SIM_DT, np.inf)
        ok = (V == 0) | (V <= np.sqrt(2 * DEC * np.clip(room_to_stop, 0, None)))
        clear = np.minimum(d.min(axis=1), cap)
        # 5. score: get towards a point 1 m ahead on the route, stay near the route,
        #    keep clear of things, keep moving
        c = carrot(pose)
        to_goal = np.hypot(X[:, -1] - c[0], Y[:, -1] - c[1])
        off_path = np.hypot(X[:, -1, None] - PATH[:, 0], Y[:, -1, None] - PATH[:, 1]).min(axis=1)
        score = -w_goal * to_goal - w_path * off_path + w_clear * clear + w_speed * V
        if not ok.any():
            return 0.0, 0.0                              # nothing is safe: brake
        score[~ok] = -np.inf
        k = int(np.argmax(score))
        return float(V[k]), float(Wr[k])
    return dwa
```

```python
print("\nStep 5: the dynamic window approach (things are assumed to stand still)")
for name, kw in [("empty room", {}), ("a person crosses, early", {"person": 2.2}),
                 ("a person crosses, 0.6 s later", {"person": 2.8}), ("a box on the route", {"with_box": True})]:
    r = run(make_dwa(), **kw)
    report(name, r)
log = np.array(r["log"])                  # the box run: t, x, y, heading, speed, gap
stopped = log[log[:, 4] < 0.01]
print(f"    box run: stopped and turned on the spot for {len(stopped) * DT:.2f} s at x = {stopped[0, 1]:.2f} m, "
      f"then went back as far as x = {log[log[:, 0] > stopped[0, 0], 1].min():.2f} m, "
      f"heading changed by {np.degrees(abs(log[-1, 3] - log[0, 3])):.0f} degrees in all")
for wts in [(1.0, 0.3, 3.0, 1.0), (1.0, 0.3, 3.0, 0.3)]:
    report(f"box, weights {wts}", run(make_dwa(weights=wts), with_box=True))
```

```
Step 5: the dynamic window approach (things are assumed to stand still)
  empty room                     goal  at  7.75 s, robot at (3.35, 2.20)
  a person crosses, early        goal  at  8.30 s, robot at (3.37, 2.11), closest to the person/box  0.2 cm
  a person crosses, 0.6 s later  HIT   at  3.35 s, robot at (1.96, 2.20), closest to the person/box  0.0 cm
  a box on the route             goal  at 12.25 s, robot at (3.36, 2.26), closest to the person/box  5.0 cm
    box run: stopped and turned on the spot for 0.80 s at x = 1.58 m, then went back as far as x = 1.09 m, heading changed by 379 degrees in all
  box, weights (1.0, 0.3, 3.0, 1.0) goal  at 16.95 s, robot at (3.36, 2.13), closest to the person/box  4.9 cm
  box, weights (1.0, 0.3, 3.0, 0.3) STUCK at 11.80 s, robot at (1.37, 2.29), closest to the person/box 26.5 cm
```

- **The box no longer traps the robot.** It gets past and reaches the goal, never closer than the 5 cm margin. But look at how: it drove up to the box, stopped and turned on the spot for 0.80 s, then kept turning right, drove back as far as x = 1.09 m, and looped up and over the top of the box, its heading changing by 379°, more than a full circle, before it reached the goal at 12.25 s. The planner only looks 2 seconds ahead. Close to the box, every move that heads towards the goal is blocked, so the best move is to turn, and once it has turned it can see a way round. This is called a **local minimum**: a spot where every small move looks worse than staying put, even though a bigger detour would work. Purely local methods are prone to them, including the older **potential field** method, where obstacles push the robot away and the goal pulls it in ([Khatib, 1986](#sources)).
- **The early person is passed with 0.2 cm to spare.** The robot does not hit them, but only just. DWA, as written here, treats every point it sees as standing still. Each tick it plans round where the person *is*, and 0.05 s later the person is somewhere else.
- **The later person still hits it.** More on this in Step 6.
- **The empty room takes 7.75 s instead of 6.15 s.** The score rewards ending close to the point 1 m ahead on the route, and near the goal that point stops moving forward, so the robot slows down over the last metre instead of arriving at full speed.

One more thing worth saying plainly: the four weights in `make_dwa` (route progress 1.0, staying on the route 0.3, clearance 1.0, speed 1.0) were chosen by trying a few values in this room. The last two lines show how touchy they are. Triple the clearance weight and the robot still gets round the box, but takes 16.95 s. Do that and also cut the reward for speed to 0.3, and the robot stops in front of the box and never gets round it. Tuning these weights for a real robot in a real building is a large part of the work of setting up a local planner. The Nav2 guide to its MPPI controller spends several paragraphs on exactly this balance ([MPPI README](#sources)).

## Step 6: predict where things are going

The quiz asks why a robot keeps sensing while it follows a plan: because the world changes. Sensing the person is not enough if the robot assumes they will stay where they are. A walking person usually keeps walking. So the simplest prediction is **constant velocity**: compare where the person is now with where they were one tick ago, and assume they keep going at that speed and in that direction for the next 2 seconds. Each imagined move is then checked against where the person *will be* at each moment, not where they are now.

```python
print("\nStep 6: the same, but the person is predicted to keep walking")
for name, kw in [("a person crosses, early", {"person": 2.2}),
                 ("a person crosses, 0.6 s later", {"person": 2.8})]:
    report(name, run(make_dwa(predict=True), **kw))

def panic(pose, v, w, seen, person):
    """Brake as hard as possible the instant the person starts to move."""
    return (0.0, 0.0) if person[1] < 3.2 else follow(pose)

report("0.6 s later, brake at once", run(panic, person=2.8))
```

```
Step 6: the same, but the person is predicted to keep walking
  a person crosses, early        goal  at  8.05 s, robot at (3.35, 2.20), closest to the person/box  5.2 cm
  a person crosses, 0.6 s later  HIT   at  3.40 s, robot at (1.92, 2.20), closest to the person/box  0.0 cm
  0.6 s later, brake at once     HIT   at  3.50 s, robot at (1.82, 2.20), closest to the person/box  0.0 cm
```

- **The early person: 5.2 cm instead of 0.2 cm, and the robot arrives sooner** (8.05 s against 8.30 s). Knowing where the person is going, the robot slows a little earlier, lets them cross, and carries on straight, instead of swerving round the spot where they were.
- **The later person cannot be avoided at 0.5 m/s**, by any steering method in this note. The last line shows why: a robot that brakes as hard as it can the instant the person starts to move, with no thinking time at all, stops at x = 1.82 m, and the person walks into it 0.15 s after it has come to a stop. The person comes out of the door 1.1 m from the robot and, at 1.2 m/s, is inside the strip of floor the robot drives along less than half a second later. The robot needs 0.5 s just to stop from 0.5 m/s, and by then the person's path is already covering the spot where it will stand.

Cleverer steering does not fix the second case. The robot was simply going too fast for that spot. Step 8 deals with it.

Predicting people well is a research field of its own. One classic idea is the **velocity obstacle**: the set of velocities that would lead to a collision at some point in the future if the other object keeps its course ([Fiorini & Shiller, 1998](#sources)). Its reciprocal version, where every robot takes half the responsibility for avoiding each other, is used to steer crowds of robots and simulated characters ([van den Berg et al., 2011](#sources)).

## Step 7: back to the plan, or a new plan

The third quiz question asks what a robot should do after dodging: return to its plan or make a new one. Step 5 kept the old route the whole time. The local planner did all the work, saw only 2 seconds ahead, and found its way round the box with a loop. The better answer is to tell the route planner about the box. Nav2's example costmap marks obstacles up to 2.5 m away, and the box is only 1.45 m from the start, so the robot sees it straight away. Here the route is planned again, once, with lesson 3's A\* on a 5 cm grid, with every obstacle grown by the robot's radius plus 10 cm. The local planner then follows the new route instead of the old one.

```python
STRAIGHT = PATH.copy()

def plan(points, start, goal, keep=0.10, res=0.05):
    """Lesson 3's A*, on a 5 cm grid where everything is grown by the robot's radius + 10 cm."""
    W, H = int(4.0 / res) + 1, int(3.0 / res) + 1
    gx, gy = np.meshgrid(np.arange(W) * res, np.arange(H) * res)
    near = np.full((H, W), np.inf)
    for px, py in points:
        near = np.minimum(near, np.hypot(gx - px, gy - py))
    blocked = near <= RADIUS + keep
    s = (int(round(start[0] / res)), int(round(start[1] / res)))
    g = (int(round(goal[0] / res)), int(round(goal[1] / res)))
    def h(c):
        dx, dy = abs(c[0] - g[0]), abs(c[1] - g[1])
        return max(dx, dy) + (math.sqrt(2) - 1) * min(dx, dy)
    best, came, todo = {s: 0.0}, {}, [(h(s), s)]
    while todo:
        _, c = heapq.heappop(todo)
        if c == g:
            break
        for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)]:
            n = (c[0] + dx, c[1] + dy)
            if not (0 <= n[0] < W and 0 <= n[1] < H) or blocked[n[1], n[0]]:
                continue
            if dx and dy and (blocked[c[1], n[0]] or blocked[n[1], c[0]]):
                continue
            cost = best[c] + math.hypot(dx, dy)
            if cost < best.get(n, math.inf):
                best[n], came[n] = cost, c
                heapq.heappush(todo, (cost + h(n), n))
    route = [g]
    while route[-1] != s:
        route.append(came[route[-1]])
    return np.array(route[::-1], dtype=float) * res

def run_replanning(brain, sensor_range=2.5):
    """As run(), but the first time the sensors see the box, plan a new route that avoids it."""
    global PATH
    PATH = STRAIGHT.copy()
    pose, v, w, t, min_gap, min_new, replanned_at = START.copy(), 0.0, 0.0, 0.0, 9.0, 9.0, None
    slowest, turned = V_MAX, 0.0
    world = np.vstack([ROOM, BOX])
    while t < 40.0:
        if replanned_at is None and np.min(np.hypot(*(BOX - pose[:2]).T)) < sensor_range:
            PATH, replanned_at = plan(world, pose, GOAL), t
        v_cmd, w_cmd = brain(pose, v, w, world, None)
        v, w = limit(v, w, v_cmd, w_cmd)
        pose = step(pose, v, w)
        t = round(t + DT, 10)
        min_gap = min(min_gap, clearance(pose[:2], world))
        min_new = min(min_new, clearance(pose[:2], BOX))
        turned += abs(w) * DT
        if t > 1.0:
            slowest = min(slowest, v)
        if min_gap < 0 or math.dist(pose[:2], GOAL) < 0.25:
            break
    route_len = np.sum(np.hypot(*np.diff(PATH, axis=0).T))
    result = "HIT" if min_gap < 0 else "goal"
    PATH = STRAIGHT.copy()
    return dict(result=result, t=t, pose=pose, min_gap=min_gap, min_new=min_new, replanned_at=replanned_at,
                route_len=route_len, slowest=slowest, turned=turned)

print("\nStep 7: when the box is seen, plan a new route (and let the local planner follow it)")
r = run_replanning(make_dwa())
report("a box on the route", r)
print(f"  new route planned at t = {r['replanned_at']:.2f} s, {r['route_len']:.2f} m long "
      f"(the straight one was 3.20 m)")
print(f"  slowest speed after the first second: {r['slowest']:.2f} m/s; "
      f"total turning: {math.degrees(r['turned']):.0f} degrees")
```

```
Step 7: when the box is seen, plan a new route (and let the local planner follow it)
  a box on the route             goal  at  9.80 s, robot at (3.40, 2.05), closest to the person/box  5.0 cm
  new route planned at t = 0.00 s, 3.61 m long (the straight one was 3.20 m)
  slowest speed after the first second: 0.00 m/s; total turning: 207 degrees
```

The new route goes below the box and is 0.41 m longer, and the robot reaches the goal at 9.80 s instead of 12.25 s. It is not perfect: the local planner cuts the first corner of the new route, stops 5 cm from the box's near corner, turns sharply, then swings wide, up to 46 cm off the new route, and only comes back to it at the goal (207° of turning in the whole trip). But there is no loop back the way it came. The two planners do different jobs:

- **The route planner** (lesson 3) looks at the whole map and decides *which way* to go round things. It is slower, so it is not run every tick: Nav2 checks the route once a second.
- **The local planner** (this lesson) looks a couple of seconds ahead and decides *how to move right now*: what speed, what turn. It is fast and runs 20 times a second.

That is the last quiz question in one line: plans guide, reactions keep you safe. A robot needs both.

## Step 8: slow down where surprises happen

The later person in Step 6 could not be avoided at 0.5 m/s, but a doorway is a known place where people appear without warning. A simple, common fix is to draw a **slow zone** on the map: here, 0.25 m/s for the metre either side of the door.

```python
def door_zone(pose, slow=0.25):
    """A speed limit drawn on the map: 0.25 m/s within 1 m either side of the door at x = 2.2."""
    return slow if abs(pose[0] - 2.2) < 1.0 else V_MAX

print("\nStep 8: a slow zone by the door")
for name, kw in [("empty room", {}), ("a person crosses, early", {"person": 2.2}),
                 ("a person crosses, 0.6 s later", {"person": 2.8})]:
    report(name, run(make_dwa(predict=True, v_limit=door_zone), **kw))
```

```
Step 8: a slow zone by the door
  empty room                     goal  at 10.90 s, robot at (3.35, 2.20)
  a person crosses, early        goal  at 10.90 s, robot at (3.35, 2.20), closest to the person/box 23.3 cm
  a person crosses, 0.6 s later  goal  at 10.90 s, robot at (3.35, 2.20), closest to the person/box  8.6 cm
```

At 0.25 m/s the stopping distance drops from 17.5 cm to 5.6 cm (Step 2), and the robot reaches the door later, giving the person time to cross. Now both people are passed safely, the later one at 8.6 cm. The cost: every trip through the room takes 10.90 s instead of 7.75 s, people or not. Speed limits are a trade between safety and throughput, and it is a decision for the people running the robot, not just the software. Nav2 supports this directly: a **speed filter** is a map layer that marks areas with a speed limit, and the controller server listens for those limits on its `speed_limit` topic ([Nav2 parameters](#sources), [Nav2 speed filter source](#sources)).

## How ROS 2 does it: Nav2's controller server and its helpers

In a ROS 2 robot running Nav2, the work in this note is split between several separate parts ([Nav2](/atlas/concept/nav2)). The values below are from Nav2's example settings on its main branch ([Nav2 parameters](#sources)).

- **The local costmap** is a small map that travels with the robot: 3 m × 3 m, 5 cm squares, centred on the robot (`rolling_window: true`) and drawn in the `odom` frame (lesson 2), so it moves smoothly with the robot's odometry instead of jumping when localisation corrects itself. It is updated 5 times a second from the laser scan. Its voxel layer **marks** squares where the scan sees something (up to 2.5 m away) and **clears** squares the laser beam passes through (up to 3.0 m), so a person who has walked away disappears from it. An inflation layer then adds the costs from lesson 3 (0.70 m, scaling 3.0). See [costmap](/atlas/concept/costmap) and [costmap layers](/atlas/concept/costmap-layers).
- **The controller server** runs the local planner as a plugin, 20 times a second, on the local costmap. In the example settings the plugin, called `FollowPath`, is the **MPPI controller**. It also runs the **progress checker** from Step 3 (0.5 m in 10 s) and a **goal checker** that accepts the goal within 0.25 m and 0.25 rad of heading.
- **The velocity smoother** sits after the controller and limits how fast the commands change (in the example settings, top speed 0.5 m/s, accelerating and braking at up to 3.0 m/s², at 20 Hz), like `limit` in this note.
- **The Collision Monitor** sits after the smoother, just before the motors (it reads `cmd_vel_smoothed` and writes `cmd_vel`). It works straight from the sensor data, without the costmap or the planner, and can stop the robot, slow it down or limit its speed, as in steps 3 and 4. When several zones trigger at once, the most cautious one wins. The example settings use the approach model with 1.2 s in hand. Its own README is clear about what it is not: it "does not provide hard real-time safety certifications". On robots where safety is required, a safety-rated scanner and a safety-rated controller do that job; see [safety scanner](/atlas/concept/safety-scanner) and [emergency stop](/atlas/concept/emergency-stop) ([Collision Monitor README](#sources)).
- **The behaviour tree** ties it together, as in lesson 3: once a second it checks the route, and plans a new one if the goal has changed, more than 4 m of route remain, or the current route is no longer valid (for example, blocked). If the controller fails, it first clears the local costmap (in case a stale obstacle is stuck in it) and tries again, then uses the general recovery actions, one per failure in turn: clear both costmaps, spin a quarter turn, wait 5 s, back up 30 cm ([Nav2 behaviour tree](#sources)).

### Nav2's local planners

| Controller | How it chooses a move | Notes |
| --- | --- | --- |
| DWB | samples speed and turn-rate pairs, rolls each forward, scores them with plug-in "critics" | the successor to ROS 1's DWA and base local planner; its `LimitedAccelGenerator` behaves like DWA |
| MPPI | samples thousands of noisy control sequences, scores them with critics, blends the best | the example settings use 2,000 samples of 56 steps of 0.05 s (2.8 s ahead) |
| Regulated Pure Pursuit | pure pursuit, slowing for sharp turns and near obstacles | very fast and simple; follows the route rather than leaving it |

**DWB** was created for ROS 1 by David Lu at Locus Robotics and later ported to Nav2. Its critics are the score terms of Step 5 under other names: `PathAlign` and `PathDist` (stay on the route), `GoalAlign` and `GoalDist` (head for the goal), `BaseObstacle` (keep clear, using the costmap), `PreferForward`, `Oscillation` (stop it rocking back and forth) and more ([DWB README](#sources)). See [dynamic window approach](/atlas/concept/dynamic-window-approach).

**MPPI** (model predictive path integral control) comes from work on aggressive autonomous driving ([Williams et al., 2016](#sources)). Instead of one constant speed and turn rate per candidate, each candidate is a whole sequence of commands that can change along the way, and the chosen command is a weighted average of all the candidates, with the best weighted most, rather than the single winner. Nav2's version is measured at over 50 Hz on a modest Intel processor ([MPPI README](#sources)). It is a kind of [model predictive control](/atlas/concept/model-predictive-control).

**Regulated Pure Pursuit** is the `follow` rule from Step 1, plus rules that slow the robot on tight curves and when it is close to obstacles ([Macenski et al., 2023](#sources); [RPP README](#sources)). It does not steer round obstacles; it slows and stops, and leaves going round to the route planner, as in Step 7.

## When it goes wrong

- **Too fast for the space.** Step 6's later person. No local planner can beat the stopping distance. Set speed limits for doorways, corners and busy areas.
- **Local minima.** Step 5's loop around the box. A local planner can circle, rock back and forth, or stop in front of something it could easily go round. Keep the route planner replanning with live obstacles, so the route itself goes round.
- **Things the sensor cannot see.** A 2D laser scans one flat slice of the room. A table top above that slice, or a low step below it, is invisible to it. Nav2's example voxel layer is only 16 voxels of 5 cm (0.8 m) tall, and its only input is the 2D scan, so it holds just that one slice. Glass and mirrors fool many lasers too. Use depth cameras or extra sensors where it matters.
- **Ghost obstacles.** If the costmap marks a person and never clears them (for example, because nothing beyond them reflects the beam back), the robot keeps avoiding an empty space. Clearing by ray tracing, and the behaviour tree's "clear the costmap and try again", exist for this.
- **Weights tuned for one place.** Step 5's weights worked in this room. A heavier clearance weight with a smaller reward for speed left the robot stuck in front of the box. Retune and retest when the robot, its speed or its surroundings change.
- **The frozen robot.** In a dense crowd, if every possible path collides with someone's predicted path, a planner can decide that no move is safe and stand still, even though people would happily make room. This is known as the **freezing robot problem** ([Trautman & Krause, 2010](#sources)).

## Going further

- **Robots among people.** Moving well in crowds means predicting people better than "constant velocity" and moving in ways people can read. See [social robotics](/atlas/concept/social-robotics).
- **Safety around people.** Standards for collaborative robots slow or stop a robot as people get closer, using measured stopping distances, much like steps 2 to 4. See [speed and separation monitoring](/atlas/concept/speed-and-separation-monitoring), [robot safety](/atlas/concept/robot-safety) and [functional safety](/atlas/concept/functional-safety). Lesson 7 of this course is about safe robots.
- **Planning motion, not just moves.** A local planner that looks further ahead and optimises a whole trajectory is [trajectory optimisation](/atlas/concept/trajectory-optimization); MPPI is one sampling-based version of it.

## Try it

- **Run the script** and give the robot better brakes: set `DEC = 3.0`, Nav2's example value. Does the stop zone in Step 3 now save the later person? Does anything?
- **Move the person**: change the early start time from 2.2 s to 2.0 s or 2.4 s. Which methods still keep a margin?
- **Turn off prediction** in Step 8 (`predict=False`). Is the slow zone alone enough?
- **Tune the planner**: in Step 5, try other weights for the box run. Can you find a set that gets round the box without the loop, and does it still pass the early person safely?
- **Explore it live**: the [A\* simulator](/visualizer/astar) shows the route planner's side of the work.
- **Read more in the Atlas**: [dynamic window approach](/atlas/concept/dynamic-window-approach), [potential field](/atlas/concept/potential-field), [collision checking](/atlas/concept/collision-checking), [costmap](/atlas/concept/costmap) and [Nav2](/atlas/concept/nav2).

## What's next

The robot can now map a room, find itself, plan a route and get round surprises on the way. Next it learns to take instructions from people: in [Talking to robots](/courses/robot-intelligence/05-talking-to-robots), sound becomes words, and words become an action.

## Sources

1. D. Fox, W. Burgard and S. Thrun, "The Dynamic Window Approach to Collision Avoidance", *IEEE Robotics & Automation Magazine* 4(1), 23–33, 1997 (the dynamic window of reachable velocities; admissible velocities v ≤ √(2 · dist(v, ω) · braking); objective weighing heading, clearance and velocity).
2. R. C. Coulter, "Implementation of the Pure Pursuit Path Tracking Algorithm", Carnegie Mellon University Robotics Institute, CMU-RI-TR-92-01, 1992.
3. O. Khatib, "Real-Time Obstacle Avoidance for Manipulators and Mobile Robots", *The International Journal of Robotics Research* 5(1), 90–98, 1986 (artificial potential fields).
4. P. Fiorini and Z. Shiller, "Motion Planning in Dynamic Environments Using Velocity Obstacles", *The International Journal of Robotics Research* 17(7), 760–772, 1998.
5. J. van den Berg, S. J. Guy, M. Lin and D. Manocha, "Reciprocal n-Body Collision Avoidance", in *Robotics Research* (ISRR 2009), Springer Tracts in Advanced Robotics 70, 3–19, 2011.
6. P. Trautman and A. Krause, "Unfreezing the Robot: Navigation in Dense, Interacting Crowds", IEEE/RSJ International Conference on Intelligent Robots and Systems (IROS), 2010.
7. G. Williams, P. Drews, B. Goldfain, J. M. Rehg and E. A. Theodorou, "Aggressive Driving with Model Predictive Path Integral Control", IEEE International Conference on Robotics and Automation (ICRA), 2016.
8. S. Macenski, S. Singh, F. Martín and J. Ginés, "Regulated Pure Pursuit for Robot Path Tracking", *Autonomous Robots* 47(6), 685–694, 2023, doi:10.1007/s10514-023-10097-6 ([arXiv:2305.20026](https://arxiv.org/abs/2305.20026)).
9. Nav2, [`nav2_bringup/params/nav2_params.yaml`](https://github.com/ros-navigation/navigation2/blob/main/nav2_bringup/params/nav2_params.yaml) (controller server: `controller_frequency: 20.0`, `FollowPath` = `nav2_mppi_controller::MPPIController` with `batch_size: 2000`, `time_steps: 56`, `model_dt: 0.05`, `vx_max: 0.5`, `wz_max: 1.9`; progress checker `required_movement_radius: 0.5`, `movement_time_allowance: 10.0`; goal checker `xy_goal_tolerance: 0.25`, `yaw_goal_tolerance: 0.25`; `speed_limit_topic: "speed_limit"`; local costmap `rolling_window: true`, `width: 3`, `height: 3`, `resolution: 0.05`, `global_frame: odom`, `update_frequency: 5.0`, `robot_radius: 0.22`, voxel layer `z_voxels: 16`, `z_resolution: 0.05`, observation source `scan` (`LaserScan`), scan `obstacle_max_range: 2.5`, `raytrace_max_range: 3.0`, inflation `inflation_radius: 0.70`, `cost_scaling_factor: 3.0`; velocity smoother `smoothing_frequency: 20.0`, `max_velocity: [0.5, 0.0, 2.0]`, `max_accel: [3.0, 0.0, 3.5]`, `max_decel: [-3.0, 0.0, -3.5]`; collision monitor `cmd_vel_in_topic: "cmd_vel_smoothed"`, `cmd_vel_out_topic: "cmd_vel"`, `FootprintApproach` `action_type: "approach"`, `time_before_collision: 1.2`).
10. Nav2, [Collision Monitor README](https://github.com/ros-navigation/navigation2/blob/main/nav2_collision_monitor/README.md) (stop, slowdown and approach models; "the most aggressive one is used"; works from sensor data, "bypassing the costmap and trajectory planners"; "does not provide hard real-time safety certifications").
11. Nav2, [`navigate_to_pose_w_replanning_and_recovery.xml`](https://github.com/ros-navigation/navigation2/blob/main/nav2_bt_navigator/behavior_trees/navigate_to_pose_w_replanning_and_recovery.xml) (`RateController hz="1.0"` with `CheckIfNewPathNeeded`: keep the path while the goal is unchanged, `IsGoalNearby` `proximity_threshold="4.0"` and `ValidatePath` succeed; on controller failure `ClearEntireCostmap` of the local costmap; `RoundRobin` recovery: clear costmaps, `Spin` 1.57 rad, `Wait` 5 s, back up 0.30 m).
12. Nav2, [DWB controller README](https://github.com/ros-navigation/navigation2/blob/main/nav2_dwb_controller/README.md) (successor to the ROS 1 base local planner and DWA, created by David Lu at Locus Robotics; `StandardTrajectoryGenerator`, `LimitedAccelGenerator` "similar to DWA"; critics `BaseObstacle`, `ObstacleFootprint`, `GoalAlign`, `GoalDist`, `PathAlign`, `PathDist`, `PreferForward`, `RotateToGoal`, `Oscillation`, `Twirling`), [MPPI controller README](https://github.com/ros-navigation/navigation2/blob/main/nav2_mppi_controller/README.md) (sampled, forward-simulated control sequences scored by critics and combined with a soft max; "50+ Hz on a modest Intel processor (4th gen i5)"; tuning the obstacle and path critics together) and [Regulated Pure Pursuit README](https://github.com/ros-navigation/navigation2/blob/main/nav2_regulated_pure_pursuit_controller/README.md) (regulation terms on collision and linear speed; adaptive lookahead).
13. Nav2, [`speed_filter.cpp`](https://github.com/ros-navigation/navigation2/blob/main/nav2_costmap_2d/plugins/costmap_filters/speed_filter.cpp) (a costmap filter that publishes speed limits from a map mask on the `speed_limit` topic).
