---
updated: 2026-12-04
reviewed: 2026-12-04
---

## The idea in one sentence

**Route planning** is how a robot finds a way from where it is to where it wants to be: it treats its map as a grid of squares, searches outward from the start, square by square, until it reaches the goal, and keeps the cheapest way it found, where "cheap" means short, and also not too close to anything it could hit.

## The plan

The first lesson gave the robot a map, and the second told it where it is on that map. Now it can ask the question the video asks: how do I get from A to B? This note builds a route planner step by step, in the order the ideas were discovered, and runs into every problem a real robot meets:

1. **Spread out like a wave**: breadth-first search, the simplest planner that always finds a way if there is one.
2. **Count real distance**: Dijkstra's algorithm, and why letting the robot move diagonally shortens the route.
3. **Aim at the goal**: A*, which finds the same shortest route while looking at under an eighth as many squares.
4. **The robot is not a point**: why a planner has to grow every obstacle by the robot's radius, and the gap it would otherwise try to squeeze through.
5. **Keep away from things**: costs instead of walls, the way the ROS 2 navigation stack (Nav2) does it.
6. **The way is blocked**: what "no path" costs, and why it is the most expensive answer.
7. **A goal you cannot stand on**: planning to the nearest reachable spot.

Then the note shows how Nav2, the navigation stack most ROS 2 robots use, puts these pieces together.

Every number below comes from running the code shown, top to bottom as one script (Python 3 with NumPy 2.5). Nothing in it is random, so you get the same numbers.

## The set-up

The room is the same 4 m × 3 m room as the last two lessons, as a grid of 5 cm squares (80 × 60 of them), with the walls round the edge, the chair and the low cupboard. One thing is new: a **partition wall** down the middle of the room, with two openings. Near the bottom there is a **40 cm gap**, and near the top a **60 cm doorway**. Remember those two numbers; they matter in Step 4.

The robot starts at (0.8 m, 1.8 m), on the left of the partition, just above and to the left of the chair. The goal is (3.6 m, 0.4 m), near the bottom-right corner, on the other side of the partition.

```python
import heapq
import math
from collections import deque

import numpy as np

RES = 0.05                     # 5 cm per cell
W, H = 80, 60                  # 80 x 60 cells = a 4 m x 3 m room

def make_room():
    world = np.zeros((H, W), dtype=bool)          # world[row=y, col=x]; True = solid
    world[0, :] = world[-1, :] = True             # outer walls
    world[:, 0] = world[:, -1] = True
    world[30:34, 20:24] = True                    # the chair, 20 cm x 20 cm
    world[10:14, 55:65] = True                    # the low cupboard, 50 cm x 20 cm
    world[:, 40] = True                           # a partition wall down the middle...
    world[6:14, 40] = False                       # ...with a 40 cm gap near the bottom
    world[46:58, 40] = False                      # ...and a 60 cm doorway near the top
    return world

world = make_room()

def to_cell(x_m, y_m):
    return int(x_m / RES), int(y_m / RES)

START, GOAL = to_cell(0.8, 1.8), to_cell(3.6, 0.4)
```

A planner needs to know which moves are allowed from a square. There are two common choices on a grid. With **4 moves** the robot can step up, down, left or right. With **8 moves** it can also step diagonally. A diagonal step is longer: by Pythagoras, √(1² + 1²) ≈ 1.41 squares.

One rule matters for a real robot: it must not cut a corner. If the square to the right and the square above are both free, a diagonal step up-and-right is fine. If either is solid, the diagonal step would scrape past the corner of a wall, so it is not allowed:

```python
N4 = [(1, 0), (-1, 0), (0, 1), (0, -1)]
N8 = N4 + [(1, 1), (1, -1), (-1, 1), (-1, -1)]

def neighbours(blocked, c, moves):
    x, y = c
    for dx, dy in moves:
        nx, ny = x + dx, y + dy
        if not (0 <= nx < W and 0 <= ny < H) or blocked[ny, nx]:
            continue
        if dx and dy and (blocked[y, nx] or blocked[ny, x]):
            continue                              # no squeezing diagonally past a corner
        yield (nx, ny), math.hypot(dx, dy)

def walk_back(came_from, c):
    path = [c]
    while c in came_from:
        c = came_from[c]
        path.append(c)
    return path[::-1]

def length_m(path):
    return sum(math.dist(a, b) for a, b in zip(path, path[1:])) * RES
```

Every planner below records, for each square it reaches, which square it came from (`came_from`). When it reaches the goal, it follows those records backwards to the start (`walk_back`) and reverses the list. That is the route.

## Step 1: spread out like a wave

The simplest idea that always works: start at the robot's square, visit all its neighbours, then all *their* neighbours, and so on, ring after ring, like a ripple spreading on a pond, until the ripple touches the goal. This is **breadth-first search** (BFS). It needs only a queue: squares join at the back and are examined from the front, so nearer squares are always examined first.

```python
def bfs(blocked, start, goal):
    frontier, came_from, seen, popped = deque([start]), {}, {start}, 0
    while frontier:
        c = frontier.popleft()
        popped += 1
        if c == goal:
            return walk_back(came_from, c), popped
        for n, _ in neighbours(blocked, c, N4):
            if n not in seen:
                seen.add(n)
                came_from[n] = c
                frontier.append(n)
    return None, popped

free_cells = int((~world).sum())
path, popped = bfs(world, START, GOAL)
print(f"Step 1: breadth-first search, 4 moves, {free_cells} free squares")
print(f"  path: {len(path) - 1} moves = {length_m(path):.2f} m, squares examined: {popped}")
```

```
Step 1: breadth-first search, 4 moves, 4430 free squares
  path: 84 moves = 4.20 m, squares examined: 4204
```

