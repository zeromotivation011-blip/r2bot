---
updated: 2026-12-03
reviewed: 2026-12-03
---

## The idea in one sentence

A camera picture is never clean: **noise** sprinkles random specks into the mask, and **changing light** changes the numbers of the very same object, so a robot needs a clean-up routine for the first (blur, open and close, ignore small blobs, wait for agreement over several frames) and a plan for the second (steady light, fixed camera settings, a rule measured in every light it will meet).

## The plan

Lessons 2 and 3 used a tidy test picture. This lesson makes it look like a real camera on a real robot, one problem at a time:

1. Add **noise**, the random speckle every camera has, and see what it does to the mask.
2. Remove it with four tools: **opening and closing**, a **size filter**, **blurring** before the rule, and **checking over time**.
3. Change the **light**: dimmer, warmer, cooler, and a shiny highlight.
4. Put everything into one `find_cup` function and run it on every case.

Every number below comes from running the code shown.

## The test scene

The scene is the one from lesson 2, made adjustable: a grey-white wall, a brown table and an orange cup covering 2,400 pixels. `make_scene` can tint the light (it multiplies the blue, green and red of every pixel by three numbers), add a shiny highlight, and add **camera noise**: a random amount, different for every pixel, added to every number.

Noise is usually modelled exactly like that, a random error with an average of zero added to the true value [5]. Each picture gets fresh noise, so the same scene never gives exactly the same numbers twice.

`report` counts how much of the cup the mask found, how many white pixels landed **elsewhere**, and how many separate **blobs** there are (lesson 3).

```python
import numpy as np
import cv2 as cv

rng = np.random.default_rng(4)
H, W = 120, 160

def make_scene(light=(1.0, 1.0, 1.0), noise=6.0, glare=False):
    s = np.full((H, W, 3), (200, 205, 210), np.float32)      # grey-white wall
    s[80:, :] = (50, 90, 140)                                 # brown table
    s[40:100, 20:60] = (30, 140, 240)                         # orange cup
    if glare:
        s[50:62, 26:34] = (250, 250, 255)                     # a shiny highlight on the cup
    s = s * np.float32(light)                                  # the colour of the light: B, G, R
    s = s + rng.normal(0, noise, s.shape)                      # camera noise
    return np.clip(s, 0, 255).astype(np.uint8)

RULE = ((8, 200, 60), (22, 255, 255))                         # lesson 2's rule
cup = (slice(40, 100), slice(20, 60))                         # where the cup really is

def mask_of(img, rule=RULE):
    return cv.inRange(cv.cvtColor(img, cv.COLOR_BGR2HSV), *rule)

def report(name, m):
    n = cv.connectedComponentsWithStats(m)[0] - 1
    inside = cv.countNonZero(m[cup])
    print(f"{name:22s} cup {inside:4d}/2400  elsewhere {cv.countNonZero(m) - inside:4d}  blobs {n}")

report("good light", mask_of(make_scene(noise=6)))
report("dim", mask_of(make_scene(light=(0.45, 0.45, 0.45), noise=14)))
```

```text
good light             cup 2400/2400  elsewhere    4  blobs 5
dim                    cup 1525/2400  elsewhere  718  blobs 393
```

In good light the rule from lesson 2 [1] is nearly perfect: the whole cup and 4 stray pixels. Now make the room dim. Many cameras partly brighten a dim picture automatically, and brightening a picture brightens its noise with it, so the dim scene is both darker and noisier (14 instead of 6). The result: a third of the cup is missing and **393 blobs** appear, 718 pixels of them in the wrong place. Dark pixels have unreliable hue and saturation (lesson 2 showed why: both are divided by small numbers), so noise flips many of them across the rule's edges.

A robot steering by that mask would chase specks. The next four sections clean it up.

## Specks and holes: open, then close

Some noise looks like scattered salt and pepper: single white dots in the background and single black dots in the object, which is why it is called **salt-and-pepper** noise [3]. Lesson 2 introduced **opening** (shrink, then grow back: removes small white specks) and **closing** (grow, then shrink: fills small black holes) [4]. Here they are on a mask with 150 white specks and 60 holes in the cup, next to a **median blur**, which replaces each pixel by the middle value of its neighbours and is, in OpenCV's words, highly effective against salt-and-pepper noise [3]:

```python
sp = mask_of(make_scene(noise=6))
sp[rng.integers(0, H, 150), rng.integers(0, W, 150)] = 255    # 150 white specks
sp[rng.integers(40, 100, 60), rng.integers(20, 60, 60)] = 0   # 60 black holes in the cup
report("salt and pepper", sp)
report("median 3x3", cv.medianBlur(sp, 3))
k3 = np.ones((3, 3), np.uint8)
report("open", cv.morphologyEx(sp, cv.MORPH_OPEN, k3))
report("open, then close", cv.morphologyEx(cv.morphologyEx(sp, cv.MORPH_OPEN, k3), cv.MORPH_CLOSE, k3))
```

```text
salt and pepper        cup 2339/2400  elsewhere  136  blobs 129
median 3x3             cup 2393/2400  elsewhere    0  blobs 1
open                   cup 2320/2400  elsewhere    0  blobs 1
open, then close       cup 2400/2400  elsewhere    0  blobs 1
```

Opening alone removed every speck but lost a few more cup pixels (2,320 of 2,400): where two holes, or a hole and the cup's edge, are only a pixel or two apart, the thin strip of cup between them is too narrow for the 3 × 3 square to fit, so opening removes it too. **Opening followed by closing** gets the whole cup and nothing else. The median blur does almost as well in one step.

The order matters: open first, so the specks are gone before closing can merge them into the cup or into each other.

## Crumbs: ignore blobs that are too small

Opening only removes things smaller than its kernel. A crumb of orange plastic or a sticker a few pixels across survives a 3 × 3 opening, and a bigger kernel would start eating thin parts of the real object. The cleaner tool is a **size filter**: split the mask into blobs and throw away every blob below a minimum area, using the area that `connectedComponentsWithStats` reports for each blob [2]. This is what the video means by "ignore blobs that are too small".

```python
crumbs = mask_of(make_scene(noise=6))
for (x, y, r) in [(100, 20, 3), (140, 50, 2), (120, 100, 3), (75, 30, 2)]:
    cv.circle(crumbs, (x, y), r, 255, -1)                     # four small orange things
report("crumbs", crumbs)
report("open 3x3", cv.morphologyEx(crumbs, cv.MORPH_OPEN, k3))

def keep_big(m, min_area):
    n, labels, stats, _ = cv.connectedComponentsWithStats(m)
    out = np.zeros_like(m)
    for i in range(1, n):
        if stats[i, cv.CC_STAT_AREA] >= min_area:
            out[labels == i] = 255
    return out

report("size filter >= 300", keep_big(crumbs, 300))
```

```text
crumbs                 cup 2400/2400  elsewhere   92  blobs 12
open 3x3               cup 2400/2400  elsewhere   68  blobs 5
size filter >= 300     cup 2400/2400  elsewhere    0  blobs 1
```

Opening left 4 of the crumbs (68 pixels); the size filter removed them all and kept the cup whole. Choose the minimum the same way as lesson 2's `MIN_PIXELS`: the smallest area the real object has at the farthest distance you care about, with some margin below it.

## Blur first, when the noise is heavy

The tools so far clean the mask **after** the colour rule. When the noise is heavy, it helps to soften the picture **before** the rule, so each pixel's colour is an average of its neighbours and single noisy pixels cannot flip it. OpenCV's tutorial calls Gaussian blurring highly effective against Gaussian noise, and median blurring against salt-and-pepper noise [3]. Here is a very noisy picture (noise 30, in dim light):

```python
noisy = make_scene(light=(0.45, 0.45, 0.45), noise=30)
report("very noisy", mask_of(noisy))
report("Gaussian 5x5 first", mask_of(cv.GaussianBlur(noisy, (5, 5), 0)))
report("median 5 first", mask_of(cv.medianBlur(noisy, 5)))
```

```text
very noisy             cup  804/2400  elsewhere  710  blobs 557
Gaussian 5x5 first     cup 1561/2400  elsewhere  157  blobs 35
median 5 first         cup 1971/2400  elsewhere  561  blobs 97
```

The raw mask has 557 blobs and only a third of the cup. A 5 × 5 Gaussian blur before the rule cuts the stray pixels from 710 to 157 and doubles the cup. The median blur keeps more of the cup but leaves more strays, because this noise is spread over every pixel rather than being isolated specks. Blur also has a cost: it softens the object's edges, which you will see in the final test.

## Over time: one frame can lie

A robot's camera delivers many pictures a second, so it does not have to trust any single one. Two cheap habits remove most of the remaining flicker.

**Decide by majority.** Only say "cup" when it was seen in at least 3 of the last 5 frames, and only say "gone" after most recent frames agree:

```python
frames = [True, True, False, True, True, True, False, False, False, False, True, False]
recent = []
for t, seen in enumerate(frames):
    recent = (recent + [seen])[-5:]                            # the last 5 frames
    decide = sum(recent) >= 3
    print(f"frame {t:2d}: {'cup ' if seen else 'none'} -> {'cup' if decide else 'none'}")
```

```text
frame  0: cup  -> none
frame  1: cup  -> none
frame  2: none -> none
frame  3: cup  -> cup
frame  4: cup  -> cup
frame  5: cup  -> cup
frame  6: none -> cup
frame  7: none -> cup
frame  8: none -> none
frame  9: none -> none
frame 10: cup  -> none
frame 11: none -> none
```

The single "cup" at frame 10 is ignored, and the two missed frames at 6 and 7 do not make the robot forget the cup. The price is a short delay: the decision changes a couple of frames after the picture does. Lesson 7's tracking loop is where this matters most.

**Smooth the position.** Instead of jumping to each new centre, move part of the way towards it, here 30% per frame. This is an **exponential moving average**:

```python
raw = [208, 214, 203, 260, 209, 206, 212, 207]                 # frame 3 is a glitch
est, smooth = None, []
for x in raw:
    est = x if est is None else 0.7 * est + 0.3 * x
    smooth.append(round(est, 1))
print("raw     ", raw)
print("smoothed", smooth)
```

```text
raw      [208, 214, 203, 260, 209, 206, 212, 207]
smoothed [208, 209.8, 207.8, 223.4, 219.1, 215.2, 214.2, 212.1]
```

The glitch at frame 3 (260, 50 pixels off) moves the smoothed estimate by only 16 pixels, and it settles back over the next frames. Smoothing trades a little lag for steadiness. For small random jitter it works because the noise averages to zero over several frames, the same reason averaging several pictures of a still scene reduces noise [5]. A single big glitch is only diluted, not removed; taking the median of the last few positions rejects it outright. For heavier jobs the [Kalman filter](/atlas/concept/kalman-filter) does this properly, using a model of how the object moves.

## Light: the same cup, different numbers

Now leave noise aside and change the light. Here are the cup's and table's numbers under four lights. A warm lamp has more red than blue in it; a cool LED more blue than red:

```python
def hsv_of(bgr):
    px = np.clip(np.array([[bgr]], np.float32), 0, 255).astype(np.uint8)
    return tuple(int(v) for v in cv.cvtColor(px, cv.COLOR_BGR2HSV)[0, 0])

LIGHTS = {"daylight": (1.0, 1.0, 1.0), "warm lamp": (0.55, 0.85, 1.0),
          "cool LED": (1.0, 0.95, 0.75), "very dim": (0.3, 0.3, 0.3)}
for name, light in LIGHTS.items():
    c = np.multiply((30, 140, 240), light)
    t = np.multiply((50, 90, 140), light)
    print(f"{name:10s} cup H,S,V = {hsv_of(c)}   table H,S,V = {hsv_of(t)}")
print()
for name, light in LIGHTS.items():
    report(name, mask_of(make_scene(light=light)))
```

```text
daylight   cup H,S,V = (16, 223, 240)   table H,S,V = (13, 164, 140)
warm lamp  cup H,S,V = (14, 238, 240)   table H,S,V = (13, 206, 140)
cool LED   cup H,S,V = (21, 213, 180)   table H,S,V = (19, 134, 105)
very dim   cup H,S,V = (16, 223, 72)   table H,S,V = (13, 164, 42)

daylight               cup 2400/2400  elsewhere    7  blobs 8
warm lamp              cup 2400/2400  elsewhere 3928  blobs 2
cool LED               cup 1990/2400  elsewhere    0  blobs 1
very dim               cup 1994/2400  elsewhere    2  blobs 3
```

Each light breaks the rule in a different way:

- **Very dim light** keeps the average hue and saturation but drops the value (240 to 72). With numbers this small, the same camera noise makes saturation and hue jump much more (lesson 2: both are divided by small numbers), so about a sixth of the cup falls below the saturation floor of 200 or outside the hue range. Only a few pixels drop under the value floor of 60.
- **A cool LED** pushes the cup's hue from 16 to 21, right at the rule's upper limit of 22, and noise pushes many pixels over it: 1,990 of 2,400 found.
- **A warm lamp** is worse: it makes the brown table more saturated (164 becomes 206), which is above the floor of 200 that lesson 2 chose to exclude it. **The table now passes the cup rule**: 3,928 wrong pixels. In this light, no tidy-up after the mask can help, because those pixels really do have the cup's colour.

