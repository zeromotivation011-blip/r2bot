---
updated: 2026-12-02
reviewed: 2026-12-02
---

## The idea in one sentence

To find an object by its colour, write a **colour rule** (a range of allowed values for each pixel), test every pixel against it, and keep the answers as a **mask**: a black-and-white picture that is white wherever the colour matched, so the object shows up as a white blob.

## The plan

In lesson 1 a picture became a grid of numbers. Now the robot needs to know which of those numbers belong to the **orange cup**. Colour is the easiest clue to start with: the cup is orange and (we hope) not much else in the room is.

The method has four steps, and most simple colour trackers, from a school project to a fruit-sorting line, use some version of them:

1. **Change the numbers into a form where colour is easy to describe** (HSV, below).
2. **Write the colour rule**: a lowest and a highest allowed value.
3. **Make the mask**: every pixel that passes becomes white (255), every other pixel black (0).
4. **Clean the mask and decide**: remove specks, then ask "is there enough white to be a cup?"

Lesson 3 then finds *where* the blob is.

## Why not just use red, green and blue?

The obvious rule is "orange means lots of red, some green, little blue". Try it, and the rule breaks the moment the light changes.

Take one orange object in three lights. In OpenCV's B, G, R order:

| Light | B, G, R |
|---|---|
| Bright | 0, 140, 255 |
| Shade | 0, 70, 128 |
| Deep shade | 0, 35, 64 |

A rule such as "R above 200, G between 100 and 180, B below 60" matches the bright version only. Darkening a colour shrinks **all three** numbers together, so a fixed box of R, G, B values only fits one brightness. Real rooms have windows, lamps and shadows, and the side of a cup facing away from the light is darker than the side facing it.

What stays the same across all three rows is the **ratio** between the numbers: green is about 55% of red, and blue is zero. That ratio is what we call the colour. HSV pulls it out into a number of its own. (These three rows are exact halvings, made up to show the idea. In a real room, shade also shifts the colour a little, because shadowed light is often bluer or bounces off nearby surfaces; that is why you measure the range on both sides of the cup, below.)

## HSV: which colour, how strong, how bright

**HSV** describes each pixel with three different numbers:

- **H, hue: which colour.** Picture the colours of a rainbow bent into a circle: red, orange, yellow, green, cyan, blue, magenta, and back to red. Hue is the angle around that circle.
- **S, saturation: how strong the colour is.** Full saturation is a vivid colour; zero is grey, with no colour at all. Pastel and faded colours sit in between.
- **V, value: how bright.** Zero is black.

OpenCV converts with `cv.cvtColor(img, cv.COLOR_BGR2HSV)`, using these definitions [1]:

- **V** is the largest of R, G and B.
- **S** is how far the smallest one is below the largest: (V − min) / V. If all three are equal (a grey), S is 0.
- **H** comes from which channel is largest and how the other two compare.

**OpenCV's ranges are not the usual ones.** A hue is normally 0–360 degrees, but an 8-bit number only reaches 255, so OpenCV stores **half the angle**: hue runs **0–179**. Saturation and value run 0–255 [1][2]. Colour pickers in paint programs often use 0–360 and 0–100%, so their numbers cannot be pasted straight into OpenCV. OpenCV's own tutorial warns about exactly this [2].

Now convert the three oranges:

```python
import numpy as np
import cv2 as cv

for name, bgr in [("orange, bright", (0, 140, 255)),
                  ("orange, shade",  (0,  70, 128)),
                  ("orange, deep",   (0,  35,  64))]:
    px = np.uint8([[bgr]])                       # a 1 x 1 picture
    print(name, bgr, "->", cv.cvtColor(px, cv.COLOR_BGR2HSV)[0, 0])
```

```text
orange, bright (0, 140, 255) -> [ 16 255 255]
orange, shade (0, 70, 128) -> [ 16 255 128]
orange, deep (0, 35, 64) -> [ 16 255  64]
```

Hue 16 and saturation 255 in all three; only V changes. (Check the hue by hand: red is largest, so H = 60 × (G − B) / (V − min) = 60 × 140 / 255 ≈ 33 degrees, which OpenCV halves to 16.) A rule on **H and S**, with a loose limit on V, survives the shadow.

## Find your colour's numbers