Two things to notice:

- **It found a way, and it is the fewest moves.** Because the ripple grows one step at a time, the first time it touches the goal is by the shortest route counted in moves: 84 steps of 5 cm, 4.20 m. If there were no route at all, the ripple would run out of squares and say so. A planner that is guaranteed to find a route whenever one exists, and to say so in finite time when none does, is called **complete**.
- **It looked almost everywhere.** It examined 4,204 of the 4,430 free squares, about 95% of the room, to find one route. The ripple spreads in every direction equally, including straight away from the goal. That is the cost of knowing nothing about where the goal is.

With only 4 moves, every route is a staircase of horizontal and vertical steps. The goal is 2.8 m to the right and 1.4 m down, so even with no walls in the way no 4-move route can be shorter than 2.8 + 1.4 = 4.2 m. This one has found exactly that.

## Step 2: count the real distance

BFS counts moves, and that only works when every move costs the same. Once the robot can move diagonally, a diagonal step (1.41 squares) costs more than a straight one (1 square), and "fewest moves" is no longer "shortest". The fix is to always examine next the square with the **smallest distance travelled so far**, not the one discovered first. That is **Dijkstra's algorithm**, published by Edsger Dijkstra in 1959 for finding shortest paths in any network where each link has a length that is never negative ([Dijkstra, 1959](#sources)).