This is what the video means by "the same object looks different in different light".

## Coping with light

There are four fixes, from most to least reliable.

**1. Bring your own light.** A small, bright lamp on the robot, pointing where the camera looks, makes the light the camera sees mostly *its* light, whatever the room is doing.

**2. Stop the camera from changing.** Most cameras adjust their **exposure** (how bright the picture is) and **white balance** (how warm or cool) by themselves, picture by picture. For a person that looks nicer; for a colour rule it moves the numbers under its feet. OpenCV can request fixed settings through `cap.set` with properties such as `cv.CAP_PROP_AUTO_EXPOSURE`, `cv.CAP_PROP_EXPOSURE`, `cv.CAP_PROP_AUTO_WB` and `cv.CAP_PROP_WB_TEMPERATURE` [6]. Some properties work only on cameras that support them, and even when `cap.set` returns true, OpenCV warns that this does not guarantee the camera accepted the value [6]; the values that mean "on" and "off" can also differ between camera drivers. So set them once, then read them back with `cap.get` and check the picture.

**3. Widen the rule, carefully, from measurements.** Measure the cup in every light the robot will meet and set the range to cover them all. For the cool LED, raising the hue limit from 22 to 24 recovers most of the cup:

```python
WIDE = ((8, 200, 60), (24, 255, 255))                          # hue range widened from 22 to 24
report("cool LED, wider hue", mask_of(make_scene(light=LIGHTS["cool LED"]), WIDE))
report("daylight, wider hue", mask_of(make_scene(light=LIGHTS["daylight"]), WIDE))
```

```text
cool LED, wider hue    cup 2280/2400  elsewhere    0  blobs 1
daylight, wider hue    cup 2399/2400  elsewhere    3  blobs 4
```

