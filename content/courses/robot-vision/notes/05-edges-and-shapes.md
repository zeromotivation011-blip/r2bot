---
updated: 2026-12-03
reviewed: 2026-12-03
---

## The idea in one sentence

An **edge** is where brightness changes sharply, and the line of edge pixels around a blob is its **outline**; a few numbers measured from that outline (how round it is, how many corners it has, how long it is compared with its width) tell apart objects that share a colour.

## The plan

Lessons 2 to 4 found an orange cup by its colour and cleaned up the mask. That works until something else on the table is orange too. Here the table holds three orange things of almost the same size, so neither colour nor area can pick the cup:

1. **The cup**, round when seen from above.
2. **A square box**, turned a little.
3. **A long block**, three times as long as it is wide.

The camera in this lesson looks **straight down** at the table. That matters: a round cup only looks round from above (more on that in Trap 3). Lesson 6's camera is tilted about 23 degrees, well inside the range these rules tolerate.

```python
import math
import numpy as np
import cv2 as cv

W_IMG, H_IMG = 640, 480
mask = np.zeros((H_IMG, W_IMG), np.uint8)
cv.circle(mask, (160, 240), 40, 255, -1)                     # the cup, seen from above
box = cv.boxPoints(((330, 240), (72, 72), 20))               # a square box, turned 20 degrees
cv.fillPoly(mask, [np.round(box).astype(np.int32)], 255)
cv.rectangle(mask, (440, 220), (559, 259), 255, -1)          # a long block, 120 x 40
n, labels, stats, cents = cv.connectedComponentsWithStats(mask)
for i in sorted(range(1, n), key=lambda i: cents[i][0]):
    print(f"blob at x = {cents[i][0]:.0f}: area = {stats[i, cv.CC_STAT_AREA]} pixels")
```

```text
blob at x = 160: area = 5025 pixels
blob at x = 330: area = 5337 pixels
blob at x = 500: area = 4800 pixels
```

Three blobs within 11% of each other in size. Lesson 3's rule, "keep the biggest", would pick the box. We need the shape.

## What an edge is

Walk along one row of a picture where a dark object meets a light table and print the brightness, then the change from each pixel to the next:

```python
row = np.array([60, 61, 59, 60, 62, 61, 140, 141, 139, 140, 141, 140], np.int16)
print("brightness:", row.tolist())
print("change:    ", np.diff(row).tolist())
```

```text
brightness: [60, 61, 59, 60, 62, 61, 140, 141, 139, 140, 141, 140]
change:     [1, -2, 1, 2, -1, 79, 1, -2, 1, 1, -1]
```

Inside the object and on the table the change is a pixel or two, which is noise. At the border it jumps to 79. **That jump is the edge.** Edge detectors do this in both directions at once: OpenCV's Sobel filter measures the change across (Gx) and down (Gy) at every pixel, and the **edge strength** is the size of that change, √(Gx² + Gy²) [1]. (`cv.Canny` uses the quicker |Gx| + |Gy| unless you pass `L2gradient=True` [1].)

## Canny: the standard edge detector

The **Canny edge detector**, published by John Canny in 1986, is still a popular first choice [1]. OpenCV's tutorial describes it as four stages [1]:

1. **Reduce noise** with a 5 × 5 Gaussian blur, because edge detection is easily fooled by noise.
2. **Find the strength and direction** of the brightness change at every pixel (Sobel).
3. **Thin the edges** to one pixel wide: a pixel survives only if it is stronger than its neighbours across the edge ("non-maximum suppression").
4. **Hysteresis with two thresholds.** Above the high threshold: a sure edge. Below the low one: not an edge. In between: kept only if it is connected to a sure edge. Long, connected edges survive and isolated specks do not.

In code it is one call, `cv.Canny(picture, low, high)` [1]. One thing to know: the function's own code ([canny.cpp](https://github.com/opencv/opencv/blob/4.x/modules/imgproc/src/canny.cpp)) starts at the Sobel step and contains no blur, so **do stage 1 yourself** with `cv.GaussianBlur`. Here is why it matters, on a grey version of the table (dark objects, light table) with camera noise added:

