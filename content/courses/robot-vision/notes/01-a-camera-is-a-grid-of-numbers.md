---
updated: 2026-12-02
reviewed: 2026-12-02
---

## The idea in one sentence

To a robot, a picture is not a scene but a **grid of numbers**: each tiny square of the picture, a **pixel**, holds a number for how bright it is (or three numbers for how much red, green and blue it has), and everything a robot "sees" is worked out from those numbers.

## Why this course starts here

In the last course, Ari picked up a cup from a spot you told it about. That works until someone moves the cup. To find the cup *itself*, the robot needs eyes: a [camera](/atlas/concept/camera-vision) and a program that turns what the camera captures into a decision, such as "the cup is a bit to the left, turn 10 degrees".

The camera does not hand the program a cup. It hands it a block of numbers, many times a second. There is no label saying "cup" anywhere in it. Every lesson in this course is a way of turning those numbers into something useful: a colour (lesson 2), a position (lesson 3), a cleaner signal in bad light (lesson 4), an outline (lesson 5), a target for an arm (lesson 6), and finally a name (lesson 8). So it is worth seeing exactly what the numbers look like before doing anything clever with them.

## A picture is a grid

Zoom far enough into any digital photo and it turns into small coloured squares. Each square is a **pixel** (short for "picture element"). The pixels sit in **rows** and **columns**, like the squares on graph paper. A picture 640 pixels wide and 480 tall has 480 rows of 640 pixels: 307,200 pixels in all.

In the simplest kind of picture, a **greyscale** (brightness-only) picture, each pixel holds **one number**: how much light reached that spot.

- **0** means black: no light.
- **255** means white: as bright as the camera records.
- Everything in between is a shade of grey. A bigger number is a brighter pixel.

