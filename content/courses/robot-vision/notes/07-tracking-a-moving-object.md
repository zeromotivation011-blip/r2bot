---
updated: 2026-12-03
reviewed: 2026-12-03
---

## The idea in one sentence

To follow something that moves, a robot runs one short loop many times a second: **look** (find the object in the newest picture), **compare** (how far is it from where the robot wants it, usually the middle of the picture) and **correct** (turn a little towards it). The craft is in the details: how hard to turn, what to do about the delay, how to **predict** where the object is going so the robot is not always one step behind, how to tell *your* object from a look-alike, and what to do safely when it disappears.

## The plan

Lessons 2 to 6 found a cup in **one** picture. A typical camera sends a new picture about 30 times a second, and the cup may be moving. This lesson turns the single-picture finder into a tracker:

1. **Look** in every frame, and see why the loop must run many times a second.
2. **Compare**: turn "the cup is at pixel 410" into "the cup is 9 degrees to the right".
3. **Correct**: turn a camera on a servo towards the cup, and see what too little and too much **gain** do when there is a one-frame delay.
4. Watch a simple follower fall **behind** a moving cup, and work out by how much.
5. **Predict** with a Kalman filter, the standard tool, and use its speed estimate to stop falling behind.
6. Keep tracking while the cup passes **behind a box**.
7. Stay on the right cup when a bigger orange ball appears.
8. When the cup is really gone: **stop, then search slowly**.
9. Meet OpenCV's ready-made trackers, and what each needs.

Every number below comes from running the code shown, top to bottom as one script, with OpenCV 4.10 and with OpenCV 5.0 (both gave identical output).

## The set-up

There is no real video here, so the code **draws** one. Each frame is lesson 3's camera picture (640 × 480 pixels, focal length 554.3 pixels): a grey table with camera noise, an orange cup seen from above as a disc 22 pixels in radius, and later a bigger orange ball and a grey box that stands in front of part of the table. `find_blobs` is lessons 2 to 4 in one function: the orange colour rule, an opening to remove specks, and a size limit that ignores crumbs. It returns each blob's centre and its area in pixels.

One honest addition: in a real video, a blob's centre wobbles from frame to frame, because the pixels along its edge flip in and out of the colour rule as the light and noise change. How much depends on your camera and light. A drawn disc does not do that by itself, so `find_blobs` adds a wobble on purpose: a random shake of about 2 pixels (normally distributed, with a standard deviation of 2 pixels), an assumption for this example. Without it, every filter in this lesson would look perfect.

```python
import math
import numpy as np
import cv2 as cv

W_IMG, H_IMG, F = 640, 480, 554.3          # lesson 3's camera: 640 x 480 pixels, focal length in pixels
LOW, HIGH = np.array([5, 120, 120]), np.array([25, 255, 255])   # lesson 2's orange rule (HSV)
rng = np.random.default_rng(7)

def draw(cups, decoy=None, box=None):
    """One camera frame: a grey table with sensor noise, orange cups (radius 22 px),
    maybe a bigger orange ball (radius 30 px), maybe a grey box standing in front."""
    img = np.full((H_IMG, W_IMG, 3), 120, np.uint8)
    for x, y in cups:
        cv.circle(img, (int(round(x)), int(round(y))), 22, (0, 120, 255), -1)
    if decoy:
        cv.circle(img, decoy, 30, (0, 120, 255), -1)
    if box:
        cv.rectangle(img, (box[0], 0), (box[1], H_IMG - 1), (90, 90, 90), -1)
    return np.clip(img + rng.normal(0, 6, img.shape), 0, 255).astype(np.uint8)

def find_blobs(frame, min_area=300):
    """Lessons 2-4 in one function: colour rule, opening, ignore crumbs.
    Returns (x, y, area) for each blob; x and y carry the 1-2 pixel wobble of a real blob centre."""
    hsv = cv.cvtColor(frame, cv.COLOR_BGR2HSV)
    mask = cv.morphologyEx(cv.inRange(hsv, LOW, HIGH), cv.MORPH_OPEN, np.ones((5, 5), np.uint8))
    contours, _ = cv.findContours(mask, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)
    out = []
    for c in contours:
        m = cv.moments(c)
        if m["m00"] >= min_area:
            out.append((m["m10"] / m["m00"] + rng.normal(0, 2),
                        m["m01"] / m["m00"] + rng.normal(0, 2), m["m00"]))
    return out

for k in range(4):                                   # a cup pulled across the picture, 6 pixels a frame
    x = 100 + 6 * k
    print(f"frame {k}: true x {x}, seen", [(round(bx, 1), round(by, 1), int(a)) for bx, by, a in find_blobs(draw([(x, 240)]))])
```

```text
frame 0: true x 100, seen [(97.8, 238.4, 1450)]
frame 1: true x 106, seen [(106.2, 240.9, 1450)]
frame 2: true x 112, seen [(110.7, 238.7, 1450)]
frame 3: true x 118, seen [(118.9, 237.3, 1450)]
```

