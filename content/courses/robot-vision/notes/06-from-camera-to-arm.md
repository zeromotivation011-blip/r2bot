---
updated: 2026-12-03
reviewed: 2026-12-03
---

## The idea in one sentence

The camera reports **pixels** and the arm needs **centimetres on the table**, so you put marks at known spots on the table, note where the camera sees each one, and let OpenCV work out the **homography**, a 3 × 3 table of numbers that turns any pixel into a table position; then you correct for the object's height and check the result by asking the arm to touch what the camera found.

## The plan

Lesson 5 ended with the cup's centre in pixels, for example (176.9, 140.7). The arm from the Robot Arms course, **Ari**, cannot use that. Its maths ([Ari lesson 6](/courses/robot-arms-build-ari/06-reach-and-geometry)) starts from a spot on the table: **X** cm forward of its base, **Y** cm to the left. This lesson builds the bridge:

1. Mark known spots on the table and find them in the picture.
2. Fit the map from pixels to table, and see why it needs **four** marks, not three.
3. Measure how good the map is, and what one bad click does to it.
4. Fix the one thing the map cannot know: **how tall the object is**.
5. Hand the table position to Ari's angle formulas.
6. Notice when the camera has been bumped, and test the whole chain with a touch.

## The set-up

The example uses lesson 3's camera (640 × 480 pixels, focal length 554.3 pixels) on a stand **45 cm above the table**, beside Ari, 12 cm to its right, tilted about 23 degrees from straight down so that it looks at the area in front of the arm. That is a realistic mount: a camera directly over the arm would see mostly the arm.

On a real robot you would not know the camera's exact position and angle. The code below does know them, because it has to **simulate** the camera: `seen_at` uses OpenCV's pinhole camera model [1] to say where a point on the table appears in the picture, rounded to a whole pixel the way a real measurement would be. Everything after this block uses only what a real robot would have: pixels, and the marks you measured with a ruler.

```python
import math
import numpy as np
import cv2 as cv

W_IMG, H_IMG = 640, 480
K = np.array([[554.3, 0, 320], [0, 554.3, 240], [0, 0, 1]])   # lesson 3's camera
CAM = np.array([2.0, -12.0, 45.0])      # camera, cm: 2 forward of Ari's base axis, 12 right, 45 up
LOOK_AT = np.array([17.0, 0.0, 0.0])    # where the middle of the picture meets the table

def camera_pose(cam, look_at):
    z = look_at - cam; z = z / np.linalg.norm(z)                 # the camera looks along its z
    x = np.cross(z, [0.0, 0.0, 1.0]); x = x / np.linalg.norm(x)  # picture x: to the right
    y = np.cross(z, x)                                            # picture y: down the picture
    R = np.vstack([x, y, z])                                      # table -> camera
    return cv.Rodrigues(R)[0], -R @ cam

rvec, tvec = camera_pose(CAM, LOOK_AT)

def seen_at(X, Y, Z=0.0, pose=None):
    """Pixel where a point X, Y on the table (Z cm above it) appears, to the nearest pixel."""
    rv, tv = pose if pose is not None else (rvec, tvec)
    px, _ = cv.projectPoints(np.array([[X, Y, Z]], np.float64), rv, tv, K, None)
    return np.round(px.reshape(2))
```

## Step 1: four marks

