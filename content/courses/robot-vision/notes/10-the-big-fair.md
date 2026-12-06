---
updated: 2026-12-03
reviewed: 2026-12-03
---

## The idea in one sentence

A robot that sees perfectly at home can fail in a hall full of people, because the camera's numbers change with the light (too bright, glare, a window behind, lamps that flicker, colours in the crowd), so before the public sees it you **lock the camera's settings at the venue**, give the robot **checks that refuse to act** when the picture cannot be trusted, **rehearse in similar light**, and keep a **safe stop that does not depend on the camera at all**, all written on one printed checklist.

## The plan

Lessons 1 to 9 built a robot that finds an orange cup, works out where it stands on the table, names it or says it is not sure, and picks it up with Ari. Every test ran in a quiet room. This lesson, like its video, is about **why robot vision breaks outside the lab, and how to fix it.**

The general half of show day is already taught: count runs with the **rule of three** and **freeze the code** ([The Big Day](/courses/build-your-first-robot-pip/10-the-big-day)); calibrate at the venue and **test every stop** ([Pip Meets the World](/courses/build-your-first-robot-pip/09-pip-meets-the-world)); keep the stop button and switches in reach ([Pick and Place](/courses/robot-arms-build-ari/08-pick-and-place)). This lesson adds what a **camera** meets among people: a brighter hall, glare, a window behind, automatic white balance, orange shirts and hands, flickering lamps and a frozen camera (Steps 1 to 8); one gate that checks them all before the arm moves (Step 9); then the recogniser, recalibration, the stop, the rehearsal and the printed checklist.

Every number below comes from running the code shown, top to bottom as one script, with OpenCV 5.0 (NumPy 2.5) and with OpenCV 4.10 (identical output).

## The set-up

There is no venue here, so the code simulates one:

- `scene` is the **light arriving at the lens**, in lesson 4's blue, green and red units but **with no upper limit**: a sunlit window can send 1,500, a reflected lamp 900. The stand is lesson 4's wall, table and orange cup (3,200 pixels), plus lesson 6's green check mark.
- `shoot` is the **camera**: it multiplies by the exposure and white-balance gains, adds noise, then **clips** to 0–255, because an 8-bit pixel cannot hold more (lesson 1).
- `find_cup` is lesson 4's routine (blur, lesson 2's rule, open, close, biggest blob, minimum size [10]), optionally limited to the **work area**: the part of the picture where the arm works, the table in front of it and the strip of wall seen just behind the cup.

Brightness values, the window, the shirts and the sleeves are **example assumptions** chosen to show each effect, not measurements of a real hall.

```python
import math
import numpy as np
import cv2 as cv

H, W = 240, 320
CUP = (slice(110, 190), slice(140, 180))            # rows, columns: 80 x 40 = 3,200 pixels
TRUE_CENTRE = (159.5, 149.5)
WORK = np.zeros((H, W), np.uint8)
WORK[100:, 60:260] = 255                             # the work area: the table in front of the arm, and the wall behind the cup

def scene(window=False, shirts=0, glare=None, sleeve=False):
    """What arrives at the lens (B, G, R). Values above 255 are allowed: light does not stop at 255."""
    s = np.zeros((H, W, 3), np.float32)
    s[:160] = (200, 205, 210)                        # grey-white wall (lesson 4)
    s[160:] = (50, 90, 140)                          # brown table
    if window:
        s[0:150, :] = (1400, 1450, 1500)              # a sunlit glass wall behind the stand (example)
    for i in range(shirts):                          # people in orange shirts, behind the table
        s[20:100, 5 + 52 * i:50 + 52 * i] = (25, 110, 230)
    s[215:225, 70:80] = (60, 150, 60)                # lesson 6's green check mark, taped to the table
    s[CUP] = (30, 140, 240)                          # the orange cup
    if glare == "edge":                              # a highlight across the cup's right edge
        cv.ellipse(s, (176, 140), (10, 22), 0, 0, 360, (900, 900, 900), -1)
    if glare == "band":                              # a stripe of reflected lamp across the cup
        s[140:158, 140:180] = (900, 900, 900)
    if sleeve:                                       # a visitor's arm reaches into the work area
        s[150:200, 196:260] = (170, 90, 40) if sleeve == "blue" else (25, 110, 230)
    return s

def shoot(s, rng, exposure=1.0, gains=(1.0, 1.0, 1.0), rows=None, noise=3.0):
    """The camera: scale by exposure and white-balance gains, add noise, clip to 0..255."""
    img = s * exposure * np.float32(gains)
    if rows is not None:
        img = img * rows[:, None, None]              # rolling-shutter bands, one factor per row
    img = img + rng.normal(0, noise, img.shape)
    return np.clip(img, 0, 255).astype(np.uint8)

RULE = ((8, 200, 60), (22, 255, 255))                # lesson 2's orange rule
K3, K9 = np.ones((3, 3), np.uint8), np.ones((9, 9), np.uint8)

def find_cup(img, area=None, min_area=1500, extra=None):
    """Lesson 4's find_cup: blur, rule, open, close, biggest blob. Returns (x, y, area) or None."""
    m = cv.inRange(cv.cvtColor(cv.GaussianBlur(img, (5, 5), 0), cv.COLOR_BGR2HSV), *RULE)
    if extra is not None:
        m = extra(img, m)
    m = cv.morphologyEx(cv.morphologyEx(m, cv.MORPH_OPEN, K3), cv.MORPH_CLOSE, K9)
    if area is not None:
        m = cv.bitwise_and(m, area)
    n, _, stats, cents = cv.connectedComponentsWithStats(m)
    if n < 2:
        return None
    b = 1 + int(np.argmax(stats[1:, cv.CC_STAT_AREA]))
    if stats[b, cv.CC_STAT_AREA] < min_area:
        return None
    return round(float(cents[b][0]), 1), round(float(cents[b][1]), 1), int(stats[b, cv.CC_STAT_AREA])

def miss(found):
    return "not found" if found is None else f"{math.dist(found[:2], TRUE_CENTRE):5.1f} px off, area {found[2]}"

def hsv_px(img, y=150, x=150):
    return tuple(int(v) for v in cv.cvtColor(img[y:y + 1, x:x + 1], cv.COLOR_BGR2HSV)[0, 0])

rng = np.random.default_rng(10)
print("true centre", TRUE_CENTRE, "area 3200")
print("home, exposure 1.0:", miss(find_cup(shoot(scene(), rng))))
```