and in daylight it still finds the cup with just 3 stray pixels. Widening always risks letting the background in, so after every change re-run the test on the background (lesson 2's habit). For the warm lamp, widening cannot work at all: the table and the cup overlap.

**4. Correct the colour first.** A simple correction called **grey world** assumes that the scene, on average, is grey, so it scales the blue, green and red of the whole picture until their averages are equal [8]. Under the warm lamp that removes most of the orange cast:

```python
def grey_world(img):
    f = img.astype(np.float32)
    means = f.reshape(-1, 3).mean(axis=0)                       # average B, G, R of the whole picture
    return np.clip(f * (means.mean() / means), 0, 255).astype(np.uint8)

warm = make_scene(light=LIGHTS["warm lamp"])
hsv = cv.cvtColor(grey_world(warm), cv.COLOR_BGR2HSV)
print("after grey world: cup", tuple(int(v) for v in hsv[70, 40]), " table", tuple(int(v) for v in hsv[110, 100]))
RULE_GW = ((8, 170, 60), (24, 255, 255))                       # re-measured on corrected pictures
report("warm lamp, corrected", mask_of(grey_world(warm), RULE_GW))
report("daylight, corrected", mask_of(grey_world(make_scene()), RULE_GW))
```

```text
after grey world: cup (17, 197, 166)  table (2, 77, 93)
warm lamp, corrected   cup 2385/2400  elsewhere  382  blobs 293
daylight, corrected    cup 2400/2400  elsewhere   24  blobs 25
```

After correction the table's saturation falls from 206 to 77, far below the cup's 197. But the cup has changed too, so the rule was **re-measured** on corrected pictures (saturation floor 170, hue up to 24). The cup comes back almost whole, and what remains elsewhere is scattered noise, 382 pixels in about 290 tiny blobs, which the clean-up tools handle (see the final test). Grey world is a rough assumption, not a law: a picture filled by one big orange object is not grey on average, and the correction would wrongly drain its colour. Fixed lighting (fix 1) is still better.

## Glare

A shiny cup reflects the lamp as a white patch. White has almost no saturation, so the glare falls out of the mask and leaves a hole:

```python
g = make_scene(glare=True)
print("glare pixel H,S,V:", tuple(int(v) for v in cv.cvtColor(g, cv.COLOR_BGR2HSV)[55, 30]))
gm = mask_of(g)
report("glare", gm)
report("close 9x9", cv.morphologyEx(gm, cv.MORPH_CLOSE, np.ones((9, 9), np.uint8)))
```

```text
glare pixel H,S,V: (38, 4, 248)
glare                  cup 2304/2400  elsewhere    5  blobs 6
close 9x9              cup 2400/2400  elsewhere    9  blobs 5
```

The glare pixel has saturation 4; the rule wants at least 200. (Its hue of 38 means nothing: lesson 2 showed that nearly grey pixels have unreliable hue.) Closing with a 9 × 9 kernel fills the hole because the hole is surrounded by cup and is narrower (8 pixels) than the kernel. A highlight that cuts into the object's edge, or is wider than the kernel, is not filled; it just makes the blob smaller. Move the lamp, angle the camera, or use a matt target.

## Put it together

Here is the whole routine as one function: blur, colour rule, open, close, keep the biggest blob, and refuse anything too small. It runs on every case from this lesson:

```python
def find_cup(img, rule=RULE, min_area=300):
    img = cv.GaussianBlur(img, (5, 5), 0)                       # 1. soften the noise
    m = mask_of(img, rule)                                      # 2. the colour rule
    m = cv.morphologyEx(m, cv.MORPH_OPEN, k3)                   # 3. remove specks
    m = cv.morphologyEx(m, cv.MORPH_CLOSE, np.ones((9, 9), np.uint8))  # 4. fill holes
    n, labels, stats, cents = cv.connectedComponentsWithStats(m)
    if n < 2:
        return None                                             # nothing at all
    best = 1 + int(np.argmax(stats[1:, cv.CC_STAT_AREA]))
    if stats[best, cv.CC_STAT_AREA] < min_area:
        return None                                             # 5. too small to be the cup
    return round(float(cents[best][0]), 1), round(float(cents[best][1]), 1), int(stats[best, cv.CC_STAT_AREA])

for name, img, rule in [("good light", make_scene(), RULE),
                        ("dim", make_scene(light=(0.45, 0.45, 0.45), noise=14), RULE),
                        ("very noisy", make_scene(light=(0.45, 0.45, 0.45), noise=30), RULE),
                        ("glare", make_scene(glare=True), RULE),
                        ("cool LED", make_scene(light=LIGHTS["cool LED"]), RULE),
                        ("warm lamp", make_scene(light=LIGHTS["warm lamp"]), RULE),
                        ("warm, corrected", grey_world(make_scene(light=LIGHTS["warm lamp"])), RULE_GW)]:
    print(f"{name:15s} -> {find_cup(img, rule)}")
print("true centre: (39.5, 69.5), area 2400")
```

```text
good light      -> (39.5, 70.3, 2280)
dim             -> (39.4, 70.8, 2274)
very noisy      -> (40.7, 69.8, 2043)
glare           -> (40.1, 71.2, 2159)
cool LED        -> (39.4, 70.3, 2124)
warm lamp       -> (71.0, 91.8, 7818)
warm, corrected -> (39.5, 70.4, 2284)
true centre: (39.5, 69.5), area 2400
```

What this shows:

- **Every noisy case finds the cup's centre within 2 pixels** of the true (39.5, 69.5): the dim picture, the very noisy one, the glare and the cool LED.
- **The area is about 5% too small even in good light** (2,280 instead of 2,400): the blur mixes the cup's outer pixels with the white wall, and that one-pixel strip along the top and sides drops out of the rule. (That is also why every centre sits slightly low.) It matters for lesson 3's distance estimate, which uses the blob's size: **calibrate `f` with the same clean-up routine you drive with, at several distances**. The clean-up trims about the same number of pixels whatever the distance, so it matters most for small, far blobs.
- **The warm lamp fails completely**: the table merged with the cup into one huge blob, and its "centre" (71.0, 91.8) is on the table. The clean-up tools cannot fix a wrong colour rule. Corrected with grey world and the re-measured rule, the same function finds the cup again.

## Going further

- **Even out the brightness.** Histogram equalisation spreads a picture's brightness values over the full range. Its adaptive version, **CLAHE**, equalises small tiles separately, so one bright area does not wash out another, and limits how much contrast it adds so noise is not amplified [7]. On a colour image, a common practice is to apply it to the brightness channel only (V of HSV, or L of Lab) rather than to each colour channel, which would shift the colours.
- **Denoise properly.** OpenCV's non-local means (`cv.fastNlMeansDenoisingColored`) averages similar-looking patches from a wider search window around each pixel (21 × 21 by default) instead of only its immediate neighbours, giving a very clean result at a higher cost in time [5].
- **Learned detectors.** A trained [object detection](/atlas/concept/object-detection) model learns, from many pictures in many lights, what the cup looks like, rather than a box of colour values. Lesson 8 starts on that. Showing it examples in different light is the same lesson as this one, from the other side.

## Try it

- **Run the example** and turn the dials: more noise, a darker light, a bigger `min_area`. Which step fails first?
- **On a real camera,** point it at a coloured object and watch the mask while you switch a lamp on and off. Then turn off auto white balance (if your camera allows) and repeat.
- **Count the flicker.** Run lesson 3's centre finder on live frames and print the centre each frame. How much does it jump when nothing moves? Add the moving average and compare.
- **Watch it.** The Quick Lesson [Computer Vision: How Robots Recognise What They See](/shorts/computer-vision).
- **Read more in the Atlas:** [computer vision](/atlas/concept/computer-vision), [camera vision](/atlas/concept/camera-vision), [image segmentation](/atlas/concept/image-segmentation) and the [Kalman filter](/atlas/concept/kalman-filter).

## What's next

Colour alone cannot tell an orange cup from an orange box. In [Edges and Shapes](/courses/robot-vision/05-edges-and-shapes) the robot looks at the outline of each blob and tells look-alikes apart by their shape.

## Sources

1. OpenCV, [Changing Colorspaces](https://docs.opencv.org/4.x/df/d9d/tutorial_py_colorspaces.html), OpenCV 4.x Python tutorials (HSV ranges in OpenCV; `cv.inRange` colour tracking). Source: [py_colorspaces.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_colorspaces/py_colorspaces.markdown).
2. OpenCV, [Structural Analysis and Shape Descriptors](https://docs.opencv.org/4.x/d3/dc0/group__imgproc__shape.html), imgproc reference (`connectedComponentsWithStats` and the per-blob area `CC_STAT_AREA`). Source: [imgproc.hpp](https://github.com/opencv/opencv/blob/4.x/modules/imgproc/include/opencv2/imgproc.hpp).
3. OpenCV, [Smoothing Images](https://docs.opencv.org/4.x/d4/d13/tutorial_py_filtering.html), OpenCV 4.x Python tutorials (Gaussian blurring is highly effective against Gaussian noise; median blurring is highly effective against salt-and-pepper noise). Source: [py_filtering.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_filtering/py_filtering.markdown).
4. OpenCV, [Morphological Transformations](https://docs.opencv.org/4.x/d9/d61/tutorial_py_morphological_ops.html), OpenCV 4.x Python tutorials (opening, erosion then dilation, removes noise; closing, dilation then erosion, closes small holes inside objects). Source: [py_morphological_ops.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_morphological_ops/py_morphological_ops.markdown).
5. OpenCV, [Image Denoising](https://docs.opencv.org/4.x/d5/d69/tutorial_py_non_local_means.html), OpenCV 4.x Python tutorials (noise as a zero-mean random variable added to the true pixel value; averaging many frames of a still scene reduces it; non-local means). Source: [py_non_local_means.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_photo/py_non_local_means/py_non_local_means.markdown).
6. OpenCV, [Flags for video I/O](https://docs.opencv.org/4.x/d4/d15/group__videoio__flags__base.html), videoio reference (`CAP_PROP_EXPOSURE` and `CAP_PROP_GAIN` only for cameras that support them; `CAP_PROP_AUTO_EXPOSURE`, `CAP_PROP_AUTO_WB`, `CAP_PROP_WB_TEMPERATURE`) and [`cv::VideoCapture`](https://docs.opencv.org/4.x/d8/dfe/classcv_1_1VideoCapture.html) (`set`: even if it returns true, that does not ensure the device accepted the value). Source: [videoio.hpp](https://github.com/opencv/opencv/blob/4.x/modules/videoio/include/opencv2/videoio.hpp).
7. OpenCV, [Histograms - 2: Histogram Equalization](https://docs.opencv.org/4.x/d5/daf/tutorial_py_histogram_equalization.html), OpenCV 4.x Python tutorials (global equalisation can over-brighten; CLAHE works on small tiles with contrast limiting). Source: [py_histogram_equalization.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_histograms/py_histogram_equalization/py_histogram_equalization.markdown).
8. OpenCV contrib, [`cv::xphoto::GrayworldWB`](https://docs.opencv.org/4.x/d7/d71/classcv_1_1xphoto_1_1GrayworldWB.html), xphoto module reference (gray-world white balance: scales pixel values on the assumption that the average of all channels should be grey). Source: [white_balance.hpp](https://github.com/opencv/opencv_contrib/blob/4.x/modules/xphoto/include/opencv2/xphoto/white_balance.hpp).