Stick four small marks on the table at measured spots in front of Ari, 10 and 26 cm forward, 12 cm left and right, and find each one in the picture (by clicking on a saved photo, or with lesson 2's colour rule on coloured stickers):

```python
MARKS = np.array([[10.0, 12.0], [26.0, 12.0], [26.0, -12.0], [10.0, -12.0]])   # table, cm
marks_px = np.array([seen_at(X, Y) for X, Y in MARKS])
for (X, Y), (u, v) in zip(MARKS, marks_px):
    print(f"mark at X = {X:2.0f}, Y = {Y:3.0f} cm is seen at pixel ({u:.0f}, {v:.0f})")
```

```text
mark at X = 10, Y =  12 cm is seen at pixel (167, 219)
mark at X = 26, Y =  12 cm is seen at pixel (282, 104)
mark at X = 26, Y = -12 cm is seen at pixel (490, 245)
mark at X = 10, Y = -12 cm is seen at pixel (383, 391)
```

Notice that the picture does not line up with the table at all. Moving forward along the table (larger X) moves **up and to the right** in this picture, and the rectangle of marks shows up as a skewed shape: the far side (marks 2 and 3, at X = 26) is 251 pixels long, the near side (marks 1 and 4, at X = 10) is 276, and the right side, nearest the camera, is longer than the left (181 against 163 pixels), although all four marks form a 16 × 24 cm rectangle. That difference is the tilt. Things further from the camera look smaller (lesson 3), so a rectangle on a tilted table appears as a shape whose far side is shorter. Any map from pixels to table has to undo the turn, the scale and that squeeze.

## Step 2: why three marks are not enough

The most common first attempt is an **affine** map. It can turn, scale, stretch and slide the picture, but it keeps parallel lines parallel; OpenCV fits one from **three** pairs of points [2]. Fit it from marks 1 to 3, then test it on mark 4 and on spots all over the area Ari can reach (a ring 14 to 20 cm from its base, 60 degrees either side):

```python
RING = [(r * math.cos(math.radians(a)), r * math.sin(math.radians(a)))
        for r in (14, 16, 18, 20) for a in range(-60, 61, 10)]       # where Ari can reach

def worst_miss(to_table, points=RING, pose=None, Z=0.0):
    """Largest and average distance, in mm, between the true spot and the mapped one."""
    errs = [np.linalg.norm(to_table(*seen_at(X, Y, Z, pose)) - (X, Y)) * 10 for X, Y in points]
    return max(errs), sum(errs) / len(errs)

A = cv.getAffineTransform(marks_px[:3].astype(np.float32), MARKS[:3].astype(np.float32))
def affine_to_table(u, v):
    return A @ np.array([u, v, 1.0])

print("mark 4 by the 3-mark map:", affine_to_table(*marks_px[3]).round(1), "true", MARKS[3])
print("worst miss %.0f mm, average %.0f mm" % worst_miss(affine_to_table))
```

```text
mark 4 by the 3-mark map: [  7.9 -14.7] true [ 10. -12.]
worst miss 50 mm, average 11 mm
```

Mark 4 is really at (10, −12), but the three-mark map puts it at (7.9, −14.7), over 3 cm away, and somewhere in Ari's reach it is out by 5 cm. An affine map cannot represent the squeeze, because on a tilted view **parallel lines on the table do not stay parallel in the picture**. The fourth mark is both the extra information that is needed and the test that catches the mistake.

## Step 3: the homography

A **perspective transform**, or **homography**, keeps straight lines straight but not parallel. It can undo exactly the view a tilted camera has of a flat surface. OpenCV's homography tutorial puts it simply: "the planar homography relates the transformation between two planes" [3], here the table and the picture. It needs **four** pairs of points, no three of them in a line [2]:

```python
H = cv.getPerspectiveTransform(marks_px.astype(np.float32), MARKS.astype(np.float32))

def to_table(u, v, H=H):
    return cv.perspectiveTransform(np.array([[[u, v]]], np.float64), H)[0, 0]

coin = (16.0, 6.0)
u, v = seen_at(*coin)
print(f"coin seen at pixel ({u:.0f}, {v:.0f}) -> table {to_table(u, v).round(2)}, true {coin}")
print("worst miss %.1f mm, average %.1f mm" % worst_miss(to_table))
```

```text
coin seen at pixel (261, 210) -> table [15.96  6.  ], true (16.0, 6.0)
worst miss 0.9 mm, average 0.4 mm
```

The coin, at a spot that was not one of the marks, lands 0.4 mm from where it really is, and the worst spot in Ari's whole reach is out by under 1 mm. That is about as good as rounding to whole pixels allows.

### What is inside H

```python
np.set_printoptions(precision=4, suppress=True)
print(H)
Xw, Yw, w = H @ np.array([u, v, 1.0])
print(f"by hand: X = {Xw:.4f} / {w:.4f} = {Xw / w:.2f} cm, Y = {Yw:.4f} / {w:.4f} = {Yw / w:.2f} cm")
```

```text
[[ 0.0675 -0.0755 17.2997]
 [-0.0844 -0.0731 44.5509]
 [-0.      0.0009  1.    ]]
by hand: X = 19.0641 / 1.1948 = 15.96 cm, Y = 7.1700 / 1.1948 = 6.00 cm
```

H is just nine numbers, with the last one set to 1 [4]. To use it, multiply it by **(u, v, 1)**: the three results are X × w, Y × w and **w**. Divide the first two by the third [2][4]. That division by w is what makes the map perspective rather than affine: w changes across the picture (from the bottom row of H), so the far side gets squeezed and the near side stretched. In an affine map, the bottom row is (0, 0, 1) and w is always 1.

### What the camera can see

```python
for (u0, v0) in ((0, 0), (639, 0), (639, 479), (0, 479)):
    print(f"picture corner ({u0}, {v0}) is table {to_table(u0, v0).round(1)}")
print(f"one pixel at the coin is {np.linalg.norm(to_table(u + 1, v) - to_table(u, v)) * 10:.2f} mm")
```

```text
picture corner (0, 0) is table [17.3 44.6]
picture corner (639, 0) is table [60.7 -9.4]
picture corner (639, 479) is table [ 16.8 -30.7]
picture corner (0, 479) is table [-13.    6.6]
one pixel at the coin is 0.90 mm
```

The picture covers a lopsided patch of table, wider far away, as a tilted view should. It even reaches behind Ari (X below 0) in one corner. At the coin, one pixel is about 0.9 mm on the table. That sets the scale for everything below: a single clicked point is good to about half a pixel, and lens and mask errors usually cancel any gain from averaging, so expect errors of around a millimetre from the camera alone.

## Step 4: one bad click

A homography fitted from exactly four marks passes through all four, right or wrong. It has no way to notice a bad one. Here mark 4 is clicked 10 pixels too far to the right, about 8 mm on the table:

```python
bad_px = marks_px.copy()
bad_px[3] += (10, 0)                                 # mark 4 clicked 10 pixels too far right
H_bad = cv.getPerspectiveTransform(bad_px.astype(np.float32), MARKS.astype(np.float32))
print("4 marks, one 10 px off: worst miss %.1f mm, average %.1f mm"
      % worst_miss(lambda u, v: to_table(u, v, H_bad)))
```

```text
4 marks, one 10 px off: worst miss 9.0 mm, average 4.4 mm
```

The map now misses by up to 9 mm, and nothing has warned you. Two habits fix this:

- **Use more marks than you need.** With more than four, `cv.findHomography` fits the best compromise through all of them (least squares) [4].
- **Let it throw out a bad one.** With `cv.RANSAC`, it tries many random sets of four marks, keeps the fit that most marks agree with, and sets aside any mark that misses that fit by more than a threshold you give it [4]. The threshold is in the units of the **second** set of points [4], here centimetres, so 0.3 means 3 mm.

Nine marks in a 3 × 3 grid, with the same 10-pixel slip on one of them:

```python
MARKS9 = np.array([[X, Y] for X in (10.0, 18.0, 26.0) for Y in (12.0, 0.0, -12.0)])
px9 = np.array([seen_at(X, Y) for X, Y in MARKS9])
px9[1] += (10, 0)                                    # the same bad click, on mark 2
for name, method in (("least squares", 0), ("RANSAC", cv.RANSAC)):
    H9, inliers = cv.findHomography(px9, MARKS9, method, 0.3)
    print(f"9 marks, {name:13s}: worst miss %.1f mm, average %.1f mm"
          % worst_miss(lambda u, v: to_table(u, v, H9)))
print("RANSAC set aside mark", [i + 1 for i in range(9) if not inliers[i, 0]])
```

```text
9 marks, least squares: worst miss 3.3 mm, average 1.8 mm
9 marks, RANSAC       : worst miss 0.9 mm, average 0.3 mm
RANSAC set aside mark [2]
```

Least squares spreads the bad click over the whole map: better than before (3.3 mm), but still pulled. RANSAC finds the bad mark, sets it aside and gets back to 0.9 mm. On a real table, if RANSAC sets a mark aside, **check it with a ruler**: either the click was bad or the mark has been moved.

## Step 5: the height trap

The homography is a map of **the table**. It is only right for points that lie on the table. The cup does not: the camera sees its round rim, 8 cm up. Here is Ari's cup from the Robot Arms course (6 cm wide, 8 cm tall), standing at (14, 12), with its rim drawn the way the camera sees it:

```python
cup = (14.0, 12.0)                                   # where the cup really stands
CUP_R, CUP_H = 3.0, 8.0                              # Ari's cup: 6 cm wide, 8 cm tall
rim = np.array([[cup[0] + CUP_R * math.cos(t), cup[1] + CUP_R * math.sin(t), CUP_H]
                for t in np.linspace(0, 2 * math.pi, 72, endpoint=False)])
rim_px, _ = cv.projectPoints(rim, rvec, tvec, K, None)
rim_mask = np.zeros((H_IMG, W_IMG), np.uint8)
cv.fillPoly(rim_mask, [np.round(rim_px.reshape(-1, 2)).astype(np.int32)], 255)
M = cv.moments(rim_mask, binaryImage=True)
u_rim, v_rim = M["m10"] / M["m00"], M["m01"] / M["m00"]
seen = to_table(u_rim, v_rim)
print(f"rim centre at pixel ({u_rim:.1f}, {v_rim:.1f}) -> table {seen.round(1)}, "
      f"cup really at {cup}: {np.linalg.norm(seen - cup) * 10:.0f} mm out")
```

```text
rim centre at pixel (176.9, 140.7) -> table [16.5 17.1], cup really at (14.0, 12.0): 57 mm out
```

The map says the cup is at (16.5, 17.1). It is really at (14, 12): **57 mm out**, almost the cup's whole width, from a map that was accurate to 1 mm on the table.

The reason is the line of sight. The camera sees the rim along a straight line from the lens, and the homography assumes that line ends on the table. So it reports the spot where the line **would have hit the table** if it had carried on past the rim. The higher the point and the further it is from the spot under the camera, the further out that is.

The fix is a pair of similar triangles. Call the spot on the table directly under the camera **C**, the camera's height **H**, and the object's height **h**. The point the map reports, the camera and the rim lie on one line, and the rim is (H − h) / H of the way down it. So:

**true spot = C + (reported spot − C) × (H − h) / H**

You need the camera's position (measure it with a tape) and the height of the point you are looking at (measure the cup):

```python
def lift_off(seen, h, cam=CAM):
    """Move a table point found by the homography back to the spot under a point h cm up."""
    C, Hc = cam[:2], cam[2]
    return C + (seen - C) * (Hc - h) / Hc

fixed = lift_off(seen, CUP_H)
print(f"corrected: {fixed.round(2)}, {np.linalg.norm(fixed - cup) * 10:.1f} mm out")
for dx, dz in ((1, 0), (0, 2), (2, 3)):
    guess = CAM + (dx, 0, dz)
    f2 = lift_off(seen, CUP_H, guess)
    print(f"camera position measured {dx} cm sideways and {dz} cm high wrong: "
          f"{np.linalg.norm(f2 - cup) * 10:.1f} mm out")
```

```text
corrected: [13.9  11.93], 1.2 mm out
camera position measured 1 cm sideways and 0 cm high wrong: 1.0 mm out
camera position measured 0 cm sideways and 2 cm high wrong: 1.5 mm out
camera position measured 2 cm sideways and 3 cm high wrong: 4.7 mm out
```

The corrected position is 1.2 mm from the truth. The tape measure does not have to be perfect: with the camera's position 1 cm out sideways the cup is still only 1.0 mm out, with 2 cm out in height 1.5 mm, and with both wrong (2 cm and 3 cm) under 5 mm. In the formula, a sideways mistake in the camera's position is multiplied by h / H (here 8 / 45, under a fifth), and a height mistake by a similar small factor, before it reaches the cup, which is why a rough measurement is enough.

This assumes the blob is the rim. A colour mask seen at an angle also contains some of the cup's wall, which pulls its centre down; measure h for what your mask actually finds, or check it with the touch test.

Two other ways round the same trap:

- **Find the point on the table, not the top.** The bottom of the cup, where it meets the table, needs no correction; but from above it is usually hidden by the cup itself.
- **Make a second homography for the height you care about.** Put the four marks on a board raised to the height of the rim and fit a second H. It is exact for objects of that height, and wrong for any other.

## Step 6: from the table to Ari's joints

Now the table position goes into Ari's formulas from [Ari lesson 6](/courses/robot-arms-build-ari/06-reach-and-geometry): the base turns to face the cup, **base angle = atan2(Y, X)**; then the shoulder and elbow solve a triangle in the arm's plane, elbow down, gripping 4 cm up the cup. The reach checks come from the same lessons: the elbow servo cannot fold past 90 degrees, so the grip point must be at least 15.6 cm from the shoulder and at most 22 cm (the arm straight); and the base stays within 80 degrees of straight ahead, inside the limits [Ari lesson 7](/courses/robot-arms-build-ari/07-calibration) measured on the example arm (about 82 degrees left and 84 degrees right).

```python
L1, L2 = 10.0, 12.0                  # upper arm and forearm, cm (Ari lesson 6)
SHOULDER_H, GRIP_H = 12.0, 4.0       # shoulder above the table; grip height on the cup

def ari_angles(X, Y):
    """Base, shoulder and elbow angles (degrees) to grip at table X, Y; None if out of reach."""
    base = math.degrees(math.atan2(Y, X))
    x, y = math.hypot(X, Y), GRIP_H - SHOULDER_H
    d = math.hypot(x, y)
    if not (15.6 <= d <= L1 + L2) or abs(base) > 80:
        return None                  # elbow servo, arm length or base limits
    beta = math.acos((L1**2 + L2**2 - d**2) / (2 * L1 * L2))
    alpha = math.acos((d**2 + L1**2 - L2**2) / (2 * L1 * d))
    return base, math.degrees(math.atan2(y, x) - alpha), 180 - math.degrees(beta)

for name, (X, Y) in (("camera, uncorrected", seen), ("camera, corrected", fixed),
                     ("true cup", cup), ("too close", (8.0, 3.0)), ("behind", (-5.0, 15.0))):
    a = ari_angles(X, Y)
    print(f"{name:20s} ({X:5.1f}, {Y:5.1f}):",
          "out of reach" if a is None else "base %.1f, shoulder %.1f, elbow %.1f" % a)
```

```text
camera, uncorrected  ( 16.5,  17.1): out of reach
camera, corrected    ( 13.9,  11.9): base 40.6, shoulder -50.8, elbow 49.6
true cup             ( 14.0,  12.0): base 40.6, shoulder -49.9, elbow 48.2
too close            (  8.0,   3.0): out of reach
behind               ( -5.0,  15.0): out of reach
```

Without the height correction, Ari would decide the cup was out of reach. With it, the angles are within 1.5 degrees of the ones for the true position (the base angle is identical): the 1.2 mm error left over. The same function also says no to spots it cannot reach, which is the most useful thing it does: **a camera often finds things the arm cannot get to**, and the robot must check before it moves, not discover it halfway.

## Step 7: a camera that moved

The homography is only true for the camera position it was measured in. Knock the stand so that the camera shifts half a centimetre and its aim moves 1 cm along the table, and the old H is quietly wrong everywhere:

```python
bumped = camera_pose(CAM + (0.5, 0.0, 0.0), LOOK_AT + (1.0, 0.0, 0.0))
print("after the bump: worst miss %.0f mm, average %.0f mm"
      % worst_miss(to_table, pose=bumped))
CHECK = (18.0, 0.0)                                  # a check mark, saved at calibration
saved = seen_at(*CHECK)
now = seen_at(*CHECK, pose=bumped)
print(f"check mark: saved at {saved}, now at {now}, moved {np.linalg.norm(now - saved):.1f} px")
```

```text
after the bump: worst miss 13 mm, average 10 mm
check mark: saved at [327. 232.], now at [320. 240.], moved 10.6 px
```

Every target is now 10 mm out on average and 13 mm at worst, with no error message. Ari's arm is accurate to a few millimetres ([Ari lesson 7](/courses/robot-arms-build-ari/07-calibration)), so a bumped camera alone can make it miss.

The cheap guard is a **check mark**: one extra mark that stays on the table. At calibration, save where the camera sees it. Every time the robot starts, find it again. If it has moved by more than 2 or 3 pixels, the camera has moved: stop and calibrate again. Here it moved 10.6 pixels, a clear warning. Mount the camera so it cannot rotate in its clamp, and calibrate again after anything that touches it.

## Step 8: the touch test

The numbers above all come from one simulation. The real test is physical, and it checks the camera, the map, the height correction and the arm in one go:

1. Put a coin (flat, so no height correction) at five spots in Ari's reach: straight ahead at 16, 18 and 20 cm, and 18 cm at 45 degrees left and right (the same five targets as Ari lesson 7).
2. For each, let the camera find it, map it to the table, and send Ari's gripper tip to touch it.
3. Measure each miss with a ruler. Repeat each spot three times.
4. Then do the same with the cup, gripping instead of touching.

Expect the misses to add up from the parts: about a millimetre from the camera and map, a millimetre or two from the height correction, and a few millimetres from the arm itself (lesson 7 measured that floor). If the three tries at a spot land together but off target, the error is systematic: the map, the camera's measured position, or the arm's calibration (Ari lesson 7's arm-only test tells you the arm's share). If they scatter, it is random: backlash and deadband in the arm, or a flickering mask. That is the same split between **accuracy** and **repeatability** that Ari lesson 7 made, now for the whole robot.

## When it goes wrong

- **Misses that grow towards the edges of the picture.** Lens distortion: wide lenses bend straight lines near the edges, and a homography assumes they are straight. Calibrate the lens and straighten the picture first (lesson 3's "Going further", and [camera calibration](/atlas/concept/camera-calibration)), or keep the work area in the middle of the picture.
- **Everything is out by the same few centimetres.** The marks were measured from the wrong place, for example from the front of Ari's base instead of the base's turning axis. Ari's maths measures from the axis.
- **X and Y look swapped, or one comes out with the wrong sign.** The marks were listed in a different order in the two arrays, or Y was measured to the right; Ari's Y is to the left. Pair them up again, point by point.
- **The cup is right but taller objects miss.** The height correction is using the cup's height for everything. Each kind of object needs its own h.
- **The map was right yesterday.** The camera was bumped. Check the check mark.

## Going further

- **Find the camera's pose instead.** With a calibrated camera, `cv.solvePnP` takes the same marks and returns the camera's position and angle relative to the table [1]. That replaces the tape measure in Step 5, and lets you work out the line of sight to any pixel, so a point at any known height can be placed.
- **Printed markers instead of stickers.** ArUco markers carry an ID and four corners each, which OpenCV can find by itself, so nobody has to click; they are designed for camera pose estimation [5].
- **A camera on the arm.** When the camera rides on the gripper instead of a stand, the link between them is found by **hand-eye calibration** (`cv.calibrateHandEye`) [1]. That lets the arm look closely just before it grips. See [visual servoing](/atlas/concept/visual-servoing).

## Try it

- **Run the example** and move the cup: try (17, 0), (12, −14) and (20, 10). Which needs the biggest height correction, and why?
- **Make the bad click worse.** Push mark 2 by 30 pixels in the nine-mark grid. Does RANSAC still set it aside? Try a threshold of 0.05 and of 3.
- **On a real table,** tape a sheet of paper in front of your arm, mark four spots with a ruler, take one photo and click on them. Then click on a coin and compare the mapped position with a ruler measurement.
- **Watch it.** The Quick Lessons [Inverse Kinematics](/shorts/inverse-kinematics) and [Computer Vision: How Robots Recognise What They See](/shorts/computer-vision).
- **Read more in the Atlas:** [camera calibration](/atlas/concept/camera-calibration), [inverse kinematics](/atlas/concept/inverse-kinematics), [pick and place](/atlas/concept/pick-and-place) and [workspace](/atlas/concept/workspace).

## What's next

So far the cup has stood still. In [Tracking a Moving Object](/courses/robot-vision/07-tracking-a-moving-object) the robot looks, compares and corrects many times a second to follow something that moves.

## Sources

1. OpenCV, [Camera Calibration and 3D Reconstruction](https://docs.opencv.org/4.x/d9/d0c/group__calib3d.html), calib3d reference (pinhole camera model; `projectPoints`; `solvePnP` for the pose of a camera from known points; `calibrateHandEye` for a camera mounted on a gripper). Source: [calib3d.hpp](https://github.com/opencv/opencv/blob/4.x/modules/calib3d/include/opencv2/calib3d.hpp).
2. OpenCV, [Geometric Transformations of Images](https://docs.opencv.org/4.x/da/d6e/tutorial_py_geometric_transformations.html), OpenCV 4.x Python tutorials (affine transformation keeps parallel lines parallel and needs three points; perspective transformation keeps straight lines straight, needs four points of which three must not be collinear, `cv.getPerspectiveTransform`) and the imgproc reference for `getPerspectiveTransform` (the mapping with a scale factor t). Source: [py_geometric_transformations.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_geometric_transformations/py_geometric_transformations.markdown).
3. OpenCV, [Basic concepts of the homography explained with code](https://docs.opencv.org/4.x/d9/dab/tutorial_homography.html), OpenCV 4.x tutorials ("the planar homography relates the transformation between two planes (up to a scale factor)"; a planar surface and the image plane). Source: [homography.markdown](https://github.com/opencv/opencv/blob/4.x/doc/tutorials/features2d/homography/homography.markdown).
4. OpenCV, [`findHomography`](https://docs.opencv.org/4.x/d9/d0c/group__calib3d.html), calib3d reference (least-squares fit with method 0; RANSAC, LMeDS and RHO try random subsets of four pairs; `ransacReprojThreshold` is the maximum reprojection error, measured in the destination points' units, for a pair to count as an inlier; the output mask marks inliers; H is normalised so that h33 = 1). Source: [calib3d.hpp](https://github.com/opencv/opencv/blob/4.x/modules/calib3d/include/opencv2/calib3d.hpp).
5. OpenCV, [Detection of ArUco Markers](https://docs.opencv.org/4.x/d5/dae/tutorial_aruco_detection.html), OpenCV 4.x tutorials (square fiducial markers with an identifier, detected with their four corners, for camera pose estimation). Source: [aruco_detection.markdown](https://github.com/opencv/opencv/blob/4.x/doc/tutorials/objdetect/aruco_detection/aruco_detection.markdown).