```text
true centre (159.5, 149.5) area 3200
home, exposure 1.0:   1.0 px off, area 3059
```

At home it finds the cup 1 pixel from its true centre. The area is a little under 3,200 for the reason lesson 4 gave: the blur trims the cup's outer edge.

## Step 1: a brighter hall

The simplest venue problem is more light. Suppose you set the camera's exposure at home and leave it there, and the hall is 30%, 60% or 100% brighter:

```python
print()
print("venue light   cup B,G,R before clipping   cup H,S,V   found?")
for light in (1.0, 1.3, 1.6, 2.0):
    img = shoot(scene(), rng, exposure=light)        # exposure locked at home, venue brighter
    raw = tuple(int(v * light) for v in (30, 140, 240))
    print(f"{light:9.1f}x   {str(raw):25s}   {str(hsv_px(img)):14s}  {miss(find_cup(img))}")
```

```text
venue light   cup B,G,R before clipping   cup H,S,V   found?
      1.0x   (30, 140, 240)              (15, 222, 239)    1.0 px off, area 3060
      1.3x   (39, 182, 312)              (20, 212, 255)    1.0 px off, area 3055
      1.6x   (48, 224, 384)              (25, 210, 255)  not found
      2.0x   (60, 280, 480)              (30, 194, 255)  not found
```

At 1.6 times the light the cup is **not found**. Read the second column: red wanted to be 384, but a pixel stops at 255, while green (224) still fits. For an orange pixel, OpenCV's hue is 30 × (G − B) ÷ (R − B): 30 × 176 ÷ 336 ≈ 16 with the true numbers, but 30 × 176 ÷ 207 ≈ 25.5 with red **clipped** (the table shows 25, with noise), past the rule's limit of 22. Clipping one channel **changes the colour**: the cup turns yellow (hue 30 at 2.0 times, with green clipped too). That is the quiz's "glare washes out the picture" in its simplest form, and the other side of lesson 4's advice: **an exposure locked at home is wrong in a brighter hall.**

## Step 2: a check that refuses, and locking at the venue

A clipped pixel has lost information: the true value was 255 *or more*. So count them, refuse to trust the colours when more than a tiny share of the work area is clipped, and at the venue step the exposure down until almost nothing clips, then **lock** it:

```python
def clipped_share(img, area=WORK):
    """Share of work-area pixels with any channel at 250 or more: the camera has lost them."""
    hot = (img.max(axis=2) >= 250).astype(np.uint8) * 255
    return cv.countNonZero(cv.bitwise_and(hot, area)) / cv.countNonZero(area)

def lock_exposure(s, rng, start=1.0, limit=0.002):
    """At the venue: step the exposure down until almost nothing in the work area clips, then keep it."""
    e = start
    while clipped_share(shoot(s, rng, exposure=e)) > limit:
        e *= 0.9
    return round(e, 3)

print()
for light in (1.0, 1.3, 1.6, 2.0):
    venue = scene() * light
    img = shoot(venue, rng)
    e = lock_exposure(venue, rng)
    print(f"{light:3.1f}x  clipped {clipped_share(img):6.1%}   re-locked exposure {e:5.3f} -> "
          f"clipped {clipped_share(shoot(venue, rng, exposure=e)):5.1%}, {miss(find_cup(shoot(venue, rng, exposure=e)))}")
```

```text
1.0x  clipped   0.0%   re-locked exposure 1.000 -> clipped  0.0%,   1.0 px off, area 3060
1.3x  clipped  47.1%   re-locked exposure 0.729 -> clipped  0.0%,   1.0 px off, area 3060
1.6x  clipped  47.1%   re-locked exposure 0.590 -> clipped  0.0%,   0.9 px off, area 3058
2.0x  clipped 100.0%   re-locked exposure 0.478 -> clipped  0.0%,   1.0 px off, area 3060
```

**The check warns before the finder fails**: at 1.3 times the cup was still found, but 47.1% of the work area is already clipped (mostly the wall behind the cup, 210 × 1.3 = 273). And **re-locking restores everything**, from exposures of 0.729, 0.590 or 0.478.

On a real camera, "lock" means switching automatic exposure off and setting a manual value: in OpenCV with `cap.set` and `cv.CAP_PROP_AUTO_EXPOSURE`, `cv.CAP_PROP_EXPOSURE` and `cv.CAP_PROP_GAIN`, which work only on cameras that support them; a `True` from `cap.set` does not guarantee the camera took the value [1], so read it back and look at the picture. On Linux these are V4L2 controls: automatic exposure has a **manual** mode, exposure time is in units of 100 µs (100 means 10 ms), and a **3A lock** pauses automatic exposure, white balance and focus [3]. Switch automatic focus off too. Controls vary by camera and driver, so list yours and test each before show day.

## Step 3: glare on a shiny cup

A shiny cup reflects the lamp as a white patch. Shafer's **dichromatic reflection model** splits the light from materials such as plastics, paints and ceramics into light coloured by the material and light reflected at the surface, which is commonly taken to have the lamp's colour [6]. Under a white lamp, that highlight is white: no orange at all. Lesson 4 filled a small highlight with closing; here are two harder ones, across the cup's **edge**, and a **stripe** 18 rows tall, twice the 9 × 9 closing:

```python
def add_glare(img, m):
    """Clipped, colourless pixels that touch the orange blob are 'cup we cannot see', not background."""
    hot = cv.inRange(img, (245, 245, 245), (255, 255, 255))
    allowed = cv.bitwise_or(hot, cv.dilate(m, np.ones((5, 5), np.uint8)))   # glare, or the blur's seam
    grown = m.copy()
    for _ in range(40):                              # grow from the orange into touching glare
        grown = cv.bitwise_and(cv.dilate(grown, K3), allowed)
    return cv.bitwise_or(m, cv.bitwise_and(grown, hot))      # add only the glare itself

print()
for g in (None, "edge", "band"):
    img = shoot(scene(glare=g), rng)
    print(f"glare {str(g):5s} plain: {miss(find_cup(img)):26s} glare-aware: {miss(find_cup(img, extra=add_glare))}")
bright = shoot(scene(glare="band") * 1.3, rng)       # 30% brighter venue, exposure NOT re-locked
print(f"band glare, 1.3x venue, old exposure, glare-aware: {miss(find_cup(bright, extra=add_glare))}")
```

```text
glare None  plain:   1.0 px off, area 3059    glare-aware:   1.0 px off, area 3059
glare edge  plain:   4.4 px off, area 2498    glare-aware:   1.8 px off, area 3320
glare band  plain: not found                  glare-aware:   1.0 px off, area 3102
band glare, 1.3x venue, old exposure, glare-aware:  28.3 px off, area 11775
```

- **Edge glare** bites a piece out: 2,498 pixels, centre 4.4 pixels off. **The stripe** cuts the cup into two pieces of about 1,060 and 1,240 pixels, each under the 1,500 minimum, so the robot sees **no cup**: the safe failure.
- **The glare-aware mask** treats clipped white pixels touching the orange blob as "cup I cannot see". Both cases come back to within 2 pixels; the edge case's area (3,320) is now a little *too* big, because the highlight spills past the cup.
- **The last line is the trap.** In a brighter hall with the home exposure the wall clips too, the mask grows into it, and the "cup" is 11,775 pixels. **Lock the exposure first** (Step 2), then use glare tricks.

Better than code is **less glare in the picture**. A highlight is a mirror image of the lamp, so move the lamp or the camera until the live picture shows no hot spot on the cup; use a matt cup; or fit a **polarising filter**. Edmund Optics: "Glare from highly reflective surfaces or optical windows is removed by putting a polarizer over the lens", and with a polariser on the light too, "a crossed polarizer over the lens, effectively eliminates the hot spots"; the cost is light, "theoretically by 50%," and "in practice closer to 60-65%" [7]. Lock the exposure *after* fitting it.

## Step 4: a bright window behind

Halls have windows, doors to the outside and glass walls. If the robot faces one, an **automatic exposure** that measures the *whole picture* sees a huge bright area and turns the exposure down, and everything in front of the window goes dark. Here is a simple automatic exposure (the target of 110 is an example), measuring either the whole picture or only the work area:

```python
def auto_exposure(s, rng, area=None, target=110, steps=12):
    """A simple auto-exposure: nudge the exposure until the metered area averages `target` (example)."""
    e = 1.0
    for _ in range(steps):
        grey = cv.cvtColor(shoot(s, rng, exposure=e), cv.COLOR_BGR2GRAY)
        mean = grey.mean() if area is None else cv.mean(grey, mask=area)[0]
        e *= (target / max(mean, 1.0)) ** 0.7
    return e

print()
print("scene               metering        exposure   cup H,S,V        found?")
for name, s in (("no window", scene()), ("window behind", scene(window=True))):
    for how, area in (("whole picture", None), ("work area", WORK)):
        e = auto_exposure(s, rng, area)
        img = shoot(s, rng, exposure=e)
        print(f"{name:18s}  {how:14s}  {e:8.3f}   {str(hsv_px(img)):15s}  {miss(find_cup(img))}")
```

```text
scene               metering        exposure   cup H,S,V        found?
no window           whole picture      0.649   (15, 223, 158)     1.0 px off, area 3060
no window           work area          0.764   (16, 227, 180)     1.0 px off, area 3060
window behind       whole picture      0.119   (16, 255, 30)    not found
window behind       work area          0.423   (16, 216, 104)     2.0 px off, area 2947
```

With a glass wall behind the stand, whole-picture metering drops the exposure to 0.119 and the cup's value (V) to 30, below the rule's floor of 60: **not found**. The cup did not change; the camera's choice did. Metering only the **work area** keeps the cup at 104 and finds it.

V4L2 calls this **metering**: *average* over "the entire frame", *centre-weighted*, *spot* and *matrix*, whose zones are "device dependent" [3]. Many cameras do not let you choose, so use Step 2's fix: **measure on the work area yourself, then lock**, and face the robot away from windows. **Backlight compensation** [2] and **wide dynamic range**, "most commonly realized in cameras by combining two subsequent frames with different exposure times" [3], also change the picture by themselves: set them before measuring the colour rule, then leave them alone.

## Step 5: white balance and a crowd in orange

Cameras also adjust **white balance** by themselves, to make white things look white. libcamera's definition says its automatic white balance "estimates the colour temperature of the scene" and computes colour gains automatically [4]. Lesson 4's **grey world** is a simple version: it assumes the whole picture averages to grey. Now fill the background with people in orange shirts, a team or a school group:

```python
def grey_world_gains(img):
    """Lesson 4's grey world, as an automatic white balance: gains that make B, G and R average the same."""
    means = img.reshape(-1, 3).mean(axis=0)
    return tuple(float(v) for v in means.mean() / means)

rng = np.random.default_rng(11)
locked = grey_world_gains(shoot(scene(), rng))       # measured once, on the empty stand, then kept
print()
print("orange shirts   AWB       gains B, G, R        cup H,S,V        found?")
for shirts in (0, 2, 4, 6):
    s = scene(shirts=shirts)
    for how in ("auto", "locked"):
        g = grey_world_gains(shoot(s, rng)) if how == "auto" else locked
        img = shoot(s, rng, gains=g)
        print(f"{shirts:13d}   {how:6s}  ({g[0]:.2f}, {g[1]:.2f}, {g[2]:.2f})    {str(hsv_px(img)):15s}  {miss(find_cup(img, WORK))}")
```

