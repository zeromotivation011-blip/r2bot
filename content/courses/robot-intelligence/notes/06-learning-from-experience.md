---
updated: 2026-12-05
reviewed: 2026-12-05
---

## The idea in one sentence

**Learning from experience** means a robot improves by doing: it tries something, gets a score for how well it went (a **reward**), and changes what it does next time so that the score goes up, instead of following a rule a person wrote for every case.

## The plan

Everything the robot has done in this course so far followed rules people wrote: how to build a map, how to find itself, how to plan a route, when to stop, how to understand a command. Rules work when someone knows the answer in advance. Often nobody does: which way to the kitchen is quickest at lunchtime, how a slippery floor changes a turn, how to move a leg so a robot does not fall. Then the robot has to find out by trying.

This kind of learning is called **[reinforcement learning](/atlas/concept/reinforcement-learning)**. Sutton and Barto, whose textbook is the standard introduction, define it as "learning what to do—how to map situations to actions—so as to maximize a numerical reward signal. The learner is not told which actions to take, but instead must discover which actions yield the most reward by trying them" ([Sutton & Barto](#sources)).

We build it up in four steps and test each one:

1. **Try, score, improve**: choosing between three routes, and why a robot must sometimes try the route it thinks is worse.
2. **The reward decides what is learnt**: the same robot learns the opposite habit when the score changes.
3. **Learning a whole route**: a robot that knows nothing about the room learns to reach the desk by practising, and every mistake it makes along the way is counted.
4. **Practise in a simulator first**: why, and what happens when the simulator is not quite the real floor.

Then: how this is done on real robots, how it goes wrong, and how ROS 2 fits in.

Every number below comes from running the code shown, top to bottom as one script. It needs only Python 3 and its standard library. Where the code uses random numbers it starts from a fixed seed, so you get the same numbers.

## The set-up

The robot is the one from the earlier lessons: round, 44 cm across, driving with Nav2. In Steps 1 and 2 it is doing a job outside our room: fetching things from the kitchen down the corridor, by one of three routes. In Steps 3 and 4 it is back in the 4 m × 3 m room from lesson 3, with the partition wall and its 60 cm doorway near the top, the chair and the low cupboard, now drawn as a grid of 20 cm squares. The 40 cm gap near the bottom of the partition is drawn solid: lesson 3 showed that the 44 cm robot cannot fit through it. To keep the code short, the grid treats the robot as a dot that fills one square, rather than growing the obstacles by its radius as lesson 3 did, so a route that runs right beside a wall here would be too close for the real robot.

The building and its travel times are made up for this note. What matters is that **the robot does not know them**. It only sees what happens when it tries.

## Step 1: try, score, improve

There are three routes to the kitchen. Each trip takes a different time, because people are in the way or a door is shut, so one trip tells you little. The robot's job is to end up using the quickest route.

The simplest learner keeps, for each route, the average time of the trips it has made so far. After every trip it nudges that average towards the new time:

new average = old average + (this trip − old average) ÷ number of trips on this route

Sutton and Barto write this rule in general form as NewEstimate ← OldEstimate + StepSize × (Target − OldEstimate) ([Sutton & Barto, eq. 2.4](#sources)). It is worth recognising: almost every learning rule in this note, and many in robotics, has this shape. Move your guess a little towards what you just saw.

Then the robot has to choose a route for the next trip. The obvious choice is the route with the best average so far. That is called **exploiting** what it knows. The trouble is that after one or two unlucky trips, a good route can look bad, and if the robot never tries it again, it never finds out. So now and then it picks a route at random. That is **exploring**. The usual recipe, called **ε-greedy** (epsilon-greedy), explores with a small probability ε and exploits the rest of the time.

```python
import random
from collections import deque

# Three ways to the kitchen. The robot does not know these numbers; it only
# sees how long each trip took. (A made-up building with made-up times.)
ROUTES = {
    "A: main corridor":  (24.0, 1.0),   # average seconds, spread
    "B: side door":      (20.0, 4.0),
    "C: past the lifts": (22.0, 2.0),
}
NAMES = list(ROUTES)

def drive(route, rng):
    mean, spread = ROUTES[route]
    return max(5.0, rng.gauss(mean, spread))

def learn_routes(epsilon, trips, rng):
    est = {r: 0.0 for r in NAMES}          # estimated average time
    n = {r: 0 for r in NAMES}
    total = 0.0
    for t in range(trips):
        untried = [r for r in NAMES if n[r] == 0]
        if untried:
            r = untried[0]                  # try every route once
        elif rng.random() < epsilon:
            r = rng.choice(NAMES)           # explore
        else:
            r = min(NAMES, key=lambda k: est[k])   # exploit: fastest so far
        seconds = drive(r, rng)
        n[r] += 1
        est[r] += (seconds - est[r]) / n[r]        # running average
        total += seconds
    best_now = min(NAMES, key=lambda k: est[k])
    return best_now, total / trips, est, n

rng = random.Random(6)
best, avg, est, n = learn_routes(0.1, 200, rng)
print("Step 1: one robot, 200 trips, explores 10% of the time")
for r in NAMES:
    print(f"  {r:18s} tried {n[r]:3d} times, average {est[r]:5.1f} s")
print(f"  it now prefers {best[:1]}; average trip {avg:.1f} s")

print("Step 1: 1,000 robots, 200 trips each")
for eps in (0.0, 0.1, 0.3):
    rng = random.Random(1)
    found = 0
    times = 0.0
    for _ in range(1000):
        best, avg, _, _ = learn_routes(eps, 200, rng)
        found += best.startswith("B")
        times += avg
    print(f"  explore {eps:3.0%}: picks route B {found/10:5.1f}% of the time,"
          f" average trip {times/1000:5.2f} s")
```

Output:

```
Step 1: one robot, 200 trips, explores 10% of the time
  A: main corridor   tried   5 times, average  24.0 s
  B: side door       tried 183 times, average  19.8 s
  C: past the lifts  tried  12 times, average  22.1 s
  it now prefers B; average trip 20.1 s
Step 1: 1,000 robots, 200 trips each
  explore  0%: picks route B  67.9% of the time, average trip 20.73 s
  explore 10%: picks route B  94.0% of the time, average trip 20.50 s
  explore 30%: picks route B  98.9% of the time, average trip 20.72 s
```

What the numbers show:

- **One robot.** It tried every route, settled on B (the side door) and made 183 of its 200 trips that way. Its averages, 24.0, 19.8 and 22.1 s, are close to the true values it was never told: 24, 20 and 22 s.
- **A robot that never explores** found the quickest route only 67.9% of the time. In the other third of cases, its one trip through the side door happened to be slow, B looked worse than another route, and it never went back to check.
- **Exploring 10% of the time** found it 94.0% of the time, and gave the shortest average trip.
- **Exploring 30% of the time** found it even more often (98.9%) but wasted so many trips on routes it already knew were slow that its average trip was no better than never exploring.

This is the **exploration–exploitation dilemma**. In Sutton and Barto's words: "The agent has to exploit what it has already experienced in order to obtain reward, but it also has to explore in order to make better action selections in the future. The dilemma is that neither exploration nor exploitation can be pursued exclusively without failing at the task" ([Sutton & Barto](#sources)).

It is also why **mistakes help**. The slow trips down the main corridor were not wasted: they are how the robot knows the main corridor is slow. A robot that only ever does what it already believes is best never learns anything new.

## Step 2: the reward decides what is learnt

So far the score for a trip was simple: the faster, the better (reward = minus the number of seconds). Now add a detail the robot was not built to notice. On a quarter of trips through the side door, someone opens the door into the robot. Nobody is hurt, but it is a bump, and people do not like a robot that bumps into doors.

We run the same learner twice. Once with the old reward, and once with a reward that also takes off 20 points for every bump.

```python
# Route B is quickest, but on a quarter of trips someone opens the side door
# into the robot.
BUMP_CHANCE = {"A: main corridor": 0.0, "B: side door": 0.25, "C: past the lifts": 0.0}

def learn_with_reward(bump_cost, trips, rng, epsilon=0.1):
    est = {r: 0.0 for r in NAMES}          # estimated average reward (higher = better)
    n = {r: 0 for r in NAMES}
    bumps = 0
    for t in range(trips):
        untried = [r for r in NAMES if n[r] == 0]
        if untried:
            r = untried[0]
        elif rng.random() < epsilon:
            r = rng.choice(NAMES)
        else:
            r = max(NAMES, key=lambda k: est[k])
        seconds = drive(r, rng)
        bumped = rng.random() < BUMP_CHANCE[r]
        bumps += bumped
        reward = -seconds - bump_cost * bumped
        n[r] += 1
        est[r] += (reward - est[r]) / n[r]
    return max(NAMES, key=lambda k: est[k]), bumps

print("Step 2: 1,000 robots, 200 trips each, two ways of scoring a trip")
for cost, label in ((0, "reward = -seconds"), (20, "reward = -seconds - 20 per bump")):
    rng = random.Random(2)
    picks = {r[:1]: 0 for r in NAMES}
    bumps = 0
    for _ in range(1000):
        best, b = learn_with_reward(cost, 200, rng)
        picks[best[:1]] += 1
        bumps += b
    print(f"  {label:32s} picks A {picks['A']/10:4.1f}%  B {picks['B']/10:4.1f}%"
          f"  C {picks['C']/10:4.1f}%; bumps per robot {bumps/1000:4.1f}")
```

Output:

```
Step 2: 1,000 robots, 200 trips each, two ways of scoring a trip
  reward = -seconds                picks A  0.0%  B 93.5%  C  6.5%; bumps per robot 39.6
  reward = -seconds - 20 per bump  picks A  0.4%  B  0.3%  C 99.3%; bumps per robot  3.2
```

With the old reward, 93.5% of the robots settle on the side door, and each one bumps about 40 times in 200 trips. Nothing went wrong with the learning: the robot did exactly what it was scored on. Bumps cost nothing in that score, so it ignored them.

Add the bump penalty and 99.3% of robots switch to route C, two seconds slower and bump-free. The bumps that remain (3.2 per robot) come from the trips it spent finding out that the side door is risky, and from exploring.

This is one of the most important practical lessons about learning robots. Sutton and Barto put it in one line: "The reward signal is your way of communicating to the agent what you want achieved, not how you want it achieved" ([Sutton & Barto](#sources)). If something matters, it has to be in the reward, or a constraint has to stop it. A learning system will take any shortcut the score allows. *Concrete Problems in AI Safety*, which lists five research problems on accident risk, calls Step 2's failure a **negative side effect**: a cleaning robot "knocking over a vase because it can clean faster by doing so". A close cousin is **reward hacking**, where the system games the score itself: their cleaning robot, rewarded for seeing no mess, "might disable its vision so that it won't find any messes" ([Amodei et al., 2016](#sources)). Shaping a reward so that it teaches the right thing, without accidentally rewarding the wrong one, is a craft of its own: see [reward shaping](/atlas/concept/reward-shaping).

## Step 3: learning a whole route

Choosing between three routes is one decision. Driving is hundreds of small decisions in a row, and a good move now only pays off later, when the robot arrives. Sutton and Barto call this **delayed reward**, and with trial and error it is one of the two features that make reinforcement learning what it is ([Sutton & Barto](#sources)).

Here the robot is back in the room, at the charger, and has to reach the desk on the other side of the partition. This time it has **no map and no planner**. It does not know where the walls are. It can only move one 20 cm square up, down, left or right, and it gets a score after every move:

- **−1 for every move**, so shorter routes score better;
- **another −5 for a bump**: driving into a wall, the chair or the cupboard leaves it where it was.

A run ends when it reaches the desk. Then it is put back on the charger and tries again.

To learn this, the robot keeps a table: for every square and each of the four moves, a number Q that estimates the total score it will collect from there to the desk if it makes that move and then drives well. At the start every Q is 0. After each move it updates one entry with the same "nudge towards what you saw" rule as Step 1, where what it saw is the score it just got plus the best Q of the square it landed on. This is **[Q-learning](/atlas/concept/q-learning)** (Watkins, 1989), and its update is Sutton and Barto's equation 6.8, here with no discounting of future scores (γ = 1):

Q(square, move) ← Q(square, move) + α × (reward + best Q of the next square − Q(square, move))

Here α = 0.5 is the step size. The robot explores with ε = 10%, as in Step 1. To check the result, the code also finds the true shortest route with breadth-first search, the wave from lesson 3, which the learner never sees.

```python
# The room as 20 cm squares: 20 x 15. The partition down the middle with its
# 60 cm doorway near the top, the chair and the low cupboard. '#' = solid.
ROOM = [
    "..........#.........",   # top row: y = 2.8-3.0 m
    "....................",   # the doorway: three free squares, 60 cm
    "....................",
    "....................",
    "..........#.........",
    "..........#.........",
    ".....#....#.........",   # the chair
    "..........#.........",
    "..........#.........",
    "..........#.........",
    "..........#.........",
    "..........#...##....",   # the low cupboard
    "..........#.........",
    "..........#.........",
    "..........#.........",   # bottom row: y = 0-0.2 m
]
ROOM = ROOM[::-1]                       # so that ROOM[y][x] has y = 0 at the bottom
W, H = 20, 15
START, GOAL = (2, 2), (17, 2)          # the squares of the charger and the desk
MOVES = [(1, 0), (-1, 0), (0, 1), (0, -1)]   # right, left, up, down
STEP, BUMP = -1.0, -5.0

def solid(x, y):
    return not (0 <= x < W and 0 <= y < H) or ROOM[y][x] == "#"

def move(s, a, rng, slip=0.0):
    """One 20 cm move. With probability `slip` the wheels slip sideways."""
    dx, dy = MOVES[a]
    if slip and rng.random() < slip:
        dx, dy = rng.choice([(dy, dx), (-dy, -dx)])   # 90 degrees off
    nx, ny = s[0] + dx, s[1] + dy
    if solid(nx, ny):
        return s, STEP + BUMP, True                    # bumped: stays put
    return (nx, ny), STEP, False

def q_learning(episodes, rng, slip_range=(0.0, 0.0), alpha=0.5, epsilon=0.1):
    Q = {}
    log = []
    for ep in range(episodes):
        slip = rng.uniform(*slip_range)
        s, steps, bumps = START, 0, 0
        while s != GOAL and steps < 2000:
            q = Q.setdefault(s, [0.0] * 4)
            a = rng.randrange(4) if rng.random() < epsilon else max(range(4), key=q.__getitem__)
            s2, r, bumped = move(s, a, rng, slip)
            q2 = 0.0 if s2 == GOAL else max(Q.setdefault(s2, [0.0] * 4))
            q[a] += alpha * (r + q2 - q[a])            # the Q-learning update
            s, steps, bumps = s2, steps + 1, bumps + bumped
        log.append((steps, bumps))
    return Q, log

def run_policy(Q, rng, slip=0.0, limit=200):
    s, steps, bumps = START, 0, 0
    while s != GOAL and steps < limit:
        a = max(range(4), key=Q.get(s, [0.0] * 4).__getitem__)
        s, _, bumped = move(s, a, rng, slip)
        steps, bumps = steps + 1, bumps + bumped
    return s == GOAL, steps, bumps

def shortest_steps():
    """Breadth-first search, as in lesson 3, for comparison."""
    dist, todo = {START: 0}, deque([START])
    while todo:
        s = todo.popleft()
        for dx, dy in MOVES:
            n = (s[0] + dx, s[1] + dy)
            if not solid(*n) and n not in dist:
                dist[n] = dist[s] + 1
                todo.append(n)
    return dist[GOAL]

rng = random.Random(3)
Q, log = q_learning(500, rng)
print("Step 3: Q-learning in the simulated room, 500 practice runs")
for ep in (1, 2, 5, 20, 50, 100, 500):
    steps, bumps = log[ep - 1]
    print(f"  run {ep:3d}: {steps:4d} moves, {bumps:3d} bumps")
print(f"  bumps during all practice: {sum(b for _, b in log)}")
ok, steps, bumps = run_policy(Q, rng)
print(f"  after practice: reaches the desk {ok}, {steps} moves = {steps*0.2:.1f} m,"
      f" {bumps} bumps; shortest possible {shortest_steps()} moves")
```

Output:

```
Step 3: Q-learning in the simulated room, 500 practice runs
  run   1: 1557 moves,  66 bumps
  run   2:  687 moves,  24 bumps
  run   5:  574 moves,  11 bumps
  run  20:  458 moves,   9 bumps
  run  50:  193 moves,   4 bumps
  run 100:  157 moves,   2 bumps
  run 500:   37 moves,   0 bumps
  bumps during all practice: 766
  after practice: reaches the desk True, 33 moves = 6.6 m, 0 bumps; shortest possible 33 moves
```

The first run is a mess: 1,557 moves and 66 bumps, wandering the room with no idea where anything is. But every bump and every dead end changed some Q values, so the second run took less than half as long. By run 100 it was down to 157 moves and 2 bumps, and by run 500 it was close to the best possible, with no bumps. Those runs still include the random 10% exploring moves, so they are a little longer than the robot's best. When it drives its best guess with no exploring, it takes 33 moves (6.6 m) with no bumps, exactly the shortest route breadth-first search finds.

So the robot has learnt the route that lesson 3's planner would have computed. Why bother, when a planner does it in a millisecond from a map? Because here there was **no map**. The robot learnt it from the scores alone. That is what makes learning useful where there is no model to plan with: how hard to push a leg on loose gravel, how to turn a cube in a hand, how much a slippery floor spoils a turn.

Look at the cost, though: **766 bumps** to learn one route across one room. On a real robot, that is 766 times it drove into a wall or the furniture.

## Step 4: practise in a simulator first

That is why robots do most of their practice in a **simulator**: a program that imitates the robot and its world. In a simulator, mistakes are free, nothing breaks, and you can run thousands of tries faster than real time and many robots at once. Step 3 *was* a simulator: the grid was the room, as far as the robot knew.

Rudin and colleagues trained the four-legged ANYmal robot to walk this way, with thousands of simulated robots in parallel on one graphics card: training for flat ground took under four minutes and for uneven ground twenty minutes, and the result then ran on the real robot ([Rudin et al., 2021](#sources)). See [quadruped robot](/atlas/concept/quadruped-robot) and [Isaac Sim](/atlas/concept/isaac-sim).

There is a catch, and it has a name: the **reality gap**, or the [sim-to-real](/atlas/concept/sim-to-real) problem. No simulator is exactly the real world. Our grid assumed every move goes exactly where it was told. Now put the robot on the real floor, where 15% of moves slip 90° sideways (a smooth floor, a wheel on a cable). We train two robots, each for 3,000 practice runs: one in the perfect simulator, one in a simulator where the slip changes at random on every run, from none to 30%. Then we test both 1,000 times on a stand-in for the real, slippery floor (still in code, with the slip fixed at 15%).

```python
# The real floor is not the simulator: 15% of moves slip sideways.
REAL_SLIP = 0.15

def test_in_real_room(Q, rng, trips=1000):
    done = moves = bumps = 0
    for _ in range(trips):
        ok, m, b = run_policy(Q, rng, slip=REAL_SLIP)
        done, moves, bumps = done + ok, moves + m, bumps + b
    return done / trips, moves / trips, bumps / trips

print("Step 4: practise in the simulator, then drive the real (slippery) floor")
for label, slip_range in (("perfect simulator", (0.0, 0.0)),
                          ("simulator with random slip 0-30%", (0.0, 0.3))):
    rng = random.Random(4)
    Q, log = q_learning(3000, rng, slip_range=slip_range)
    done, moves, bumps = test_in_real_room(Q, rng)
    print(f"  trained in {label:33s}: arrives {done:6.1%}, {moves:5.1f} moves,"
          f" {bumps:4.2f} bumps per trip")
```

Output:

```
Step 4: practise in the simulator, then drive the real (slippery) floor
  trained in perfect simulator                : arrives 100.0%,  42.7 moves, 0.90 bumps per trip
  trained in simulator with random slip 0-30% : arrives 100.0%,  45.4 moves, 0.03 bumps per trip
```

The robot trained in the perfect simulator still gets to the desk, but it now bumps into something almost once per trip on average (0.90 bumps per trip), against none in its simulator. Its route runs right along the partition wall and the edge of the doorway, because in a perfect world that costs nothing. On a slippery floor, a sideways slip next to a wall is a bump.

The robot trained with random slip bumps about 27 times less often (0.03 bumps per trip against 0.90; the unrounded ratio is 27). It learnt to keep a square away from the partition and to go through the middle of the doorway, which makes its route 37 moves instead of 33. It never saw the real floor's exact 15%; it had practised on so many different floors that the real one was just another one.

This trick is **[domain randomization](/atlas/concept/domain-randomization)**: change the simulator at random during training, so the real world looks like one more variation. Tobin and colleagues showed it working for camera images, training an object detector only on simulated pictures with deliberately unrealistic, random textures; it found real objects to within 1.5 cm ([Tobin et al., 2017](#sources)). OpenAI used an automatic version, which makes the simulated worlds steadily harder, to train a robot hand, in simulation only, to carry out the turns of a Rubik's cube solution worked out by a standard solver ([OpenAI et al., 2019](#sources)).

## Learning safely

A learning robot will try things, and some of them will be bad. That is the point of exploring, and it is also the danger. *Concrete Problems in AI Safety* lists **safe exploration** as its own problem: a learner needs to explore without doing something harmful it cannot undo ([Amodei et al., 2016](#sources)).

Sutton and Barto show a small version of it. In their "cliff walking" grid, Q-learning learns the shortest path, right along the edge of a cliff. While it keeps exploring, its random moves occasionally take it over the edge. A related method, Sarsa, learns from the moves it actually makes, random ones included, so it learns a longer path further from the edge and falls off less often while it is still exploring ([Sutton & Barto, example 6.6](#sources)). Learning the best route and learning a safe way to behave while still learning are not the same thing.

On real robots the answer is layers:

- **Practise where mistakes are cheap**: in simulation first, then slowly, with padding and a person watching, on the real robot.
- **Keep the safety layer outside the learner.** The Collision Monitor from lesson 4 sits just before the motors and can stop or slow the robot whatever a planner or a learnt policy asks for, provided their commands are routed through it; it is not a certified safety system ([Collision Monitor README](#sources)). A learnt controller should never be the only thing between the robot and a person.
- **Never let it learn the stop.** As in lesson 5, stopping is not something to optimise or to ask about. The emergency stop is outside every learning system.

The next lesson is about safety near people in its own right.

## Learning from people, not just from scores

Trial and error is slow, and some tasks are hard to score: how do you write a reward for "fold this towel neatly"? Often it is easier to **show** the robot. In **learning from demonstration**, a person drives or guides the robot through the task a few times, and the robot learns to do what it saw. The simplest version, **[behaviour cloning](/atlas/concept/behavior-cloning)**, treats the person's actions as the right answers to copy. Argall and colleagues' survey describes the field and its main approaches ([Argall et al., 2009](#sources)). See also [imitation learning](/atlas/concept/imitation-learning).

The two ideas work well together. Demonstrations can get the robot close to a good behaviour quickly; practice with a reward can then improve on the demonstrations and on the situations nobody showed it.

## How ROS 2 does it

ROS 2 does not include a reinforcement learning library. The learning usually happens in a separate set of tools, and ROS 2 runs the result:

- **A simulator** imitates the robot and its world: [Gazebo](/atlas/concept/gazebo-simulator), or a GPU simulator such as [Isaac Sim](/atlas/concept/isaac-sim) with a learning framework on top. Isaac Lab, which runs on Isaac Sim, describes itself as "a unified and modular framework for robot learning" covering reinforcement learning and learning from demonstrations ([Isaac Lab](#sources)).
- **A standard interface** connects the task to the learner. Gymnasium (the maintained fork of OpenAI's Gym) is "an API standard for reinforcement learning with a diverse collection of reference environments" ([Gymnasium](#sources)). It defines how a learner resets a task, sends an action and gets back a reward; the learning algorithms themselves come from a separate library.
- **The trained policy** (a table, as in Step 3, or more often a neural network) is then loaded into a ROS 2 node. It subscribes to the sensor topics, and on every cycle it turns what it senses into a velocity command. That command goes where a controller's output normally goes, ahead of the velocity smoother and the Collision Monitor, never straight onto `cmd_vel`, which in Nav2's example set-up is what the Collision Monitor writes ([Collision Monitor README](#sources)).
- **Everything from lesson 4 stays in place**, as long as the commands are routed through it. The Collision Monitor and the emergency stop treat a learnt policy's commands like any other controller's. As lesson 4 said, the Collision Monitor is not a certified safety system; on robots where safety is required, safety-rated hardware does that job.

A learnt policy does not have to replace everything. When there is a map, lesson 3's planners are still the right tool for finding a route; learning earns its place where there is no good model to plan with.

## When it goes wrong

- **It learns what you scored, not what you meant.** Step 2's robot was a perfect learner with a bad reward. Watch what the robot actually does, not just its score.
- **Too little exploring.** It settles on the first thing that seemed to work, like the third of Step 1's robots that tried the side door once, had an unlucky trip and never went back.
- **Too much exploring.** It keeps trying things it already knows are bad, and its average stays poor.
- **The reality gap.** It was perfect in simulation and bumps on the real floor (Step 4). Randomise the simulator, then test on the real robot carefully.
- **Practising on the real robot.** Hundreds of bumps (Step 3) is fine in a simulator and expensive in a living room.
- **The world changes.** A table of Q values learnt for one room can be wrong wherever something has moved. If the chair is moved onto the learnt route, a robot that has stopped learning drives into it again and again. The robot has to keep learning, or be retrained, like keeping a map up to date in lesson 1.
- **Too many squares.** A table works for 300 squares. A real robot's situation (position, speed, what every sensor reads) has far too many combinations for a table, so real systems replace the table with a neural network that estimates the values or picks the actions. That is **deep reinforcement learning**, and it needs far more practice, which is another reason for simulators.

## Going further

- **The full picture.** [Markov decision process](/atlas/concept/markov-decision-process) is the formal description of "situation, action, reward, next situation" that every method here assumes.
- **Q-learning in depth.** [Q-learning](/atlas/concept/q-learning), and the textbook's chapters 2 (choosing between options), 3 (rewards and returns) and 6 (Q-learning and Sarsa). The book is free to read online ([Sutton & Barto](#sources)).
- **From simulation to reality.** [Sim-to-real](/atlas/concept/sim-to-real) and [domain randomization](/atlas/concept/domain-randomization).
- **Learning from people and from language.** [Imitation learning](/atlas/concept/imitation-learning), and [vision-language-action models](/atlas/concept/vision-language-action-model), which learn from very large collections of robot demonstrations.

## Try it

- **Change ε** in Step 1 to 0.05 and 0.2. Where is the best trade-off between finding route B and keeping the average trip short?
- **Make the bump cheaper**: in Step 2, try a penalty of 5 instead of 20. Do the robots still give up the side door? At what penalty do they switch?
- **Move the doorway** in Step 3: open the partition lower down instead (change which rows of `ROOM` have no `#` in column 10). The robot has never seen this room. How many practice runs does it need now?
- **Stop exploring**: set `epsilon=0.0` in Step 3's `q_learning`. The practice runs still get shorter (every Q starts at 0 and every move costs −1, so untried moves look better than tried ones), but the final test may never reach the desk. Print the squares it visits. Why can a robot that keeps learning escape a loop that a robot that has stopped learning cannot?
- **A slipperier floor**: in Step 4, set `REAL_SLIP = 0.3`. How do the two robots compare now?
- **Read more in the Atlas**: [reinforcement learning](/atlas/concept/reinforcement-learning), [reward shaping](/atlas/concept/reward-shaping), [machine learning](/atlas/concept/machine-learning).

## What's next

The robot can now improve by practising, and you have seen how a learning robot can go wrong: a careless reward, too little exploring, a simulator that is too perfect, mistakes made on real furniture. Next, in [Safe robots](/courses/robot-intelligence/07-safe-robots), we look at how robots are made safe to work around people, whether their behaviour was written by hand or learnt.

## Sources

1. R. S. Sutton and A. G. Barto, [*Reinforcement Learning: An Introduction*](http://incompleteideas.net/book/the-book-2nd.html), 2nd edition, MIT Press, 2018 (free online edition: definition of reinforcement learning, "trial-and-error search and delayed reward" as its two most important distinguishing features, and the exploration–exploitation dilemma, chapter 1; the incremental update NewEstimate ← OldEstimate + StepSize [Target − OldEstimate], equation 2.4, and ε-greedy action selection, chapter 2; "The reward signal is your way of communicating to the agent what you want achieved, not how you want it achieved", section 3.2; Q-learning (Watkins, 1989), equation 6.8, and the cliff walking comparison of Sarsa and Q-learning with ε = 0.1, example 6.6).
2. D. Amodei, C. Olah, J. Steinhardt, P. Christiano, J. Schulman and D. Mané, "Concrete Problems in AI Safety", [arXiv:1606.06565](https://arxiv.org/abs/1606.06565), 2016 (five practical research problems on accident risk, including "avoiding reward hacking" and "safe exploration").
3. N. Rudin, D. Hoeller, P. Reist and M. Hutter, "Learning to Walk in Minutes Using Massively Parallel Deep Reinforcement Learning", [arXiv:2109.11978](https://arxiv.org/abs/2109.11978), 2021 (thousands of simulated robots in parallel on a single workstation GPU; ANYmal policies for flat terrain "in under four minutes, and in twenty minutes for uneven terrain"; transferred to the real robot).
4. J. Tobin, R. Fong, A. Ray, J. Schneider, W. Zaremba and P. Abbeel, "Domain Randomization for Transferring Deep Neural Networks from Simulation to the Real World", [arXiv:1703.06907](https://arxiv.org/abs/1703.06907), 2017 (object detector trained only on simulated images with non-realistic random textures, "accurate to 1.5cm" on real images; "With enough variability in the simulator, the real world may appear to the model as just another variation").
5. OpenAI, I. Akkaya, M. Andrychowicz, M. Chociej, M. Litwin et al., "Solving Rubik's Cube with a Robot Hand", [arXiv:1910.07113](https://arxiv.org/abs/1910.07113), 2019 (automatic domain randomization; "models trained only in simulation can be used to solve a manipulation problem of unprecedented complexity on a real robot").
6. B. D. Argall, S. Chernova, M. Veloso and B. Browning, "A survey of robot learning from demonstration", *Robotics and Autonomous Systems* 57(5), 469–483, 2009, [doi:10.1016/j.robot.2008.10.024](https://doi.org/10.1016/j.robot.2008.10.024).
7. Isaac Lab documentation, [Welcome to Isaac Lab](https://isaac-sim.github.io/IsaacLab/main/index.html) ("a unified and modular framework for robot learning", covering reinforcement learning, learning from demonstrations and motion planning).
8. Farama Foundation, [Gymnasium documentation](https://gymnasium.farama.org/) ("An API standard for reinforcement learning with a diverse collection of reference environments"; "a maintained fork of OpenAI's Gym library").
9. Nav2, [Collision Monitor README](https://github.com/ros-navigation/navigation2/blob/main/nav2_collision_monitor/README.md) (works from sensor data, "bypassing the costmap and trajectory planners"; "does not provide hard real-time safety certifications").