```python
rng = np.random.default_rng(7)
grey = np.full((H_IMG, W_IMG), 150, np.uint8)
grey[mask > 0] = 70                                           # dark objects on a light table
noisy = np.clip(grey.astype(np.int16) + rng.normal(0, 12, grey.shape), 0, 255).astype(np.uint8)
clean_edges = cv.Canny(grey, 50, 150)
print("edge pixels, clean picture:            ", cv.countNonZero(clean_edges))
for lo, hi in ((50, 150), (100, 200)):
    e_raw = cv.Canny(noisy, lo, hi)
    e_blur = cv.Canny(cv.GaussianBlur(noisy, (5, 5), 0), lo, hi)
    print(f"noisy, thresholds {lo:3d}/{hi:3d}: no blur {cv.countNonZero(e_raw):6d}   blur first {cv.countNonZero(e_blur):5d}")
```

```text
edge pixels, clean picture:             852
noisy, thresholds  50/150: no blur  67344   blur first   904
noisy, thresholds 100/200: no blur   3186   blur first   904
```

The three outlines need about 850 edge pixels. Without the blur, Canny marks **67,344**: a fifth of the picture is "edge", almost all of it noise. Raising the thresholds cuts that to 3,186, still nearly four times too many, and high thresholds start to break real but faint edges. With the blur first, the count is 904, close to the clean picture, at either setting.

Canny recommended a high threshold two to three times the low one [7]; start there, then adjust while looking at the result. There is no setting that suits every camera and every room.

## From a mask to an outline

When you already have a mask from a colour rule (lessons 2 to 4), you do not need Canny: the border of each white blob *is* its edge. `cv.findContours` walks around every blob and returns its outline as a list of points [2][3]. It treats every non-zero pixel as 1, so a mask goes straight in [3]. Two choices matter:

- `cv.RETR_EXTERNAL` returns only the **outer** outline of each blob and ignores holes inside it [3].
- `cv.CHAIN_APPROX_SIMPLE` keeps only the end points of straight horizontal, vertical and diagonal runs, so an upright rectangle is stored as 4 points [3].

```python
contours, _ = cv.findContours(mask, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)
contours = sorted(contours, key=lambda c: cv.boundingRect(c)[0])   # left to right
for c in contours:
    print(f"outline with {len(c)} points, starts at {c[0][0].tolist()}")
```

```text
outline with 116 points, starts at [160, 200]
outline with 196 points, starts at [308, 194]
outline with 4 points, starts at [440, 220]
```

The upright block needs only its 4 corners. The circle and the turned square have staircase edges in pixels, so they need many more points. Points come out as (x, y), like lesson 3's centroids. `findContours` returns outlines in no promised order, which is why the code sorts them.

## Numbers that describe a shape

Each of these comes from one OpenCV call on the outline [2][4]:

- **Area**, `cv.contourArea`: the area inside the outline.
- **Perimeter**, `cv.arcLength(c, True)`: the length around it (`True` means closed).
- **Circularity** = 4π × area ÷ perimeter². This one is not an OpenCV function; it is a standard formula, and you can check its values by hand. For a perfect circle it is exactly 1, since 4π × πr² ÷ (2πr)² = 1. Every other shape scores less: a square π/4 ≈ 0.785, a 3 : 1 rectangle about 0.59.
- **Corners**, from `cv.approxPolyDP`: it replaces the outline with a polygon of fewer points that stays within a distance **epsilon** of it, using the Douglas-Peucker algorithm [2][3]. Count the polygon's points. Epsilon is usually set as a fraction of the perimeter so it scales with the object [2].
- **Long side ÷ short side**, from `cv.minAreaRect`: the smallest rectangle around the outline, **turned to fit** it [2].

```python
def describe(c):
    area = cv.contourArea(c)
    perim = cv.arcLength(c, True)
    circ = 4 * math.pi * area / perim ** 2
    corners = len(cv.approxPolyDP(c, 0.03 * perim, True))
    (_, _), (rw, rh), _ = cv.minAreaRect(c)
    elong = max(rw, rh) / min(rw, rh)
    x, y, w, h = cv.boundingRect(c)
    return area, perim, circ, corners, elong, w / h

print("name     area   perim  circ  corners  long/short  box w/h")
for name, c in zip(("cup", "box", "block"), contours):
    a, p, ci, k, el, ar = describe(c)
    print(f"{name:6s} {a:6.0f} {p:7.1f}  {ci:.2f}  {k:5d}    {el:6.2f}     {ar:5.2f}")
```