```text
orange shirts   AWB       gains B, G, R        cup H,S,V        found?
            0   auto    (1.15, 1.01, 0.88)    (18, 215, 208)     1.1 px off, area 2875
            0   locked  (1.15, 1.01, 0.88)    (18, 222, 214)     0.8 px off, area 2864
            2   auto    (1.23, 1.01, 0.83)    (19, 220, 198)     1.0 px off, area 2830
            2   locked  (1.15, 1.01, 0.88)    (18, 213, 210)     0.7 px off, area 2873
            4   auto    (1.34, 1.02, 0.78)    (21, 199, 186)     0.2 px off, area 2649
            4   locked  (1.15, 1.01, 0.88)    (18, 216, 210)     0.9 px off, area 2876
            6   auto    (1.49, 1.03, 0.74)    (22, 184, 179)   not found
            6   locked  (1.15, 1.01, 0.88)    (18, 211, 212)     1.0 px off, area 2874
```

With six shirts behind the stand, the automatic gains turn red down to 0.74 and blue up to 1.49 to "correct" an orange picture, and the cup drifts to saturation 184, under the rule's 200: **not found**. The cup did not move; the people behind it did. With the gains **locked**, measured once on the empty stand, nothing changes whoever walks past. Lesson 4 warned that grey world "would wrongly drain" the colour of a picture full of orange; a crowd is how it happens. Switch it off with `cv.CAP_PROP_AUTO_WB` and set `cv.CAP_PROP_WB_TEMPERATURE` [1] (V4L2: a temperature in kelvin, a driver "should have a minimum of 2800 (incandescent) to 6500 (daylight)" [2]): adjust it until a white card under the venue light looks white, then re-measure lesson 2's rule.

## Step 6: orange shirts, and hands

Even with locked settings, a crowd brings **new orange things**. Lesson 3 and lesson 9 picked the biggest orange blob. Behind the stand, a shirt is bigger than the cup:

```python
rng = np.random.default_rng(12)
print()
for shirts in (0, 3):
    img = shoot(scene(shirts=shirts), rng)
    print(f"{shirts} orange shirts   whole picture: {miss(find_cup(img)):24s} work area only: {miss(find_cup(img, WORK))}")

CUP_ZONE = np.zeros((H, W), np.uint8)
CUP_ZONE[100:200, 130:190] = 255                     # where the cup stands, with a margin
WATCH = cv.bitwise_and(WORK, cv.bitwise_not(CUP_ZONE))   # the rest of the work area

def changed_share(ref, now, thresh=25, colour=True):
    """Share of the watched work area that changed by more than `thresh` since the reference."""
    if colour:
        d = cv.absdiff(ref, now).max(axis=2)         # the biggest change in B, G or R
    else:
        d = cv.absdiff(cv.cvtColor(ref, cv.COLOR_BGR2GRAY), cv.cvtColor(now, cv.COLOR_BGR2GRAY))
    return cv.countNonZero(cv.bitwise_and((d > thresh).astype(np.uint8) * 255, WATCH)) / cv.countNonZero(WATCH)

ref = shoot(scene(), rng)                            # the work area, just before the job starts
print()
for name, kw in (("nobody", {}), ("blue sleeve", {"sleeve": "blue"}), ("orange sleeve", {"sleeve": "orange"})):
    img = shoot(scene(**kw), rng)
    print(f"{name:14s} cup finder: {miss(find_cup(img, WORK)):24s} changed, grey {changed_share(ref, img, colour=False):5.1%}"
          f"  colour {changed_share(ref, img):5.1%}")
```

```text
0 orange shirts   whole picture:   1.0 px off, area 3060  work area only:   1.0 px off, area 3060
3 orange shirts   whole picture: 160.2 px off, area 3354  work area only:   1.0 px off, area 3060

nobody         cup finder:   1.0 px off, area 3060  changed, grey  0.0%  colour  0.0%
blue sleeve    cup finder:   1.0 px off, area 3059  changed, grey  2.9%  colour 14.5%
orange sleeve  cup finder:  72.7 px off, area 3116  changed, grey 14.5%  colour 14.5%
```

With three shirts in the picture the robot would aim **160 pixels away**, at a person. Searching only the **work area**, drawn once from lesson 6's marks, fixes it.

Then a visitor reaches in. In a **blue sleeve** the cup finder notices nothing, so a robot that only looks for orange would grab **with a hand beside the cup**. In an **orange sleeve** the finder is fooled outright, lesson 9's toy car again. A **change check** against a reference picture taken at the start of the job sees both, but only in **colour**: in grey, the blue sleeve (about 84 on OpenCV's grey scale) is too close to the brown table (about 100), and only 2.9% of the area changes.

So the robot gets a rule: **if more than 1% of the work area has changed since the job started, wait.** That is a courtesy, not safety: the camera may not see a hand behind the cup or arriving between two looks, and once lesson 9's arm sets off it moves for about 2.7 s, from home to a lifted cup, before the camera looks again. Safety is Step 12.

## Step 7: lights that flicker

Mains-powered lamps can flicker at **twice the mains frequency**: libcamera's camera controls give the period to cancel as 10,000 µs "(corresponding to 100Hz)" for 50 Hz mains and 8,333 µs "(120Hz) for 60Hz mains" [4]. Most countries use 50 Hz; North and Central America and most countries of South America use 60 Hz; Japan uses 50 Hz in eastern Honshu and Hokkaido and 60 Hz to the west [8]. That is a summary, not a full list, so check the venue's. A robot built under one meets the other when it travels.