The cup moves 6 pixels a frame and the finder reports it within about 2 pixels each time, at 1,450 pixels of area. That is the **look** step. On the machine that ran this lesson (one core of a 2.1 GHz server processor), `find_blobs` took about 0.7 milliseconds for one 640 × 480 frame, so at this size the camera, not the maths, sets the pace.

## Step 1: why many times a second

This camera sees 30 degrees either side of centre, 60 degrees in all, so a cup crossing at 15 degrees a second goes from one edge to the other in four seconds. At 30 frames a second it moves **half a degree** between pictures, which is small enough that a correction made now still fits what the next picture will show. At 5 frames a second the same cup jumps 3 degrees between pictures, and every correction is based on a picture that is a fifth of a second old. As Step 4 shows, how far a simple follower falls behind grows with how far the object moves **per frame**, so a faster loop follows more closely with the same settings. This is the quiz's point: the object keeps moving, so the robot keeps looking.

## Step 2: compare

The robot wants the cup in the **middle** of the picture. The comparison is the difference between where the cup is and the middle, and it is more useful as an **angle** than as pixels, because the servo that turns the camera is told angles. Lesson 3's pinhole camera gives the conversion: a point `x` pixels from the left edge is `atan((x − 320) / 554.3)` away from straight ahead.

```python
def pixel_x(bearing, pan):
    """Where an object at this bearing (degrees) appears when the camera points at `pan` degrees."""
    return W_IMG / 2 + F * math.tan(math.radians(bearing - pan))

def error_deg(x):
    """Compare: how many degrees the object is to the RIGHT of the picture's centre."""
    return math.degrees(math.atan((x - W_IMG / 2) / F))

def follow(target, kp, frames=60, max_step=6.0):
    """Look, compare, correct. The servo acts on the picture from one frame ago."""
    pan, errors, waiting = 0.0, [], None
    for k in range(frames):
        blobs = find_blobs(draw([(pixel_x(target(k), pan), 240)]))      # look
        e = error_deg(blobs[0][0]) if blobs else None                    # compare
        errors.append(e)
        if waiting is not None:                                          # correct, one frame late
            pan += max(-max_step, min(max_step, kp * waiting))
        waiting = e
    return errors
```

`error_deg` answers "how many degrees to the **right** of centre is it?". A positive answer means the cup is to the right, so the camera should turn right; negative means turn left. Getting this sign backwards is an easy mistake to make in a first tracker: the camera turns *away* from the cup, the cup slides off the edge, and it looks as if the tracker "lost" something it never had. Test the sign with the object held still to one side before anything else.

