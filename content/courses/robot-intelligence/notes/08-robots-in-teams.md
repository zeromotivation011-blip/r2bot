---
updated: 2026-12-05
reviewed: 2026-12-05
---

## The idea in one sentence

A **robot team** works when three things are decided well: which robot does which job, how the robots share the same floor without blocking each other, and what happens when one of them goes quiet or breaks down.

## The plan

The quiz for this lesson gives one reason teams exist, one rule that makes them work, and one thing a good team does when a robot fails: several robots can finish a big job sooner by sharing it out, robots in a team must share information so that they do not clash, and when one robot breaks down its work is passed to the others. This note turns all three ideas into something you can run and measure, and then shows where you meet them in real fleets.

We build it up in four steps and test each one:

1. **Who does which job?** Sharing out jobs between robots, from three jobs to nine, and why "fairest", "shortest" and "fastest" are three different answers.
2. **Sharing one corridor.** Two robots that each plan a perfect route can still meet head-on. Planning in time as well as space fixes it, and the order in which robots plan matters.
3. **When a robot goes quiet.** How the rest of the team notices that a robot has broken down, and the price of noticing too quickly.
4. **Are more robots always faster?** Adding robots to a warehouse loop until the extra ones stop helping, and finding out why.

Then: swarms of very simple robots, how fleets of robots from different makers share a building, how ROS 2 runs several robots at once, and what goes wrong.

Every number below comes from running the code shown, top to bottom as one script. It needs only Python 3 and its standard library. Where the code uses random numbers it starts from a fixed seed, so you get the same numbers. The positions, the Wi-Fi figures and the breakdown rate are made up for this note, and the note says so where they appear. The methods are the real ones; the numbers are there to show how they behave.

## The set-up

The robots are the ones from the earlier lessons: round, 44 cm across, each driving itself with Nav2 (lessons 3 and 4), each with its own safety layer (lesson 7). Now there are several of them in the same office or warehouse, and jobs keep arriving: take this parcel to room 12, fetch that tray, carry a box to the loading bay.

One person could run a single robot by hand: tell it where to go, watch it get there. With three robots and dozens of jobs an hour, nobody can do that, and a robot that only looks after itself will waste time, get in the way, or sit in a doorway that another robot needs. So something must make decisions for the team. That something can be a central computer that tells every robot what to do (**centralised**), or the robots can agree among themselves by sending each other messages (**decentralised**). Real systems usually mix the two, and we will see both.

## Step 1: who does which job?

The first decision is **task allocation**: which robot does which job. It sounds like common sense, until you write down what "best" means.