Your eyes average flicker out; a camera may not. Many cameras have a **rolling shutter** (check the datasheet): they read the sensor "row by row", so rows are captured at different moments [5]. Unless each row's exposure lasts a whole number of flicker cycles, each row catches the lamp at a different brightness: **horizontal bands**, strongest when the exposure is much shorter than one cycle. Here with a lamp swinging ±30% and rows 50 µs apart (both **examples**), at 30 frames a second:

```python
LINE_S = 50e-6                                       # each row starts 50 us after the one above (example)
DEPTH = 0.3                                          # lamp brightness swings +-30% (example)
FPS = 30.0

def row_light(mains_hz, exposure_s, t0):
    """Average lamp light seen by each row. Mains-powered lamps flicker at twice the mains frequency."""
    w = 2 * math.pi * 2 * mains_hz
    start = t0 + np.arange(H) * LINE_S               # rolling shutter: row r starts r x 50 us later
    return 1 + DEPTH * (np.sin(w * (start + exposure_s)) - np.sin(w * start)) / (w * exposure_s)

print()
print("mains   exposure   bands (max-min)   frames out of 30 with 'something moved'   cup found")
for mains, exp_ms in ((50, 1.0), (50, 10.0), (50, 20.0), (50, 25 / 3), (60, 1.0), (60, 25 / 3), (60, 10.0)):
    alarms, found = 0, 0
    frames = [shoot(scene(), rng, rows=row_light(mains, exp_ms / 1000, k / FPS)) for k in range(31)]
    rows = row_light(mains, exp_ms / 1000, 0.0)
    for f in frames[1:]:
        alarms += changed_share(frames[0], f) > 0.01
        found += find_cup(f, WORK) is not None
    print(f"{mains:3d} Hz  {exp_ms:6.2f} ms   {(rows.max() - rows.min()) / rows.mean():13.1%}   {alarms:24d}   {found:21d}/30")
```

```text
mains   exposure   bands (max-min)   frames out of 30 with 'something moved'   cup found
 50 Hz    1.00 ms           57.4%                         20                      30/30
 50 Hz   10.00 ms            0.0%                          0                      30/30
 50 Hz   20.00 ms            0.0%                          0                      30/30
 50 Hz    8.33 ms           11.6%                         20                      30/30
 60 Hz    1.00 ms           59.2%                          0                      30/30
 60 Hz    8.33 ms            0.0%                          0                      30/30
 60 Hz   10.00 ms            9.4%                          0                      30/30
```

- **50 Hz, 1 ms:** bands of 57%. The cup is still found every time (hue barely cares about brightness), but the change check cries "something moved" in **20 of 30 frames** with nobody there. 100 flashes a second is 3⅓ per frame, so the bands roll. Lesson 9's subtraction grip check would be fooled the same way.
- **50 Hz, 10 or 20 ms:** no bands. A whole number of flicker cycles gives every row the same light; libcamera notes that many flicker-avoidance algorithms restrict the exposure time "to integer multiples of the cycle period" [4].
- **60 Hz, 1 ms:** bands of 59% but **zero** alarms: 120 flashes a second is exactly 4 per frame, so the bands stand still. **The trap:** tested at home like this, the robot passes, then meets 50 Hz lamps and fails.
- **The other country's exposure** leaves bands: 8.33 ms under 50 Hz lamps gives 11.6% and 20 alarms.

The fix: **find the venue's mains frequency and lock the exposure time to whole flicker cycles** (10 or 20 ms at 50 Hz, 8.33 or 16.7 ms at 60 Hz), then set brightness with the gain. If your camera offers V4L2's **power line frequency** control, which "Enables a power line frequency filter to avoid flicker", with disabled, 50 Hz, 60 Hz and auto settings [2], set the venue's value. Longer exposures blur moving things; lesson 9's loop acts only on a still cup, so that is acceptable here. The ±30% is an example: at the venue, set 1 ms, point the camera at a plain wall, and look for bands.

## Step 8: a camera that stops

A camera can stop sending new pictures: a loose USB cable, a driver that stalls, a computer that is busy. If your software ever hands back the **last frame** again instead of an error, that frame looks like a perfectly still, perfectly safe scene. Real frames of a still scene are never exactly the same, because of noise:

```python
def mark_at(img):
    """Centre of the green check mark (lesson 6), or None."""
    n, _, stats, cents = cv.connectedComponentsWithStats(cv.inRange(cv.cvtColor(img, cv.COLOR_BGR2HSV), (40, 100, 60), (80, 255, 255)))
    return None if n < 2 else cents[1 + int(np.argmax(stats[1:, cv.CC_STAT_AREA]))]

a, b = shoot(scene(), rng), shoot(scene(), rng)      # two frames of a scene where nothing moves
stuck = a.copy()                                     # a stuck camera hands back the last frame again
print()
print(f"two real frames of a still scene: {np.mean(np.all(a == b, axis=2)):.2%} of pixels identical")
print(f"a stuck camera, the same frame twice: {np.mean(np.all(a == stuck, axis=2)):.2%}")
```

```text
two real frames of a still scene: 0.09% of pixels identical
a stuck camera, the same frame twice: 100.00%
```

Fewer than 1 pixel in 1,000 matches between two real frames; a stuck camera matches 100%. So **an exactly repeated frame means "stop"**, not "nothing changed". A lens cap is caught by the "too dark" check below. Also note when each frame arrives, and stop if none has come for a few frame times.

## Step 9: one gate in front of the arm

Lesson 9's loop asked five questions before the arm moved. Show day adds one in front: **can I trust this picture?** Every check from this lesson goes into one function that returns the reasons *not* to move. The thresholds are examples for this stand; set yours from measurements.