```text
name     area   perim  circ  corners  long/short  box w/h
cup      4912   263.8  0.89      8      1.00      1.00
box      5200   311.8  0.67      4      1.00      1.00
block    4641   316.0  0.58      4      3.05      3.00
```

Now the three are easy to tell apart. The cup scores highest on circularity and gets 8 "corners" (a circle has none, but a polygon that hugs it closely needs several sides). The box and block both have 4 corners; the long/short ratio separates them.

Two numbers are lower than the formulas predict, and both are worth understanding:

- **The area is smaller than the pixel count** (4,912 against 5,025 for the cup). `contourArea` measures the area inside a line drawn through the centres of the border pixels, so it misses about half of each border pixel. OpenCV's reference warns that the two can differ [3].
- **The circularity is low**: the cup scores 0.89 rather than 1, and the box 0.67 rather than 0.785. The outline steps from pixel to pixel, and a staircase is longer than the smooth curve it follows. A longer perimeter means a lower score. We fix that below.

## A first rule

```python
def classify(c):
    area, perim, circ, corners, elong, _ = describe(c)
    if circ > 0.82 and corners > 6:
        return "round"
    if corners == 4 and elong < 1.3:
        return "square"
    if corners == 4:
        return "long"
    return "unknown"

for name, c in zip(("cup", "box", "block"), contours):
    print(f"{name}: {classify(c)}")
```

```text
cup: round
box: square
block: long
```

The rule asks for two signs of roundness, not one, and it says "unknown" rather than guessing. For a robot, "I don't know what that is" is a useful answer: it can look again, move closer or ask. A wrong guess sends the gripper to the wrong object.

## Choosing epsilon

The corner count depends on epsilon. Too small and the polygon follows every pixel step; too large and everything turns into a few corners:

```python
for eps in (0.005, 0.01, 0.02, 0.03, 0.04, 0.05, 0.1):
    ks = [len(cv.approxPolyDP(c, eps * cv.arcLength(c, True), True)) for c in contours]
    print(f"epsilon {eps:5.3f} x perimeter: corners cup {ks[0]:2d}  box {ks[1]:2d}  block {ks[2]:2d}")
```

```text
epsilon 0.005 x perimeter: corners cup 20  box  4  block  4
epsilon 0.010 x perimeter: corners cup 12  box  4  block  4
epsilon 0.020 x perimeter: corners cup  8  box  4  block  4
epsilon 0.030 x perimeter: corners cup  8  box  4  block  4
epsilon 0.040 x perimeter: corners cup  8  box  4  block  4
epsilon 0.050 x perimeter: corners cup  4  box  4  block  4
epsilon 0.100 x perimeter: corners cup  4  box  4  block  4
```

From 5% of the perimeter upwards the circle also becomes a 4-cornered shape, and corners alone can no longer tell the cup from the box. From 2% to 4% the counts are stable, which is why the rule uses 3%, the middle. Choose epsilon the same way on your own objects: try a range and pick the middle of the range where the answer does not change.

## Trap 1: a ragged outline

A real mask has a ragged border, even after lesson 4's clean-up: pixels flicker in and out along the edge. Simulate that by flipping 4% of the pixels in a thin band around each outline:

```python
rough = mask.copy()
speck = rng.random(mask.shape) < 0.04
edge_band = cv.morphologyEx(mask, cv.MORPH_GRADIENT, np.ones((5, 5), np.uint8)) > 0
rough[speck & edge_band] ^= 255
cs_rough = sorted(cv.findContours(rough, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)[0],
                  key=cv.contourArea, reverse=True)[:3]
cs_rough = sorted(cs_rough, key=lambda c: cv.boundingRect(c)[0])
for name, c in zip(("cup", "box", "block"), cs_rough):
    a, p, ci, k, el, _ = describe(c)
    print(f"rough {name}: perimeter {p:6.1f}, circularity {ci:.2f}, corners {k} -> {classify(c)}")
```

```text
rough cup: perimeter  287.5, circularity 0.75, corners 8 -> unknown
rough box: perimeter  341.4, circularity 0.56, corners 4 -> square
rough block: perimeter  343.8, circularity 0.49, corners 4 -> long
```

