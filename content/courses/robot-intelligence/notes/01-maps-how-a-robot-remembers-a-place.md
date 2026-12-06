---
updated: 2026-12-04
reviewed: 2026-12-04
---

## The idea in one sentence

A robot's map is a stored record of **where things are** that it can check without looking: most often a **grid** laid over the floor, where every square says "free", "blocked" or "don't know yet", built up from many sensor readings, each of which is a little wrong, and kept up to date because furniture moves.

## The plan

The video showed why a robot needs a map at all: to plan where to go, a robot has to know what lies beyond what its sensors see right now. This note builds one, step by step, and runs into every problem a real robot meets:

1. **What a map is to a robot**: the main kinds, and why grids are the usual first choice.
2. **One scan**: turn 360 distance readings into free, blocked and unknown squares.
3. **More scans**: why a map is a set of **probabilities**, not a drawing, and how readings are combined.
4. **How ROS 2 stores a map**: the numbers 0, 100 and -1, and how a square becomes an index.
5. **The chair moves**: why a map that is too sure of itself cannot change, and the fix.
6. **Size**: how many squares a room, a flat and a warehouse need.
7. **Saving the map** as an image, and one threshold that silently turns unknown space into "free".

Every number below comes from running the code shown, top to bottom as one script (Python 3 with NumPy 2.5).

## What a map is to a robot

People use many kinds of maps, and robots do too. Sebastian Thrun's survey of robotic mapping says that in the 1980s and early 1990s the field was divided into two families: "Metric maps capture the geometric properties of the environment, whereas topological maps describe the connectivity of different places" ([Thrun, 2002](#sources)).

- A **topological map** is a list of places joined by links: kitchen, connected to hallway, connected to front door. It is small and good for "which rooms do I pass through?", but it says little about exactly where a wall is.
- A **metric map** records geometry: where surfaces are, in metres. The best known kind is the **occupancy grid**, which Thrun calls an "early representative" of metric maps: it "represents maps by fine-grained grids that model the occupied and free space of the environment".

The occupancy grid came from Hans Moravec and Alberto Elfes's sonar mapping work in the mid-1980s ([Moravec & Elfes, 1985](#sources)). Elfes later defined it as a tessellation of space "into cells, where each cell stores a probabilistic estimate of its state" ([Elfes, 1990](#sources)). It is still the map many indoor robots start from, including the ROS 2 navigation stack, [Nav2](/atlas/concept/nav2), and it is what this note builds. (The Atlas entry on [occupancy grids](/atlas/concept/occupancy-grid) goes further into the maths.)

Three facts about a grid matter from the start:

- **Every square is the same size.** That size is the **resolution**, for example 5 cm per square. Smaller squares show more detail and cost more memory.
- **A square has three possible answers**, not two: free, occupied, or **unknown**. "I have never seen this square" is not the same as "this square is empty", and mixing them up is how robots drive into things.
- **The map has its own coordinates.** Square (0, 0) sits at a known place in the room, the map's **origin**, and every other square is counted from there.

## The set-up

There is no real robot here, so the code **pretends** to be one. The "real" room is a 4 m × 3 m rectangle of 5 cm squares (80 × 60 of them) with walls around the edge, a chair seen from above as a 20 cm block, and a low cupboard. The robot never reads this room directly. It only gets what a 2D **lidar** would give it: one distance reading per degree, 360 per scan, up to 3.5 m away, each with about 1 cm of random error (a normal distribution with a standard deviation of 1 cm, an assumption for this example).