`pixel_x` does the opposite job for the simulation: it says where a cup at a given **bearing** (its true direction from the camera's mount, in degrees) shows up when the camera is turned to `pan` degrees. A real robot does not have this function; the world does it.

## Step 3: correct, and the gain

The simplest correction turns the camera by a fixed fraction of the error, every frame: **turn = kp × error**. `kp` is the **gain**, the P of the [PID controller](/atlas/concept/pid-controller). Two realistic limits are built in:

- The servo turns at most **6 degrees per frame** (180 degrees a second at 30 frames a second). That number is an assumption for the example; check your own servo's datasheet.
- The servo acts on a picture that is **one frame old**. Capturing a picture, sending it to the computer and processing it all take time, so by the time the turn happens the cup has already been seen where it *was*. One frame keeps the example simple; a real camera, cable and computer can add more, so measure your own.

```python
still = lambda k: 15.0                                                   # a cup 15 degrees to the right
for kp in (0.25, 0.5, 0.9, 1.1):
    err = follow(still, kp)
    print(f"kp {kp:4}: " + " ".join(f"{e:5.1f}" for e in err[:14]))
```

```text
kp 0.25:  14.8  15.1  11.1   7.4   4.2   2.6   1.8   1.4   0.8   0.7   0.4   0.1  -0.1  -0.1
kp  0.5:  15.1  14.8   9.1   3.0  -1.7  -2.8  -2.1  -0.7   0.5   0.7   0.3   0.1  -0.2  -0.2
kp  0.9:  14.8  14.7   9.0   2.5  -3.1  -5.5  -2.5   3.0   4.8   1.7  -2.0  -3.3  -2.1   1.2
kp  1.1:  14.8  14.6   9.0   3.2  -3.3  -6.6  -2.7   3.6   5.8   2.6  -3.6  -6.8  -2.8   3.2
```

Each row is the error, in degrees, for the first 14 frames after a cup appears 15 degrees to the right. The first two frames are the same in every row apart from the camera's wobble: that is the one-frame delay. Then:

- **kp 0.25** closes in smoothly and does not swing past; the −0.1 at the end is the camera's wobble.
- **kp 0.5** gets there faster, turns too far (the cup ends up about 3 degrees left of centre), and settles.
- **kp 0.9** swings back and forth by several degrees and is still swinging after 14 frames.
- **kp 1.1** swings forever; only the servo's 6-degree limit keeps the swing from growing.

How long each one takes to calm down, over three seconds:

```python
def settled(err, tol=1.0):
    """The first frame after which the error stays within tol degrees, or None."""
    for k in range(len(err)):
        if all(abs(e) <= tol for e in err[k:]):
            return k
    return None

for kp in (0.25, 0.5, 0.9, 1.1):
    err = follow(still, kp, frames=90)                  # three seconds at 30 frames a second
    s = settled(err)
    print(f"kp {kp:4}: overshoot {max(0, -min(err)):3.1f} deg, settled {'never' if s is None else f'at frame {s}'}")
```

```text
kp 0.25: overshoot 0.6 deg, settled at frame 7
kp  0.5: overshoot 3.2 deg, settled at frame 10
kp  0.9: overshoot 5.4 deg, settled never
kp  1.1: overshoot 6.9 deg, settled never
```

"Settled" here means the error stays within 1 degree from that frame on. Gain 0.25 settles at frame 7; its 0.6 degrees of "overshoot" is the camera's wobble, not a swing (without the wobble it never crosses zero). 0.5 overshoots by about 3 degrees and settles at frame 10. 0.9 and 1.1 never settle in three seconds, for different reasons: the swing at 1.1 never dies, while the swing at 0.9 does die away (without the wobble it would settle at about frame 37), but a loop this close to the limit magnifies the small wobble in every measurement until the error keeps jumping past 1 degree.

### Why the delay matters so much

For a cup that stands still, the loop above changes the error like this, where `e[k]` is the error in frame `k`:

**e[k+1] = e[k] − kp × e[k−1]**

The turn made now uses the error from the frame before. Equations of this kind are solved by trying `e[k] = z^k`, which gives z² − z + kp = 0. The result tells you how the error behaves:

- For kp up to **0.25**, both solutions are real numbers between 0 and 1: the error shrinks without changing sign, so no overshoot.
- Between **0.25 and 1**, the solutions are complex and each frame multiplies the size of the swing by √kp: it overshoots and dies away, slowly when kp is near 1 (√0.9 ≈ 0.95, so the swing shrinks only 5% a frame).
- From **1** up, the swing never shrinks.

Without the delay the loop would be e[k+1] = (1 − kp) × e[k], which reaches the target in one step at kp = 1 and only becomes unstable at kp = 2. **In this loop, one frame of delay halves the gain you can use** (from 2 to 1), and a second frame lowers it again, to about 0.62. The exact numbers belong to this loop, but the rule behind them holds for any feedback loop: a delay lowers the gain you can use before the loop becomes unstable [8]. That is why fast cameras and fast processing matter in robot vision: a shorter delay lets you turn harder without shaking.

These results ignore the servo's 6-degree limit. With a 15-degree error, any gain above 0.4 asks for more than 6 degrees on the first turn, so in the runs above the limit trims the first swings at kp 0.5 and 0.9 (at 0.9 the camera would overshoot by about 13 degrees without it).

## Step 4: falling behind a moving cup

Now the cup keeps moving, at 0.5 degrees a frame (15 degrees a second at 30 frames a second).

```python
moving = lambda k: -10 + 0.5 * k            # a cup crossing at 0.5 degrees a frame: 15 degrees a second at 30 fps
for kp in (0.25, 0.5):
    err = follow(moving, kp)
    print(f"moving, kp {kp}: error over the last 8 frames {[round(e, 1) for e in err[-8:]]}")
```

```text
moving, kp 0.25: error over the last 8 frames [1.7, 2.1, 2.0, 2.3, 2.3, 1.9, 1.7, 2.2]
moving, kp 0.5: error over the last 8 frames [0.8, 0.6, 1.1, 1.2, 1.5, 1.2, 0.7, 0.8]
```

With kp 0.25 the camera trails the cup by about 2 degrees; with kp 0.5, by about 1 degree. The reason is simple: to keep up, the camera must turn 0.5 degrees every frame, and the only way this loop turns is in proportion to the error, so it settles where **kp × error = 0.5**. The lag is

**lag = speed per frame ÷ kp**: 0.5 ÷ 0.25 = 2 degrees, and 0.5 ÷ 0.5 = 1 degree.

Raising the gain shrinks the lag, but Step 3 showed that the gain cannot go much higher. The way out is to stop waiting for the error to tell you to turn, and instead **predict** how the cup is moving.

## Step 5: predict

Lesson 4 smoothed the cup's position with an exponential moving average and warned that smoothing trades steadiness for lag. A moving object makes that trade much worse, because an average always points to where the object **was**. The standard fix is the **Kalman filter** [1][3]. Each frame it does two things:

1. **Predict.** Using a simple model of motion (here: the cup keeps the same speed), it moves its estimate forward by one frame. Its uncertainty grows a little, because the model is not perfect.
2. **Correct.** It compares the prediction with what the camera saw and moves part of the way towards the measurement. How far depends on which it trusts more: the prediction (small uncertainty) or the camera (small wobble).

The estimate carries the speed as well as the position, and the speed is never measured directly: the filter works it out from how the position changes. OpenCV has the filter built in as `cv.KalmanFilter` [1]. Here it follows the cup across a fixed camera's picture, next to lesson 4's moving average:

```python
def make_kalman(x, y):
    """Constant-velocity model: the state is (x, y, vx, vy) in pixels and pixels per frame."""
    kf = cv.KalmanFilter(4, 2)
    kf.transitionMatrix = np.array([[1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0], [0, 0, 0, 1]], np.float32)
    kf.measurementMatrix = np.array([[1, 0, 0, 0], [0, 1, 0, 0]], np.float32)
    kf.processNoiseCov = np.diag([0.5, 0.5, 0.2, 0.2]).astype(np.float32)   # how much the motion may change
    kf.measurementNoiseCov = np.eye(2, dtype=np.float32) * 4.0                # 2 pixels of wobble, squared
    kf.errorCovPost = np.diag([4, 4, 100, 100]).astype(np.float32)           # speed unknown at the start
    kf.statePost = np.array([[x], [y], [0], [0]], np.float32)
    return kf

kf, avg, rows = None, None, []
for k in range(40):
    x = 100 + 6 * k
    (mx, my, _), = find_blobs(draw([(x, 240)]))
    if kf is None:
        kf, avg = make_kalman(mx, my), mx
        continue
    kf.predict()                                         # where it should be now
    est = kf.correct(np.array([[mx], [my]], np.float32)) # blend in what the camera saw
    avg = 0.7 * avg + 0.3 * mx                           # lesson 4's moving average, for comparison
    rows.append((x - mx, x - avg, x - est[0, 0]))
    if k in (1, 2, 5, 39):
        print(f"frame {k:2d}: true {x}, raw {mx:6.1f}, average {avg:6.1f}, Kalman {est[0, 0]:6.1f}, "
              f"speed {est[2, 0]:3.1f} px/frame")
r = np.array(rows[10:])                                  # skip the start-up
for name, col in (("raw", 0), ("average", 1), ("Kalman", 2)):
    print(f"{name:8s} behind by {r[:, col].mean():5.1f} px on average, wobble {r[:, col].std():3.1f} px")
```

```text
frame  1: true 106, raw  109.9, average  104.3, Kalman  109.6, speed 7.4 px/frame
frame  2: true 112, raw  111.1, average  106.3, Kalman  112.1, speed 4.5 px/frame
frame  5: true 130, raw  128.0, average  118.3, Kalman  128.5, speed 5.2 px/frame
frame 39: true 334, raw  335.0, average  318.9, Kalman  332.6, speed 6.0 px/frame
raw      behind by   0.3 px on average, wobble 1.8 px
average  behind by  14.1 px on average, wobble 0.9 px
Kalman   behind by   0.3 px on average, wobble 1.4 px
```

The moving average sits about **14 pixels behind** the cup on every frame, which is exactly what a 30% step predicts: at a steady 6 pixels a frame it settles where 0.3 × lag = 0.7 × 6, a lag of 14 pixels. The Kalman filter is on top of the cup (0.3 pixels, the same as the raw measurements) and has worked out the speed, close to 6 pixels a frame, from the positions alone. It also smooths, though less than the average: the wobble (the spread of its error) drops from 1.8 to 1.4 pixels. The settings choose that balance:

- `measurementNoiseCov` is how much you distrust the camera: 4 means "about 2 pixels of wobble" (2 squared).
- `processNoiseCov` is how much you distrust the motion model: bigger means the cup may change speed often, so the filter follows the camera more closely; smaller means smoother but slower to notice a turn.
- `errorCovPost` at the start says how sure you are of the first state: the speed starts at 0 with a large uncertainty (100), meaning "no idea yet".

Only `measurementNoiseCov` comes from something known (the 2-pixel wobble); the other two were tuned by trial; the [Kalman filter](/atlas/concept/kalman-filter) entry in the Atlas explains each part properly.

### Feed the speed to the servo

The camera-turning loop from Step 3 can use the same idea. The cup's **bearing** in each picture is the camera's pan plus the measured error. A one-dimensional Kalman filter on that bearing gives the cup's speed in degrees per frame, and the servo turns by that speed **every frame**, plus the usual kp × error to clean up what is left. Turning by a predicted amount, rather than waiting for an error, is called **feed-forward**.

```python
def bearing_filter(b):
    """The same idea in one dimension: the cup's bearing (degrees) and its speed (degrees a frame)."""
    kf = cv.KalmanFilter(2, 1)
    kf.transitionMatrix = np.array([[1, 1], [0, 1]], np.float32)
    kf.measurementMatrix = np.array([[1, 0]], np.float32)
    kf.processNoiseCov = np.diag([1e-3, 1e-4]).astype(np.float32)
    kf.measurementNoiseCov = np.array([[0.04]], np.float32)
    kf.errorCovPost = np.eye(2, dtype=np.float32)
    kf.statePost = np.array([[b], [0]], np.float32)
    return kf

def follow_ahead(target, kp, frames=60, max_step=6.0):
    """Same loop, plus feed-forward: also turn by the cup's estimated speed every frame."""
    pan, errors, waiting, kf = 0.0, [], None, None
    for k in range(frames):
        blobs = find_blobs(draw([(pixel_x(target(k), pan), 240)]))
        e = error_deg(blobs[0][0]) if blobs else None
        errors.append(e)
        if e is not None:
            b = pan + e                                  # where the cup was when this picture was taken
            if kf is None:
                kf = bearing_filter(b)
            else:
                kf.predict(); kf.correct(np.array([[b]], np.float32))
        if waiting is not None:
            pan += max(-max_step, min(max_step, kp * waiting + kf.statePost[1, 0]))
        waiting = e
    return errors, kf.statePost[1, 0]

err, speed = follow_ahead(moving, 0.5)
print(f"estimated speed {speed:.2f} deg/frame (true 0.50); error over the last 8 frames {[round(e, 1) for e in err[-8:]]}")
```

```text
estimated speed 0.50 deg/frame (true 0.50); error over the last 8 frames [0.0, -0.0, -0.4, -0.1, -0.2, 0.4, 0.2, 0.2]
```

The filter estimates 0.50 degrees a frame, the true speed, and the error drops from about 1 degree (Step 4, kp 0.5) to within half a degree either side of zero, with the same gain. The prediction does the following; the gain only has to tidy up.

## Step 6: behind the box

Now a grey box stands in front of the table between x = 250 and x = 330, and the cup slides behind it. When nothing matches, the tracker does the only sensible thing: it keeps its prediction (the cup is still moving at the speed it had) and calls this **coasting**. While it coasts, its uncertainty grows, so it widens the **gate**, the distance from the prediction within which a blob is accepted as the cup.

The first version below trusts any blob in the gate. The second adds one more rule: a blob much smaller than the cup usually is (under 70% of its usual area) is not trusted.

```python
class Tracker:
    def __init__(self, x, y, area, check_size=True):
        self.kf, self.area, self.check_size, self.missed = make_kalman(x, y), area, check_size, 0

    def step(self, blobs):
        pred = self.kf.predict()                                   # where the cup should be now
        px, py = pred[0, 0], pred[1, 0]
        gate = 3 * math.sqrt(self.kf.errorCovPre[0, 0]) + 10       # how far from that a blob may be
        near = sorted((math.hypot(bx - px, by - py), bx, by, a) for bx, by, a in blobs)
        near = [b for b in near if b[0] <= gate]
        if self.check_size:                                        # much smaller than usual: cut off
            near = [b for b in near if b[3] >= 0.7 * self.area]
        if near:
            _, bx, by, a = near[0]                                 # the closest blob inside the gate
            est = self.kf.correct(np.array([[bx], [by]], np.float32))
            self.area = 0.9 * self.area + 0.1 * a
            self.missed = 0
            return "seen", est[0, 0], gate
        self.kf.statePost = self.kf.statePre.copy()                # nothing fits: keep the prediction
        self.kf.errorCovPost = self.kf.errorCovPre.copy()
        self.missed += 1
        return "coast", px, gate

def run(check_size, show):
    tracker = None
    for k in range(60):
        cup = (100 + 6 * k, 240)
        blobs = find_blobs(draw([cup], decoy=(440, 320) if k >= 45 else None, box=(250, 330)))
        if tracker is None:
            tracker = Tracker(*blobs[0], check_size)
            continue
        state, x, gate = tracker.step(blobs)
        if k in show:
            big = max(blobs, key=lambda b: b[2]) if len(blobs) > 1 else None
            extra = f", biggest blob at x {big[0]:5.1f}" if big else ""
            print(f"frame {k:2d}: true x {cup[0]}, {state:5s} x {x:5.1f} (off by {x - cup[0]:5.1f}), gate {gate:4.1f}{extra}")

print("without the size check:")
run(False, (24, 30, 36, 38, 40))
print("with the size check:")
run(True, (22, 24, 30, 36, 38, 40, 42, 46, 59))
```

```text
without the size check:
frame 24: true x 244, seen  x 240.3 (off by  -3.7), gate 16.4
frame 30: true x 280, coast x 261.1 (off by -18.9), gate 24.4
frame 36: true x 316, coast x 284.6 (off by -31.4), gate 46.2
frame 38: true x 328, seen  x 339.6 (off by  11.6), gate 17.4
frame 40: true x 340, seen  x 347.2 (off by   7.2), gate 16.6
with the size check:
frame 22: true x 232, seen  x 231.1 (off by  -0.9), gate 16.4
frame 24: true x 244, coast x 240.3 (off by  -3.7), gate 16.4
frame 30: true x 280, coast x 272.5 (off by  -7.5), gate 34.5
frame 36: true x 316, coast x 304.6 (off by -11.4), gate 59.5
frame 38: true x 328, coast x 315.3 (off by -12.7), gate 69.1
frame 40: true x 340, seen  x 343.4 (off by   3.4), gate 79.2
frame 42: true x 352, seen  x 353.7 (off by   1.7), gate 16.9
frame 46: true x 376, seen  x 376.9 (off by   0.9), gate 16.6, biggest blob at x 437.9
frame 59: true x 454, seen  x 454.5 (off by   0.5), gate 16.4, biggest blob at x 439.1
```

Without the size check, the tracker is **31 pixels behind** the true cup by frame 36, the last frame before it sees the cup again, and the reason is worth understanding: as the cup slides in, the box covers its leading edge first. The visible part shrinks from the front, so its centre moves *more slowly* than the cup. The filter believes it, lowers its speed estimate, and coasts too slowly. On the way out the opposite happens: the front of the cup appears first and the measured centre runs ahead of the cup (11.6 pixels at frame 38).

With the size check the tracker refuses to learn from the cut-off blob, stops trusting the camera at frame 24, and coasts at the speed it had measured on the whole cup. It is only 11 pixels behind after twelve frames hidden, about 0.4 seconds, and it is back to within 2 pixels two frames after the cup reappears. A partial view is a liar about position; a careful tracker says "not sure" instead.

Notice how the gate grows while coasting, from 16 pixels to 79 pixels by frame 40. That is the filter's uncertainty doing its job: the longer it goes without seeing the cup, the less sure it is where the cup is, so the wider it looks.

## Step 7: which orange thing is mine?

At frame 45 a bigger orange ball appears below the cup's path (at x = 440, radius 30 pixels). Lesson 3's habit of taking the **biggest** blob would now jump to the ball: in the output, "biggest blob at x 437.9" at frame 46 is the ball, while the cup is at 376. The tracker stays on the cup because it chooses **the closest blob to its prediction**, and only inside the gate. The ball is always at least 80 pixels from where the cup should be, and the gate reaches only about 17 pixels from it, so the ball is never even considered.

This is called **data association**: deciding which measurement belongs to which object. "Nearest to the prediction, inside a gate" is the simplest method, and it works when objects stay apart. When several objects cross, real multi-object trackers match all predictions to all detections at once; SORT, a widely used one, does exactly that with one Kalman filter per object and an optimal assignment step [6].

## Step 8: when it is really gone

Coasting is fine for a fraction of a second. If the cup is lifted off the table, the prediction is fiction, and a robot that keeps acting on it is guessing. The quiz answer is the safe one: **stop, or search slowly**. Written as a small state machine:

- **TRACK**: the cup is seen; follow it.
- **COAST**: just lost it; keep turning the way it was going, but ease off (here 30% less each frame), for up to 10 frames, a third of a second.
- **STOP**: still nothing; hold still for 15 frames, half a second. A person may put it back, or it may come back into view by itself.
- **SEARCH**: sweep slowly, 1 degree a frame, up to 30 degrees either side of where it stopped, then back.

```python
COAST, WAIT, SWEEP, SEARCH_SPEED = 10, 15, 30, 1.0   # frames, frames, degrees, degrees a frame

def lifted(k):
    """The cup crosses, is lifted away at frame 20, and is put down at 25 degrees at frame 60."""
    if k < 20:
        return -10 + 0.5 * k
    return None if k < 60 else 25.0

pan, kp, missed, state, last_turn = 0.0, 0.5, 0, "TRACK", 0.0
for k in range(90):
    b = lifted(k)
    blobs = find_blobs(draw([(pixel_x(b, pan), 240)])) if b is not None else []
    if blobs:
        if state != "TRACK":
            print(f"frame {k}: found it at pan {round(pan) + 0} deg -> TRACK")
        state, missed = "TRACK", 0
        last_turn = max(-6, min(6, kp * error_deg(blobs[0][0])))
        pan += last_turn
        continue
    missed += 1
    if state == "TRACK":
        state = "COAST"
        print(f"frame {k}: lost it at pan {round(pan) + 0} deg -> COAST")
    if state == "COAST":
        last_turn *= 0.7                       # keep turning the way it was going, easing off
        pan += last_turn
        if missed >= COAST:
            state, home = "STOP", pan
            print(f"frame {k}: still nothing -> STOP at pan {round(pan) + 0} deg and wait")
    elif state == "STOP" and missed >= COAST + WAIT:
        state, direction = "SEARCH", 1.0
        print(f"frame {k}: -> SEARCH, {SEARCH_SPEED} deg a frame, up to {SWEEP} deg each way")
    elif state == "SEARCH":
        pan += direction * SEARCH_SPEED
        if abs(pan - home) >= SWEEP:
            direction = -direction
```

```text
frame 20: lost it at pan -1 deg -> COAST
frame 29: still nothing -> STOP at pan 1 deg and wait
frame 44: -> SEARCH, 1.0 deg a frame, up to 30 deg each way
frame 60: found it at pan 16 deg -> TRACK
```

The cup is lifted at frame 20, the camera coasts and then stops, starts a slow sweep at frame 44, and finds the cup again at frame 60, when it is put down 25 degrees to the right: the camera is pointing at 16 degrees, and this camera sees 30 degrees either side of centre, so the cup is in view. The numbers (10 frames, 15 frames, 1 degree a frame) are choices, not rules. What matters is the order: a short coast, then a stop, then a slow and limited search. A robot arm following a cup must never "search" by sweeping quickly across a table where a hand might be.

## Ready-made trackers in OpenCV

You do not always have to write the loop yourself. OpenCV offers three kinds of ready-made tracker: two in its main video module [2], and one in the separate opencv_contrib package [7].

### meanShift and CamShift

Give `cv.meanShift` an image where bright means "probably the object" (a colour mask, or a histogram back projection) and a box; it slides the box to where the bright pixels are densest, and repeats until the box moves less than a set distance or a set number of tries is used up [2][4]. CamShift does the same and also adjusts the box's size and angle [2][5]. They are fast and simple, and they only ever look **inside the box**:

```python
for speed in (6, 60):
    window = (100 - 30, 240 - 30, 60, 60)                  # a box around the cup in the first frame
    stop = (cv.TERM_CRITERIA_EPS | cv.TERM_CRITERIA_COUNT, 10, 1)
    for k in range(1, 6):
        frame = draw([(100 + speed * k, 240)])
        mask = cv.inRange(cv.cvtColor(frame, cv.COLOR_BGR2HSV), LOW, HIGH)
        _, window = cv.meanShift(mask, window, stop)       # slide the box to where the orange is densest
    x, y, w, h = window
    print(f"{speed:2d} px a frame: after 5 frames the cup is at x {100 + 5 * speed}, the box centre at x {x + w / 2:.0f}")
print("trackers in this build:", [n for n in ("TrackerMIL_create", "TrackerCSRT_create", "TrackerKCF_create") if hasattr(cv, n)])
```

```text
 6 px a frame: after 5 frames the cup is at x 130, the box centre at x 130
60 px a frame: after 5 frames the cup is at x 400, the box centre at x 100
trackers in this build: ['TrackerMIL_create']
```

At 6 pixels a frame meanShift follows the cup perfectly. At 60 pixels a frame the cup leaves the box between two pictures, and the box never moves again. A Kalman prediction fixes this too: move the box to the predicted position before calling meanShift.

### Trackers you start with a box

`cv.TrackerMIL` comes with the standard OpenCV package; you give it a box around the object in one frame, and it learns the object's appearance and follows it, whatever its colour [2][7]. DaSiamRPN, Nano and Vit trackers are also in the video module, but each needs neural-network model files downloaded separately [2]. A fourth, GOTURN, is in OpenCV 4.x only; OpenCV 5.0 no longer includes it.
### CSRT and KCF

Two trackers often recommended in tutorials, CSRT and KCF, are **not** in the standard package: they live in `opencv_contrib` (install `opencv-contrib-python`) [7]. The last line of the output above shows what the standard build offers.

These trackers answer only the "look" part: where is the object in this picture. Compare, correct, prediction, and the safe behaviour when the object is lost are still yours to build.

## When it goes wrong

- **The camera turns away from the object.** The sign of the error or of the servo is backwards. Test with the object held still to one side.
- **It shakes or hunts around the object.** Gain too high for the delay. Halve kp, or reduce the delay (smaller pictures, a faster camera, less work per frame).
- **It always trails a moving object.** Normal for a gain-only loop (lag = speed per frame ÷ kp). Add prediction and feed-forward (Step 5).
- **It jumps to a different object.** It is choosing the biggest or first blob. Choose the nearest to the prediction, inside a gate (Step 7).
- **It drifts away after something passes in front.** It learned from a half-hidden view. Reject blobs that are much smaller than usual, and coast instead (Step 6).
- **It loses fast objects.** The object moves further per frame than the search region. Raise the frame rate, widen the gate, or predict where to look.

## Going further

- **Optical flow.** Instead of finding the cup again in each picture, Lucas–Kanade optical flow follows small patches of texture from one frame to the next, assuming their brightness does not change between frames [4]. It needs no colour rule. See [optical flow](/atlas/concept/optical-flow).
- **Many objects at once.** SORT and its successors give every object its own Kalman filter and match predictions to detections each frame [6]. They pair naturally with the learned detectors of the next lesson.
- **Track in the world, not the picture.** With lesson 6's homography, a tracked pixel becomes a table position, so the filter can model the cup's real speed in centimetres per second. Then the robot can aim for where the cup will be on the table, not where it appears in the picture.
- **Steer the arm itself with the picture.** Using image errors directly to move a robot is called [visual servoing](/atlas/concept/visual-servoing).
- **Beyond constant speed.** If the object turns or speeds up, the [extended Kalman filter](/atlas/concept/extended-kalman-filter) and the [particle filter](/atlas/concept/particle-filter) handle models that are not straight lines.

## Try it

- **Run the script** and change the cup's speed in Step 4 to 1 degree a frame. Does the lag double, as lag = speed ÷ kp says?
- **Add a second frame of delay** to `follow` (keep the last two errors and act on the older one). Which gains still settle? The rule says the safe limit drops below 1.
- **Make the box wider** (250 to 400) in Step 6. How far off is the tracker when the cup comes out, with and without the size check?
- **Move the ball** to (420, 250), onto the cup's path. What happens when the two blobs touch, and which lesson 5 trick helps?
- **Watch it.** The Quick Lessons [Feedback Control](/shorts/feedback-control) and [Servo Motor](/shorts/servo-motor).
- **Read more in the Atlas:** [Kalman filter](/atlas/concept/kalman-filter), [PID controller](/atlas/concept/pid-controller), [feedback loop](/atlas/concept/feedback-loop) and [visual servoing](/atlas/concept/visual-servoing).

## What's next

Everything so far has found the cup by a rule you wrote: its colour, its shape. In [Learning to Recognise](/courses/robot-vision/08-learning-to-recognise) the robot learns what a cup looks like from many example pictures instead.

## Sources

1. OpenCV, [`cv::KalmanFilter` class reference](https://docs.opencv.org/4.x/dd/d6a/classcv_1_1KalmanFilter.html), video module (`predict`, `correct`, `statePre`, `statePost`, `errorCovPre`, `errorCovPost`, `transitionMatrix`, `measurementMatrix`, `processNoiseCov`, `measurementNoiseCov`). Source: [tracking.hpp](https://github.com/opencv/opencv/blob/4.x/modules/video/include/opencv2/video/tracking.hpp).
2. OpenCV, [Object Tracking](https://docs.opencv.org/4.x/dc/d6b/group__video__track.html), video module reference (`meanShift`: the window's centre moves to the mass centre of the back projection inside it until it moves less than epsilon, and its size does not change; `CamShift` also finds size and orientation; `TrackerMIL`, `TrackerGOTURN`, `TrackerDaSiamRPN`, `TrackerNano`, `TrackerVit`, the last four with model files). Source: [tracking.hpp](https://github.com/opencv/opencv/blob/4.x/modules/video/include/opencv2/video/tracking.hpp); in the 5.x branch's [tracking.hpp](https://github.com/opencv/opencv/blob/5.x/modules/video/include/opencv2/video/tracking.hpp), `TrackerGOTURN` is no longer declared.
3. R. E. Kalman, "A New Approach to Linear Filtering and Prediction Problems", *Journal of Basic Engineering* 82(1), 35–45, 1960. [doi:10.1115/1.3662552](https://doi.org/10.1115/1.3662552).
4. OpenCV, [Meanshift and Camshift](https://docs.opencv.org/4.x/d7/d00/tutorial_meanshift.html) and [Optical Flow](https://docs.opencv.org/4.x/d4/dee/tutorial_optical_flow.html), OpenCV 4.x tutorials (moving a window to the area of maximum pixel density; Lucas–Kanade optical flow and its assumption that an object's pixel intensities do not change between consecutive frames). Sources: [meanshift.markdown](https://github.com/opencv/opencv/blob/4.x/doc/tutorials/others/meanshift.markdown), [optical_flow.markdown](https://github.com/opencv/opencv/blob/4.x/doc/tutorials/others/optical_flow.markdown).
5. G. R. Bradski, "Computer Vision Face Tracking For Use in a Perceptual User Interface", *Intel Technology Journal*, Q2 1998 (the CAMSHIFT algorithm, cited by OpenCV's `CamShift` documentation [2]).
6. A. Bewley, Z. Ge, L. Ott, F. Ramos and B. Upcroft, "Simple Online and Realtime Tracking", IEEE International Conference on Image Processing (ICIP) 2016. [arXiv:1602.00763](https://arxiv.org/abs/1602.00763).
7. OpenCV, [`cv::Tracker`](https://docs.opencv.org/4.x/d0/d0a/classcv_1_1Tracker.html) reference and the [opencv_contrib tracking module](https://github.com/opencv/opencv_contrib/tree/4.x/modules/tracking) (`TrackerCSRT` and `TrackerKCF` are declared in the contrib module's [tracking.hpp](https://github.com/opencv/opencv_contrib/blob/4.x/modules/tracking/include/opencv2/tracking.hpp), not in the main library).
8. K. J. Åström and R. M. Murray, [*Feedback Systems: An Introduction for Scientists and Engineers*](https://fbswiki.org/wiki/index.php/Feedback_Systems:_An_Introduction_for_Scientists_and_Engineers), 2nd edition, Princeton University Press, 2021 (time delay in a feedback loop reduces the gain that can be used before the loop becomes unstable).
