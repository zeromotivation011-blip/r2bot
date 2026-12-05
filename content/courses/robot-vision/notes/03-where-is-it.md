---
updated: 2026-12-03
reviewed: 2026-12-03
---

## The idea in one sentence

To find **where** an object is, split the mask into separate blobs, keep the right one, and take its **centre**: the centre's sideways position tells the robot which way to turn, and the blob's **size** in pixels, together with the object's real size, tells it roughly how far away the object is.

## The plan

Lesson 2 ended with a mask: a black picture with white wherever the colour rule matched. A mask says *that* something orange is in view, but a robot that wants to drive to the cup, or point an arm at it, needs numbers it can act on:

1. **Which blob is the cup?** Masks often contain more than one white region.
2. **Where is its centre?** One point, in pixels.
3. **Which way, and how much, should the robot turn?** An angle.
4. **How far away is it?** A distance, which a single camera can only estimate.

Every step below is run on a test picture with known answers, so you can see how close each estimate gets.

## The camera in this lesson

The example camera makes pictures 640 pixels wide and 480 tall, and sees **60 degrees** from its left edge to its right edge. That angle is its **horizontal field of view**. Data sheets often list a field of view, but check which one: many webcams quote the **diagonal** angle (corner to corner), which is larger and gives the wrong f in the formula below. If only the diagonal is listed, measure f instead, as shown further down.

To turn pixels into angles and distances we need one more number, the **focal length in pixels**, written **f**. Picture the camera as a pinhole with the picture on a screen behind it: f is how far the screen is from the pinhole, measured in pixel widths. OpenCV's camera model uses exactly this number (it calls it `fx`) [3]. From the field of view: half the picture's width, 320 pixels, sits opposite half the angle, 30 degrees, so f = 320 / tan(30°).

```python
import math
import numpy as np
import cv2 as cv

W_IMG, H_IMG = 640, 480
HFOV = 60.0                                   # horizontal field of view, degrees
fx = (W_IMG / 2) / math.tan(math.radians(HFOV / 2))
cx, cy = W_IMG / 2, H_IMG / 2                 # the middle of the picture
print(f"fx = {fx:.1f} pixels")
```

```text
fx = 554.3 pixels
```