Do not guess the range; measure it. OpenCV's tutorial gives the simplest method [2]: convert a sample of the colour to HSV, then take hue ± 10.

1. Take a picture of the cup where the robot will work, in that room's light.
2. Read a few pixels on the cup, on both the lit and the shaded side: `print(hsv[y, x])` (row first, as in lesson 1).
3. Set the hue range a little wider than what you saw, the saturation floor a little below the lowest saturation you saw, and the value floor low enough for the shade.

Here are some other things in a typical scene, converted the same way:

| Thing | B, G, R | H, S, V |
|---|---|---|
| Orange cup (lit) | 0, 140, 255 | 16, 255, 255 |
| Red apple | 30, 20, 200 | 178, 229, 200 |
| Yellow banana | 40, 220, 240 | 27, 213, 240 |
| Brown wooden table | 50, 90, 140 | **13**, 164, 140 |
| White wall | 235, 240, 245 | 15, 10, 245 |
| Glare on the cup | 225, 235, 255 | 10, 30, 255 |

Look at the table and the wall. **Brown is dark, less saturated orange**: its hue (13) sits right next to the cup's (16). And a slightly warm white wall also has an "orange" hue (15), because hue still measures *which* channel is a little higher even when the difference is tiny. Only **saturation** tells them apart: the wall is 10, the table 164, the cup 255. Remember that; it decides the rule below.

## Write the rule and make the mask

`cv.inRange(hsv, lower, upper)` checks every pixel: if all three of its numbers lie between the lower and upper bounds, the mask pixel becomes **255** (white), otherwise **0** (black) [3].

The test scene below is a small 120 × 160 picture: a white wall, a brown table, an orange cup with a lit side and a shaded side, a red apple, a yellow banana, and random camera noise on every pixel. The cup covers 2,400 pixels.

```python
rng = np.random.default_rng(0)
scene = np.full((120, 160, 3), (235, 240, 245), np.uint8)       # white wall
scene[80:, :] = (50, 90, 140)                                    # brown table
cv.rectangle(scene, (20, 40), (59, 99), (0, 140, 255), -1)       # orange cup, lit side
cv.rectangle(scene, (40, 40), (59, 99), (0, 70, 128), -1)        # its shaded side
cv.circle(scene, (95, 85), 14, (30, 20, 200), -1)                # red apple
cv.rectangle(scene, (120, 70), (154, 82), (40, 220, 240), -1)    # yellow banana
scene = np.clip(scene + rng.normal(0, 6, scene.shape), 0, 255).astype(np.uint8)  # camera noise

hsv = cv.cvtColor(scene, cv.COLOR_BGR2HSV)
cup = (slice(40, 100), slice(20, 60))      # where the cup really is (rows 40-99, columns 20-59)

def report(name, mask):
    inside = cv.countNonZero(mask[cup])
    print(f"{name}: {inside} of 2400 cup pixels, {cv.countNonZero(mask) - inside} pixels elsewhere")

rule1 = cv.inRange(hsv, (8, 120, 60), (22, 255, 255))    # orange hue, some colour, not too dark
report("rule 1", rule1)
rule2 = cv.inRange(hsv, (8, 200, 60), (22, 255, 255))    # the same hue, strong colour only
report("rule 2", rule2)
```

Notice lesson 1's trap in action: `cv.rectangle` takes corners as (x, y), so the cup spans columns 20–59 and rows 40–99, but the NumPy slice that checks it is written rows first, `[40:100, 20:60]`.

```text
rule 1: 2400 of 2400 cup pixels, 4978 pixels elsewhere
rule 2: 2400 of 2400 cup pixels, 1 pixels elsewhere
```

**Rule 1 found the whole cup, and the whole table too.** The 4,978 extra pixels are the brown table, which has orange hue and a saturation of about 164, above the floor of 120. **Rule 2 raised the saturation floor to 200**, between the table (164) and the cup (255), and the table vanished. The single stray pixel is camera noise.

This is the most important habit in colour detection: **test the rule on the real background, not just on the object.** A rule that finds the cup is easy. A rule that finds *only* the cup is the work.

For comparison, the R, G, B rule from earlier, tuned on the lit side, finds 1,200 of the 2,400 cup pixels: exactly the lit half, and none of the shaded half.

## Red is a special case