Researchers sort these problems by three questions, a scheme from a widely cited 2004 paper by Brian Gerkey and Maja Matarić ([Gerkey and Matarić](#sources)):

- Can a robot do one job at a time, or several? "ST means that each robot is capable of executing as most one task at a time" (the original has that typo for "at most"), and MT means some robots can do several at once.
- Does a job need one robot, or several together? "SR means that each task requires exactly one robot to achieve it", while MR means some jobs need a group, like two robots carrying a table.
- Do we only assign the jobs we have right now, or plan ahead? Instantaneous assignment (IA) is when the information available "permits only an instantaneous allocation of tasks to robots, with no planning for future allocations"; time-extended assignment (TA) is when more is known, "such as the set of all tasks that will need to be assigned".

Our delivery robots carry one thing at a time and every job needs one robot, so they are **ST-SR**. Let us start with the simplest case, IA: three robots, three jobs that arrive at the same moment, each robot takes one.

What does "best" mean here? One reasonable answer: the fewest metres driven in total. The obvious method is **greedy**: find the robot-job pair that is closest, give that job to that robot, and repeat with what is left.

```python
import heapq
import itertools
import math
import random

print("Step 1: who does which job?")

# Three robots in an office, positions in metres (x, y).
ROBOTS = {"R1": (0.0, 0.0), "R2": (12.0, 0.0), "R3": (6.0, 10.0)}
# Three jobs that arrive at the same moment.
JOBS = {"J1": (11.0, 1.0), "J2": (20.0, 2.0), "J3": (0.0, 9.0)}

def dist(a, b):
    # Straight-line distance. A real robot would use the length of the
    # path its planner finds (lesson 3); the method is the same.
    return math.hypot(a[0] - b[0], a[1] - b[1])

cost = {(r, j): dist(ROBOTS[r], JOBS[j]) for r in ROBOTS for j in JOBS}
for r in ROBOTS:
    print(" ", r, " ".join(f"{j} {cost[r, j]:5.1f} m" for j in JOBS))

def greedy(cost, robots, jobs):
    # Take the cheapest robot-job pair, remove both, repeat.
    free_r, free_j, plan = set(robots), set(jobs), {}
    while free_r and free_j:
        r, j = min(((r, j) for r in free_r for j in free_j),
                   key=lambda p: cost[p])
        plan[r] = j
        free_r.remove(r)
        free_j.remove(j)
    return plan

def best(cost, robots, jobs):
    # Try every way of giving one job to each robot. Fine for 3 robots
    # (6 ways); the Hungarian method gets the same answer without trying them all.
    robots = list(robots)
    options = (dict(zip(robots, p)) for p in itertools.permutations(jobs))
    return min(options, key=lambda plan: sum(cost[r, j] for r, j in plan.items()))

for name, plan in (("greedy", greedy(cost, ROBOTS, JOBS)),
                   ("best", best(cost, ROBOTS, JOBS))):
    total = sum(cost[r, j] for r, j in plan.items())
    pairs = ", ".join(f"{r}->{plan[r]}" for r in sorted(plan))
    print(f"  {name:6s} {pairs}  total {total:5.1f} m")

for n in (3, 5, 10, 20):
    print(f"  {n:2d} robots, {n:2d} jobs: {math.factorial(n):,} ways to try")
```

```
Step 1: who does which job?
  R1 J1  11.0 m J2  20.1 m J3   9.0 m
  R2 J1   1.4 m J2   8.2 m J3  15.0 m
  R3 J1  10.3 m J2  16.1 m J3   6.1 m
  greedy R1->J2, R2->J1, R3->J3  total  27.6 m
  best   R1->J1, R2->J2, R3->J3  total  25.4 m
   3 robots,  3 jobs: 6 ways to try
   5 robots,  5 jobs: 120 ways to try
  10 robots, 10 jobs: 3,628,800 ways to try
  20 robots, 20 jobs: 2,432,902,008,176,640,000 ways to try
```

Greedy is wrong here, and the reason is worth seeing. R2 is only 1.4 m from J1, the closest pair on the board, so greedy gives J1 to R2. But R2 is also the only robot anywhere near J2 (8.2 m). Once R2 has gone, J2 falls to R1, 20.1 m away. The best plan sends R2 to J2 instead: R1 now drives 11.0 m to J1 where R2 would have driven 1.4 m, but R2's 8.2 m to J2 replaces R1's 20.1 m, and the team saves 2.2 m overall. A greedy choice that looks perfect locally can cost the team.

The best answer here was found by trying every way of pairing robots with jobs: 6 ways for 3 robots. That stops working fast: 10 robots and 10 jobs have 3,628,800 pairings, and 20 have over two billion billion. Fortunately nobody has to try them all. Gerkey and Matarić point out that this case "is actually an instance of the Optimal Assignment Problem", a problem solved long ago: "Kuhn's (1955) Hungarian method" finds the best pairing in a time that grows only with the cube of the number of robots, and "problems with 300 robots and tasks can be solved in less than 1s", on a 700 MHz Pentium III ([Gerkey and Matarić](#sources)). They also note that "The Greedy algorithm is known to be 2-competitive" for this problem. In their version of it, robots try to get the most value from their jobs, and 2-competitive means greedy always gets at least half the best possible value. That guarantee does not carry over when the goal is the fewest metres, as in our example, where greedy has no such safety net.

The same paper makes a point that matters for robots that cannot rely on a central computer: the best pairing can also be reached by an **auction**, in which robots bid for jobs and the lowest bid wins; "a distributed auction-based approach (e.g., Bertsekas's (1990) Auction algorithm) will find the optimal allocation" ([Gerkey and Matarić](#sources)). Bidding needs only messages between the robots, which is why auctions are so common in multi-robot systems.

### Nine jobs, one after another

Real jobs do not come in neat groups of three. Suppose nine jobs are waiting and each robot will do several of them, one after another. Now each robot needs not just a set of jobs but an order to visit them in, and the choice of one robot affects the others. Gerkey and Matarić call this ST-SR-TA, "building a time-extended schedule of tasks for each robot", and warn that "Problems in this class are strongly NP-hard" ([Gerkey and Matarić](#sources)). They show it for a scheduling version of the problem; ours, with driving between jobs, is a multi-robot version of the travelling salesman problem, which is just as hard. Either way, no known method finds the best answer quickly once there are many robots and jobs. With 3 robots and 9 jobs we can still find it by brute force (19,683 ways to split the jobs, each robot visiting its share in the best order), and compare it with what quick methods give.

Two quick methods (in both, each robot then visits its own jobs in the best order):

- **Deal the jobs out in turn**, like cards: job 1 to R1, job 2 to R2, job 3 to R3, job 4 to R1 and so on. Every robot gets three jobs. It sounds fair.
- A **sequential auction**: offer the waiting jobs, let every robot bid what it would cost to add each job to its list, award the job with the lowest bid, and repeat until none are left. What a robot bids decides what the team is trying to do. We try two kinds of bid: *the extra metres this job adds to my route*, and *the time at which I would finish all my jobs if I took it*.

```python
print()
print("Step 1b: nine jobs, three robots, one after another")

random.seed(1)
TASKS = {f"T{i}": (round(random.uniform(0, 24), 1), round(random.uniform(0, 14), 1))
         for i in range(1, 10)}
NAMES = list(TASKS)

def route_length(start, order):
    here, total = start, 0.0
    for t in order:
        total += dist(here, TASKS[t])
        here = TASKS[t]
    return total

def best_order(start, tasks):
    # Shortest order to visit a set of tasks (no return trip). Tries every order;
    # fine for a handful of tasks.
    if not tasks:
        return [], 0.0
    order = min(itertools.permutations(tasks), key=lambda o: route_length(start, o))
    return list(order), route_length(start, order)

def summary(name, plan):
    lengths = {r: route_length(ROBOTS[r], plan[r]) for r in ROBOTS}
    total, longest = sum(lengths.values()), max(lengths.values())
    jobs = " ".join(f"{r}:{len(plan[r])}" for r in ROBOTS)
    print(f"  {name:26s} total {total:5.1f} m  last robot done after {longest:5.1f} m  ({jobs})")
    return total, longest

# (a) Deal the jobs out like cards, ignoring where anything is. Each robot
# then visits its three jobs in the best order, as in every plan below.
plan = {r: [] for r in ROBOTS}
for i, t in enumerate(NAMES):
    plan[list(ROBOTS)[i % 3]].append(t)
plan = {r: best_order(ROBOTS[r], plan[r])[0] for r in ROBOTS}
summary("deal out in turn", plan)

def auction(bid):
    # Sequential single-item auction: offer the jobs one at a time; each robot
    # bids what taking it would cost; the lowest bid wins. Each round, the job
    # with the lowest winning bid is awarded first.
    plan = {r: [] for r in ROBOTS}
    left = list(NAMES)
    while left:
        offers = []
        for t in left:
            for r in ROBOTS:
                order, length = best_order(ROBOTS[r], plan[r] + [t])
                offers.append((bid(r, plan, length), t, r, order))
        _, t, r, order = min(offers)
        plan[r] = order
        left.remove(t)
    return plan

def extra_distance(r, plan, new_length):
    return new_length - route_length(ROBOTS[r], plan[r])

def finish_time(r, plan, new_length):
    return new_length

summary("auction: least extra metres", auction(extra_distance))
summary("auction: earliest finish", auction(finish_time))

# Exact answers by trying every split of 9 jobs between 3 robots (3^9 = 19,683)
# with each robot's best order.
cache = {}
def best_len(r, group):
    key = (r, group)
    if key not in cache:
        cache[key] = best_order(ROBOTS[r], group)[1]
    return cache[key]

best_sum, best_max = None, None
for owners in itertools.product(list(ROBOTS), repeat=len(NAMES)):
    groups = {r: tuple(t for t, o in zip(NAMES, owners) if o == r) for r in ROBOTS}
    lengths = [best_len(r, groups[r]) for r in ROBOTS]
    s, m = sum(lengths), max(lengths)
    if best_sum is None or s < best_sum[0]:
        best_sum = (s, m, groups)
    if best_max is None or (m, s) < best_max[:2][::-1]:
        best_max = (s, m, groups)
for name, (s, m, groups) in (("best total distance", best_sum),
                             ("best finishing time", best_max)):
    jobs = " ".join(f"{r}:{len(groups[r])}" for r in ROBOTS)
    print(f"  {name:26s} total {s:5.1f} m  last robot done after {m:5.1f} m  ({jobs})")
```

```
Step 1b: nine jobs, three robots, one after another
  deal out in turn           total  87.0 m  last robot done after  36.1 m  (R1:3 R2:3 R3:3)
  auction: least extra metres total  37.4 m  last robot done after  22.0 m  (R1:1 R2:3 R3:5)
  auction: earliest finish   total  43.6 m  last robot done after  17.1 m  (R1:2 R2:3 R3:4)
  best total distance        total  36.8 m  last robot done after  28.6 m  (R1:1 R2:6 R3:2)
  best finishing time        total  44.2 m  last robot done after  16.5 m  (R1:3 R2:3 R3:3)
```

What the numbers say:

- **Dealing out in turn is terrible.** Three jobs each is fair to the robots and unfair to the jobs: 87.0 m in total, more than twice what is needed, even though each robot visits its three jobs in the best order. Each robot criss-crosses the office to reach jobs that happen to have its number.
- **"Shortest in total" and "done soonest" are different goals.** The plan with the fewest metres (36.8 m) gives R2 six jobs and keeps R1 almost idle, so the last job is not done until R2 has driven 28.6 m. The plan that finishes soonest (16.5 m for the slowest robot) spreads the work evenly but drives 44.2 m in total. Neither is wrong. A warehouse paying for battery and wear might want the first; a hospital waiting for a tray of medicines wants the second. You have to choose before you can optimise.
- **The auctions come close, and each matches its own goal.** Bidding "extra metres" ends 0.6 m (under 2%) above the shortest total; bidding "my finishing time" ends 0.6 m (under 4%) above the earliest finish. Each auction took nine rounds of bids, one per job, not 19,683 trials. And each is poor at the *other* goal, exactly like the exact plans.

Real fleet software lets you make that choice. In Open-RMF, an open-source "platform for multi-fleet robot management" built on ROS 2, a new task goes to the fleets, as the Open-RMF book describes it, by "a bidding process that is orchestrated by a Dispatcher node"; each fleet adapter replies with "a cost to accommodate the task", and the dispatcher picks the winner by criteria such as "fastest to finish, lowest cost, etc which can be configured" ([Open-RMF tasks](#sources)). That is our two kinds of bid, in production software.

## Step 2: sharing one corridor

Once each robot knows its jobs, it plans a route with A* as in lesson 3. Each route is the shortest possible for that robot, alone. The trouble is the word *alone*.

The research field that deals with this is called **multi-agent path finding (MAPF)**. A 2019 paper written by many of the field's researchers to agree on common definitions defines five kinds of clash; three of them matter most here ([Stern et al.](#sources)):

- A **vertex conflict**: two robots "occupy the same vertex at the same time step", the same place at the same moment.
- A **swapping conflict**: two robots "swap locations in a single time step", driving through each other head-on.
- A **following conflict**: one robot moves into a place that another robot has just left. Whether this is allowed depends on the robots: in our simple grid below it is (a robot may drive into a cell in the same second another drives out), but real robots need the safety gap of lesson 7, so in practice the cells are made big enough to include it.

The same paper names the two usual ways to score a team's plan: the **makespan**, "the number of time steps required for all agents to reach their target", and the **sum of costs**, the total of every robot's own time ([Stern et al.](#sources)). They are Step 1's "done soonest" and "shortest in total" again.

Here is the simplest place where it all goes wrong: a corridor one robot wide, with one pocket off it where a robot can tuck in. Robot A starts at the left end and wants the right end; robot B wants to go the other way. Cells are written row then column, so `16` is row 1, column 6, and the pocket is `26`.

```
###########
#A.......B#     row 1: the corridor, columns 1 to 9
######.####     row 2: the pocket, column 6
###########
```

The fix is to plan in **space and time**. A robot's search no longer asks only "where can I go next?", but "where can I be at time 1, at time 2, ...?", and "stay where you are for one step" becomes a move like any other. When a robot has planned, it marks each place it will be at each moment in a shared **reservation table**, and robots that plan later treat those place-times as walls. This method, called Cooperative A*, comes from a 2005 paper on moving many characters through computer-game maps: "After each agent's route is calculated, the states along the route are marked into a reservation table. Entries in the reservation table are considered impassable and are avoided during searches by subsequent agents" ([Silver](#sources)). Our version also reserves each move, so a robot planning later cannot drive head-on through one that planned earlier.

```python
print()
print("Step 2: sharing one corridor")

GRID = [
    "###########",
    "#.........#",   # a corridor one robot wide, cells (1, 1) to (1, 9)
    "######.####",   # one pocket off it, at (2, 6)
    "###########",
]
FREE = {(r, c) for r, row in enumerate(GRID) for c, ch in enumerate(row) if ch == "."}
MOVES = [(0, 0), (0, 1), (0, -1), (1, 0), (-1, 0)]  # wait, right, left, down, up
HORIZON = 40

def plan_alone(start, goal):
    # Shortest path ignoring everyone else (breadth-first search on the grid).
    prev, frontier = {start: None}, [start]
    while frontier:
        nxt = []
        for cell in frontier:
            for dr, dc in MOVES[1:]:
                n = (cell[0] + dr, cell[1] + dc)
                if n in FREE and n not in prev:
                    prev[n] = cell
                    nxt.append(n)
        frontier = nxt
    path, cell = [], goal
    while cell is not None:
        path.append(cell)
        cell = prev[cell]
    return path[::-1]

def at(path, t):
    # A robot that has arrived stays on its goal.
    return path[min(t, len(path) - 1)]

def conflicts(paths):
    found = []
    names = list(paths)
    T = max(len(p) for p in paths.values())
    for a, b in itertools.combinations(names, 2):
        for t in range(T):
            if at(paths[a], t) == at(paths[b], t):
                found.append(f"{a} and {b} both at {at(paths[a], t)} at t={t}")
            if (at(paths[a], t + 1) == at(paths[b], t) and
                    at(paths[b], t + 1) == at(paths[a], t) and
                    at(paths[a], t) != at(paths[a], t + 1)):
                found.append(f"{a} and {b} swap {at(paths[a], t)}<->{at(paths[b], t)} at t={t}")
    return found

def plan_in_time(start, goal, reserved_cells, reserved_moves):
    # Space-time A*: states are (cell, time). Cells and moves that robots planned
    # earlier have reserved are off limits. The robot may also wait.
    def h(cell):
        return abs(cell[0] - goal[0]) + abs(cell[1] - goal[1])
    # Among equally quick plans, prefer the one that drives the least
    # (waiting costs time but no energy or wear).
    open_list = [(h(start), 0, 0, start, [start])]
    seen = set()
    while open_list:
        _, moves, t, cell, path = heapq.heappop(open_list)
        if (cell, t) in seen or t >= HORIZON:
            continue
        seen.add((cell, t))
        if cell == goal and all((goal, k) not in reserved_cells for k in range(t, HORIZON)):
            return path  # it can stay on its goal from now on
        for dr, dc in MOVES:
            n = (cell[0] + dr, cell[1] + dc)
            if n not in FREE or (n, t + 1) in reserved_cells:
                continue
            if (n, cell, t) in reserved_moves:  # someone is coming the other way
                continue
            heapq.heappush(open_list, (t + 1 + h(n), moves + (n != cell), t + 1, n, path + [n]))
    return None

def plan_in_order(order, starts, goals):
    reserved_cells, reserved_moves, paths = set(), set(), {}
    for name in order:
        path = plan_in_time(starts[name], goals[name], reserved_cells, reserved_moves)
        if path is None:
            return paths, name
        paths[name] = path
        for t in range(HORIZON):
            reserved_cells.add((at(path, t), t))
            reserved_moves.add((at(path, t), at(path, t + 1), t))
    return paths, None

def show(paths):
    for name, path in paths.items():
        steps = " ".join(f"{c[0]}{c[1]}" for c in path)
        print(f"    {name}: {len(path) - 1:2d} steps  {steps}")

starts = {"A": (1, 1), "B": (1, 9)}
goals = {"A": (1, 9), "B": (1, 1)}
alone = {n: plan_alone(starts[n], goals[n]) for n in starts}
print("  each robot plans alone:")
show(alone)
for c in conflicts(alone)[:3]:
    print("    clash:", c)

paths, stuck = plan_in_order(["A", "B"], starts, goals)
print("  A plans first, B plans around A's reservations:")
show(paths)
if stuck:
    print(f"    {stuck}: no path within {HORIZON} steps")
print("    clashes:", len(conflicts(paths)),
      " total steps:", sum(len(p) - 1 for p in paths.values()),
      " all done at t =", max(len(p) - 1 for p in paths.values()))
```

```
Step 2: sharing one corridor
  each robot plans alone:
    A:  8 steps  11 12 13 14 15 16 17 18 19
    B:  8 steps  19 18 17 16 15 14 13 12 11
    clash: A and B both at (1, 5) at t=4
  A plans first, B plans around A's reservations:
    A:  8 steps  11 12 13 14 15 16 17 18 19
    B: 11 steps  19 18 17 16 16 26 16 15 14 13 12 11
    clashes: 0  total steps: 19  all done at t = 11
```

Planned alone, both robots take the same straight line and meet at column 5 after 4 steps. With reservations, A goes first and drives straight through in 8 steps. B, planning second, sees A's place-times as walls: it drives to the pocket, tucks in as A goes past, comes out behind A and carries on. B takes 11 steps instead of 8, and nothing clashes. Three extra steps bought a plan that works.

### When the order matters

Cooperative A* plans the robots one by one, and the order is a choice. Silver warns that "such algorithms are sensitive to the ordering of the agents", because a greedy plan for one robot can leave no plan for another ([Silver](#sources)). Here is the classic way it happens. Robot A starts in the pocket and its job is at column 4, in the middle of the corridor, where it will stop and stay. Robot B needs to get from one end of the corridor to the other.

```python
print()
print("  A robot that parks in the corridor")
starts = {"A": (2, 6), "B": (1, 1)}
goals = {"A": (1, 4), "B": (1, 9)}
for order in (["A", "B"], ["B", "A"]):
    paths, stuck = plan_in_order(order, starts, goals)
    print(f"  order {' then '.join(order)}:")
    show(paths)
    if stuck:
        print(f"    {stuck}: no path within {HORIZON} steps")
    else:
        print("    clashes:", len(conflicts(paths)))
```

```
  A robot that parks in the corridor
  order A then B:
    A:  3 steps  26 16 15 14
    B: no path within 40 steps
  order B then A:
    B:  8 steps  11 12 13 14 15 16 17 18 19
    A:  8 steps  26 26 26 26 26 26 16 15 14
    clashes: 0
```

If A plans first, it takes the quickest route: out of the pocket and two cells along, three steps in all, and parks at column 4. It is now a wall in a corridor one robot wide, for ever, and B has no path at all. If B plans first, B drives straight through, A waits in the pocket for 5 steps until B has passed, then drives out to its spot. Same robots, same corridor, same goals: one order works and the other fails.

The general lesson is in Silver's paper too. A robot that stops on its goal "in a narrow corridor ... may block off parts of the map to other agents", and robots "should continue to cooperate after reaching their destinations" ([Silver](#sources)). Practical ways out are to try a different order when one fails, to let robots move off their goals to let others pass, or to give the robot whose goal is in the way a lower priority.

Prioritised planning is fast but can fail even when a solution exists, as we just saw. Methods that never miss a solution exist: the best known, **Conflict-Based Search** (CBS), plans every robot alone, finds the first clash, and then searches over the two ways of resolving it (one robot or the other must avoid that place at that time), until no clashes are left ([Sharon et al.](#sources)). It finds the best plan, but the time it needs can grow very quickly with the number of robots in each other's way. The underlying reason is the size of the joint problem. Planning for all the robots together means searching over all their positions at once, and Silver counts roughly 10^(3n) such combinations for n robots on a 32 by 32 grid ([Silver](#sources)): every extra robot multiplies the search by about a thousand. This is why real warehouses design their floors to make the problem easier: one-way aisles, waiting spots, and routes that never ask two robots to pass in a space one robot wide.

## Step 3: when a robot goes quiet

A team must also cope with a robot that stops working. Its battery dies, its wheel jams, it loses its way. It was holding a job, and the job will not get done unless somebody notices.

How does a team notice that one robot has stopped? The robot will not say so: a broken robot is usually silent, the same problem as the frozen sensor in lesson 7. The standard answer is the one from lesson 7 turned round. Each robot sends a short **heartbeat** message, say once a second, to whoever hands out the jobs. Each job comes with a **lease**: if the dispatcher hears nothing from a robot for as long as the lease, it decides the robot has gone and gives the job to someone else.

How long should the lease be? Here are 10,000 two-minute jobs on a made-up link with the same 3% random loss as lesson 7's, but rarer, longer dropouts: about once every 10 minutes, the link goes silent for 1 to 15 seconds. One job in a hundred ends with the robot stuck.

```python
print()
print("Step 3: a robot breaks down holding a job")

# Each robot sends the dispatcher a heartbeat once a second while it works.
# The dispatcher gives each job a lease: if it hears nothing from the robot
# for as long as the lease, it decides the robot is gone and offers the job to
# another robot. The link is made up: 3% of heartbeats lost at random, as in
# lesson 7, and about once every 10 minutes it goes silent for 1 to 15 seconds.
JOB_SECONDS = 120     # each job takes two minutes
BREAKDOWN = 0.01      # 1 job in 100 ends with the robot stuck (made-up figure)
N_JOBS = 10_000

def run(lease, seed=3):
    rng = random.Random(seed)
    twice, noticed, never = 0, [], 0
    for _ in range(N_JOBS):
        broken_at = rng.randint(1, JOB_SECONDS) if rng.random() < BREAKDOWN else None
        missed, second, outage_until = 0, 0, 0
        while True:
            second += 1
            alive = broken_at is None or second < broken_at
            if alive and second > JOB_SECONDS:
                break                                  # job finished normally
            if second > outage_until and rng.random() < 1 / 600:
                outage_until = second + rng.randint(1, 15) - 1
            if alive and second > outage_until and rng.random() > 0.03:
                missed = 0                             # heartbeat arrived
            else:
                missed += 1
            if lease is not None and missed >= lease:
                if alive:
                    twice += 1                         # robot was fine: job done twice
                else:
                    noticed.append(second - broken_at)
                break
            if lease is None and not alive:
                never += 1                             # nobody will ever notice
                break
    avg = sum(noticed) / len(noticed) if noticed else None
    return twice, never, avg

print("  lease   jobs given out twice   stuck jobs never noticed   noticed after (avg)")
for lease in (None, 2, 5, 10, 20, 60):
    twice, never, avg = run(lease)
    label = "none" if lease is None else f"{lease:2d} s"
    after = "-" if avg is None else f"{avg:4.1f} s"
    print(f"  {label:>5}   {twice:20d}   {never:24d}   {after:>19}")
```

```
Step 3: a robot breaks down holding a job
  lease   jobs given out twice   stuck jobs never noticed   noticed after (avg)
   none                      0                        102                     -
    2 s                   2446                          0                 0.9 s
    5 s                   1271                          0                 3.9 s
   10 s                    700                          0                 8.9 s
   20 s                      1                          0                19.0 s
   60 s                      0                          0                58.9 s
```

It is lesson 7's trade-off in a new place:

- **No lease**: the dispatcher never gives a job out twice, and the 102 jobs whose robots broke down are never done. Nobody notices until a person asks where their parcel is.
- **2 s**: broken robots are noticed in about a second, but nearly a quarter of all jobs (2,446 of 10,000) are given out a second time, because losing two heartbeats in a row is common. A second robot drives off to do a job that the first is still doing.
- **20 s**: just one job in 10,000 is given out twice (two dropouts back to back, 9 s and then 15 s, which this link allows), and a broken robot is noticed about 19 seconds after it broke. For two-minute jobs that is a small delay.
- **60 s**: nothing given out twice, but a broken robot's job waits almost a minute before anyone notices, about 40 s longer than with a 20 s lease.

The right lease is a little longer than the longest silence a healthy robot can have, and that silence can be longer than the longest single dropout, because dropouts can come back to back. Measure the link before choosing, not after.

A job given out twice is usually wasted work, not a danger: each robot still has its own safety layer from lesson 7, which keeps it from hitting anything, whatever the dispatcher thinks. It matters more for things that only one robot can use at a time, such as a lift or a narrow door. That is why the safety of a team is built from the bottom up: every robot is safe on its own, and the team-level software, however clever, is not the thing that keeps people safe.

## Step 4: are more robots always faster?

The quiz says teams finish faster by sharing work. That is true, up to a point. Here is a small warehouse loop to find the point: a one-way, single-lane track of 40 cells, where a robot drives one cell a second, and a loading station where each robot stops for 6 seconds to be loaded (one delivery). Robots cannot overtake. Add robots one at a time and count the deliveries an hour.

```python
print()
print("Step 4: are more robots always faster?")

LOOP = 40      # cells in a one-way loop; a robot moves one cell per second
SERVICE = 6    # seconds a robot spends at a station being loaded
SECONDS = 4600

def simulate(n_robots, stations):
    # Robots drive round a single-lane loop and cannot overtake. A robot that
    # drives onto a station stops there for SERVICE seconds (one delivery), then
    # drives on. They start spread out evenly.
    pos = [round(i * LOOP / n_robots) % LOOP for i in range(n_robots)]
    busy = [0] * n_robots
    deliveries, waiting = 0, 0
    for _ in range(SECONDS):
        done = set()
        for i in range(n_robots):              # robots being loaded
            if busy[i] > 0:
                busy[i] -= 1
                done.add(i)
                if busy[i] == 0:
                    deliveries += 1
        moved = True
        while moved:                           # a robot may move into a cell that
            moved = False                      # another robot leaves this second
            occupied = {pos[j] for j in range(n_robots)}
            for i in range(n_robots):
                if i in done:
                    continue
                nxt = (pos[i] + 1) % LOOP
                if nxt not in occupied:
                    occupied.discard(pos[i])
                    pos[i] = nxt
                    occupied.add(nxt)
                    done.add(i)
                    moved = True
                    if nxt in stations:
                        busy[i] = SERVICE
        waiting += n_robots - len(done)        # stuck behind another robot
    return deliveries * 3600 / SECONDS, waiting / SECONDS

print("  robots   1 station: per hour  each  waiting   2 stations: per hour  each")
for n in (1, 2, 4, 6, 8, 10, 12, 16, 20):
    one, wait1 = simulate(n, {0})
    two, _ = simulate(n, {0, 20})
    print(f"  {n:6d}   {one:18.0f}  {one / n:4.0f}  {wait1:7.1f}   {two:20.0f}  {two / n:4.0f}")
lap = LOOP + SERVICE
print(f"  one robot: a lap takes {LOOP} s + {SERVICE} s at the station = {lap} s,"
      f" so {3600 / lap:.0f} deliveries an hour")
print(f"  a station serves one robot every {SERVICE} s + 1 s to drive off ="
      f" {SERVICE + 1} s, so at most {3600 / (SERVICE + 1):.0f} an hour")
```

```
Step 4: are more robots always faster?
  robots   1 station: per hour  each  waiting   2 stations: per hour  each
       1                   78    78      0.0                    138   138
       2                  157    78      0.0                    275   138
       4                  313    78      0.0                    553   138
       6                  469    78      0.0                    830   138
       8                  513    64      1.4                   1027   128
      10                  513    51      3.4                   1027   103
      12                  513    43      5.4                   1027    86
      16                  514    32      9.4                   1028    64
      20                  514    26     13.4                   1028    51
  one robot: a lap takes 40 s + 6 s at the station = 46 s, so 78 deliveries an hour
  a station serves one robot every 6 s + 1 s to drive off = 7 s, so at most 514 an hour
```

With one station:

- **Up to 6 robots, each new robot adds a full robot's worth**: 78 deliveries an hour each, because a lap is 46 seconds and nobody waits.
- **From 8 robots on, the total stops at 513 to 514 an hour** (the small gap below 514 is the start of the run, before the queue forms). The station is the limit: it serves one robot every 7 seconds (6 to load, 1 for the robot to drive off while the next drives on), which allows at most 514 an hour, however many robots you buy. The point where it bites is 514 / 78, between 6 and 7 robots.
- **Extra robots only queue.** With 20 robots, 13.4 of them on average are standing behind another robot at any moment, and each robot does a third of the work it did alone (26 an hour instead of 78).

With two stations the limit doubles, to about 1,028 an hour, and the same pattern repeats. The cure for a bottleneck is to widen the bottleneck, not to add robots in front of it.

Real fleets also slow each other in ways this loop leaves out: robots giving way at crossings, waiting for lifts, charging. The lesson stays the same: find the slowest shared resource (a station, a door, a lift, a charger, a corridor) and size the fleet to it. A team planner that ignores the shared resources will happily send ten robots to queue for one lift.

## Swarms: many simple robots, no boss

Everything so far has a dispatcher, a reservation table or a shared schedule. A different school of robot teams, **swarm robotics**, asks how far you can get with none of those: many simple robots, each following the same local rules and talking only to its neighbours, like ants or a flock of birds.

The best-known demonstration is the Kilobot swarm from Harvard. In 2014, Michael Rubenstein, Alejandro Cornejo and Radhika Nagpal reported 1,024 robots, "each just a few centimeters across, standing on three pin-like legs", that arranged themselves into shapes chosen by the researchers ([Rubenstein et al.](#sources), [Harvard SEAS](#sources)). Each robot "moves using two vibrating motors that allow it to slide across a surface on its rigid legs", and "An infrared transmitter and receiver allow it to communicate with a few of its neighbors and measure their proximity" ([Harvard SEAS](#sources)). Once the shape had been sent to the swarm, the robots needed "no micromanagement or intervention" ([Harvard SEAS](#sources)).

The interesting part is what a thousand cheap robots do wrong. Because the robots are so simple, their abilities "are more variable and less reliable" than those of conventional robots, as Rubenstein put it, and errors such as traffic jams and robots wandering off course "become much more common in a large group". The robots dealt with them themselves: "nearby robots sense the problem and cooperate to fix it" ([Harvard SEAS](#sources)). It is Step 3's idea at the scale of a crowd: assume something will fail, and make noticing it part of the design.

Swarms are mostly a research field today. Large fleets of warehouse robots in use today are usually coordinated centrally, by a system that sees the whole floor. See [swarm robotics](/atlas/concept/swarm-robotics), [formation control](/atlas/concept/formation-control) and [warehouse robotics](/atlas/concept/warehouse-robotics).

## Fleets in real buildings

In a real hospital or office, the robots often come from different makers: a cleaning robot from one company, delivery robots from another, each with its own fleet software. They still share the same corridors, lifts and doors. Without something above them, two fleets that never talk will meet in a corridor and block each other, which is Step 2 with nobody holding the reservation table.

Open-RMF (Robotics Middleware Framework) is the best-known open-source answer, built on ROS 2 ("The Open-RMF platform for multi-fleet robot management", with binary releases for ROS 2 Humble, Jazzy, Kilted and Rolling) ([Open-RMF](#sources)). Its documentation describes the same parts we built above ([Open-RMF core](#sources)):

- **A shared schedule.** "The traffic schedule is a centralized database of all the intended robot traffic trajectories in a facility." Note that it holds intended trajectories, the future: it is Step 2's reservation table, for a whole building and every fleet in it.
- **Negotiation instead of a fixed order.** When the schedule detects a coming clash, it notifies the fleets involved and "a negotiation between the fleet managers will begin". "Each fleet manager will submit its preferred itineraries, and each will respond with itineraries that can accommodate the others", and "A third-party judge (deployed by the system integrator) will choose the set of proposals that is considered preferable". That is Step 2's ordering problem, solved by asking every side for a plan that leaves room for the others, rather than by fixing the order in advance.
- **A fleet adapter for each maker's robots.** Each fleet connects through an adapter "that connects its fleet-specific API to the interfaces of the core RMF traffic scheduling", which also lets robots ask the building "to open doors, summon lifts, and wake up dispensers".
- **Bidding for tasks**, as in Step 1 (see the quotes there).

The documentation's own warning about doing without it is Step 2's parked robot: robots that share a space without a common schedule "will likely result in deadlocks when sharing the same navigable environment or resource" ([Open-RMF core](#sources)).

Factories and warehouses often use a different standard for the same job: **VDA 5050**, "An open standard for communication between mobile robot fleets and a central fleet control", developed in Germany by the automotive industry association VDA, the engineering federation VDMA and the Karlsruhe Institute of Technology's materials-handling institute, with the current published version 3.0.1 ([VDA 5050](#sources)). Its idea is a common language: any maker's vehicle can take orders from any maker's fleet control, so a factory is not locked to one supplier.

## How ROS 2 does it

Running several robots in ROS 2 raises a practical problem before any of the clever ones: if every robot listens for speed commands on a topic called `/cmd_vel`, which robot obeys which command?

- **Namespaces.** Each robot runs its nodes under its own name, so robot 1's commands are on `/robot1/cmd_vel` and robot 2's on `/robot2/cmd_vel`. Nav2's example for several simulated robots, `cloned_multi_tb3_simulation_launch.py`, takes a list of robots, each with a name and a starting pose, and uses each robot's name as its namespace to keep them apart ([Nav2 bringup](#sources)).
- **Separate transforms.** Each robot's coordinate frames (its `base_link`, its `odom`) must be kept apart too. One common way gives each robot its own transform topics inside its namespace (`/robot1/tf` instead of the shared `/tf`), so every robot can keep the usual frame names; the other gives the frames a prefix (`robot1/base_link`). The Nav2 bringup notes, written for its older Gazebo simulation, say it plainly: "It is essential to differentiate the tf's of the different robot" ([Nav2 bringup](#sources)).
- **Domain IDs.** ROS 2 nodes find each other automatically on a network, through DDS (see [DDS middleware](/atlas/concept/dds-middleware)). "ROS 2 nodes on the same domain can freely discover and send messages to each other, while ROS 2 nodes on different domains cannot", and "All ROS 2 nodes use domain ID 0 by default" ([ROS 2 domain ID](#sources)). Robots in one team share a domain so they can talk; two unrelated groups on the same network, such as two student teams in one lab, should each pick a different `ROS_DOMAIN_ID` (between 0 and 101 is the safe choice the documentation gives) so their robots do not hear each other.
- **A fleet layer on top.** Each robot runs its own Nav2 and its own safety layer; something like Open-RMF, or a fleet manager speaking VDA 5050, decides who does what and who goes first.

## When it goes wrong

- **Greedy assignment.** Giving each job to the closest free robot one at a time can strand a job far from everyone (Step 1). Use an assignment method or an auction.
- **The wrong goal.** Minimising total metres can leave one robot doing most of the work and the last job late; minimising finishing time costs more metres. Decide which one you want before tuning anything (Step 1).
- **Planning alone.** Every robot's route is perfect and the team still meets head-on in a narrow corridor (Step 2).
- **A robot parked in the way.** A robot that finishes its job in a corridor can block everyone else. Plan where robots wait, and let them move aside (Step 2).
- **Silent breakdowns.** A broken robot holding a job, and nobody notices. Use heartbeats and leases (Step 3).
- **A hair-trigger lease.** A lease shorter than a normal Wi-Fi hiccup gives jobs out twice all day (Step 3).
- **Buying robots for a bottleneck.** Past the limit of the slowest shared resource, more robots only make longer queues (Step 4).
- **Trusting the fleet software for safety.** The fleet manager decides where robots go; each robot's own safety layer decides that it does not hit anyone. Keep it that way (lesson 7).

## Going further

- **Planning routes.** [A* search](/atlas/concept/a-star-algorithm) and [path planning](/atlas/concept/path-planning) in the Atlas, and lesson 3 of this course.
- **Teams and swarms.** [Swarm robotics](/atlas/concept/swarm-robotics), [formation control](/atlas/concept/formation-control) and the [Kiva warehouse robots](/atlas/robot/kiva-warehouse-robots).
- **Robots in buildings.** [Autonomous mobile robots](/atlas/concept/autonomous-mobile-robot), [warehouse robotics](/atlas/concept/warehouse-robotics) and [Nav2](/atlas/concept/nav2).
- **The research.** Gerkey and Matarić's taxonomy for sharing out jobs, Stern et al. for the language of multi-agent path finding, and Silver's short, readable paper on Cooperative A* ([Sources](#sources)).

## Try it

- **A different job map.** In Step 1b, change `random.seed(1)` to another number. Do the two auctions still each come close to their own goal? Is dealing out in turn ever good?
- **Mix the goals.** Write a bid that is half extra metres and half finishing time. Where does its result fall between the two exact plans?
- **A second pocket.** In Step 2, change the `#` at column 2 of the third string of `GRID` (`"######.####"`, row 2) to `.` to make a second pocket. Does the parked-robot scene now work in the order A then B? Explain why or why not before you run it.
- **Flip the order back.** In the parked-robot scene, try the order `["A", "B"]` but give A the goal `(2, 6)` (staying in the pocket). What changes?
- **A worse Wi-Fi.** In Step 3, make dropouts last up to 40 s (`rng.randint(1, 40)`). Which lease would you choose now?
- **Longer loading.** In Step 4, set `SERVICE = 12`. At how many robots does one station stop helping? Check your answer with arithmetic before running it.

## What's next

The robots can now share out jobs, share a corridor and notice when one of them fails. That completes the robot's "intelligence": maps, knowing where it is, planning, dodging, listening, learning, staying safe and working in a team. Next, in [Design your own robot](/courses/robot-intelligence/09-design-your-own-robot), you put the pieces together and design a robot of your own.

## Sources

1. B. P. Gerkey and M. J. Matarić, "A formal analysis and taxonomy of task allocation in multi-robot systems", *International Journal of Robotics Research* 23(9):939–954, September 2004, [doi:10.1177/0278364904045564](https://doi.org/10.1177/0278364904045564); read in the [author's copy](https://cse-robotics.engr.tamu.edu/dshell/cs689/papers/gerkey04formal.pdf): the ST/MT, SR/MR and IA/TA definitions (section 5); ST-SR-IA "is actually an instance of the Optimal Assignment Problem (OAP)"; "Kuhn's (1955) Hungarian method"; "problems with 300 robots and tasks can be solved in less than 1s"; "a distributed auction-based approach (e.g., Bertsekas's (1990) Auction algorithm) will find the optimal allocation"; "The Greedy algorithm is known to be 2-competitive for the OAP"; ST-SR-TA is "building a time-extended schedule of tasks for each robot" and "Problems in this class are strongly NP-hard".
2. R. Stern, N. Sturtevant, A. Felner, S. Koenig, H. Ma, T. Walker, J. Li, D. Atzmon, L. Cohen, T. K. S. Kumar, E. Boyarski and R. Barták, "Multi-Agent Pathfinding: Definitions, Variants, and Benchmarks", [arXiv:1906.08291](https://arxiv.org/abs/1906.08291), 2019 (vertex, edge, following, cycle and swapping conflicts; makespan and sum of costs).
3. D. Silver, "Cooperative Pathfinding", *Proceedings of the First Artificial Intelligence and Interactive Digital Entertainment Conference* (AIIDE 2005), [AAAI](https://ojs.aaai.org/index.php/AIIDE/article/view/18726) (the reservation table; "such algorithms are sensitive to the ordering of the agents"; agents that sit on their destination "in a narrow corridor"; centralised planning is centralised planning faces roughly 10^(3n) states for n agents on a 32 by 32 grid).
4. G. Sharon, R. Stern, A. Felner and N. R. Sturtevant, "Conflict-based search for optimal multi-agent pathfinding", *Artificial Intelligence* 219:40–66, 2015, [doi:10.1016/j.artint.2014.11.006](https://doi.org/10.1016/j.artint.2014.11.006).
5. Open-RMF, [Tasks in RMF](https://osrf.github.io/ros2multirobotbook/task.html), *Programming Multiple Robots with ROS 2* ("tasks are awarded to robot fleets based on the outcome of a bidding process that is orchestrated by a Dispatcher node"; BidNotice and BidProposal "with a cost to accommodate the task"; "fastest to finish, lowest cost, etc which can be configured"; described for "RMF version 21.04 and above").
6. Open-RMF, [RMF Core Overview](https://osrf.github.io/ros2multirobotbook/rmf-core.html), *Programming Multiple Robots with ROS 2* (the traffic schedule as "a centralized database of all the intended robot traffic trajectories in a facility"; conflict notices and negotiation between fleet managers; the third-party judge; fleet adapters; "to open doors, summon lifts, and wake up dispensers"; "will likely result in deadlocks when sharing the same navigable environment or resource").
7. Open-RMF, [README](https://github.com/open-rmf/rmf) ("The Open-RMF platform for multi-fleet robot management"; supported ROS 2 distributions Humble, Jazzy, Kilted and Rolling).
8. VDA 5050, [README](https://github.com/VDA5050/VDA5050) ("An open standard for communication between mobile robot fleets and a central fleet control"; developed by the VDA, the VDMA and the IFL at the Karlsruhe Institute of Technology; version 3.0.1).
9. Nav2, [nav2_bringup README](https://github.com/ros-navigation/navigation2/blob/main/nav2_bringup/README.md) (multi-robot simulation, `cloned_multi_tb3_simulation_launch.py`; "It is essential to differentiate the tf's of the different robot") and [cloned_multi_tb3_simulation_launch.py](https://github.com/ros-navigation/navigation2/blob/main/nav2_bringup/launch/cloned_multi_tb3_simulation_launch.py) ("robot name(which is namespace)").
10. ROS 2 documentation, [The ROS_DOMAIN_ID](https://docs.ros.org/en/jazzy/Concepts/Intermediate/About-Domain-ID.html) (Jazzy; read in the [ros2_documentation source](https://github.com/ros2/ros2_documentation/blob/jazzy/source/Concepts/Intermediate/About-Domain-ID.rst)): nodes on the same domain "can freely discover and send messages to each other"; "All ROS 2 nodes use domain ID 0 by default"; "choose a domain ID between 0 and 101, inclusive".
11. M. Rubenstein, A. Cornejo and R. Nagpal, "Programmable self-assembly in a thousand-robot swarm", *Science* 345(6198):795–799, 15 August 2014, [doi:10.1126/science.1254295](https://doi.org/10.1126/science.1254295).
12. Harvard John A. Paulson School of Engineering and Applied Sciences, [A self-organizing thousand-robot swarm](https://seas.harvard.edu/news/self-organizing-thousand-robot-swarm), 14 August 2014 (1,024 robots; size, legs, vibration motors and infrared; "no micromanagement or intervention"; errors and self-correction).