```python
import math
import numpy as np

RES = 0.05                     # 5 cm per cell
W, H = 80, 60                  # 80 x 60 cells = a 4 m x 3 m room
rng = np.random.default_rng(1)

# --- the real room (the robot never sees this directly) ---
world = np.zeros((H, W), dtype=bool)          # world[row=y, col=x]; True = solid
world[0, :] = world[-1, :] = True             # walls
world[:, 0] = world[:, -1] = True
world[30:34, 20:24] = True                    # a chair seen from above, 20 cm x 20 cm
world[10:14, 55:65] = True                    # a low cupboard, 50 cm x 20 cm

def to_cell(x_m, y_m):
    return int(x_m / RES), int(y_m / RES)

def scan(world, x_m, y_m, n_beams=360, max_range=3.5, noise=0.01):
    """A pretend 2D lidar: one distance per degree, 1 cm noise."""
    ranges = []
    for i in range(n_beams):
        a = 2 * math.pi * i / n_beams
        r = 0.0
        while r < max_range:                  # step along the beam until it hits
            r += RES / 4
            cx, cy = to_cell(x_m + r * math.cos(a), y_m + r * math.sin(a))
            if world[cy, cx]:
                break
        ranges.append(min(r + rng.normal(0, noise), max_range))
    return ranges
```

## From one beam to squares

Each lidar reading says two things at once. The beam **stopped** at the far end, so something solid is probably there. And the beam **passed through** every square on the way, so those squares are probably free. To use both, the robot needs the squares that best follow a straight line. The classic way to get it is **Bresenham's line algorithm**, which steps from square to square using only whole numbers:

```python
def cells_on_line(x0, y0, x1, y1):
    """Bresenham: the grid cells that best follow a straight line."""
    cells, dx, dy = [], abs(x1 - x0), -abs(y1 - y0)
    sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
    err = dx + dy
    while True:
        cells.append((x0, y0))
        if (x0, y0) == (x1, y1):
            return cells
        e2 = 2 * err
        if e2 >= dy: err += dy; x0 += sx
        if e2 <= dx: err += dx; y0 += sy
```

## Why the map holds probabilities

One reading is not proof. A beam can bounce off a shiny surface, catch a passing leg, or land in the neighbouring square because of noise. So instead of writing "blocked" the first time a beam stops in a square, the robot keeps a **belief** for every square and nudges it with each reading. This is Elfes's idea: Bayesian estimation lets the grid be updated "incrementally" from many views and many sensors ([Elfes, 1990](#sources)).