```python
rng = np.random.default_rng(13)
SAVED_MARK = mark_at(shoot(scene(), rng))           # saved at calibration (lesson 6)

TABLE = WORK.copy()
TABLE[:160] = 0                                      # the table top inside the work area

def fit_to_act(img, prev, ref):
    """Every reason not to move the arm now. An empty list means: go."""
    why = []
    if prev is not None and np.array_equal(img, prev):
        return ["camera frozen: stop"]
    if clipped_share(img, WATCH) > 0.002:
        why.append("too bright: lock exposure")
    if cv.mean(cv.cvtColor(img, cv.COLOR_BGR2GRAY), mask=TABLE)[0] < 40:
        why.append("too dark: lock exposure")
    m = mark_at(img)
    if m is None:
        why.append("check mark not seen")
    elif math.dist(m, SAVED_MARK) > 3:
        why.append(f"camera moved {math.dist(m, SAVED_MARK):.1f} px: calibrate")
    if changed_share(ref, img) > 0.01:
        why.append("something in the work area: wait")
    if find_cup(img, WORK, extra=add_glare) is None:
        why.append("no cup: look again")
    return why

def pair(light=1.0, exposure=1.0, setting={}, **event):
    """A reference picture at the start of the job, then the picture the robot would act on."""
    return shoot(scene(**setting) * light, rng, exposure), shoot(scene(**setting, **event) * light, rng, exposure)

e_win = auto_exposure(scene(window=True), rng)       # whole-picture metering (Step 4)
flick = [shoot(scene(), rng, rows=row_light(50, 0.001, k / FPS)) for k in (0, 1)]
knock = lambda img: np.roll(img, (3, 4), axis=(0, 1))   # the stand shifted in the car: 3 px down, 4 px right
still = shoot(scene(), rng)
cases = [
    ("rehearsed settings",                 *pair()),
    ("1.6x brighter, home exposure",       *pair(1.6)),
    ("1.6x brighter, re-locked",           *pair(1.6, 0.59)),
    ("glare stripe on the cup",            *pair(glare="band")),
    ("glass wall, whole-picture metering", *pair(exposure=e_win, setting={"window": True})),
    ("orange shirts behind",               *pair(setting={"shirts": 3})),
    ("blue sleeve in the work area",       *pair(sleeve="blue")),
    ("50 Hz lamps, 1 ms exposure",         flick[0], flick[1]),
    ("camera knocked in transport",        knock(shoot(scene(), rng)), knock(shoot(scene(), rng))),
]
print()
for name, ref, img in cases:
    print(f"{name:35s} {'; '.join(fit_to_act(img, None, ref)) or 'GO'}")
print(f"{'camera frozen':35s} {'; '.join(fit_to_act(still, still, still))}")
```

```text
rehearsed settings                  GO
1.6x brighter, home exposure        too bright: lock exposure; no cup: look again
1.6x brighter, re-locked            GO
glare stripe on the cup             GO
glass wall, whole-picture metering  too dark: lock exposure; check mark not seen; no cup: look again
orange shirts behind                GO
blue sleeve in the work area        something in the work area: wait
50 Hz lamps, 1 ms exposure          too bright: lock exposure; something in the work area: wait
camera knocked in transport         camera moved 5.0 px: calibrate
camera frozen                       camera frozen: stop
```

Every line is a sentence a person can act on. Three former failures now say **GO**: re-locking the exposure (Step 2), the glare-aware mask (Step 3) and the work area (Step 6) turned them into ordinary jobs. (Locked white balance, Step 5, is not tested here; the glass wall is left on whole-picture metering to show the refusal.) The home exposure in a bright hall gives "too bright" first, which says what to fix. The blue sleeve gives "wait" although the cup finder saw nothing wrong. Flicker gives a false alarm, but a safe one that points at exposure. The knocked stand moved the check mark 5.0 pixels, over lesson 6's limit of 2 or 3: calibrate. The stuck camera: stop. The gate never moves the arm; it only says "go" or why not. Log every reason with the time: "14 stops between 2 and 3 pm, all 'too bright'" is the sun reaching a window.

## Step 10: test "not sure" at the venue

Lesson 8's recogniser was tested on pictures from home, so test it again, there, with the venue's settings locked:

1. **20 pictures of the cup** where it will stand. Lesson 8 answered for 74% of test photos at its 0.9 threshold; if the venue gives far fewer answers, the robot will look again and ask often (lesson 9). Better training photos are the fix, not a lower threshold on the day.
2. **20 pictures of other things** that will be near the table: phones, cans, bags, sleeves. Each confident "cup" is lesson 8's toy car: remove it from the stand, or train an "other" class before you freeze.
3. **Make "not sure" visible.** Nobody reads a laptop at a fair: give the robot a light or a card ("I'm not sure what that is").

Twenty clean answers are not proof: by the rule of three ([The Big Day](/courses/build-your-first-robot-pip/10-the-big-day)), 0 mistakes in 20 still allows, at 95% confidence, a true mistake rate of up to 3 ÷ 20 = 15% (exactly, 1 − 0.05^(1/20) ≈ 13.9%).

## Step 11: after the journey, calibrate again