(OpenCV stores the point where the lens's axis meets the picture as `cx`, `cy`, which is "usually close to the image center" [3]. Using the exact middle is fine for this lesson.)

The test mask has an **orange cup** 8 cm wide, placed **50 cm ahead and 10 cm to the left** of the camera, and an **orange ball** off to the right. The helper `draw_cup` uses the camera model to draw the cup at the size and place the camera would see it; you can treat it as a black box.

```python
CUP_W = 8.0                                   # the cup's real width, cm

def project(X, Z):
    """Column where a point X cm right of centre and Z cm ahead appears."""
    return cx + fx * X / Z

def draw_cup(mask, X, Z, h_cm=10.0, base_y_cm=5.0):
    u = project(X, Z)
    w = fx * CUP_W / Z
    h = fx * h_cm / Z
    v_bottom = cy + fx * base_y_cm / Z        # the cup stands 5 cm below the camera
    x0, x1 = int(round(u - w / 2)), int(round(u + w / 2)) - 1
    y1 = int(round(v_bottom)); y0 = int(round(v_bottom - h))
    cv.rectangle(mask, (x0, y0), (x1, y1), 255, -1)

mask = np.zeros((H_IMG, W_IMG), np.uint8)
draw_cup(mask, X=-10, Z=50)                   # the cup
cv.circle(mask, (520, 300), 30, 255, -1)      # an orange ball on the right
print("white pixels:", cv.countNonZero(mask))
```

```text
white pixels: 12589
```

## The trap: the centre of everything

The quickest "centre" is the average position of all white pixels. OpenCV computes it with **image moments** [1]. For a mask treated as a binary image (`binaryImage=True`, which counts every non-zero pixel as 1 [2]) the moments are simple sums: `m00` counts the white pixels (the area), `m10` adds up their x positions and `m01` their y positions. Dividing gives the average: x = `m10` / `m00`, y = `m01` / `m00`, the **centroid** [1].

```python
M = cv.moments(mask, binaryImage=True)
print(f"centre of ALL white pixels: x = {M['m10']/M['m00']:.1f}, y = {M['m01']/M['m00']:.1f}")
```

```text
centre of ALL white pixels: x = 278.3, y = 253.4
```

That point lies **between** the cup and the ball, on empty table. The cup is really at x ≈ 209 (we will check below). A robot steering at 278 drives at neither object. Taking the centre of a whole mask only works when the mask holds exactly one object, and real masks rarely do.

## Split the mask into blobs

`cv.connectedComponentsWithStats` gives every separate white region its own number, and returns, for each one, its bounding box (left, top, width, height), its area in pixels and its centroid [2]. Label 0 is always the background.

```python
n, labels, stats, cents = cv.connectedComponentsWithStats(mask)
print("blobs found (label 0 is the background):", n - 1)
for i in range(1, n):
    x, y, w, h, area = stats[i]
    print(f"  blob {i}: left={x} top={y} width={w} height={h} area={area} centre=({cents[i][0]:.1f}, {cents[i][1]:.1f})")
best = 1 + int(np.argmax(stats[1:, cv.CC_STAT_AREA]))     # the biggest blob
x, y, w, h, area = stats[best]
u, v = cents[best]
print(f"the cup is blob {best}: centre x = {u:.1f}, width = {w} pixels")
```

```text
blobs found (label 0 is the background): 2
  blob 1: left=165 top=185 width=88 height=111 area=9768 centre=(208.5, 240.0)
  blob 2: left=490 top=270 width=61 height=61 area=2821 centre=(520.0, 300.0)
the cup is blob 1: centre x = 208.5, width = 88 pixels
```

"Keep the biggest" is the simplest choice, and it is right here. Other rules are often better: the blob nearest to where the cup was in the last picture (lesson 7 builds on this), or the blob whose shape matches (lesson 5). Whatever the rule, it must be a rule you chose on purpose, not whatever happens to come first.

Two details that trip people up: `stats` and `cents` include the background as row 0, which is why the loop starts at 1; and the centroid is a pair of decimals in (x, y) order [2], while a NumPy picture is indexed `[row, column]`, that is `[y, x]` (lesson 1).

## Which way to turn

The centre of the picture is x = 320. The cup's centre is at 208.5, so it is **111.5 pixels left of centre**. A robot that turns until that offset is near zero is facing the cup.

The offset can be turned into an angle with the same f. In the pinhole model a point at angle θ from straight ahead lands f × tan θ pixels from the centre [3], so θ = atan(offset / f):

```python
err_px = u - cx
angle = math.degrees(math.atan(err_px / fx))
print(f"offset from centre: {err_px:.1f} px -> turn {abs(angle):.1f} degrees {'left' if angle < 0 else 'right'}")
print(f"true angle: {math.degrees(math.atan(-10/50)):.1f} degrees")
```

```text
offset from centre: -111.5 px -> turn 11.4 degrees left
true angle: -11.3 degrees
```

The estimate is within 0.1 degree of the true direction. Notice that the **angle needs no distance and no real size**: a single camera always knows the direction to what it sees, even when it cannot tell how far away it is.

A real robot does not turn once and stop; it looks, turns a little, and looks again, many times a second. A simple turning rule has two parts:

- **A dead band.** Inside a few degrees of centre, go straight. Without it, the robot twitches left and right at every flicker of the mask.
- **Turn harder when the cup is further off centre**, up to a limit. This is a **proportional** controller, the P in a [PID controller](/atlas/concept/pid-controller).

```python
def steer(u, dead_band_deg=3.0, gain=1.5):
    """Return (direction, turn speed in degrees per second)."""
    angle = math.degrees(math.atan((u - cx) / fx))
    if abs(angle) < dead_band_deg:
        return "straight", 0.0
    return ("left" if angle < 0 else "right"), round(min(abs(angle) * gain, 30.0), 1)

for test_u in (208.5, 300.0, 330.0, 600.0):
    print(f"blob at x = {test_u}: {steer(test_u)}")
```

```text
blob at x = 208.5: ('left', 17.1)
blob at x = 300.0: ('straight', 0.0)
blob at x = 330.0: ('straight', 0.0)
blob at x = 600.0: ('right', 30.0)
```

The gain (1.5) and limit (30 degrees per second) are starting values, not rules: too high a gain and the robot swings past the cup and back; too low and it is sluggish. Lesson 7 runs this loop on something that moves.

## How far away is it?

Nearer things look bigger. The pinhole model makes that exact: an object **W** cm wide at distance **Z** appears

**w = f × W / Z** pixels wide,

so doubling the distance halves the width in pixels [3]. Turn it around and a single camera can estimate distance, **if it knows the object's real width**:

**Z = f × W / w**

```python
Z_est = fx * CUP_W / w
print(f"distance estimate: {Z_est:.1f} cm (true 50.0)")
X_est = (u - cx) * Z_est / fx
print(f"sideways estimate: {X_est:.1f} cm (true -10.0)")
```

```text
distance estimate: 50.4 cm (true 50.0)
sideways estimate: -10.1 cm (true -10.0)
```

Here Z is the distance **straight ahead** of the camera, along its axis, not along the line of sight; for an object off to one side the line-of-sight distance is a little longer (51 cm for this cup). Once Z is known, the sideways offset in centimetres follows from the same model. That pair (10 cm left, 50 cm ahead) is what an arm needs; lesson 6 turns it into table positions.

This is also why the video says distance from one picture is only **rough**: the camera measured 88 pixels, and the number 8 cm came from us, not from the picture. Swap the cup for a 16 cm bowl of the same colour and the same 88 pixels would mean about 101 cm, twice as far. **One camera cannot separate "small and near" from "big and far"** without knowing the size.

## Find your camera's f

The data-sheet field of view is often rounded, and many webcams crop or scale the picture, so measure f instead. One photo is enough for a first value:

1. Put the cup at a known distance, say 40 cm, measured from the camera's lens to the **middle** of the cup (its front plus half its width). The edges the camera sees on a round cup are its sides, which sit at about the depth of its middle, not its front. For a flat object, such as the face of a box or a card, measure to the face.
2. Read the blob's width in pixels from `stats`, say 111.
3. f = width × distance / real width.

```python
measured_w, known_Z = 111, 40.0
f_cal = measured_w * known_Z / CUP_W
print(f"f from one photo: {f_cal:.0f} pixels")
```

```text
f from one photo: 555 pixels
```

Repeat at two or three distances and average. If the picture size changes (say from 640 × 480 to 1280 × 960), f changes with it: OpenCV's documentation notes that when an image is scaled, its camera parameters must be scaled by the same factor [3]. Many webcams also crop the picture when the resolution changes (for example between 4:3 and 16:9 modes), and then f does not simply scale, so after any change of resolution, measure f again.

## Why distance gets rough far away

The width is a whole number of pixels, and the mask's edges are never perfect. Watch what a single pixel of error does at different distances:

```python
print("distance  width_px  error if width is 1 px off")
for Z in (25, 50, 100, 200, 400):
    wpx = fx * CUP_W / Z
    Zp = fx * CUP_W / (wpx - 1)
    print(f"{Z:5d} cm  {wpx:7.1f}  {Zp - Z:+6.1f} cm  ({(Zp - Z) / Z * 100:+.1f}%)")
```

```text
distance  width_px  error if width is 1 px off
   25 cm    177.4    +0.1 cm  (+0.6%)
   50 cm     88.7    +0.6 cm  (+1.1%)
  100 cm     44.3    +2.3 cm  (+2.3%)
  200 cm     22.2    +9.4 cm  (+4.7%)
  400 cm     11.1   +39.7 cm  (+9.9%)
```

At 25 cm a pixel hardly matters; at 4 m the cup is 11 pixels wide and one pixel moves the estimate by 40 cm. **The error grows roughly with the square of the distance**: double the distance and the error per pixel goes up about four times, because the object is half as wide *and* each pixel stands for twice as much. Masks are usually wrong by more than one pixel at the edges (lesson 4 shows why), so in practice:

- Trust size-based distance up close, and treat far estimates as "far".
- Use the **larger** dimension of the object when you can: more pixels, smaller relative error.
- Use a dimension that does not change as the object turns. A round cup is the same width from every side; a box is not.

## The edge trap

When the object is partly outside the picture, the blob is cut off, and both the centre and the size are wrong:

```python
edge = np.zeros((H_IMG, W_IMG), np.uint8)
draw_cup(edge, X=-28, Z=50)                    # the cup, further left: partly out of view
n2, _, st2, ce2 = cv.connectedComponentsWithStats(edge)
x2, y2, w2, h2, a2 = st2[1]
print(f"cup partly out of view: left={x2} width={w2} px, centre x = {ce2[1][0]:.1f} "
      f"(true centre {project(-28, 50):.1f}), distance {fx * CUP_W / w2:.0f} cm (true 50)")
touches = x2 == 0 or y2 == 0 or x2 + w2 == W_IMG or y2 + h2 == H_IMG
print("touches the edge:", touches)
```

```text
cup partly out of view: left=0 width=54 px, centre x = 26.5 (true centre 9.6), distance 82 cm (true 50)
touches the edge: True
```

The visible part is only 54 pixels wide, so the cup seems 82 cm away instead of 50. The fix is a check, not a formula: **if the blob's box touches the edge of the picture, use it only for direction** ("turn left") and ignore its size until the robot has turned and the whole object is in view.

## A second way: the floor

On a flat table or floor there is another clue that needs no object size. If the camera is level and at a known height, things further away sit **higher** in the picture, closer to the horizon line through its centre. The same pinhole model gives the distance from the row where the object **touches the floor** [3]:

**Z = f × camera height / (bottom row − `cy`)**

Here f is the vertical focal length `fy`, equal to `fx` on almost every camera (and in this example), and the formula only works for rows below the centre line, where the floor is.

Our camera is 5 cm above the table:

```python
v_bottom = y + h - 1                           # the lowest row of the cup's blob
Z_floor = fx * 5.0 / (v_bottom - cy)
print(f"bottom row {v_bottom}: distance from the floor trick = {Z_floor:.1f} cm")
```

```text
bottom row 295: distance from the floor trick = 50.4 cm
```

The same answer by a different route, and it works for objects of any size. It has its own weak spots: the floor must be flat, the camera's height and tilt must be known (a tilted camera needs the tilt in the formula), and the bottom of the blob must really be where the object meets the floor, not a shadow or a reflection. On a round object the floor trick measures to the front of its base, so it reads about one radius nearer than the size method; allow for that, and then checking that the two methods agree is a cheap way to catch a bad mask.

## Going further

- **Calibrate the camera properly.** The one-photo f ignores **lens distortion**, which bends straight lines, most of all near the edges of wide-angle lenses. OpenCV's calibration routine estimates `fx`, `fy`, `cx`, `cy` and the distortion coefficients from photos of a printed chessboard (the tutorial asks for at least ten), and `cv.undistort` then straightens the picture [4]. See [camera calibration](/atlas/concept/camera-calibration).
- **Position and turn together.** If you know where several points sit on an object (the four corners of a printed marker of known size, say) and have calibrated the camera, `cv.solvePnP` estimates the object's full position and rotation from one picture [3]. OpenCV's ArUco markers are square markers designed for exactly this kind of camera pose estimation [5].
- **Measure depth directly.** A [stereo camera](/atlas/concept/stereo-vision) gets distance by comparing two views, and a [depth camera](/atlas/concept/depth-sensor) measures it with structured light or time of flight. Both remove the "how big is it really?" problem, at extra cost and with their own range limits.
- **Steer by the picture.** Turning until the error in pixels is zero, without working out angles at all, is called **image-based** [visual servoing](/atlas/concept/visual-servoing). It is how many arms line up on what their camera sees.

## Try it

- **Run the example** and move the cup: try X = 0, X = 25 and Z = 200. Which estimate drifts first?
- **Measure your own f.** With a webcam, `cap = cv.VideoCapture(0)` and `ok, frame = cap.read()` give one frame. Use lesson 2's rule to make a mask of a coloured object at 40 cm, read its width from `stats`, and work out f. Check it at 80 cm: does the distance estimate land within a few centimetres?
- **Break it.** Hold up a bigger object of the same colour. How far away does the robot think it is?
- **Watch it.** The Quick Lesson [Computer Vision: How Robots Recognise What They See](/shorts/computer-vision).
- **Read more in the Atlas:** [computer vision](/atlas/concept/computer-vision), [camera vision](/atlas/concept/camera-vision) and [object detection](/atlas/concept/object-detection).

## What's next

Everything here assumed a clean mask. In [Light and Noise](/courses/robot-vision/04-light-and-noise) the picture gets dimmer, speckled and lit by different lamps, and you build the clean-up steps that keep the blob, its centre and its size trustworthy.

## Sources

1. OpenCV, [Contour Features](https://docs.opencv.org/4.x/dd/d49/tutorial_py_contour_features.html), OpenCV 4.x Python tutorials (`cv.moments`; centroid `Cx` = `M10`/`M00`, `Cy` = `M01`/`M00`; area = `M00`). Source: [py_contour_features.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_contours/py_contour_features/py_contour_features.markdown).
2. OpenCV, [Structural Analysis and Shape Descriptors](https://docs.opencv.org/4.x/d3/dc0/group__imgproc__shape.html), imgproc reference (`moments` with `binaryImage`: all non-zero pixels are treated as 1; `connectedComponentsWithStats`: labels, per-label statistics left, top, width, height and area, centroids in x, y order, background label included). Source: [imgproc.hpp](https://github.com/opencv/opencv/blob/4.x/modules/imgproc/include/opencv2/imgproc.hpp).
3. OpenCV, [Camera Calibration and 3D Reconstruction](https://docs.opencv.org/4.x/d9/d0c/group__calib3d.html), calib3d reference (pinhole camera model; intrinsic matrix with `fx`, `fy` in pixel units and principal point `cx`, `cy` usually close to the image centre; projection u = `fx` `Xc`/`Zc` + `cx`; scaling an image scales the parameters; lens distortion model; `solvePnP`). Source: [calib3d.hpp](https://github.com/opencv/opencv/blob/4.x/modules/calib3d/include/opencv2/calib3d.hpp).
4. OpenCV, [Camera Calibration](https://docs.opencv.org/4.x/dc/dbb/tutorial_py_calibration.html), OpenCV 4.x Python tutorials (radial and tangential distortion; calibrating from chessboard pictures, at least 10 test patterns; `cv.undistort`). Source: [py_calibration.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_calib3d/py_calibration/py_calibration.markdown).
5. OpenCV, [Detection of ArUco Markers](https://docs.opencv.org/4.x/d5/dae/tutorial_aruco_detection.html), OpenCV 4.x tutorials (square fiducial markers for camera pose estimation in robot navigation and similar tasks; pose from the four corners and the camera calibration). Source: [aruco_detection.markdown](https://github.com/opencv/opencv/blob/4.x/doc/tutorials/objdetect/aruco_detection/aruco_detection.markdown).