The rough edge adds nearly 24 pixels to the cup's perimeter, and because the perimeter is **squared** in the formula, circularity falls from 0.89 to 0.75. The cup is no longer "round". Corner counts held up better, thanks to epsilon.

**The fix: measure the convex hull.** The **convex hull** is the outline you would get by stretching a rubber band around the blob; `cv.convexHull` finds it [2]. It bridges every small dent, so a ragged edge stops adding length:

```python
def describe_hull(c):
    return describe(cv.convexHull(c))

def classify_hull(c):
    return classify(cv.convexHull(c))

for name, c in zip(("cup", "box", "block"), cs_rough):
    a, p, ci, k, el, _ = describe_hull(c)
    print(f"rough {name}, hull: perimeter {p:6.1f}, circularity {ci:.2f}, corners {k} -> {classify_hull(c)}")
```

```text
rough cup, hull: perimeter  253.5, circularity 0.99, corners 8 -> round
rough box, hull: perimeter  290.4, circularity 0.83, corners 4 -> square
rough block, hull: perimeter  316.6, circularity 0.62, corners 4 -> long
```

Measured on the hull, the rough cup scores 0.99, better than the clean outline did, because the hull also smooths the pixel staircase. The rough box's hull scores 0.83, above the 0.82 line, but it still has 4 corners, so the rule's second test keeps it a square. That is the reason for asking two questions.

The hull has a cost: it hides **dents** that really are part of the shape. A C-shaped clip and a disc have similar hulls. For the objects in this lesson that does not matter. Trap 4 shows a case where the dent is the whole point.

## Trap 2: a turned object

```python
turned = np.zeros((H_IMG, W_IMG), np.uint8)
blk = cv.boxPoints(((320, 240), (120, 40), 45))
cv.fillPoly(turned, [np.round(blk).astype(np.int32)], 255)
c = cv.findContours(turned, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)[0][0]
a, p, ci, k, el, ar = describe(c)
print(f"block turned 45 deg: straight box w/h = {ar:.2f}, rotated box long/short = {el:.2f} -> {classify(c)}")
```

```text
block turned 45 deg: straight box w/h = 1.00, rotated box long/short = 2.93 -> long
```

Turned 45 degrees, the long block fits in an upright square, so the upright bounding box (`cv.boundingRect`, the "box w/h" column above) says it is as wide as it is long. `cv.minAreaRect` turns with the object and still finds a ratio near 3 [2]. **Use the turned rectangle for any ratio.** On a perfect drawing, circularity and corner counts do not change when an object turns. On pixels they do: an upright square scores 0.785, but the box turned 20 degrees scored 0.67 because of its staircase edge. That is one more reason to measure on the hull.

## Trap 3: the camera's angle

A round cup only looks round from directly above. Tilt the camera and the circle becomes an **ellipse**, squashed by roughly the cosine of the tilt angle:

```python
for tilt in (0, 30, 45, 60, 70):
    m = np.zeros((H_IMG, W_IMG), np.uint8)
    minor = 40 * math.cos(math.radians(tilt))
    cv.ellipse(m, (320, 240), (40, int(round(minor))), 0, 0, 360, 255, -1)
    c = cv.findContours(m, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)[0][0]
    a, p, ci, k, el, _ = describe_hull(c)
    print(f"camera tilted {tilt:2d} deg: circularity {ci:.2f}, corners {k}, long/short {el:.2f} -> {classify_hull(c)}")
```

```text
camera tilted  0 deg: circularity 1.00, corners 8, long/short 1.00 -> round
camera tilted 30 deg: circularity 0.99, corners 8, long/short 1.14 -> round
camera tilted 45 deg: circularity 0.95, corners 8, long/short 1.43 -> round
camera tilted 60 deg: circularity 0.84, corners 8, long/short 2.00 -> round
camera tilted 70 deg: circularity 0.69, corners 6, long/short 2.86 -> unknown
```