The queue becomes a **priority queue** (Python's `heapq`): it always hands back the square with the lowest number. The same function also does Step 3 and Step 5, so it takes a few options now that are explained when they are used:

```python
def octile(a, b):
    dx, dy = abs(a[0] - b[0]), abs(a[1] - b[1])
    return max(dx, dy) + (math.sqrt(2) - 1) * min(dx, dy)

def search(blocked, start, goal, moves=N8, h=None, w=1.0, cell_cost=None):
    """Dijkstra when h is None, A* otherwise (weighted A* when w > 1).
    cell_cost multiplies the price of stepping into a square (Step 5)."""
    g = {start: 0.0}
    came_from, closed, popped = {}, set(), 0
    heap = [(0.0, start)]
    while heap:
        _, c = heapq.heappop(heap)
        if c in closed:
            continue
        closed.add(c)
        popped += 1
        if c == goal:
            return walk_back(came_from, c), g[c], popped
        for n, step in neighbours(blocked, c, moves):
            if cell_cost is not None:
                step *= cell_cost[n[1], n[0]]
            new_g = g[c] + step
            if new_g < g.get(n, math.inf):
                g[n] = new_g
                came_from[n] = c
                f = new_g + (w * h(n, goal) if h else 0.0)
                heapq.heappush(heap, (f, n))
    return None, math.inf, popped

print("\nStep 2: Dijkstra, 8 moves (diagonal costs 1.41)")
p4, _, n4 = search(world, START, GOAL, moves=N4)
print(f"  4 moves: {length_m(p4):.2f} m, squares examined: {n4}")
p8, _, n8 = search(world, START, GOAL)
print(f"  8 moves: {length_m(p8):.2f} m, squares examined: {n8}")
print(f"  straight line, ignoring walls: {math.dist(START, GOAL) * RES:.2f} m")
```

```
Step 2: Dijkstra, 8 moves (diagonal costs 1.41)
  4 moves: 4.20 m, squares examined: 4193
  8 moves: 3.50 m, squares examined: 4227
  straight line, ignoring walls: 3.13 m
```

`g` is the distance travelled from the start to each square, by the best way found so far. Whenever the search finds a shorter way to a square, it updates `g` and `came_from` and puts the square back in the queue with its new, lower number. The `closed` set holds squares whose shortest distance is final: once Dijkstra takes a square off the queue, no shorter way to it can turn up later, because every other square still waiting is already at least as far from the start.

- **With 4 moves, Dijkstra agrees with BFS**: 4.20 m. When every step costs the same, the two are the same idea.
- **With 8 moves, the route is 17% shorter**: 3.50 m instead of 4.20 m, because the robot can head diagonally towards the goal instead of zig-zagging. It is still longer than the 3.13 m straight line, because the partition and the chair are in the way.
- **It still looked almost everywhere**: 4,227 squares. Dijkstra is careful, not clever. It has no idea which direction the goal lies in.

## Step 3: aim at the goal

A person planning a route on a map does not search every street in the city equally. They look first at the streets that head towards the destination. **A\*** (say "A-star") gives a planner the same instinct. It was published in 1968 by Peter Hart, Nils Nilsson and Bertram Raphael at the Stanford Research Institute (SRI), where they were building Shakey, one of the first mobile robots to plan its own moves ([Hart, Nilsson & Raphael, 1968](#sources)).

A\* adds one number to Dijkstra's. For every square it keeps:

- **g**: the distance travelled from the start to here (the same as Dijkstra);
- **h**: a **guess** of the distance still to go, from here to the goal, called the **heuristic**.

It always examines next the square with the smallest **f = g + h**: the best guess of the whole trip through that square. Squares that lead away from the goal have a large h, so they wait at the back of the queue, and many are never examined at all.

The guess here is the **octile distance**: the length of the best 8-move route if there were no obstacles at all. Go diagonally until you are level with the goal in one direction, then straight. That is the `octile` function above: the longer of the two distances, plus 0.41 for each diagonal step.

```python
print("\nStep 3: A* with the octile-distance guess")
for w in (1.0, 2.0, 5.0):
    pa, _, na = search(world, START, GOAL, h=octile, w=w)
    label = "A*" if w == 1 else f"weighted A*, w = {w:g}"
    print(f"  {label:22s}: {length_m(pa):.2f} m, squares examined: {na}")
```

```
Step 3: A* with the octile-distance guess
  A*                    : 3.50 m, squares examined: 492
  weighted A*, w = 2    : 3.56 m, squares examined: 67
  weighted A*, w = 5    : 3.50 m, squares examined: 61
```

- **A\* finds a route exactly as short as Dijkstra's**, 3.50 m, **after examining 492 squares instead of 4,227**: under an eighth of the work.
- **The guarantee comes from the guess never being too high.** Obstacles can only make a route longer than the octile distance, never shorter, so the guess never overestimates. A heuristic with that property is called **admissible**, and Hart, Nilsson and Raphael proved that with one, A\* always returns a shortest route ([Hart, Nilsson & Raphael, 1968](#sources)). Set `h` to zero and A\* *is* Dijkstra; give it a guess that is too high and the guarantee is gone.
- **Multiplying the guess by a weight trades quality for speed.** With w = 2, the search trusts its guess twice as much. It examined only 67 squares, but its route is 3.56 m, 6 cm longer than the best. This is **weighted A\***, an idea that goes back to Ira Pohl in 1970 ([Pohl, 1970](#sources)). With an admissible guess, its route is never more than w times the shortest, and usually far closer, as here. With w = 5 it happened to find a shortest route again, using 61 squares: that was luck of the layout, not a promise.

Why does a route planner on a robot care about 492 squares against 4,227? This room has 4,800 squares. A Nav2 global costmap of a 50 m × 50 m warehouse floor at the same 5 cm resolution has a million, and the robot may replan every second (see "How ROS 2 does it" below). Examining fewer squares is the difference between a plan in milliseconds and a robot that hesitates.

## Step 4: the robot is not a point

Everything so far has treated the robot as a dot. Real robots are not. The robot here is round with a radius of 22 cm (the radius Nav2 uses for its example robot in its default settings, [Nav2 parameters](#sources)), so it is 44 cm across.

Checking a 44 cm disc against every obstacle at every square of a route would be slow. There is a neater trick: **grow every obstacle by the robot's radius, then plan for the robot's centre as if it were a point**. If the centre stays out of the grown obstacles, the whole disc stays clear of the real ones. (On a grid this is approximate: distances here are measured between square centres, as Nav2 measures them, and a solid square's near edge is up to half a square, 2.5 cm, closer than its centre. Real set-ups add a small margin for that.) The set of all places the robot's centre may be is called its **configuration space**, an idea Tomás Lozano-Pérez set out for robot planning in 1983 ([Lozano-Pérez, 1983](#sources)); see [configuration space](/atlas/concept/configuration-space).

The code works out, for every square, the distance to the nearest solid square, measured from centre to centre, the way Nav2's inflation layer measures it. Any square closer than 22 cm is out of bounds for the robot's centre:

```python
ROBOT_RADIUS = 0.22            # metres (Nav2's default for its example robot)
obst = np.argwhere(world)      # (row, col) of every solid square
ys, xs = np.mgrid[0:H, 0:W]
dist = np.full((H, W), np.inf)
for r, c in obst:
    dist = np.minimum(dist, np.hypot(xs - c, ys - r) * RES)   # metres to nearest solid square

too_close = dist <= ROBOT_RADIUS
print(f"\nStep 4: grow every obstacle by the robot's radius ({ROBOT_RADIUS} m)")
print(f"  free squares for the robot's centre: {int((~too_close).sum())} of {free_cells}")
pp, _, _ = search(world, START, GOAL, h=octile)
print(f"  point-robot path: {length_m(pp):.2f} m, closest it passes to anything: "
      f"{min(dist[y, x] for x, y in pp) * 100:.0f} cm")
pr, _, nr = search(too_close, START, GOAL, h=octile)
print(f"  real-robot path:  {length_m(pr):.2f} m, closest it passes to anything: "
      f"{min(dist[y, x] for x, y in pr) * 100:.0f} cm, squares examined: {nr}")
print(f"  goes through the {'top doorway' if max(y for _, y in pr) > 40 else 'bottom gap'}")

def draw(blocked, paths):
    """Print the room at 10 cm per character, top wall first.
    '#' solid, '+' too close for the robot's centre, then each path's symbol."""
    marks = {}
    for sym, p in paths:
        for x, y in p:
            marks.setdefault((x // 2, y // 2), sym)
    for r in range(H // 2 - 1, -1, -1):
        row = ""
        for c in range(W // 2):
            block = world[2*r:2*r+2, 2*c:2*c+2]
            if (c, r) == (START[0] // 2, START[1] // 2):
                row += "S"
            elif (c, r) == (GOAL[0] // 2, GOAL[1] // 2):
                row += "G"
            elif block.any():
                row += "#"
            elif (c, r) in marks:
                row += marks[(c, r)]
            elif blocked[2*r:2*r+2, 2*c:2*c+2].all():
                row += "+"
            else:
                row += " "
        print("  " + row)

draw(too_close, [("*", pr), ("o", pp)])
```

```
Step 4: grow every obstacle by the robot's radius (0.22 m)
  free squares for the robot's centre: 2802 of 4430
  point-robot path: 3.50 m, closest it passes to anything: 5 cm
  real-robot path:  4.37 m, closest it passes to anything: 25 cm, squares examined: 1332
  goes through the top doorway
  ########################################
  #++++++++++++++++++++++++++++++++++++++#
  #+                  +                 +#
  #+                                    +#
  #+                 ***                +#
  #+               ** +**               +#
  #+              ** +++*               +#
  #+             ** ++#+*               +#
  #+            **  ++#+*               +#
  #+        *****   ++#+*               +#
  #+       **       ++#+ *              +#
  #+      S ++      ++#+  *             +#
  #+      o++++     ++#+   *            +#
  #+      +o##++    ++#+    *           +#
  #+      +o##++    ++#+     *          +#
  #+       oo++     ++#+      *         +#
  #+        oo      ++#+       *        +#
  #+         oo     ++#+        *       +#
  #+          oo    ++#+         *      +#
  #+           oo   ++#+          *     +#
  #+            oo  ++#+           *    +#
  #+             oo ++#+     ++++++ *   +#
  #+              ooo+#+    ++++++++**  +#
  #+                 o++    +######+ *  +#
  #+                  o     +######+ *  +#
  #+                  +oooooooooooooo*G +#
  #+                 +++     ++++++     +#
  #+                ++#+                +#
  #+++++++++++++++++++#++++++++++++++++++#
  ########################################
```

The picture is the room from above at 10 cm per character, top wall first. `#` is something solid, `+` is where the robot's centre may not go, `o` is the point-robot route and `*` the real-robot route (where the two share a square, `*` is shown). The partition is the column of `#` in the middle; its 40 cm gap is near the bottom and its 60 cm doorway near the top, where the `#` column stops.

- **The point-robot route is a lie.** It runs down past the chair and through the 40 cm gap, with the robot's centre 5 cm from the nearest solid square. A 44 cm robot cannot fit through a 40 cm gap at all. Followed for real, this plan ends with the robot wedged in the gap.
- **Growing the obstacles closes the gap.** Grown by 22 cm on each side, the 40 cm gap disappears completely: on the picture there is no way through the bottom of the partition. The robot's centre has only 2,802 squares to move in, out of 4,430 free ones. The rest of the free floor is too close to something.
- **The real route goes the long way**, up and through the 60 cm doorway: 4.37 m instead of 3.50 m. In the doorway the robot's centre has a channel only about 16 cm wide (60 cm − 2 × 22 cm). In the picture, the single `+` just above and just below the opening in the partition column marks that squeeze; the long `++` columns beside the partition are the wall itself, grown by the robot's radius.

The route never gets closer than 25 cm, centre to centre, to anything, and it touches that limit in several places: the start (the robot starts 25 cm from the chair), the doorway, and the right-hand face of the partition, which it runs along. The planner only knows "allowed" and "not allowed", so it is happy to skim along the edge. Step 5 fixes that.

There is one catch. Growing obstacles by a single radius works only for a **round** robot, because a disc looks the same whichever way it faces. Every robot on the floor has three numbers in its configuration (x, y and heading), but for a disc the obstacles do not depend on the heading, so planning can drop to two. A long rectangular robot fits through a doorway lengthways but not sideways, so its planner has to keep the heading. Planners for such robots check the real footprint at each heading; Nav2's Smac Hybrid-A\* and State Lattice planners do this (see "How ROS 2 does it").

## Step 5: keep away from things

The real route is safe, but only just. The robot's centre is allowed to run right along the edge of the `+` zone, so wherever the route bends round something, the robot's side passes within a few centimetres of it. In the doorway that is unavoidable, but elsewhere, a route that hugs every obstacle leaves no room for a slightly wrong position estimate (the last lesson showed how easily that happens), a wheel that slips, or a chair that was moved 5 cm since the map was made.

The answer used by Nav2 is to stop treating the map as only "free" or "blocked", and give every square a **cost** between 0 and 254 instead ([Nav2 costmap](#sources)):

| Value | Meaning in Nav2 |
| --- | --- |
| 254 | lethal: an obstacle is in this square |
| 253 | inscribed: the robot's centre here would put an obstacle inside the robot |
| 1 to 252 | near an obstacle; the nearer, the higher |
| 0 | free space |
| 255 | no information (unknown) |

The **inflation layer** fills in the middle band. Beyond the robot's radius, the cost falls away exponentially with distance, `252 × e^(−scaling × (distance − radius))`, out to the **inflation radius**; beyond that, the cost is zero. In Nav2's default settings the scaling factor is 3.0 and the inflation radius 0.70 m ([Nav2 parameters](#sources)). The planner then pays more for every step into a costly square, so it prefers routes through the middle of open space.

How much more? Nav2's default planner, NavFn, turns each square's cost into a step price: a free square costs 50, and each costmap point adds 0.8 ([NavFn source](#sources)). Dividing by 50 gives a multiplier: a free square costs 1×, and a square right next to the forbidden zone costs about 5×.

```python
def inflation_cost(d, inscribed=ROBOT_RADIUS, scaling=3.0, radius=0.70):
    """Nav2's inflation layer: 254 on an obstacle, 253 inside the robot's radius,
    then 252 * exp(-scaling * (d - inscribed)) out to the inflation radius."""
    cost = np.zeros_like(d)
    out = (d > inscribed) & (d <= radius)
    cost[out] = np.floor(252 * np.exp(-scaling * (d[out] - inscribed)))
    cost[d <= inscribed] = 253
    cost[d == 0] = 254
    return cost

cost = inflation_cost(dist)
cell_cost = (50 + 0.8 * cost) / 50       # NavFn: free = 50, then + 0.8 x the costmap value
print("\nStep 5: penalise squares near obstacles (Nav2 inflation, scaling 3.0, radius 0.70 m)")
for d_cm in (23, 30, 40, 50, 60, 70, 75):
    c = int(inflation_cost(np.array([d_cm / 100]))[0])
    print(f"  {d_cm:2d} cm from an obstacle: cost {c:3d}, a step there costs {(50 + 0.8 * c) / 50:.2f}x")
pc, _, nc = search(too_close, START, GOAL, h=octile, cell_cost=cell_cost)
for name, p in (("walls only", pr), ("with costs", pc)):
    clear = [dist[y, x] for x, y in p]
    near = sum(d < 0.40 for d in clear)
    print(f"  {name}: {length_m(p):.2f} m, closest {min(clear)*100:.0f} cm, "
          f"{near} of {len(p)} squares within 40 cm of something")
print(f"  squares examined with costs: {nc}")
```

```
Step 5: penalise squares near obstacles (Nav2 inflation, scaling 3.0, radius 0.70 m)
  23 cm from an obstacle: cost 244, a step there costs 4.90x
  30 cm from an obstacle: cost 198, a step there costs 4.17x
  40 cm from an obstacle: cost 146, a step there costs 3.34x
  50 cm from an obstacle: cost 108, a step there costs 2.73x
  60 cm from an obstacle: cost  80, a step there costs 2.28x
  70 cm from an obstacle: cost  59, a step there costs 1.94x
  75 cm from an obstacle: cost   0, a step there costs 1.00x
  walls only: 4.37 m, closest 25 cm, 48 of 71 squares within 40 cm of something
  with costs: 4.59 m, closest 25 cm, 25 of 77 squares within 40 cm of something
  squares examined with costs: 2673
```

- **The route moves into open space.** With walls only, 48 of the route's 71 squares were within 40 cm of something. With costs, 25 of 77 are, about half as many, and every one of those is in a place with no choice: the start (next to the chair), the doorway, and the last stretch to the goal, which is itself only 35 cm from the right-hand wall.
- **It is 22 cm longer** (4.59 m against 4.37 m, 5%). That is the trade: a slightly longer route in exchange for room to make mistakes. A robot that clips a door frame costs far more time than 22 cm.
- **The search did twice the work**: 2,673 squares instead of 1,332. The octile guess assumes every step costs 1×, but most steps now cost more, so the guess is too low and A\* is less sure where to look. It is still admissible (never too high), so the route is still the cheapest.
- **The price drops from 1.94× to 1.00× at the inflation radius.** Inside 70 cm the robot pays almost double; just outside it pays nothing extra. The edge of the inflation zone is where "near something" stops counting. A larger inflation radius or a smaller scaling factor spreads the costs further out and pushes routes towards the middle of wider spaces.

Two settings decide how cautious the robot is: the inflation radius (how far from obstacles the cost reaches) and the scaling factor (how quickly it falls off). Nav2's inflation layer uses 0.55 m and 10.0 if you set neither, but its example configuration sets 0.70 m and 3.0, which reaches further and falls off more gently ([Nav2 source](#sources)). See [costmap](/atlas/concept/costmap) and [costmap layers](/atlas/concept/costmap-layers).

## Step 6: the way is blocked

The quiz with the video asks what a planner should do when the direct path is blocked: find another way round. Sometimes there is no other way. Someone leaves a box in the top doorway:

```python
blocked_world = world.copy()
blocked_world[46:58, 41:45] = True          # a box left in the doorway
d2 = np.full((H, W), np.inf)
for r, c in np.argwhere(blocked_world):
    d2 = np.minimum(d2, np.hypot(xs - c, ys - r) * RES)
pb, _, nb = search(d2 <= ROBOT_RADIUS, START, GOAL, h=octile)
_, reach_n = bfs(d2 <= ROBOT_RADIUS, START, (-1, -1))   # an impossible goal: visits everything reachable
print("\nStep 6: a box is left in the top doorway")
print(f"  path found: {pb is not None}, squares examined before giving up: {nb}")
print(f"  squares the robot's centre can reach from the start: {reach_n}")
pb_point, _, _ = search(blocked_world, START, GOAL, h=octile)
print(f"  a planner that treats the robot as a point: path of {length_m(pb_point):.2f} m "
      f"through the 40 cm gap")
```

```
Step 6: a box is left in the top doorway
  path found: False, squares examined before giving up: 1444
  squares the robot's centre can reach from the start: 1444
  a planner that treats the robot as a point: path of 3.50 m through the 40 cm gap
```

- **"No path" is the most expensive answer.** To be sure there is no route, A\* had to examine every one of the 1,444 squares the robot's centre can reach on its side of the partition. A heuristic speeds up the search for a route that exists; it cannot speed up proving that none does. This is why planners have time and iteration limits: NavFn caps its wave at a fixed number of cycles, and Nav2's Smac planners stop after `max_iterations` (1,000,000 in their example settings) or `max_planning_time`. Their README shows one such case: a gap left by an imperfect map that is nearly, but not quite, passable, where the planner "expands all of its maximum 1,000,000 iterations attempting to fit through it" ([Smac planner README](#sources)). In a large building, a blocked goal can otherwise keep a planner busy for a long time.
- **The point planner would still say yes.** It finds a 3.50 m route through the 40 cm gap. Step 4's mistake becomes worse here: a robot told there is a way when there is none drives to the gap and gets stuck.

An honest "no path" is useful. The robot can stop, report the problem, wait for the box to be moved, or ask a person. How Nav2 handles it by default is described below.

## Step 7: a goal you cannot stand on

People give robots goals by clicking on a map, and people click on furniture. Here the goal is set on the cupboard:

```python
bad_goal = to_cell(3.0, 0.65)             # on the cupboard
print(f"\nStep 7: goal at (3.00, 0.65), on the cupboard: blocked = {bool(world[bad_goal[1], bad_goal[0]])}")

def nearest_reachable(blocked, start, goal, tolerance=0.5):
    """Like NavFn's tolerance: if the goal is not reachable, try every square in a
    square of +/- tolerance around it and keep the reachable one closest to the goal."""
    reach = set()
    frontier = deque([start])
    reach.add(start)
    while frontier:
        c = frontier.popleft()
        for n, _ in neighbours(blocked, c, N8):
            if n not in reach:
                reach.add(n)
                frontier.append(n)
    if goal in reach:
        return goal
    k = int(round(tolerance / RES))
    best = None
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            c = (goal[0] + dx, goal[1] + dy)
            if c in reach and (best is None or math.dist(c, goal) < math.dist(best, goal)):
                best = c
    return best

for tol in (0.0, 0.5):
    g2 = nearest_reachable(too_close, START, bad_goal, tol)
    if g2 is None:
        print(f"  tolerance {tol:.1f} m: no plan")
    else:
        p2, _, _ = search(too_close, START, g2, h=octile)
        print(f"  tolerance {tol:.1f} m: plans to ({g2[0]*RES:.2f}, {g2[1]*RES:.2f}), "
              f"{math.dist(g2, bad_goal)*RES*100:.0f} cm from the goal, path {length_m(p2):.2f} m")
```

```
Step 7: goal at (3.00, 0.65), on the cupboard: blocked = True
  tolerance 0.0 m: no plan
  tolerance 0.5 m: plans to (3.00, 0.90), 25 cm from the goal, path 3.62 m
```

With no tolerance, the planner refuses: nobody can stand on a cupboard. With a **goal tolerance** of 0.5 m, it searches a square 0.5 m either side of the goal for the closest square the robot can actually reach, and plans there: 25 cm from the clicked point, just above the cupboard. That is how NavFn does it, and 0.5 m is the tolerance in Nav2's default settings ([NavFn source](#sources), [Nav2 parameters](#sources)).

Tolerance is a convenience with a cost. A delivery robot told to dock at a charger should not accept "25 cm away" as success, while a robot told "go to the kitchen" should. That is why it is a setting.

## How ROS 2 does it: Nav2's planner server

In a ROS 2 robot running Nav2, the pieces above are separate parts that talk to each other ([Nav2](/atlas/concept/nav2)):

- **The global costmap** is the map from the first lesson, built from layers: the saved map (`static_layer`), live obstacles from the sensors (`obstacle_layer`) and the inflation layer from Step 5 (`inflation_layer`). In Nav2's default settings it uses 5 cm squares, a robot radius of 0.22 m, the inflation settings above, keeps unknown space as unknown (`track_unknown_space: true`) and updates once a second ([Nav2 parameters](#sources)).
- **The planner server** holds one or more planners as plugins and answers "plan me a route from here to there" on the global costmap. Out of the box its one planner is called `GridBased` and is **NavFn** with `use_astar: false`, so it runs a Dijkstra-style search, with `tolerance: 0.5` and `allow_unknown: true` ([Nav2 parameters](#sources)).
- **The behaviour tree** decides when to plan. In Nav2's default tree for "navigate to a pose", planning sits under a `RateController` set to 1 Hz: the route is reconsidered at most once a second while the robot drives, and while the robot is still more than 4 m from the goal along its route, it plans a fresh route every second. Closer than that, a branch called `CheckIfNewPathNeeded` keeps the current route instead, as long as the goal has not changed (`GlobalUpdatedGoal`) and the rest of the route still passes `ValidatePath` (`IsGoalNearby` with `proximity_threshold="4.0"`, [Nav2 behaviour tree](#sources)). See [behaviour trees](/atlas/concept/behavior-trees).
- **The controller** follows the route, many times a second, steering round things the global plan did not know about. That is the next lesson.

NavFn differs from the code above in three ways worth knowing ([NavFn source](#sources)):

1. **It spreads its wave from the robot**, giving the robot's square a value of 0 and every other square the cheapest cost to reach it, until the wave covers the goal. It then traces the route **backwards from the goal**, always stepping downhill, and reverses it. Same idea as `walk_back`, done on numbers instead of records.
2. **Its routes are not limited to 8 directions.** NavFn estimates each square's value from its four side neighbours, taking the lower of left and right and the lower of up and down and interpolating between the two (its source calls it a "planar-wave update" with a "quadratic approximation"), and follows the slope of those values. The result is a smoother route than the 45° zig-zags of a plain grid search.
3. **Costs are mapped exactly as in Step 5.** Squares at 253 (inscribed) and 254 (lethal) are treated as walls; costs 0 to 252 become a step price of 50 + 0.8 × cost. With `allow_unknown: true`, unknown squares are allowed, but at the highest price that is not a wall, so routes go through unexplored space only when there is no other way.

When planning fails because no valid route was found (or the planner timed out), Nav2's default tree clears the global costmap, in case a stale obstacle is blocking the way, and tries again. (A goal inside an obstacle, with no tolerance, is a different error, and clearing the map would not help, so this step is skipped.) If the robot is still stuck, it works through recovery actions in turn: clear both costmaps, spin on the spot, wait 5 seconds, back up 30 cm ([Nav2 behaviour tree](#sources)). The box in Step 6 would be cleared from the costmap and come straight back as soon as the sensors saw it again, and the robot would keep retrying until the box goes or the retries run out (the tree allows six, and resets that count once the robot is 3 m from where the retries began).

### Other Nav2 planners

NavFn is one choice of several ([Smac planner README](#sources), [Theta\* planner README](#sources)):

| Planner | What it is | Best for |
| --- | --- | --- |
| NavFn | Dijkstra or A\* wavefront with interpolated routes | round robots; the default |
| Smac 2D | cost-aware A\* on 8 neighbours | round differential-drive and omnidirectional robots |
| Smac Hybrid-A\* | A\* over position and heading, with car-like turning limits | cars, car-like and legged robots, non-round robots |
| Smac State Lattice | A\* over a set of feasible motion pieces | any shape and drivetrain, including non-round robots |
| Theta\* | A\* with line-of-sight checks (the Lazy Theta\* P variant) | any-angle, straighter routes |

**Hybrid-A\*** comes from the Stanford team's work on autonomous driving ([Dolgov et al., 2008](#sources)). A car cannot turn on the spot, so a route that is short on the grid may be impossible to drive. Hybrid-A\* searches over x, y *and* heading, using moves a car can actually make, so its routes are **kinematically feasible**: the vehicle can actually drive them. See [Hybrid A\*](/atlas/concept/hybrid-a-star) and [state lattice planner](/atlas/concept/state-lattice-planner).

**Theta\*** fixes the zig-zags differently: when a new square can see its neighbour's *parent* (the square that neighbour was reached from) in a straight line with nothing in between, it connects to that parent directly, so routes cut across open space at any angle ([Nash et al., 2007](#sources)). Nav2 uses Lazy Theta\*, which postpones those line-of-sight checks to save work ([Nash, Koenig & Tovey, 2010](#sources)).

## When it goes wrong

- **The map is wrong.** The quiz is right that planning needs a reasonably accurate map. A planner trusts the costmap completely. A wall that is missing from the map gets planned through; a door drawn closed on the map is never used, even when it is open. Keep maps current, and let the live obstacle layer correct what it can.
- **The robot is lost.** A route is planned from where the robot *thinks* it is. If localisation (the last lesson) is wrong by 50 cm, the route starts 50 cm away from the robot and may lead it into a wall the planner thought it was avoiding.
- **Robot size set wrong.** If the robot radius or footprint in the configuration is smaller than the real robot, Step 4's lie comes back: routes through gaps the robot cannot fit. Measure the robot, including anything sticking out.
- **Inflation set too small.** The robot plans along walls and brushes door frames. Set the inflation radius well beyond the robot's radius so there is a gradient of cost to steer by, not just a wall.
- **Goal in an obstacle or unknown space.** Step 7. Without tolerance the planner refuses; with too much tolerance it "succeeds" somewhere the user did not mean.
- **Narrow gaps on a coarse grid.** At 5 cm squares, a doorway may lose or gain a square depending on where the grid lines fall, so a gap that is just wide enough in reality can be closed on the map. Check doorways at your map's resolution.

## Going further

- **Replanning without starting over.** When the map changes a little, searching from scratch wastes the work already done. **D\*** ([Stentz, 1994](#sources)) and its simpler successor **D\* Lite** ([Koenig & Likhachev, 2002](#sources)) repair the previous search instead. A D\* variant, Field D\*, was added to the Mars Exploration Rovers' driving software ([Carsten et al., 2009](#sources)). See [D\*](/atlas/concept/d-star).
- **Planning without a grid.** For a robot arm with six joints, a grid over all six joint angles would be enormous. **Sampling-based** planners such as RRT and PRM drop random points in the space and connect the ones that can see each other. See [motion planning](/atlas/concept/motion-planning), [RRT](/atlas/concept/rrt), [RRT\*](/atlas/concept/rrt-star) and [probabilistic roadmap](/atlas/concept/probabilistic-roadmap).
- **Planning the motion, not just the route.** A route is a list of positions. Turning it into speeds and turns the wheels can follow, smoothly and within the motors' limits, is trajectory planning and control. See [trajectory](/atlas/concept/trajectory) and [trajectory optimisation](/atlas/concept/trajectory-optimization).

## Try it

- **Run the script** and change the 40 cm gap to 60 cm: `world[4:16, 40] = False` in `make_room`. Which way does the real robot go now, and how long is the route?
- **Use a worse guess**: in Step 3, replace `octile` with a function that returns 0. How many squares does A\* examine now? Then try one that returns the straight-line distance times 3. Is the route still 3.50 m?
- **Change the robot**: set `ROBOT_RADIUS = 0.16`. Does the robot fit through the bottom gap now? How many squares does its centre have? (Try 0.15 too, and look at the closest distance it reports: in floating point, 3 × 0.05 is 0.15000000000000002, a hair more than 0.15, so squares exactly 15 cm away count as allowed.)
- **Tune the caution**: in Step 5, change the scaling factor from 3.0 to 10.0 (the value Nav2 uses if you set none). How many of the route's squares are within 40 cm of something now, and how long is it?
- **Explore it live**: the [A\* simulator](/visualizer/astar) lets you draw walls and watch the search spread, square by square.
- **Read more in the Atlas**: [path planning](/atlas/concept/path-planning), [A\* algorithm](/atlas/concept/a-star-algorithm), [configuration space](/atlas/concept/configuration-space), [costmap](/atlas/concept/costmap) and [occupancy grid](/atlas/concept/occupancy-grid).

## What's next

The robot now has a map, knows where it is, and has a route. But the world does not hold still while it drives: a person steps out, a door swings. In [Dodging the unexpected](/courses/robot-intelligence/04-dodging-the-unexpected) it learns to follow the plan and react at the same time.

## Sources

1. E. W. Dijkstra, "A note on two problems in connexion with graphs", *Numerische Mathematik* 1, 269–271, 1959 (shortest paths in a graph whose links have non-negative lengths).
2. P. E. Hart, N. J. Nilsson and B. Raphael, "A Formal Basis for the Heuristic Determination of Minimum Cost Paths", *IEEE Transactions on Systems Science and Cybernetics* 4(2), 100–107, 1968 (A\*; a heuristic that never overestimates guarantees a minimum-cost path).
3. I. Pohl, "Heuristic search viewed as path finding in a graph", *Artificial Intelligence* 1(3–4), 193–204, 1970 (weighting the heuristic).
4. T. Lozano-Pérez, "Spatial Planning: A Configuration Space Approach", *IEEE Transactions on Computers* C-32(2), 108–120, 1983 (planning for a body by growing obstacles into configuration space).
5. Nav2, [`nav2_bringup/params/nav2_params.yaml`](https://github.com/ros-navigation/navigation2/blob/main/nav2_bringup/params/nav2_params.yaml) (planner server: `GridBased` = `nav2_navfn_planner::NavfnPlanner`, `tolerance: 0.5`, `use_astar: false`, `max_cycles_factor: 4`, `allow_unknown: true`; global costmap: plugins `static_layer`, `obstacle_layer`, `inflation_layer`, `robot_radius: 0.22`, `resolution: 0.05`, `update_frequency: 1.0`, `track_unknown_space: true`; inflation layer `cost_scaling_factor: 3.0`, `inflation_radius: 0.7`).
6. Nav2 costmap, [`cost_values.hpp`](https://github.com/ros-navigation/navigation2/blob/main/nav2_costmap_2d/include/nav2_costmap_2d/cost_values.hpp) (`NO_INFORMATION` 255, `LETHAL_OBSTACLE` 254, `INSCRIBED_INFLATED_OBSTACLE` 253, `MAX_NON_OBSTACLE` 252, `FREE_SPACE` 0), [`inflation_layer.hpp`](https://github.com/ros-navigation/navigation2/blob/main/nav2_costmap_2d/include/nav2_costmap_2d/inflation_layer.hpp) (`computeCost`: lethal at distance 0, inscribed within the inscribed radius, otherwise (253 − 1) × exp(−cost_scaling_factor × (distance − inscribed radius))) and [`inflation_layer.cpp`](https://github.com/ros-navigation/navigation2/blob/main/nav2_costmap_2d/plugins/inflation_layer.cpp) (defaults when unset: `inflation_radius` 0.55, `cost_scaling_factor` 10.0).
7. Nav2 NavFn, [`navfn_planner.cpp`](https://github.com/ros-navigation/navigation2/blob/main/nav2_navfn_planner/src/navfn_planner.cpp) (the wave starts at the robot's cell and the path is extracted from the goal; Dijkstra or A\* by `use_astar`; nearest reachable point within `tolerance` of a blocked goal), [`navfn.cpp`](https://github.com/ros-navigation/navigation2/blob/main/nav2_navfn_planner/src/navfn.cpp) (253 and 254 become obstacles, costs 0–252 become `COST_NEUTRAL + COST_FACTOR × cost`, unknown becomes the highest passable cost when allowed; "planar-wave update", "quadratic approximation"; gradient path extraction; the wave is capped at `max(nx × ny / 20, nx + ny)` cycles) and [`navfn.hpp`](https://github.com/ros-navigation/navigation2/blob/main/nav2_navfn_planner/include/nav2_navfn_planner/navfn.hpp) (`COST_NEUTRAL` 50, `COST_FACTOR` 0.8).
8. Nav2, [`navigate_to_pose_w_replanning_and_recovery.xml`](https://github.com/ros-navigation/navigation2/blob/main/nav2_bt_navigator/behavior_trees/navigate_to_pose_w_replanning_and_recovery.xml) ("replans the global path periodically at 1 Hz"; `RateController hz="1.0"`; `CheckIfNewPathNeeded`; on planner failure `ClearEntireCostmap` of the global costmap; recovery round robin: clear costmaps, `Spin` 1.57 rad, `Wait` 5 s, back up 0.30 m; outer `RecoveryNode` with `number_of_retries="6"`).
9. Nav2, [Smac Planner README](https://github.com/ros-navigation/navigation2/blob/main/nav2_smac_planner/README.md) (`SmacPlanner2D` 8-connected cost-aware A\*; `SmacPlannerHybrid` Hybrid-A\* for car-like, legged and non-circular robots; `SmacPlannerLattice` State Lattice for arbitrary shapes; `max_iterations` 1,000,000 and `max_planning_time` in the example settings; the nearly traversable gap that "expands all of its maximum 1,000,000 iterations") and [Theta\* Planner README](https://github.com/ros-navigation/navigation2/blob/main/nav2_theta_star_planner/README.md) (Lazy Theta\* P variant; A\* with line-of-sight checks for any-angle paths).
10. D. Dolgov, S. Thrun, M. Montemerlo and J. Diebel, "Practical Search Techniques in Path Planning for Autonomous Driving", First International Symposium on Search Techniques in Artificial Intelligence and Robotics (STAIR-08), 2008 ([PDF](https://ai.stanford.edu/~ddolgov/papers/dolgov_gpp_stair08.pdf)) (Hybrid-A\*).
11. A. Nash, K. Daniel, S. Koenig and A. Felner, "Theta\*: Any-Angle Path Planning on Grids", AAAI Conference on Artificial Intelligence, 2007 (line-of-sight check to the parent).
12. A. Nash, S. Koenig and C. Tovey, "Lazy Theta\*: Any-Angle Path Planning and Path Length Analysis in 3D", AAAI Conference on Artificial Intelligence, 2010.
13. A. Stentz, "Optimal and Efficient Path Planning for Partially-Known Environments", IEEE International Conference on Robotics and Automation (ICRA), 1994 (D\*).
14. S. Koenig and M. Likhachev, "D\* Lite", AAAI Conference on Artificial Intelligence, 2002.
15. J. Carsten, A. Rankin, D. Ferguson and A. Stentz, "Global Planning on the Mars Exploration Rovers: Software Integration and Surface Testing", *Journal of Field Robotics* 26(4), 337–357, 2009 (Field D\* on the rovers).