Lesson 6 showed that a stand shifted half a centimetre puts every target about 10 mm out, silently. At the venue, in this order, because each step depends on the one before (Step 3's trap): **lock** exposure, white balance and focus, with a flicker-safe exposure time; **re-measure** the colour rule; check the **check mark** (more than 2 or 3 pixels: redo the homography); do the **touch test** at five spots; take the **reference picture** of the clear work area. These are **venue numbers** in the Big Day's sense: planned, changed only at the venue, logged. The code stays frozen.

## Step 12: a stop that does not need the camera

Steps 1 to 9 decide when the arm should not *start*. None of them can reliably **stop** it: a frozen camera, a blinded picture or a crashed program are exactly when camera checks fail. Crowds bring surprises, so the stop must not depend on the camera. ISO 13850 defines the emergency stop as a function to be "initiated by a single human action" (clause 3.1), and says it "is a complementary protective measure and shall not be applied as a substitute for safeguarding measures and other functions or safety functions" (clause 4.1.1.3) [9]. Ari has no emergency stop in that sense: its stop button is "a software stop, not an emergency stop" (Ari lesson 4), and the servo-pack switch is a plain battery switch, so distance and a person on watch come first. The camera's pause and the stop do different jobs; neither replaces the other.

For a small arm on a fair stand, in order of reliability:

- **Distance.** A table edge, rope or clear screen keeps hands out of reach (Ari's grip point reaches at most 22 cm from the shoulder, arm straight, lesson 6).
- **A person beside the robot whenever it has power**, a hand near the servo-pack switch: the stop that cuts power at once (Ari lesson 8's category 0). The arm then drops, so keep the other hand ready to support it (Ari lessons 4 and 8). The rule: power off first, explain second.
- **Ari's stop button** (Ari lesson 8), which works in every state whatever the camera says, but is a software stop: if the sketch hangs, it does nothing (Ari lesson 4).
- **Then the camera's pauses** (Step 9 and lesson 9), which make stops rarer, not unnecessary.

Test it at the venue: **cover the lens while the arm moves.** The gate should refuse the next move, the stop button should still stop this one, and the switch should still be in reach.

## Step 13: rehearse in similar light

The quiz's last answer: **practise in similar light and crowds.** Ask the organisers about windows, lamps, the time of your slot and the mains frequency, then recreate the worst at home: a close desk lamp (Step 2), a torch reflected in the cup (Step 3), a window behind (Step 4), a friend in orange behind the stand and reaching in with different sleeves (Steps 5 and 6), 1 ms under your room lights (Step 7), and a pulled cable, a covered lens and a knocked stand (Steps 8 and 9). Then count full runs in that light with the Big Day's log, and freeze. A rehearsal that only passes in perfect light has measured your quiet room.

## The show-day checklist

The final activity asks for a show-day checklist: what you test before the public sees it, how you deal with glare, and how it stops safely. Here is a worked example for Ari with a camera on a stand. Print it on one page; Pip's venue checklist (lesson 9) and the Big Day's packing list cover the rest. The numbers are this lesson's examples: use yours.

**Before you leave**

- [ ] Frozen code, saved under a dated name, on the robot and the laptop.
- [ ] Test log: at least 30 full runs in rehearsal light, failures explained.
- [ ] Venue facts: windows, kind of lamps, time of the slot, **mains 50 or 60 Hz**.
- [ ] Packed: calibration stickers, ruler, white card, matt sleeve for the cup, polariser, spare USB cable, "not sure" card.

**At the venue, before the public sees it**

- [ ] Stand placed: camera facing away from windows, plain board behind the work area, visitors' hands out of reach.
- [ ] **Glare:** walk round with the live picture; no hot spot on the cup (move the lamp, the camera or the cup; fit the polariser).
- [ ] Exposure time locked to whole flicker cycles (10 or 20 ms at 50 Hz, 8.33 or 16.7 ms at 60 Hz); power-line setting to the venue; gain set so under 0.2% of the work area clips.
- [ ] 1 ms test on a plain wall: bands or none, written in the log.
- [ ] White balance locked from the white card; automatic focus off; settings read back.
- [ ] Colour rule re-measured on the cup in place; no stray orange inside the work area.
- [ ] Check mark within 3 pixels, or calibration redone; touch test at five spots.
- [ ] Recogniser: 20 cup pictures, 20 of other things; no confident wrong "cup".
- [ ] Reference picture of the clear work area.
- [ ] Gate: a hand gives "wait", a covered lens a refusal, a pulled cable a stop.
- [ ] **Stops** tested in every state: stop button, servo-pack switch (hand ready to support the arm), and Pip's motor-pack switch if Ari rides on Pip.
- [ ] Three to five full runs before anyone watches.

**During the show**

- [ ] Someone beside the robot whenever it has power; every stop reason logged with the time.
- [ ] Light changed (sun, lamps)? Re-lock, re-measure the rule, three runs, then reopen.
- [ ] A failure in front of people: make it safe, explain, read the reason, retry once (Big Day). No code changes on the stand.

## When it goes wrong

- **Fine all morning, not after lunch.** The sun has reached a window: check the clipped share and re-lock (Steps 2 and 4).
- **Found, but the arm misses by a centimetre.** Edge glare (Step 3) or a moved stand (Step 11).
- **"Wait" with nobody there.** Flicker bands (Step 7), shadows of people standing close, or a reference picture from different light.
- **It reaches for a visitor's orange thing.** The work area is too big, or the change check is off (Step 6).

## Going further

- **Bring your own light.** Lesson 4's first fix still wins: a steady lamp close to the work area, placed so its highlight misses the cup, makes the hall's light matter less.
- **Global-shutter and event cameras.** A global shutter reads all pixels at once [5], so flicker cannot band a single frame, though a whole frame can still come out brighter or darker than the one before. An [event camera](/atlas/concept/event-camera) reports per-pixel changes instead of frames: a different trade, with its own venue tests.
- **Real safety sensors.** Industrial robots keep people out with safety-rated devices such as [safety light curtains](/atlas/concept/safety-light-curtain), not with the camera that does the job; see [functional safety](/atlas/concept/functional-safety) and [robot safety](/atlas/concept/robot-safety).

## Try it

- **Run the script** with `FPS = 25.0` in Step 7. Do the 50 Hz bands stand still now? Which frame rates would do that under 60 Hz?
- **Break the gate:** set the change limit to 0.2 instead of 0.01. Which case now says GO, and should it?
- **With a webcam,** film a plain wall under your room lights at its shortest exposure, and look for bands.
- **Write your own checklist:** start from the one above and add a line for every failure your rehearsal found.
- **Watch it.** The Quick Lessons [Computer Vision: How Robots Recognise What They See](/shorts/computer-vision), [Sim to Real](/shorts/sim-to-real) and [Why Are Robots So Good at Repeating?](/shorts/repeatability).
- **Read more in the Atlas:** [camera vision](/atlas/concept/camera-vision), [camera calibration](/atlas/concept/camera-calibration), [sim-to-real transfer](/atlas/concept/sim-to-real-transfer), [emergency stop](/atlas/concept/emergency-stop) and [sensor fusion](/atlas/concept/sensor-fusion).

## What's next

Lock what the camera changes by itself, refuse to act on a picture you cannot trust, rehearse in the light you will meet, and keep a stop that works whatever the camera sees: that completes Robot Vision. Next on the course path is [Robot Intelligence](/courses/robot-intelligence): how robots map a place, work out where they are, plan a route and stay safe.

## Sources

1. OpenCV, [Flags for video I/O](https://docs.opencv.org/4.x/d4/d15/group__videoio__flags__base.html), videoio reference (`CAP_PROP_AUTO_EXPOSURE`, `CAP_PROP_EXPOSURE`, `CAP_PROP_GAIN`, `CAP_PROP_AUTO_WB`, `CAP_PROP_WB_TEMPERATURE`; some only for cameras that support them) and [`cv::VideoCapture`](https://docs.opencv.org/4.x/d8/dfe/classcv_1_1VideoCapture.html) (`set`: even if it returns true, that does not ensure the device accepted the value). Source: [videoio.hpp](https://github.com/opencv/opencv/blob/4.x/modules/videoio/include/opencv2/videoio.hpp).
2. The Linux kernel documentation, [V4L2 User Controls](https://docs.kernel.org/6.13/userspace-api/media/v4l/control.html) (`V4L2_CID_POWER_LINE_FREQUENCY`: "Enables a power line frequency filter to avoid flicker", disabled, 50 Hz, 60 Hz or auto; `V4L2_CID_AUTO_WHITE_BALANCE`; `V4L2_CID_WHITE_BALANCE_TEMPERATURE`, "a minimum of 2800 (incandescent) to 6500 (daylight)"; `V4L2_CID_BACKLIGHT_COMPENSATION`; `V4L2_CID_AUTOGAIN`).
3. The Linux kernel documentation, [Camera Control Reference](https://docs.kernel.org/7.0/userspace-api/media/v4l/ext-ctrls-camera.html) (`V4L2_CID_EXPOSURE_AUTO` with a manual mode; `V4L2_CID_EXPOSURE_ABSOLUTE` in 100 µs units; `V4L2_CID_EXPOSURE_METERING`: average, centre-weighted, spot and matrix; `V4L2_CID_3A_LOCK` for exposure, white balance and focus; `V4L2_CID_FOCUS_AUTO`; `V4L2_CID_WIDE_DYNAMIC_RANGE`, "most commonly realized in cameras by combining two subsequent frames with different exposure times").
4. libcamera, [`control_ids_core.yaml`](https://github.com/libcamera-org/libcamera/blob/master/src/libcamera/control_ids_core.yaml), core control definitions (`AeFlickerMode`: many flicker-avoidance algorithms restrict the exposure time "to integer multiples of the cycle period"; `AeFlickerPeriod`: 10000 µs (100 Hz) for 50 Hz mains, 8333 µs (120 Hz) for 60 Hz mains; `AwbEnable`: the algorithm "estimates the colour temperature of the scene").
5. Teledyne Vision Solutions, [Rolling vs Global Shutter](https://www.teledynevisionsolutions.com/learn/learning-center/imaging-fundamentals/rolling-vs-global-shutter/), Imaging Fundamentals learning centre (rolling-shutter sensors read out row by row, so rows are captured at different times; in a global shutter "all sensor pixels are read out simultaneously").
6. S. A. Shafer, [*Using Color to Separate Reflection Components*](https://apps.dtic.mil/sti/pdfs/ADA150999.pdf), Technical Report 136, Computer Science Department, University of Rochester, April 1984 (the dichromatic reflection model: interface and body reflection in inhomogeneous materials such as paints, ceramics and plastics; the interface reflection commonly assumed to have the illuminant's colour). Later published in *Color Research & Application* 10(4), 210–218, 1985, [doi:10.1002/col.5080100409](https://doi.org/10.1002/col.5080100409).
7. Edmund Optics, [Successful Light Polarization Techniques](https://www.edmundoptics.com/resources/application-notes/illumination/successful-light-polarization-techniques/), application note (a polariser over the lens removes glare from highly reflective surfaces; a polarised source with a crossed polariser over the lens eliminates hot spots; linear polarisation reduces the source's intensity theoretically by 50%, in practice closer to 60–65%).
8. V. Smil, ["Why Does the World Harbor So Many Different Voltages, Plugs, and Sockets?"](https://spectrum.ieee.org/why-does-the-world-harbor-so-many-different-voltages-plugs-and-sockets), *IEEE Spectrum*, 23 June 2021 (most of the world at 220–240 V and 50 Hz; North and Central America and most countries of South America at 60 Hz; Japan at 50 Hz in eastern Honshu and Hokkaido and 60 Hz to the west).
9. ISO 13850:2015, [*Safety of machinery: Emergency stop function, Principles for design*](https://www.iso.org/standard/59970.html) (catalogue page); clauses 1, 3.1 and 4.1.1.3 read in the publicly available [preview](https://cdn.standards.iteh.ai/samples/59970/06ad76004ab746ff90b82cf44a8b0752/ISO-13850-2015.pdf) (emergency stop "initiated by a single human action"; "a complementary protective measure" that "shall not be applied as a substitute for safeguarding measures and other functions or safety functions").
10. OpenCV reference: [core array operations](https://docs.opencv.org/4.x/d2/de8/group__core__array.html) (`absdiff`, `inRange`, `mean` with a mask, `bitwise_and`), [image filtering](https://docs.opencv.org/4.x/d4/d86/group__imgproc__filter.html) (`dilate`, `morphologyEx`, `GaussianBlur`) and [structural analysis](https://docs.opencv.org/4.x/d3/dc0/group__imgproc__shape.html) (`connectedComponentsWithStats`).