Up to about 60 degrees the rule still says "round"; by 70 degrees it gives up. (This only models the rim of the cup. A real cup seen from the side also shows its wall, and its outline becomes more like a rectangle, which is what lesson 3's low camera saw.) Two lessons:

- A shape rule is only valid for the camera position it was tuned for. If the camera moves, check the rule again.
- Notice that at 60 degrees the "round" cup is twice as long as it is wide. An oval dish seen from above would give the same numbers. Shape from one view cannot always tell "round but tilted" from "really oval". A camera looking straight down, or nearly so, removes the question; lesson 6's camera is tilted about 23 degrees, well inside the safe range above.

## Trap 4: two objects touching

When two objects touch, the mask has **one** blob where there should be two. Try the cup pushed against the box, and then two cups side by side:

```python
touch = np.zeros((H_IMG, W_IMG), np.uint8)
cv.circle(touch, (280, 240), 40, 255, -1)
cv.rectangle(touch, (318, 204), (389, 275), 255, -1)          # cup + box
pair = np.zeros((H_IMG, W_IMG), np.uint8)
cv.circle(pair, (280, 240), 40, 255, -1)
cv.circle(pair, (359, 240), 40, 255, -1)                      # two cups
for name, m in (("cup + box", touch), ("two cups", pair)):
    cs = cv.findContours(m, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)[0]
    c = cs[0]
    solidity = cv.contourArea(c) / cv.contourArea(cv.convexHull(c))
    M = cv.moments(c)
    print(f"{name}: {len(cs)} blob, outline -> {classify(c)}, hull -> {classify_hull(c)}, "
          f"centre x = {M['m10'] / M['m00']:.0f}, solidity {solidity:.2f}")
for name, cc in zip(("cup", "box", "block"), contours):
    s = cv.contourArea(cc) / cv.contourArea(cv.convexHull(cc))
    print(f"  solidity of the {name} alone: {s:.2f}")
```

```text
cup + box: 1 blob, outline -> unknown, hull -> unknown, centre x = 317, solidity 0.93
two cups: 1 blob, outline -> unknown, hull -> round, centre x = 320, solidity 0.87
  solidity of the cup alone: 0.99
  solidity of the box alone: 0.98
  solidity of the block alone: 1.00
```

The cup and box together are "unknown" either way, which is safe. The two cups are not: judged on the hull, as Trap 1 recommends, they become one confident **"round"** object, centred at x = 320, at the point where the two cups touch, **between** their centres, where the gripper can hold neither. The rubber band around two circles is round enough to pass. This is where hiding dents is dangerous.

**Solidity** (area ÷ hull area [4]) shows that something is wrong: 0.93 or lower, against 0.98 to 1.00 for each object alone. But a ragged edge also lowers solidity (the rough box and block from Trap 1 score 0.94), so solidity alone cannot separate "ragged" from "two things touching".

A better test is the **depth of the deepest dent**. Where two round or square objects meet, they leave a notch. `cv.convexityDefects` lists every place the outline dips inside its hull, with how deep it goes; OpenCV stores the depth multiplied by 256 [3]:

```python
def deepest_notch(c):
    """Depth in pixels of the deepest dent in an outline (0 for a convex one)."""
    defects = cv.convexityDefects(c, cv.convexHull(c, returnPoints=False))
    if defects is None:
        return 0.0
    return float(defects.reshape(-1, 4)[:, 3].max()) / 256   # stored as depth x 256

for nm, m in (("clean", mask), ("rough", rough), ("cup + box", touch), ("two cups", pair)):
    depths = [round(deepest_notch(c), 1) for c in sorted(
        cv.findContours(m, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)[0],
        key=lambda c: cv.boundingRect(c)[0]) if cv.contourArea(c) >= 300]
    print(f"{nm:9s} deepest notch per blob: {depths} px")
```

```text
clean     deepest notch per blob: [0.9, 0.9, 0.0] px
rough     deepest notch per blob: [2.4, 3.0, 2.9] px
cup + box deepest notch per blob: [23.6] px
two cups  deepest notch per blob: [32.0] px
```

Ragged edges make dents of about 3 pixels; touching objects make one of 24 to 32. A limit of 8 pixels separates them with room on both sides. (The `reshape` is there because OpenCV 4.10 returns the defects as an N × 1 × 4 array and OpenCV 5.0 as N × 4; reshaping works on both.)

When the test fires, do not guess which part is the cup. Treat it as "two things touching": nudge them apart with the gripper, look from another angle, or try OpenCV's watershed tutorial, which splits touching coins [5].

## Put it together

```python
def find_shapes(mask, min_area=300, max_notch=8.0):
    found = []
    for c in cv.findContours(mask, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)[0]:
        if cv.contourArea(c) < min_area:
            continue                                   # a crumb (lesson 4)
        M = cv.moments(c)
        centre = (round(M["m10"] / M["m00"]), round(M["m01"] / M["m00"]))
        if deepest_notch(c) > max_notch:
            found.append(("merged?", centre))          # two things touching
        else:
            found.append((classify(cv.convexHull(c)), centre))
    return sorted(found, key=lambda f: f[1][0])

print("clean mask:", find_shapes(mask))
print("rough mask:", find_shapes(rough))
print("cup + box: ", find_shapes(touch))
print("two cups:  ", find_shapes(pair))
```

```text
clean mask: [('round', (160, 240)), ('square', (330, 240)), ('long', (500, 240))]
rough mask: [('round', (160, 240)), ('square', (330, 240)), ('long', (500, 239))]
cup + box:  [('merged?', (317, 240))]
two cups:   [('merged?', (320, 240))]
```

The centre comes from the outline's moments, as in lesson 3 [2]. The steps, in order: skip crumbs, check for a deep notch, then judge the shape on the hull. Each step guards the next. Pick the cup with `[f for f in found if f[0] == "round"]`; if there are none, or two, the robot should stop and look again rather than choose.

## Edges without colour

Colour rules fail on grey, white or black objects. Then the outline has to come from the edges themselves. Canny's output is an edge image, and `findContours` accepts it directly [3]:

```python
grey_edges = cv.Canny(cv.GaussianBlur(noisy, (5, 5), 0), 50, 150)
cs_edges = cv.findContours(grey_edges, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)[0]
cs_edges = sorted([c for c in cs_edges if cv.contourArea(cv.convexHull(c)) > 500],
                  key=lambda c: cv.boundingRect(c)[0])
print("outlines from the edges:", len(cs_edges))
for name, c in zip(("cup", "box", "block"), cs_edges):
    print(f"  {name}: {classify_hull(c)}")
```

```text
outlines from the edges: 3
  cup: round
  box: square
  block: long
```

The filter uses the **hull** area because an edge with a gap in it traces a thin line that encloses almost no area of its own, while its hull still covers the object. On real pictures, edges have gaps, and a gap splits one outline into pieces. Closing small gaps first (lesson 4's `MORPH_CLOSE` on the edge image) helps, as does keeping the objects on a plain background.

## Going further

- **Compare with a reference shape.** `cv.matchShapes` compares two outlines using the seven **Hu moments**, numbers that do not change when a shape is moved, scaled, turned or (apart from the sign of the seventh) mirrored [3][6]. A lower result means more alike, and a shape compared with itself gives 0 [6]:

  ```python
  ref = np.zeros((200, 200), np.uint8)
  cv.rectangle(ref, (40, 40), (159, 159), 255, -1)             # a reference square, any size
  ref_c = cv.findContours(ref, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)[0][0]
  for name, c in zip(("cup", "box", "block"), contours):
      print(f"{name}: difference from the reference square = {cv.matchShapes(ref_c, c, cv.CONTOURS_MATCH_I1, 0):.3f}")
  ```

  ```text
  cup: difference from the reference square = 0.032
  box: difference from the reference square = 0.000
  block: difference from the reference square = 0.532
  ```

  The turned box matches a reference square of a different size perfectly. But the cup also scores a small 0.032: by this measure a circle and a square are close relatives. Any threshold for `matchShapes` has to be set by measuring your own look-alikes, never taken from someone else's project.
- **Find circles directly.** `cv.HoughCircles` looks for circles in a greyscale picture and returns their centres and radii. Its reference notes that it usually finds centres well but may get the radii wrong, so give it the range of radii you expect, and smooth the picture first [3].
- **Learn the shapes instead.** Hand-made rules work for a few simple objects on a plain table. For many objects, cluttered scenes or objects with no simple outline, a trained [object detector](/atlas/concept/object-detection) usually does better. Lesson 8 starts on that.

## Try it

- **Run the example** and change the scene: a triangle (`cv.fillPoly` with three points), a cup of radius 15, or the box at 45 degrees. What does `find_shapes` say? Add a "triangle" rule.
- **Break the epsilon.** Set it to 0.005 and then 0.08 inside `describe`. Which object changes label first?
- **On a real camera,** point it straight down at a cup and a box of the same colour. Use lesson 2's colour rule and lesson 4's clean-up, then `find_shapes`. Push them together. Does "merged?" appear?
- **Watch it.** The Quick Lesson [Computer Vision: How Robots Recognise What They See](/shorts/computer-vision).
- **Read more in the Atlas:** [computer vision](/atlas/concept/computer-vision), [image segmentation](/atlas/concept/image-segmentation) and [object detection](/atlas/concept/object-detection).

## What's next

The robot now knows which blob is the cup and where its centre is, in pixels. An arm does not work in pixels. In [From Camera to Arm](/courses/robot-vision/06-from-camera-to-arm) you link the picture to the table with four marked spots, so the arm can reach for what the camera found.

## Sources

1. OpenCV, [Canny Edge Detection](https://docs.opencv.org/4.x/da/d22/tutorial_py_canny.html), OpenCV 4.x Python tutorials (developed by John F. Canny in 1986; stages: 5 × 5 Gaussian noise reduction, Sobel gradient with strength √(Gx² + Gy²) and direction, non-maximum suppression, hysteresis with minVal and maxVal; `cv.Canny` arguments). Source: [py_canny.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_canny/py_canny.markdown).
2. OpenCV, [Contour Features](https://docs.opencv.org/4.x/dd/d49/tutorial_py_contour_features.html), OpenCV 4.x Python tutorials (moments and centroid; `contourArea`; `arcLength`; `approxPolyDP` as an implementation of the Douglas-Peucker algorithm, epsilon as a fraction of the arc length; `convexHull`; `boundingRect` does not consider rotation; `minAreaRect` does). Source: [py_contour_features.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_contours/py_contour_features/py_contour_features.markdown).
3. OpenCV, [Structural Analysis and Shape Descriptors](https://docs.opencv.org/4.x/d3/dc0/group__imgproc__shape.html) and [Feature Detection](https://docs.opencv.org/4.x/dd/d1a/group__imgproc__feature.html), imgproc reference (`findContours`: non-zero pixels treated as 1, accepts the output of `Canny`; `RETR_EXTERNAL`; `CHAIN_APPROX_SIMPLE` stores an upright rectangle as 4 points; `contourArea` can differ from the pixel count; `approxPolyDP` epsilon as the maximum distance; `convexityDefects` depth as fixed point with 8 fractional bits, divide by 256; `matchShapes` uses the Hu invariants; `HoughCircles` finds centres well but may get radii wrong; give a radius range and smooth first). Source: [imgproc.hpp](https://github.com/opencv/opencv/blob/4.x/modules/imgproc/include/opencv2/imgproc.hpp).
4. OpenCV, [Contour Properties](https://docs.opencv.org/4.x/d1/d32/tutorial_py_contour_properties.html), OpenCV 4.x Python tutorials (aspect ratio, extent, solidity = contour area ÷ convex hull area, equivalent diameter, orientation). Source: [py_contour_properties.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_contours/py_contour_properties/py_contour_properties.markdown).
5. OpenCV, [Image Segmentation with Watershed Algorithm](https://docs.opencv.org/4.x/d3/db4/tutorial_py_watershed.html), OpenCV 4.x Python tutorials (separating coins that touch each other). Source: [py_watershed.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_watershed/py_watershed.markdown).
6. OpenCV, [Contours: More Functions](https://docs.opencv.org/4.x/d5/d45/tutorial_py_contours_more_functions.html), OpenCV 4.x Python tutorials (`matchShapes` compares two contours using Hu moments; the lower the result, the better the match; a shape matched with itself gives 0) and the `HuMoments` reference (seven invariants to scale, rotation and reflection, except the sign of the seventh under reflection). Source: [py_contours_more_functions.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_contours/py_contours_more_functions/py_contours_more_functions.markdown).
7. OpenCV, [Canny Edge Detector](https://docs.opencv.org/4.x/da/d5c/tutorial_canny_detector.html), OpenCV 4.x tutorials ("Canny recommended a upper:lower ratio between 2:1 and 3:1"). Source: [canny_detector.markdown](https://github.com/opencv/opencv/blob/4.x/doc/tutorials/imgproc/imgtrans/canny_detector/canny_detector.markdown).