Why 255? Each pixel is usually stored in one **byte**, 8 bits, and 8 bits can hold 2⁸ = 256 different values: 0 to 255. Programs call this type `uint8`, an unsigned 8-bit integer. It is the standard type for everyday images (OpenCV's own tutorial shows a loaded photo with type `uint8` [1]).

## Build one by hand

You do not need a camera to see this. The few lines below make a tiny 6 × 8 picture: a dark background, a bright square and one grey dot. They use **Python** with **NumPy** (a library for grids of numbers) and **OpenCV** (a widely used open-source computer-vision library). Install both with `pip install numpy opencv-python`.

```python
import numpy as np
import cv2 as cv

# A tiny brightness picture: 6 rows, 8 columns, all black (0)
img = np.zeros((6, 8), dtype=np.uint8)
img[1:4, 2:5] = 200        # a bright 3 x 3 square: rows 1-3, columns 2-4
img[4, 6] = 90             # one grey dot at row 4, column 6
print(img)
print("shape:", img.shape, " type:", img.dtype)
print("row 2, column 3:", img[2, 3])
```

It prints:

```text
[[  0   0   0   0   0   0   0   0]
 [  0   0 200 200 200   0   0   0]
 [  0   0 200 200 200   0   0   0]
 [  0   0 200 200 200   0   0   0]
 [  0   0   0   0   0   0  90   0]
 [  0   0   0   0   0   0   0   0]]
shape: (6, 8)  type: uint8
row 2, column 3: 200
```

Look at the grid of numbers and you can *see* the square, because you are reading the numbers as a picture. The program cannot; to it, this is 48 numbers. If the program needs to know "is there something bright here?", it has to check the numbers, for example by looking for values above 150. That is the whole game of computer vision: **write rules (or train models) that turn numbers into answers**.

## Rows, columns, and where (0, 0) is

Three habits save hours of confusion:

1. **Counting starts at 0, at the top-left corner.** Row 0 is the top row; column 0 is the left edge. Rows count **downwards**, unlike a maths graph where *y* goes up.
2. **Arrays are indexed row first.** `img[2, 3]` means row 2, column 3. OpenCV's tutorial puts it this way: you access a pixel "by its row and column coordinates" [1]. Since the row is the vertical position (*y*) and the column the horizontal one (*x*), that is `img[y, x]`.
3. **Drawing functions take (x, y).** When OpenCV *draws* (a rectangle, a circle, a line), it takes points as (x, y), the other way round. Mixing the two is a very common beginner bug in vision code: the box lands in the wrong place, or the program crashes because a row number is bigger than the picture is tall.

The **shape** of a picture is `(rows, columns)` for greyscale and `(rows, columns, channels)` for colour [1]. So a 640 × 480 colour picture has shape `(480, 640, 3)`: height first.

## Colour: three numbers per pixel

A colour pixel stores **three** numbers: how much **red**, **green** and **blue** light it has. Every colour on a screen is a mix of those three, and each amount is again 0–255.

| Colour | Red | Green | Blue |
|---|---|---|---|
| Black | 0 | 0 | 0 |
| White | 255 | 255 | 255 |
| Red | 255 | 0 | 0 |
| Blue | 0 | 0 | 255 |
| Orange | 255 | 165 | 0 |
| Mid grey | 128 | 128 | 128 |

Each of the three is called a **channel**. You can think of a colour picture as three greyscale pictures stacked on top of each other: one for red, one for green, one for blue.

**A trap that catches everyone: OpenCV stores colours as B, G, R.** When OpenCV reads a colour image, the channels are "stored in **B G R** order" [2]: blue first, red last. Most other software (and most explanations, including the table above) say R, G, B. So in OpenCV, pure red is `(0, 0, 255)`. If a robot's "red" detector finds blue things, this is almost always why.

```python
# Colour: three numbers per pixel, in OpenCV's B, G, R order
pic = np.zeros((2, 2, 3), dtype=np.uint8)
pic[0, 0] = (0, 0, 255)       # red
pic[0, 1] = (0, 165, 255)     # orange
pic[1, 0] = (255, 0, 0)       # blue
pic[1, 1] = (255, 255, 255)   # white
print("shape:", pic.shape, " top-left (B, G, R):", pic[0, 0])
print(cv.cvtColor(pic, cv.COLOR_BGR2GRAY))
```

```text
shape: (2, 2, 3)  top-left (B, G, R): [  0   0 255]
[[ 76 173]
 [ 29 255]]
```

The last line turned the colour picture into a brightness picture. Notice that red became 76 and blue only 29, although both were "full" (255) in their own channel. That is not a bug.

## From colour to brightness

To make one brightness number from three colour numbers, OpenCV uses a weighted sum [3]:

> **Y = 0.299 × R + 0.587 × G + 0.114 × B**

Green counts most and blue least because that is roughly how bright each looks to a human eye: pure green looks far brighter than pure blue at the same strength. Check the result above: red gives 0.299 × 255 ≈ 76, blue gives 0.114 × 255 ≈ 29, and orange gives 0.299 × 255 + 0.587 × 165 ≈ 76 + 97 = 173.

Many vision steps work on brightness alone (edges in lesson 5, for example), because one number per pixel is a third of the work and shape usually shows up in brightness anyway. Colour is kept when colour *is* the clue, as it is in lesson 2.

## How a camera makes the numbers

A digital camera is a light meter repeated millions of times. In outline [4]:

1. **The lens** bends light from the scene so that it forms a small, sharp image on the sensor, like the picture inside a pinhole camera.
2. **The sensor** is a chip covered in a grid of tiny light-sensitive sites, one per pixel. While the shutter is open (the **exposure**), each site collects light: more light, bigger signal.
3. **The signal is amplified** (that is what "gain" or ISO turns up) and **converted to a number** by an analog-to-digital converter.
4. **Software in the camera** cleans the numbers up and packs them into a picture.

There is a catch in step 2. A light-sensitive site measures *how much* light, not *what colour*. To get colour, almost every camera puts a tiny colour filter over each site, so each one sees only red, only green or only blue. The usual layout is the **Bayer pattern**, patented by Bryce Bayer at Kodak in 1976 [5]: a repeating 2 × 2 tile with **two green** sites, one red and one blue. Green gets twice the share because the eye judges sharpness and brightness mostly through green.

So each site really measured only **one** of the three colours. The other two are **estimated** from the neighbours, a step called **demosaicing**. OpenCV's description of its own Bayer conversion says each output colour is "interpolated from 1, 2, or 4 neighbors of the pixel having the same color" [3]. Two consequences matter to a robot:

- Fine colour detail is partly guessed. Thin coloured lines and sharp coloured edges can show false colour fringes.
- The three numbers in a pixel are not three independent measurements of the same spot.

## A video is many grids, fast

A camera on a robot sends a **stream** of pictures, called **frames**, often 30 a second. Each frame is a fresh grid. At 640 × 480 with three colours, that is a lot of numbers:

| Frame size | Numbers (bytes) per frame | Per second at 30 frames a second |
|---|---|---|
| 640 × 480 | 921,600 | about 27.6 MB |
| 1280 × 720 | 2,764,800 | about 82.9 MB |
| 1920 × 1080 | 6,220,800 | about 186.6 MB |

(Width × height × 3 colours × 1 byte, times 30.) A small robot computer cannot do much with every one of those numbers 30 times a second. So robots use three tricks constantly:

- **Use a smaller picture.** 320 × 240 has a quarter of the pixels of 640 × 480. Finding an orange cup does not need a high-definition image.
- **Look only where it matters.** Cut out a **region of interest** (ROI): with NumPy, `img[100:200, 300:400]` is just that 100 × 100 block. OpenCV's tutorial gives the classic example: find a face first, then search for eyes only inside the face, which is both faster and more accurate [1].
- **Drop colour when it is not needed.** A brightness picture is a third of the size.

## A trap with the numbers themselves

Because a pixel is a byte, it cannot go below 0 or above 255. What happens when you brighten a pixel of 250 by 10 depends on *how* you add [6]:

```python
x = np.full((1, 1), 250, np.uint8)
y = np.full((1, 1), 10, np.uint8)
print("NumPy 250 + 10 =", (x + y)[0, 0], "  OpenCV 250 + 10 =", cv.add(x, y)[0, 0])
```

```text
NumPy 250 + 10 = 4   OpenCV 250 + 10 = 255
```

NumPy **wraps around** (260 − 256 = 4), so a nearly white pixel suddenly turns nearly black. OpenCV **saturates**: it stops at 255. OpenCV's documentation calls these "modulo" and "saturated" addition [6]. When you change pixel values, use OpenCV's functions (`cv.add`, `cv.subtract`), or convert to a bigger type first with `img.astype(np.int16)`, do the sums, and bring the result back with `np.clip(result, 0, 255).astype(np.uint8)` before you show or save it.

## Numbers are not meaning

It is worth saying plainly: a camera does not "see" a cup any more than a thermometer "feels" warm. It measures. Everything else is computation, and each kind of computation has its own failures:

- **A number depends on the light, not only the object.** The same orange cup gives very different numbers by a window and in a shadow. Lesson 4 is about living with that.
- **One pixel says almost nothing.** An orange pixel could be the cup, a wooden table or a sleeve. Meaning comes from many pixels together: a blob, an outline, a pattern.
- **A picture is flat.** It shows *directions* to things, not how far away they are. Lesson 3 gets a rough distance from size; a [depth sensor](/atlas/concept/depth-sensor) or [two cameras](/atlas/concept/stereo-vision) measure it properly.

This is the core of [computer vision](/atlas/concept/computer-vision): getting reliable answers out of numbers that were never designed to give them.

## Going further

For readers who want the deeper layer:

- **Pixel values are not proportional to light.** Most cameras store values **gamma-encoded**: the measured light is put through a curve before it becomes a number, so a pixel of 200 did not receive twice the light of a pixel of 100 [4]. That suits screens and eyes. It matters to a robot when it averages pixels, compares brightness physically, or blends images: convert to linear values first.
- **8 bits is a choice.** Sensors often measure 10 or 12 bits per site (1,024 or 4,096 levels) before the camera squeezes the result into 8. Industrial and scientific cameras pass the extra levels through; `uint16` images (0–65,535) are common there.
- **Noise is always there.** Even a perfectly still scene gives slightly different numbers in every frame, because light arrives in random packets (photons) and the electronics add their own noise. More gain (higher ISO) brightens a dark scene but amplifies the noise too [4].
- **Pixels to directions.** To turn "pixel (x, y)" into "a direction in the world" you need the camera's focal length, centre and lens distortion, measured by [camera calibration](/atlas/concept/camera-calibration). Lesson 6 needs it to point an arm.
- **Other cameras, other numbers.** A [thermal camera](/atlas/concept/thermal-camera) stores temperature per pixel; a [depth camera](/atlas/concept/depth-sensor) stores distance; and the ideas in this lesson carry over to both, because they are still grids of numbers. An [event camera](/atlas/concept/event-camera) is different: it sends no frames at all, only a stream of reports from the pixels whose brightness changed, so it needs methods of its own.

## Try it

- **Run the two examples above** and change the numbers. Make the square dimmer, add a second square, make a 2 × 2 colour picture with your favourite colours, and check the B, G, R order.
- **Look at a real photo.** `img = cv.imread("photo.jpg")` reads one; `print(img.shape, img[0, 0])` shows its size and its top-left pixel. Try `img[:, :, 2] = 0` to remove all the red, then save with `cv.imwrite("no_red.jpg", img)`.
- **Watch it.** The Quick Lesson [Computer Vision: How Robots Recognise What They See](/shorts/computer-vision).
- **Read more in the Atlas:** [camera vision](/atlas/concept/camera-vision), [computer vision](/atlas/concept/computer-vision), [camera calibration](/atlas/concept/camera-calibration), [depth sensor](/atlas/concept/depth-sensor) and [sensor](/atlas/concept/sensor).

## What's next

A grid of numbers is a start, but which numbers belong to the cup? In [Finding Colour](/courses/robot-vision/02-finding-colour) you write a colour rule that marks every orange pixel, and the cup appears as a white blob.

## Sources

1. OpenCV, [Basic Operations on Images](https://docs.opencv.org/4.x/d3/df2/tutorial_py_basic_ops.html), OpenCV 4.x Python tutorials (pixel access by row and column; `img.shape` as rows, columns, channels; `uint8`; region of interest and the face-then-eyes example). Source: [py_basic_ops.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_core/py_basic_ops/py_basic_ops.markdown).
2. OpenCV, [Image file reading and writing (imgcodecs)](https://docs.opencv.org/4.x/d4/da8/group__imgcodecs.html), `cv::imread` reference ("the decoded images will have the channels stored in B G R order"). Source: [imgcodecs.hpp](https://github.com/opencv/opencv/blob/4.x/modules/imgcodecs/include/opencv2/imgcodecs.hpp).
3. OpenCV, [Color conversions](https://docs.opencv.org/4.x/de/d25/imgproc_color_conversions.html) (RGB to grey: Y = 0.299 R + 0.587 G + 0.114 B; Bayer to RGB: values "interpolated from 1, 2, or 4 neighbors"). Source: [colors.markdown](https://github.com/opencv/opencv/blob/4.x/modules/imgproc/doc/colors.markdown).
4. R. Szeliski, [*Computer Vision: Algorithms and Applications*](https://szeliski.org/Book/), 2nd ed., Springer, 2022, §2.2.3 "Optics" (the lens) and §2.3 "The digital camera" (sensing pipeline, exposure, gain and noise, colour filter arrays and demosaicing, gamma).
5. B. E. Bayer, [*Color imaging array*](https://patents.google.com/patent/US3971065A/en), US patent 3,971,065, Eastman Kodak, granted 20 July 1976 (the two-green, one-red, one-blue filter layout).
6. OpenCV, [Arithmetic Operations on Images](https://docs.opencv.org/4.x/d0/d86/tutorial_py_image_arithmetics.html) ("OpenCV addition is a saturated operation while Numpy addition is a modulo operation"; 250 + 10 gives 255 and 4). Source: [py_image_arithmetics.markdown](https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_core/py_image_arithmetics/py_image_arithmetics.markdown).