The neat way to do the arithmetic is **log-odds**. A probability p becomes l = ln(p ÷ (1 − p)). "Don't know" (p = 0.5) is l = 0, positive numbers lean towards occupied, negative towards free, and combining independent readings becomes simple **addition**. This note uses the default numbers from OctoMap, a widely used open-source mapping library ([OctoMap source](#sources)):

| Setting | Probability | Log-odds | Meaning |
|---|---|---|---|
| A beam **stops** in the square | 0.7 | +0.85 | add this for a "hit" |
| A beam **passes through** | 0.4 | −0.4 | add this for a "miss" |
| Lowest allowed belief | 0.1192 | −2 | clamp (Step 4 explains why) |
| Highest allowed belief | 0.971 | +3.5 | clamp |

At the end the robot turns each belief back into one of three answers. The thresholds here are the ones in the Nav2 map server's example map file: occupied if p ≥ 0.65, free if p ≤ 0.196, unknown in between ([Nav2 map_server README](#sources)). The outputs use Nav2's own numbers: **0 = free, 100 = occupied, −1 = unknown** ([nav2_util occ_grid_values.hpp](#sources)).

```python
# --- the robot's map: log-odds, 0 = "don't know" (probability 0.5) ---
L_HIT, L_MISS = 0.85, -0.4     # OctoMap's defaults (p = 0.7 and 0.4)
L_MIN, L_MAX = -2.0, 3.5       # OctoMap's clamping limits (p = 0.1192 and 0.971)
logodds = np.zeros((H, W))

def update(logodds, x_m, y_m, ranges, max_range=3.5, clamp=True):
    rx, ry = to_cell(x_m, y_m)
    for i, r in enumerate(ranges):
        a = 2 * math.pi * i / len(ranges)
        ex, ey = to_cell(x_m + r * math.cos(a), y_m + r * math.sin(a))
        ex, ey = min(max(ex, 0), W - 1), min(max(ey, 0), H - 1)   # noise can step past the edge
        ray = cells_on_line(rx, ry, ex, ey)
        for cx, cy in ray[:-1]:
            logodds[cy, cx] += L_MISS          # the beam passed through: probably free
        if r < max_range:
            logodds[ey, ex] += L_HIT           # the beam stopped here: probably solid
    if clamp:
        np.clip(logodds, L_MIN, L_MAX, out=logodds)

def to_ros(logodds, free_thresh=0.196, occupied_thresh=0.65):
    """Turn probabilities into the values Nav2 uses: 0 free, 100 occupied, -1 unknown."""
    p = 1 - 1 / (1 + np.exp(logodds))
    out = np.full(logodds.shape, -1, dtype=np.int8)
    out[p <= free_thresh] = 0
    out[p >= occupied_thresh] = 100
    return out

def count(grid):
    return {"free": int((grid == 0).sum()), "occupied": int((grid == 100).sum()),
            "unknown": int((grid == -1).sum())}
```

Notice the last line of the beam loop: a reading at the sensor's maximum range means "nothing hit", so it clears the squares along the way but marks nothing as solid.

## Step 1: one scan

The robot stands in the middle of the room, at (2.0 m, 1.5 m), and takes one scan:

```python
# Step 1: one scan from the middle of the room
update(logodds, 2.0, 1.5, scan(world, 2.0, 1.5))
print("after 1 scan :", count(to_ros(logodds)))
```

```
after 1 scan : {'free': 811, 'occupied': 239, 'unknown': 3750}
```

After one scan, 3,750 of the 4,800 squares are still unknown. That is not a failure. The beams fan out like the spokes of a wheel, so far from the robot they are several squares apart and most squares are never crossed, and everything behind the chair and the cupboard is in shadow. One miss also only moves a square from 0.5 to 0.4, not below the 0.196 needed to call it free. Many squares need several beams through them before the robot is willing to say "free".

## Step 2: drive around

The robot drives to three corners and scans from each:

```python
# Step 2: drive around and scan from three more places
for x, y in [(0.6, 0.6), (3.4, 2.4), (0.6, 2.4)]:
    update(logodds, x, y, scan(world, x, y))
grid = to_ros(logodds)
print("after 4 scans:", count(grid))
solid = world.sum()
print("real solid cells:", int(solid), "| marked occupied and really solid:",
      int(((grid == 100) & world).sum()), "| marked occupied but really free:",
      int(((grid == 100) & ~world).sum()))
near = np.zeros_like(world)                   # cells touching something solid
for dy in (-1, 0, 1):
    for dx in (-1, 0, 1):
        near |= np.roll(np.roll(world, dy, 0), dx, 1)
print("of those, right next to a solid cell:", int(((grid == 100) & ~world & near).sum()))
```

```
after 4 scans: {'free': 3991, 'occupied': 320, 'unknown': 489}
real solid cells: 332 | marked occupied and really solid: 287 | marked occupied but really free: 33
of those, right next to a solid cell: 33
```

Four scans fill in most of the room: unknown squares drop from 3,750 to 489. The map is good but not perfect, in two honest ways:

- **33 squares are marked occupied that are really free**, and every one of them touches a real wall or object. A beam that stops a centimetre short of a wall, because of noise, ends in the square next to it. Real maps have the same slightly "fat" walls, which is one reason planners keep a safety margin around obstacles (lesson 3).
- **45 real solid squares are not marked** (332 − 287). Twenty are the insides of the chair and the cupboard, which no beam can reach. Twelve are on faces no scan position looked at, mostly the cupboard's side facing the wall. The other 13 are wall squares that far-apart beams skipped, or that one beam hit and another crossed. A map only knows what the robot has seen.

## Step 3: how ROS 2 stores a map

In ROS 2, a grid map travels as a `nav_msgs/OccupancyGrid` message. Its `info` part holds the resolution "[m/cell]", the width and height "[cells]", and the origin: "the real-world pose of the bottom left corner of cell (0,0) in the map" ([MapMetaData.msg](#sources)). The squares themselves are one long list of small integers, "in row-major order, starting with (0,0). Cell (1, 0) will be listed second ... Cell (0, 1) will be at the index equal to info.width" ([OccupancyGrid.msg](#sources)). So the square at column x, row y is at **index = x + y × width**.

```python
# Step 3: how ROS lays the cells out (row-major, cell (0,0) first)
data = grid.flatten()                         # row 0 (y = 0) first, then row 1, ...
for name, (xm, ym) in [("chair, face the robot saw", (1.17, 1.52)), ("chair, inside the block", (1.07, 1.57)),
                       ("open floor", (1.50, 1.00))]:
    x, y = to_cell(xm, ym)
    print(f"{name:26s} cell {(x, y)} -> index {x + y * W} -> value {int(data[x + y * W])}")
```

```
chair, face the robot saw  cell (23, 30) -> index 2423 -> value 100
chair, inside the block    cell (21, 31) -> index 2501 -> value -1
open floor                 cell (30, 20) -> index 1630 -> value 0
```

The middle answer is the important one. The inside of the chair is **unknown**, not occupied and certainly not free: no beam ever reached it. A careful planner treats unknown squares as risky; whether it may plan through them is a setting (Nav2's NavFn planner, for example, has an `allow_unknown` parameter).

The message itself says the meaning of the numbers is "application dependent". Nav2's code fixes them as −1 unknown, 0 free and 100 occupied, and its map server can also load in-between values from 1 to 99 as a scale of how likely a square is to be occupied ([nav2_map_server map_io.cpp](#sources)).

## Step 4: the chair moves

Maps go out of date. Thrun lists this as one of the hard parts of mapping: some changes are slow, like building works, but others are faster, "such as the change of door status or the location of furniture items, such as chairs" ([Thrun, 2002](#sources)).

Here the robot has watched the chair from the middle of the room for 50 scans ("all morning"). Then someone moves it. How many fresh scans does the map need before it stops showing a chair, and before those squares read "free"?

```python
# Step 4: someone moves the chair; how many scans until the map catches up?
def scans_to_clear(clamp, warmup=50):
    lo = np.zeros((H, W)); w = world.copy()
    for _ in range(warmup):                    # the chair has been there all morning
        update(lo, 2.0, 1.5, scan(w, 2.0, 1.5), clamp=clamp)
    seen = to_ros(lo)[30:34, 20:24] == 100    # the chair cells the map marks occupied
    w[30:34, 20:24] = False                   # chair gone
    not_occupied = None
    for k in range(1, 400):
        update(lo, 2.0, 1.5, scan(w, 2.0, 1.5), clamp=clamp)
        now = to_ros(lo)[30:34, 20:24]
        if not_occupied is None and (now == 100).sum() == 0:
            not_occupied = k
        if (now[seen] == 0).all():
            return not_occupied, k            # (no longer occupied, reads free)
    return not_occupied, None
print("scans to forget the chair, with clamping   :", scans_to_clear(True))
print("scans to forget the chair, without clamping:", scans_to_clear(False))
```

```
scans to forget the chair, with clamping   : (3, 5)
scans to forget the chair, without clamping: (110, 112)
```

With clamping, the chair disappears from the map after 3 scans and its squares read free after 5. Without clamping, the same map needs **110** scans to stop showing the chair. The reason is plain arithmetic. The chair's near face is 0.8 m from the robot, where beams one degree apart are about 1.4 cm apart, so two to four beams end in each 5 cm square of that face every scan, adding up to about +3 per scan. After 50 scans the most-hit unclamped square holds a belief well over +100 in log-odds (the exact figure depends on the random noise). Once the chair is gone, about three beams a scan pass through that square, each taking away only 0.4, so it loses about 1.2 a scan and needs over 100 scans. The map has become so sure of the chair that it refuses to believe its own eyes.

**Clamping** fixes this by never letting a belief go above +3.5 or below −2. A square can be "very sure", never "certain", so a change in the room shows up within a few scans. This is why OctoMap clamps by default: its authors write that clamping ensures "that the confidence in the map remains bounded and as a consequence the model can adapt to changes in the environment quickly", and it also lets neighbouring cubes that agree be merged to save memory ([Hornung et al., 2013](#sources)).

## Step 5: how big is a map?

```python
# Step 5: memory
for name, w_m, h_m, res in [("this room", 4, 3, 0.05), ("flat, 10 m x 10 m", 10, 10, 0.05),
                            ("same flat at 1 cm", 10, 10, 0.01), ("warehouse 100 m x 100 m", 100, 100, 0.05)]:
    cells = round(w_m / res) * round(h_m / res)
    print(f"{name:24s} {cells:>10,d} cells = {cells/1000:,.1f} kB at one byte per cell")
```

```
this room                     4,800 cells = 4.8 kB at one byte per cell
flat, 10 m x 10 m            40,000 cells = 40.0 kB at one byte per cell
same flat at 1 cm         1,000,000 cells = 1,000.0 kB at one byte per cell
warehouse 100 m x 100 m   4,000,000 cells = 4,000.0 kB at one byte per cell
```

Making the squares 5 times smaller (5 cm to 1 cm) makes the map **25 times** bigger, because both the width and the height grow. A 2D map at 5 cm is small even for a warehouse. The trouble starts in 3D, where the count grows with the cube instead of the square. That is why 3D mappers such as OctoMap use an **octree**, which splits space into smaller boxes only where there is something to describe and keeps open space as a few big boxes; OctoMap's maps are "multi-resolution", so "a high-level planner is able to use a coarse map, while a local planner may operate using a fine resolution" ([OctoMap](#sources)).

## Step 6: saving the map as a picture

Nav2 saves a 2D map as two files: an **image** (a greyscale PGM by default for this kind of map) and a small **YAML** file that says how to read it. In "trinary" mode the saver paints free squares near-white (254), occupied squares black (0) and unknown squares grey (205), and writes the image upside down compared with the list of squares: the image's top row is the map's highest row ([nav2_map_server map_io.cpp](#sources)).

When the map is loaded again, the map server works out how dark each pixel is, occ = 1 − (pixel ÷ 255), so black is 1.0 and white is 0.0, and then applies the thresholds from the YAML file. Here is the round trip, and a mistake worth seeing once:

```python
# Step 6: save it the way Nav2's map_saver does (trinary mode), then load it back
pixels = np.full(grid.shape, 205, dtype=np.uint8)   # unknown = grey 205
pixels[grid == 0] = 254                              # free = near-white
pixels[grid == 100] = 0                              # occupied = black
pixels = pixels[::-1]                                # image row 0 is the map's TOP row
with open("room.pgm", "wb") as f:
    f.write(b"P5\n%d %d\n255\n" % (W, H) + pixels.tobytes())
with open("room.yaml", "w") as f:
    f.write("image: room.pgm\nmode: trinary\nresolution: 0.05\n"
            "origin: [0.0, 0.0, 0.0]\nnegate: 0\noccupied_thresh: 0.65\nfree_thresh: 0.196\n")

def load(free_thresh, occupied_thresh=0.65):
    g = np.frombuffer(open("room.pgm", "rb").read()[-W * H:], dtype=np.uint8)
    g = g.reshape(H, W)[::-1]                        # flip back: bottom row is y = 0
    occ = 1.0 - g / 255.0                            # map_server: dark = occupied
    out = np.full(g.shape, -1, dtype=np.int8)
    out[occ <= free_thresh] = 0
    out[occ >= occupied_thresh] = 100
    return out

print("reload with free_thresh 0.196 identical:", bool((load(0.196) == grid).all()))
bad = load(0.25)
print("reload with free_thresh 0.25 identical :", bool((bad == grid).all()),
      "| unknown cells now read free:", int(((grid == -1) & (bad == 0)).sum()))
```

```
reload with free_thresh 0.196 identical: True
reload with free_thresh 0.25 identical : False | unknown cells now read free: 489
```

With `free_thresh: 0.196` the map comes back exactly as it was saved. Change it to 0.25 and **all 489 unknown squares come back as free**, silently. The arithmetic: grey 205 gives occ = 1 − 205/255 = 0.19608, just above 0.196 (so with 0.196 it stays unknown) but under 0.25, so "unknown" now passes as "free" and a planner would happily drive into space the robot has never seen. Nav2's own code knows this. For trinary maps it always writes 0.65 and 0.196 into the YAML file, with a comment that "the thresholds depend on the pixel values in the saved map, not on the thresholds used to threshold the map" ([nav2_map_server map_io.cpp](#sources)). (The map saver's own `free_thresh`, 0.25 by default, only decides which squares to paint white when saving; for trinary maps the YAML file still gets 0.196.) If you edit a map's YAML file by hand, leave those two numbers alone.

## Where the map comes from

This note cheated in one big way: the code always knew **exactly where the robot was** when it took each scan. A real robot does not. Its wheels slip and its position estimate drifts, and a scan pinned to the wrong position paints walls in the wrong place. Thrun calls mapping "like a chicken and egg problem: If the robot's pose was known all along, building a map would be quite simple. Conversely, if we already had a map of the environment, there exist computationally elegant and efficient algorithms for determining the robot's pose" ([Thrun, 2002](#sources)). Doing both at once is **SLAM**, simultaneous localisation and mapping, and working out "where am I?" is the subject of the next lesson.

In practice, a robot usually gets its map one of three ways:

- **Mapped once, then reused.** Someone drives the robot around while a SLAM program builds the map, saves it as the PGM and YAML pair above, and the robot then only needs to find itself on it. This is a common set-up for robots that work in one fixed building.
- **Mapped all the time.** Robots that move between unknown places, or homes that change daily, run SLAM continuously. See [SLAM](/atlas/concept/slam) and [lidar SLAM](/atlas/concept/lidar-slam).
- **Layers on top of a saved map.** Nav2 keeps the saved map as a static layer and adds live layers from the sensors for things that move, then combines them into a [costmap](/atlas/concept/costmap) for planning: its static layer "Listens to OccupancyGrid messages and copies them in, like from map_server", and its obstacle layer "Listens to laser scan and point cloud messages and marks and clears grid cells" ([nav2_costmap_2d plugins](#sources)). That is how a robot can use an old map and still avoid today's chair.

## When it goes wrong

- **Glass and mirrors.** A lidar beam can pass through glass or bounce off a mirror, so a glass wall may appear as free space. Robots in glass-walled offices often need extra sensors or hand-drawn "keep out" areas.
- **Things below or above the scan.** A 2D lidar sees one horizontal slice. A table top above the slice or a low step below it is invisible to the map. This is one reason many robot vacuums also carry bump and cliff sensors.
- **Moving people mapped as walls.** If someone walks alongside the robot during mapping, they can leave a trail of "occupied" squares. Clamping helps the map recover; mapping when the space is quiet helps more.
- **Wrong position, double walls.** If the position estimate drifts, the same wall gets painted twice, slightly apart. The fix is better localisation and loop closure (see [loop closure](/atlas/concept/loop-closure)).
- **Unknown treated as free.** The threshold mistake in Step 6, or a planner configured to drive through unknown space when it should not.

## Going further

- **Topological and semantic maps.** Large buildings are often handled with a topological graph of rooms on top of metric maps per room; [semantic maps](/atlas/concept/semantic-mapping) add labels like "door" or "kitchen".
- **Better sensor models.** This note used fixed hit and miss values. Real systems model the sensor's beam width and error more carefully, and treat readings at maximum range with suspicion.
- **3D and voxels.** For drones and robot arms, maps are 3D grids of small cubes (voxels), usually stored as octrees.

## Try it

- **Run the script** and change `RES` to 0.10 and `W, H` to 40, 30. The chair and cupboard vanish, because their positions are written in cell numbers. Rewrite them in metres (for example `world[int(1.5/RES):int(1.7/RES), int(1.0/RES):int(1.2/RES)] = True` for the chair), then compare the "fat walls" count.
- **Take more scans in Step 2**, or add a fifth position behind the cupboard. How few unknown squares can you reach?
- **Set the noise to 0.05** (5 cm) in `scan`. How many squares are now wrongly marked occupied?
- **Raise `L_MAX`** to 10 and re-run Step 4. How does the number of scans to forget the chair change?
- **Explore it live:** the [mapping demo](/visualizer/slam) builds a map as a robot drives, and the [A* simulator](/visualizer/astar) plans across a grid like this one.
- **Read more in the Atlas:** [occupancy grid](/atlas/concept/occupancy-grid), [mapping](/atlas/concept/mapping), [lidar](/atlas/concept/lidar) and [costmap](/atlas/concept/costmap).

## What's next

A map is only useful if the robot knows where it is standing on it. In [Where am I?](/courses/robot-intelligence/02-where-am-i) the robot uses its map and its sensors to answer exactly that.

## Sources

1. S. Thrun, "Robotic Mapping: A Survey", Carnegie Mellon University technical report CMU-CS-02-111, February 2002 ([PDF](http://robots.stanford.edu/papers/thrun.mapping-tr.pdf)) (metric versus topological maps; occupancy grids as an early metric approach; changing environments, including chairs; mapping and localisation as a chicken-and-egg problem).
2. H. P. Moravec and A. Elfes, "High Resolution Maps from Wide Angle Sonar", IEEE International Conference on Robotics and Automation, St. Louis, March 1985.
3. A. Elfes, "Occupancy Grids: A Stochastic Spatial Representation for Active Robot Perception", Proceedings of the Sixth Conference on Uncertainty in Artificial Intelligence (UAI 1990), [arXiv:1304.1098](https://arxiv.org/abs/1304.1098) (each cell "stores a probabilistic estimate of its state"; Bayesian, incremental updating from multiple views and sensors).
4. ROS 2 `common_interfaces`, [`nav_msgs/msg/OccupancyGrid.msg`](https://github.com/ros2/common_interfaces/blob/rolling/nav_msgs/msg/OccupancyGrid.msg) and [`nav_msgs/msg/MapMetaData.msg`](https://github.com/ros2/common_interfaces/blob/rolling/nav_msgs/msg/MapMetaData.msg) (row-major order from cell (0,0); resolution in m/cell; origin as the pose of the bottom-left corner of cell (0,0)).
5. Nav2, [`nav2_map_server` README](https://github.com/ros-navigation/navigation2/blob/main/nav2_map_server/README.md) (map YAML fields: `resolution`, `origin`, `negate`, `occupied_thresh: 0.65`, `free_thresh: 0.196`), [`map_io.cpp`](https://github.com/ros-navigation/navigation2/blob/main/nav2_map_server/src/map_io.cpp) (loading: occ = 1 − pixel/255 unless negated, trinary and scale modes; saving: pixels 254/0/205 in trinary mode, image rows flipped, fixed 0.65/0.196 thresholds written for trinary maps) and [`nav2_util/occ_grid_values.hpp`](https://github.com/ros-navigation/navigation2/blob/main/nav2_util/include/nav2_util/occ_grid_values.hpp) (−1 unknown, 0 free, 100 occupied).
6. A. Hornung, K. M. Wurm, M. Bennewitz, C. Stachniss and W. Burgard, "OctoMap: An Efficient Probabilistic 3D Mapping Framework Based on Octrees", *Autonomous Robots* 34, 2013, [doi:10.1007/s10514-012-9321-0](https://doi.org/10.1007/s10514-012-9321-0) ([PDF](https://www.arminhornung.de/Research/pub/hornung13auro.pdf), [project page](https://octomap.github.io/)) (clamping keeps confidence bounded so the map adapts to changes; octrees; multi-resolution), and the OctoMap source, [`AbstractOccupancyOcTree.cpp`](https://github.com/OctoMap/octomap/blob/devel/octomap/src/AbstractOccupancyOcTree.cpp) (defaults: hit probability 0.7, miss 0.4, occupancy threshold 0.5, clamping at 0.1192 and 0.971).
7. Nav2, [`nav2_costmap_2d/costmap_plugins.xml`](https://github.com/ros-navigation/navigation2/blob/main/nav2_costmap_2d/costmap_plugins.xml) (static layer and obstacle layer descriptions) and [`nav2_navfn_planner`](https://github.com/ros-navigation/navigation2/tree/main/nav2_navfn_planner) (`allow_unknown` parameter).