Hue is a circle, and red sits where it starts and ends: just above 0 *and* just below 179. The apple above has hue 178; a slightly more orange red would be 2. One range cannot cover both ends, so use **two ranges and combine** the masks with "or" (`|`):

```python
red = (cv.inRange(hsv, (0, 120, 60), (5, 255, 255))
       | cv.inRange(hsv, (170, 120, 60), (179, 255, 255)))
print("red pixels:", cv.countNonZero(red))       # the apple covers about 615
```

```text
red pixels: 617
```

There is a second reason to keep a saturation floor for red: for a perfect grey, where R = G = B, OpenCV sets the hue to **0** [1], which is red's hue. Without a saturation floor, every grey and white pixel in the picture can pass a "red" rule.

## Clean the mask

Real masks are speckled. Camera noise, reflections and small orange things (a sticker, a logo, a patch of wood grain) all leave stray white dots, and the cup itself can have black holes where glare washed the colour out (glare is bright but has little saturation: 30 in the table above).

Two standard clean-up steps fix most of this [4]:

- **Opening** (`cv.MORPH_OPEN`) removes small white specks. It first shrinks every white region a little (erosion), which wipes out anything smaller than the shrink, then grows what survived back to roughly its size (dilation).
- **Closing** (`cv.MORPH_CLOSE`) fills small black holes inside white regions: grow first, then shrink.

The size of the **kernel**, the small square used to shrink and grow, decides what counts as "small". A 3 × 3 kernel removes single-pixel specks; a 7 × 7 removes bigger ones but also eats into thin parts of the object.

```python
speckled = rule2.copy()
speckled[rng.integers(0, 120, 40), rng.integers(0, 160, 40)] = 255   # 40 random white specks
report("speckled", speckled)
opened = cv.morphologyEx(speckled, cv.MORPH_OPEN, np.ones((3, 3), np.uint8))
report("opened", opened)
```

```text
speckled: 2400 of 2400 cup pixels, 31 pixels elsewhere
opened: 2400 of 2400 cup pixels, 0 pixels elsewhere
```

(Of the 40 specks, 10 fell on the cup, where they change nothing, and 30 landed elsewhere; with the one noise pixel from rule 2 that makes 31.) The opening removed every stray pixel and left the cup whole.

## Is the cup there?

The simplest decision is a pixel count: if the mask has enough white, the cup is in view.

```python
MIN_PIXELS = 300
print("cup seen:", cv.countNonZero(opened) >= MIN_PIXELS)
for row in opened[::10, ::8]:            # every 10th row, every 8th column
    print("".join("#" if v else "." for v in row))
```

```text
cup seen: True
....................
....................
....................
....................
...#####............
...#####............
...#####............
...#####............
...#####............
...#####............
....................
....................
```

The white blob from the video, as text. Choose `MIN_PIXELS` from real pictures: count the cup's pixels at the farthest distance the robot should still notice it, and set the threshold a bit below that. Too low, and leftover specks count as a cup; too high, and a distant cup is missed.

## Where colour rules fail

Colour is fast and simple, and it fails in predictable ways. Knowing them lets you set up the scene so it works:

- **Look-alike colours.** Brown, skin tones, wood and orange share hues, as the table showed. Choose a target colour the room does not have (bright green or blue tape is a classic choice), or put the robot's work area on a plain, neutral background.
- **Coloured light.** A warm bulb pushes everything towards orange; daylight from a window is bluer. Many cameras adjust the colour automatically (**auto white balance**), which can shift hue between frames. On a robot, turn auto white balance off and fix it if the camera allows.
- **Glare and shine.** A shiny cup reflects the light source as a white patch with low saturation; it falls out of the mask and leaves a hole (closing helps).
- **Dark and greyish pixels.** S divides by V, and H divides by V − min [1]. When either is small, a few levels of noise make large jumps in hue and saturation, so dark or nearly grey pixels give unreliable colour (the off-white wall's "orange" hue of 15 is an example). That is why the rules above have a value floor of 60 and a saturation floor.
- **Two orange things.** A mask cannot tell two cups apart; it only marks orange pixels. Lesson 3 splits the mask into separate blobs and picks one.

## Going further

- **Tune live.** Put six sliders on screen with `cv.createTrackbar` (low and high for H, S and V), show the mask from the camera as you drag them, and you will find a good range in a minute instead of by trial and error.
- **Other colour spaces.** HSV is the usual first choice, not the only one. **Lab** separates lightness (L) from two colour axes (green–red and blue–yellow); OpenCV converts to it with `cv.COLOR_BGR2LAB`. As with hue, check the scale: for 8-bit images OpenCV stretches L from 0–100 to 0–255 and adds 128 to a and b [1]. **YCrCb** splits brightness from two colour-difference channels and is common in video.
- **Learn the colour instead of boxing it.** A box (a range on each axis) is a crude shape for a real object's colours. **Histogram back-projection** uses a sample instead: build a histogram of the colours in a patch of the object with `cv.calcHist`, then `cv.calcBackProject` gives every pixel a score for how common its colour was in that sample, so the object comes out brighter than the rest [5].
- **Beyond colour.** When colour is not enough, robots use shape (lesson 5), motion (lesson 7) and learned models that label every pixel, called [image segmentation](/atlas/concept/image-segmentation) (lesson 8 starts on learned recognition). Colour masks are still used in industry where the scene is controlled: sorting fruit on a belt, checking coloured caps on bottles, following coloured lines.

## Try it

- **Run the example** and change the scene: move the cup, make the table a little more orange, add a second cup. Watch which rule breaks first.
- **Find a real colour.** With a webcam, `cap = cv.VideoCapture(0)` then `ok, frame = cap.read()` gives one frame. Print `hsv[y, x]` for a few pixels on a coloured object, build a range from them, and show the mask with `cv.imshow("mask", mask)` followed by `cv.waitKey(0)`. OpenCV's own tutorial does the same for a blue object [2].
- **Break it on purpose.** Point a desk lamp at the object, then turn it away. Does the mask hold? Which number would you loosen?
- **Watch it.** The Quick Lesson [Computer Vision: How Robots Recognise What They See](/shorts/computer-vision).
- **Read more in the Atlas:** [computer vision](/atlas/concept/computer-vision), [camera vision](/atlas/concept/camera-vision), [image segmentation](/atlas/concept/image-segmentation) and [object detection](/atlas/concept/object-detection).

## What's next

The mask says *that* the cup is there. In [Where Is It?](/courses/robot-vision/03-where-is-it) you find the centre of the blob, tell the robot which way to turn, and estimate how far away the cup is from how big it looks.

## Sources

1. OpenCV, [Color conversions](https://docs.opencv.org/4.x/de/d25/imgproc_color_conversions.html) (RGB to HSV: V = max, S = (V − min)/V, H divides by V − min and is 0 when R = G = B; 8-bit images store H/2; RGB to Lab and its 8-bit scaling). Source: [colors.markdown](https://github.com/opencv/opencv/blob/4.x/modules/imgproc/doc/colors.markdown).
2. OpenCV, [Changing Colorspaces](https://docs.opencv.org/4.x/df/d9d/tutorial_py_colorspaces.html), OpenCV 4.x Python tutorials (hue 0–179, saturation and value 0–255, other software uses other scales; `cv.inRange` blue-object tracker; finding a colour's HSV value and taking H ± 10). Source: [py_colorspaces.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_colorspaces/py_colorspaces.markdown).
3. OpenCV, [`cv::inRange`](https://docs.opencv.org/4.x/d2/de8/group__core__array.html), core array operations reference (output is 255 where every channel lies between the bounds, 0 otherwise). Source: [core.hpp](https://github.com/opencv/opencv/blob/4.x/modules/core/include/opencv2/core.hpp).
4. OpenCV, [Morphological Transformations](https://docs.opencv.org/4.x/d9/d61/tutorial_py_morphological_ops.html), OpenCV 4.x Python tutorials (opening is erosion followed by dilation and removes noise; closing is dilation followed by erosion and closes small holes). Source: [py_morphological_ops.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_morphological_ops/py_morphological_ops.markdown).
5. OpenCV, [Histogram Backprojection](https://docs.opencv.org/4.x/dc/df6/tutorial_py_histogram_backprojection.html), OpenCV 4.x Python tutorials (histogram of the object, back-projected over the image; proposed by Swain and Ballard, "Indexing via color histograms"). Source: [py_histogram_backprojection.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_imgproc/py_histograms/py_histogram_backprojection/py_histogram_backprojection.markdown).
