---
updated: 2026-12-03
reviewed: 2026-12-03
---

## The idea in one sentence

Instead of writing a rule for what a cup looks like, you show the robot many **labelled example pictures** ("this is a cup", "this is a bottle"), let a program find the pattern that separates them, and judge the result only on pictures it has **never seen**: that is how a robot learns *what* an object is, not just what colour it is.

## The plan

Lessons 2 to 7 found the cup with rules you wrote: orange pixels, a round outline, the blob nearest the prediction. Those rules say *where* something orange is. They cannot say *what* it is. This lesson builds a recogniser:

1. See where hand-written rules run out.
2. Turn each photo into numbers a program can compare (**features**).
3. Split the photos into **train**, **validation** and **test** piles.
4. Train **k-nearest neighbours** and **logistic regression**, and measure them honestly.
5. Read the mistakes with a **confusion matrix**.
6. Show what training in one light, one angle and one background does.
7. Fix a "cup called bottle" mistake with **more and better examples**.
8. Add an **"I'm not sure"** answer, and find where it fails.
9. Step up to a pretrained **convolutional neural network** (**transfer learning**), then meet **detection** and the limits on a real robot.

Every number below comes from running the code shown, top to bottom as one script, with OpenCV 5.0, NumPy 2.5, scikit-learn 1.9, PyTorch 2.15 and torchvision 0.29 on two cores of a 2.1 GHz server processor. Timings will differ on your machine, and from run to run. With OpenCV 4.10 the accuracies move by up to about 5 points, because both the drawn photos and the HOG numbers come out slightly different; the conclusions hold.

One installation note: the shape features use OpenCV's `HOGDescriptor`. OpenCV 4.x has it in the standard `opencv-python` package; the standard OpenCV 5.0 package does not, so on 5.0 install `opencv-contrib-python` (we checked both). Step 10 also needs `torch` and `torchvision`.

## The set-up

There is no camera here, so the code **draws** the photos, as lesson 7 drew its video. Each is a 96 × 96 pixel close-up of one object on a table, seen from the side, as a camera at the table's edge (or on Ari's gripper) would see it once lessons 2 to 5 have said where to look. Four kinds of object:

- **cup**: short mugs to tall travel mugs, handle on the left, the right, or **hidden behind**;
- **bottle**: body, shoulder, neck and cap;
- **apple**: round, with a dimple, a stem and sometimes a leaf;
- **bowl**: wide and shallow.

Cups and bowls come in eight colours, bottles in four, apples in three, so colour carries only a little information. A **real-room** photo turns the object up to 25 degrees, scales it between 75% and 120%, shifts it, puts it on a random background (plain wall, wood grain, or clutter) and changes the light: brightness from 45% to 140%, light from one side, a warm or cool cast, camera noise. A **studio** photo (`varied=False`) has none of that.

```python
import time
import numpy as np
import cv2 as cv

S = 96                                             # every picture is 96 x 96 pixels
CLASSES = ["cup", "bottle", "apple", "bowl"]
PAINT = {"red": (40, 40, 200), "orange": (0, 120, 255), "yellow": (40, 210, 230), "green": (60, 160, 60),
         "blue": (190, 110, 40), "white": (230, 230, 230), "brown": (40, 70, 120), "black": (45, 45, 45)}
CAN_BE = {"cup": list(PAINT), "bowl": list(PAINT),                # cups and bowls come in any colour
          "bottle": ["green", "brown", "blue", "white"], "apple": ["red", "green", "yellow"]}

def draw_object(kind, rng, varied=True):
    """One photo of one object, side on. varied=False: a studio photo (same light, angle, background)."""
    obj = np.zeros((S, S, 3), np.float32)              # the object's colours ...
    alpha = np.zeros((S, S), np.uint8)                 # ... and where it is
    col = np.array(PAINT[rng.choice(CAN_BE[kind])], np.float32)
    def put(shape_fn, colour):
        m = np.zeros((S, S), np.uint8); shape_fn(m)
        obj[m > 0] = colour; alpha[m > 0] = 255
    cx, base = 48, 80                                  # objects stand on the table at y = 80
    if kind == "cup":
        w = int(rng.integers(22, 32)); h = int(w * rng.uniform(0.8, 1.7))      # short mugs to tall travel mugs
        side = rng.choice([-1, 1, 0]) if varied else 1                         # handle left, right, or hidden behind
        if side:
            put(lambda m: cv.ellipse(m, (cx + side * w // 2, base - h // 2), (8, h // 4), 0, 0, 360, 255, 4), col)
        put(lambda m: cv.fillPoly(m, [np.array([[cx - w // 2, base - h], [cx + w // 2, base - h],
                                               [cx + w // 2 - 2, base], [cx - w // 2 + 2, base]])], 255), col)
        put(lambda m: cv.ellipse(m, (cx, base - h), (w // 2, 3), 0, 0, 360, 255, -1), col * 0.55)   # the rim
    elif kind == "bottle":
        w = int(rng.integers(16, 26)); h = int(w * rng.uniform(1.4, 2.2)); n = max(4, int(w * 0.35))
        neck = int(h * rng.uniform(0.3, 0.5))
        put(lambda m: cv.rectangle(m, (cx - w // 2, base - h), (cx + w // 2, base), 255, -1), col)
        put(lambda m: cv.fillPoly(m, [np.array([[cx - w // 2, base - h], [cx + w // 2, base - h],
                                               [cx + n // 2, base - h - 8], [cx - n // 2, base - h - 8]])], 255), col)
        put(lambda m: cv.rectangle(m, (cx - n // 2, base - h - 8 - neck), (cx + n // 2, base - h - 8), 255, -1), col)
        put(lambda m: cv.rectangle(m, (cx - n // 2 - 1, base - h - 12 - neck), (cx + n // 2 + 1, base - h - 8 - neck), 255, -1),
            np.array(PAINT[rng.choice(list(PAINT))], np.float32))                # the cap
    elif kind == "apple":
        r = int(rng.integers(15, 22))
        put(lambda m: cv.ellipse(m, (cx, base - r), (int(r * 1.08), r), 0, 0, 360, 255, -1), col)
        put(lambda m: cv.ellipse(m, (cx, base - 2 * r + 2), (5, 3), 0, 0, 360, 255, -1), col * 0.5)   # the dimple
        put(lambda m: cv.line(m, (cx, base - 2 * r + 2), (cx + 3, base - 2 * r - 8), 255, 2), np.array(PAINT["brown"], np.float32))
        if rng.random() < 0.5:
            put(lambda m: cv.ellipse(m, (cx + 9, base - 2 * r - 6), (7, 3), -20, 0, 360, 255, -1), np.array(PAINT["green"], np.float32))
    else:                                                                          # bowl
        w = int(rng.integers(26, 36)); d = int(rng.integers(14, 24))
        put(lambda m: cv.ellipse(m, (cx, base - d), (w, d), 0, 0, 180, 255, -1), col)
        put(lambda m: cv.ellipse(m, (cx, base - d), (w, 4), 0, 0, 360, 255, -1), col * 0.55)
    obj *= np.linspace(1.15, 0.75, S, dtype=np.float32)[None, :, None]            # rounded things are shaded

    if varied:                                                                     # angle, size, position
        M = cv.getRotationMatrix2D((48, 60), rng.uniform(-25, 25), rng.uniform(0.75, 1.2))
        M[:, 2] += rng.uniform(-10, 10, 2)
        obj = cv.warpAffine(obj, M, (S, S)); alpha = cv.warpAffine(alpha, M, (S, S))
        bg = background(rng)
    else:
        bg = np.full((S, S, 3), 200, np.float32)                                   # plain light grey
    a = (alpha.astype(np.float32) / 255)[:, :, None]
    img = bg * (1 - a) + obj * a
    if varied:                                                                     # brightness, direction, colour of light
        img *= rng.uniform(0.45, 1.4)
        ramp = np.linspace(1, rng.uniform(0.55, 1), S, dtype=np.float32)
        img *= (ramp[None, :, None] if rng.random() < 0.5 else ramp[::-1][None, :, None])
        img *= rng.uniform(0.85, 1.15, 3).astype(np.float32)
    img += rng.normal(0, rng.uniform(3, 10) if varied else 3, img.shape)           # sensor noise
    return np.clip(img, 0, 255).astype(np.uint8)

def background(rng):
    """Plain, wood grain, or clutter."""
    style = rng.integers(3)
    bg = np.full((S, S, 3), rng.uniform(60, 220), np.float32)
    if style == 1:                                                                 # wood grain
        y = np.arange(S, dtype=np.float32)[:, None]
        bg = np.dstack([40 + 0 * y, 80 + 25 * np.sin(y / rng.uniform(2, 5)), 130 + 30 * np.sin(y / 7)]) * np.ones((1, S, 1), np.float32)
    elif style == 2:                                                               # other things in the room
        for _ in range(4):
            c = tuple(float(v) for v in rng.uniform(40, 230, 3))
            p = rng.integers(0, S, 2)
            cv.rectangle(bg, (int(p[0]), int(p[1])), (int(p[0] + rng.integers(10, 40)), int(p[1] + rng.integers(10, 40))), c, -1)
    bg[82:] *= 0.8                                                                 # the table's front edge
    return bg

def make_set(per_class, varied, seed):
    rng = np.random.default_rng(seed)
    X = [draw_object(k, rng, varied) for k in CLASSES for _ in range(per_class)]
    y = np.repeat(np.arange(len(CLASSES)), per_class)
    return X, y

photos, labels = make_set(250, varied=True, seed=1)
print(len(photos), "photos,", photos[0].shape, "each; per class:", np.bincount(labels))
```

```text
1000 photos, (96, 96, 3) each; per class: [250 250 250 250]
```

Each photo has a **label**, the right answer: 0 cup, 1 bottle, 2 apple, 3 bowl. In a real project, collecting and labelling photos is most of the work.

## Step 1: where rules run out

Draw a red mug and a red apple and apply lesson 2's red rule:

```python
def red_pixels(img):
    """Lesson 2's rule for red: two hue ranges, because red sits at both ends of the hue circle."""
    hsv = cv.cvtColor(img, cv.COLOR_BGR2HSV)
    mask = cv.inRange(hsv, (0, 120, 60), (5, 255, 255)) | cv.inRange(hsv, (170, 120, 60), (179, 255, 255))
    return int(np.count_nonzero(mask))

rng = np.random.default_rng(3)
mug = apple = None
while mug is None or red_pixels(mug) < 500:            # draw until we get a red mug ...
    mug = draw_object("cup", rng, varied=False)
while apple is None or red_pixels(apple) < 500:        # ... and a red apple
    apple = draw_object("apple", rng, varied=False)
print("red mug:  ", red_pixels(mug), "red pixels")
print("red apple:", red_pixels(apple), "red pixels")
```

```text
red mug:   985 red pixels
red apple: 1012 red pixels
```

Within 3% of each other: to a colour rule they are the same object. Lesson 5's shape numbers would split *this* pair from the side, but a mug seen from above is round too, a tall mug with its handle hidden has a bottle's outline, and a green apple and a green bowl need yet another rule. Every new object and angle needs another hand-written rule.

**Machine learning** turns the problem round: you stop writing the rule and collect **examples**, photos with labels; a training program searches for a rule that gets the labels right, and you check it on photos it has never seen. That is the quiz's answer: you teach a robot to recognise a cup by **showing it many example pictures**. And it is the difference from colour finding: a colour rule says "something red is here"; a recogniser says "that is a cup".

## Step 2: a photo becomes a list of numbers

A 96 × 96 colour photo is 27,648 numbers, but the wrong ones to compare: move the cup 3 pixels and nearly all of them change. So you describe each photo with **features**, numbers that stay similar for similar objects:

- **Colour:** the share of the photo in each of 8 hue × 4 saturation ranges (lesson 2's HSV), a 32-number **histogram**. It ignores position, so moving or turning the object barely changes it.
- **Shape:** a **HOG** descriptor (*histogram of oriented gradients*). The photo is shrunk to 64 × 64 grey pixels and cut into 8 × 8 cells; each cell counts how much edge points in each of 9 directions (lesson 5's gradients); overlapping blocks of 2 × 2 cells are normalised, so dim and bright photos of one shape give similar numbers. HOG was introduced in 2005 for detecting people [2].

```python
HOG = cv.HOGDescriptor((64, 64), (16, 16), (8, 8), (8, 8), 9)   # window, block, block step, cell, 9 directions

def colour_features(img):
    """How much of each colour is in the picture: a 2-D hue x saturation histogram, 8 x 4 bins."""
    hsv = cv.cvtColor(img, cv.COLOR_BGR2HSV)
    h = cv.calcHist([hsv], [0, 1], None, [8, 4], [0, 180, 0, 256]).ravel()
    return h / h.sum()

def shape_features(img):
    """Which way the edges point, cell by cell: a HOG descriptor of the grey picture."""
    grey = cv.cvtColor(cv.resize(img, (64, 64), interpolation=cv.INTER_AREA), cv.COLOR_BGR2GRAY)
    return HOG.compute(grey)

def features(img):
    return np.concatenate([colour_features(img), shape_features(img)])

t = time.perf_counter()
F = np.array([features(p) for p in photos])
ms = (time.perf_counter() - t) / len(photos) * 1000
print("each photo becomes", F.shape[1], "numbers:", len(colour_features(photos[0])), "colour +",
      len(shape_features(photos[0])), "shape;", f"{ms:.2f} ms per photo")
```

```text
each photo becomes 1796 numbers: 32 colour + 1764 shape; 0.16 ms per photo
```

The 1,764 follows from the settings: blocks of 2 × 2 cells, stepping one cell, fit 7 × 7 = 49 times in the 8 × 8 cells, and each holds 4 × 9 = 36 numbers. Choosing features by hand like this is **feature engineering**, how most computer vision worked before neural networks.

## Step 3: three piles

Split the photos **before** training anything:

- **Training** (60%): what the program learns from.
- **Validation** (20%): used to **choose settings**.
- **Test** (20%): locked away and used **once**, at the end, to report how good the finished recogniser is.

```python
from sklearn.model_selection import train_test_split

idx = np.arange(len(photos))
train, rest = train_test_split(idx, test_size=0.4, stratify=labels, random_state=0)
val, test = train_test_split(rest, test_size=0.5, stratify=labels[rest], random_state=0)
print(f"train {len(train)}, validation {len(val)}, test {len(test)}")
```

```text
train 600, validation 200, test 200
```

`stratify` keeps the same share of each object in every pile; `random_state` makes the split repeatable. Why not test on the training photos? In scikit-learn's words, that "is a methodological mistake: a model that would just repeat the labels of the samples that it has just seen would have a perfect score but would fail to predict anything useful on yet-unseen data" [1]. And if you keep whichever setting scores best on the test set, the test set "leaks" into your choice, which is what the validation pile prevents [1]. A robot only ever meets photos it has never seen, so that is what the test must measure.

## Step 4: k-nearest neighbours

**k-NN** keeps every training photo's features. To name a new photo it finds the `k` closest training photos and takes a **majority vote** of their labels [1]. `StandardScaler` first rescales each number to mean 0 and spread 1, using the training photos only [1], so no number dominates the distance because of its units.

```python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

def knn(k):
    return make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=k))

model = knn(1).fit(F[train], labels[train])
print(f"k=1  accuracy on the TRAINING photos:  {model.score(F[train], labels[train]):.3f}")
print(f"k=1  accuracy on new (validation) photos: {model.score(F[val], labels[val]):.3f}")
for k in (3, 5, 9, 15):
    print(f"k={k:<2} validation accuracy: {knn(k).fit(F[train], labels[train]).score(F[val], labels[val]):.3f}")
```

```text
k=1  accuracy on the TRAINING photos:  1.000
k=1  accuracy on new (validation) photos: 0.815
k=3  validation accuracy: 0.780
k=5  validation accuracy: 0.800
k=9  validation accuracy: 0.785
k=15 validation accuracy: 0.770
```

With `k=1` it scores a **perfect 1.000 on the training photos**, which means nothing: each training photo's nearest neighbour is itself. On new photos, 0.815. Perfect on what it has seen, worse on what it has not: that is **overfitting** [1], and it is why you never test on training pictures. The validation pile then chooses `k`: here `k=1` is best of those tried. The test pile is still untouched.

## Step 5: logistic regression

**Logistic regression** builds a rule. For each object it learns one **weight** per feature; a photo's score for "cup" is its features times the cup weights, summed, and the four scores become four probabilities that add up to 1 (the multinomial or *softmax* form [1]). `C` sets **regularisation**: smaller values hold the weights back more [1], which discourages memorising.

```python
from sklearn.linear_model import LogisticRegression

def logreg(C):
    return make_pipeline(StandardScaler(), LogisticRegression(C=C, max_iter=3000))

for C in (0.001, 0.01, 0.1, 1.0):
    m = logreg(C).fit(F[train], labels[train])
    print(f"C={C:<5} training {m.score(F[train], labels[train]):.3f}   validation {m.score(F[val], labels[val]):.3f}")

colour, shape = slice(0, 32), slice(32, None)
for name, cols in (("colour only", colour), ("shape only", shape)):
    m = logreg(0.01).fit(F[train][:, cols], labels[train])
    print(f"{name}: validation {m.score(F[val][:, cols], labels[val]):.3f}")
```

```text
C=0.001 training 0.973   validation 0.915
C=0.01  training 1.000   validation 0.920
C=0.1   training 1.000   validation 0.910
C=1.0   training 1.000   validation 0.905
colour only: validation 0.440
shape only: validation 0.910
```

- It beats k-NN here (0.920 against 0.815 on the same validation photos), and it is cheaper to run: one weighted sum per object instead of a comparison with all 600 training photos.
- Training accuracy is 1.000 for most `C` values and cannot choose between them; validation chooses `C=0.01`.
- **Colour alone gets 0.440**, better than guessing (0.25) because apples are never blue and bottles never orange, but far from useful. **Shape alone gets 0.910.** Lesson 2's tool was the wrong tool for this job.
- Read small gaps with care. On 200 validation photos one photo is half a point, so 0.915 against 0.920 is one photo: in practice a tie. With little data, **cross-validation** (hold out a different slice each time and average the scores) gives a steadier choice [1].

## Step 6: test once, read the mistakes

With the settings chosen, open the test pile, once:

```python
from sklearn.metrics import confusion_matrix

model = logreg(0.01).fit(F[train], labels[train])        # the settings the validation set chose
pred = model.predict(F[test])
print(f"test accuracy, measured once: {np.mean(pred == labels[test]):.3f}\n")
cm = confusion_matrix(labels[test], pred)
print("true \\ said " + "".join(f"{c:>8s}" for c in CLASSES))
for c, row in zip(CLASSES, cm):
    print(f"{c:>11s} " + "".join(f"{v:8d}" for v in row))
```

```text
test accuracy, measured once: 0.890

true \ said      cup  bottle   apple    bowl
        cup       38       4       7       1
     bottle        0      47       3       0
      apple        6       0      44       0
       bowl        0       1       0      49
```

89% on 200 photos it has never seen. That is lower than the 0.920 on validation, which is normal: `C=0.01` was picked *because* it scored best on those 200 photos, so its validation score flatters it a little. The test score is the honest one.

The table is a **confusion matrix**: each row is what the object really was, each column what the recogniser said, so the diagonal holds the right answers [1]. It shows *which* mistakes the single accuracy number hides:

- **4 cups called "bottle".** Every one is a mug with its **handle hidden**: a plain upright cylinder, like a bottle's body.
- **7 cups called "apple"**, **6 apples called "cup"**. Six of those seven cups are in photos with less contrast than a typical test photo, where the mug's outline is faint; the apples called "cup" share no obvious pattern. The matrix tells you *where* to look; finding out *why* means looking at the photos.
- **Bowls**: 49 of 50 right. Nothing else is that wide and flat.

So when the robot names a cup "bottle", the quiz's answer is the right one: it needs **more and better examples**, especially of the case it gets wrong. Step 8 tests that. First, a trap.

## Step 7: the studio trap

Suppose you took every training photo the easy way: same grey sheet, same lamp, upright, handle to the right. Same number of training photos (600):

```python
studio, studio_y = make_set(150, varied=False, seed=2)        # 600 tidy photos, the same number as `train`
studio_test, studio_test_y = make_set(50, varied=False, seed=3)
Fs = np.array([features(p) for p in studio])
Fst = np.array([features(p) for p in studio_test])

tidy = logreg(0.01).fit(Fs, studio_y)
print(f"trained on studio photos, tested on new studio photos: {tidy.score(Fst, studio_test_y):.3f}")
print(f"trained on studio photos, tested on real-room photos:  {tidy.score(F[test], labels[test]):.3f}")
print(f"trained on real-room photos, tested on real-room photos: {model.score(F[test], labels[test]):.3f}")
print("what the studio-trained model calls the 50 real-room cups:",
      dict(zip(CLASSES, np.bincount(tidy.predict(F[test][labels[test] == 0]), minlength=4).tolist())))
```

```text
trained on studio photos, tested on new studio photos: 1.000
trained on studio photos, tested on real-room photos:  0.430
trained on real-room photos, tested on real-room photos: 0.890
what the studio-trained model calls the 50 real-room cups: {'cup': 10, 'bottle': 0, 'apple': 6, 'bowl': 34}
```

Perfect in the studio, **0.430** in a real room, and 34 of 50 real cups called "bowl". It learned one angle, one light and one background very well, and nothing else. Trained on as many varied photos, it scores 0.890. Note that the studio *test* said 1.000: a test drawn from the same narrow conditions cannot catch this. That is the quiz's point about light and angles: variety is what makes recognition work **in real situations**, and the test photos must look like the place the robot will work.

## Step 8: more and better examples

Train on more and more real-room photos, testing on the same 200:

```python
more, more_y = make_set(800, varied=True, seed=4)             # a bigger pile of real-room photos
Fm = np.array([features(p) for p in more])
cups = labels[test] == 0
print("per class   test accuracy   cups called bottle   cups called apple")
for n in (25, 50, 100, 200, 400, 800):
    pick = np.concatenate([np.where(more_y == c)[0][:n] for c in range(4)])
    m = logreg(0.01).fit(Fm[pick], more_y[pick])
    said = m.predict(F[test])
    print(f"{n:9d}   {np.mean(said == labels[test]):13.3f}   {np.sum(said[cups] == 1):18d}   {np.sum(said[cups] == 2):17d}")
best = m                                                      # trained on 800 photos of each object
```

```text
per class   test accuracy   cups called bottle   cups called apple
       25           0.790                    4                  17
       50           0.845                    4                  16
      100           0.880                    4                   9
      200           0.910                    3                   7
      400           0.920                    3                   7
      800           0.945                    0                   5
```

Accuracy climbs from 0.790 to 0.945, and with more hidden-handle mugs to learn from, the cups called "bottle" fall from 4 to 0. The gains shrink as the pile grows: 25 to 50 per class adds 5.5 points, 200 to 400 adds 1.0, 400 to 800 adds 2.5 (the uneven steps are partly noise: on 200 test photos, one photo is half a point). Each extra point costs more photos than the last, which is why *better* examples, of exactly the cases it gets wrong, are often worth more than more easy ones. (Using the test set repeatedly is fine for *studying* how data helps; choosing the amount of data by its test score would be the leak from Step 3.)

## Step 9: "I'm not sure"

A wrong answer is worse than none when the next step moves an arm. Logistic regression gives a probability per object, so the robot can act only when the top probability passes a **threshold**:

```python
def decide(model, feats, threshold):
    """The robot's answer: an object's name, or -1 for 'I'm not sure'."""
    p = model.predict_proba(feats)
    return np.where(p.max(axis=1) >= threshold, p.argmax(axis=1), -1)

print("threshold   answers   right when it answers")
for t in (0.0, 0.6, 0.8, 0.9, 0.95):
    said = decide(best, F[val], t)
    ok = said >= 0
    print(f"{t:9.2f}   {ok.mean():7.0%}   {np.mean(said[ok] == labels[val][ok]):21.1%}")

said = decide(best, F[test], 0.9)                               # chosen on validation, checked once on test
ok = said >= 0
print(f"\ntest, threshold 0.9: answers {ok.mean():.0%}, right {np.mean(said[ok] == labels[test][ok]):.1%} of those, "
      f"wrong on {np.sum(said[ok] != labels[test][ok])} of {len(test)} photos")
```

```text
threshold   answers   right when it answers
     0.00      100%                   94.0%
     0.60       96%                   95.9%
     0.80       88%                   96.6%
     0.90       74%                   98.7%
     0.95       60%                  100.0%

test, threshold 0.9: answers 74%, right 99.3% of those, wrong on 1 of 200 photos
```

It is a trade. Without a threshold it always answers and is right 94% of the time; at 0.9 it answers 74% of the time and is right 98.7% of the time when it does. Picking 0.9 on the validation photos, as a balance between answering often and being right, and checking it once on test: 1 mistake in 200 photos, against 11 for the same model forced to answer (Step 8's 0.945). This works because correctly named photos tend to get higher top probabilities than wrong ones, across many tasks [8].

Now something the robot was **never shown**, 100 toy cars:

```python
def draw_stranger(rng):
    """Something the robot was never shown: a toy car, in a real room."""
    img = background(rng)
    x, y = int(rng.integers(20, 40)), int(rng.integers(50, 66))
    col = PAINT[rng.choice(list(PAINT))]
    cv.rectangle(img, (x, y), (x + 46, y + 14), col, -1)               # body
    cv.rectangle(img, (x + 10, y - 10), (x + 34, y), col, -1)          # roof
    for wx in (x + 10, x + 36):
        cv.circle(img, (wx, y + 15), 6, (30, 30, 30), -1)              # wheels
    img = img * rng.uniform(0.45, 1.4) + rng.normal(0, 6, img.shape)
    return np.clip(img, 0, 255).astype(np.uint8)

rng = np.random.default_rng(5)
cars = np.array([features(draw_stranger(rng)) for _ in range(100)])
said = decide(best, cars, 0.9)
print("100 toy cars, threshold 0.9:", np.sum(said < 0), "'not sure';",
      {CLASSES[c]: int(np.sum(said == c)) for c in range(4) if np.any(said == c)})
```

```text
100 toy cars, threshold 0.9: 16 'not sure'; {'cup': 83, 'bottle': 1}
```

**83 toy cars called "cup" with at least 90% confidence.** The recogniser has four answers, and its probabilities only say which of the four a photo is most like; a boxy car is more like a mug than a bottle, apple or bowl. A threshold cuts mistakes **between known objects**; it is much weaker against objects **outside the list**, which can get high confidence too, and spotting those is a separate, harder problem [8]. Defences: an "other" class trained on things to ignore, lesson 7's checks as a second opinion, and better features (next).

## Step 10: convolutional neural networks and transfer learning

HOG is a recipe someone designed. A **convolutional neural network (CNN)** learns its own:

- A **convolution** slides a small grid of weights over the picture, like lesson 5's Sobel filter, but the CNN **learns** the weights of many filters from labelled photos [3].
- Layers are **stacked**: later filters run over earlier outputs, so they respond to combinations (corners, curves, textures, then parts). Networks trained on photos learn first-layer filters like edge and colour-blob detectors, which are general enough to reuse; the last layers become specific to their task [5].
- **Pooling** (sub-sampling) shrinks the grid between layers, so small shifts matter less [3]. A final layer gives one score per class, as logistic regression did.

By the 1990s, convolutional networks were reading handwritten digits [3]. In 2012 a deep CNN trained on graphics processors won the ImageNet challenge with a top-5 error of 15.3%, against 26.2% for the next entry [4]. ImageNet has about 1.2 million photos in 1,000 categories [6].

A CNN has millions of weights, and learning them from scratch needs far more labelled photos than a robot project usually has. **Transfer learning** reuses a network trained on ImageNet, either as a **fixed feature extractor** with a new last layer, or **fine-tuned** from the pretrained weights [6]. Here is the first way, with ResNet-18, an 18-layer residual network: torchvision's ImageNet weights have 11.7 million parameters and 69.8% top-1 accuracy [6]. We drop its last layer and feed its 512 numbers into the same logistic regression, in place of HOG and colour:

```python
import torch
from torchvision.models import resnet18, ResNet18_Weights

weights = ResNet18_Weights.IMAGENET1K_V1                  # trained on ImageNet's 1,000 categories
net = resnet18(weights=weights).eval()                    # downloads about 45 MB the first time
net.fc = torch.nn.Identity()                              # drop the last layer: keep the 512 numbers before it
prep = weights.transforms()                               # resize, crop to 224 x 224, normalise, as in training

@torch.no_grad()
def deep_features(imgs):
    batch = torch.stack([prep(torch.from_numpy(cv.cvtColor(i, cv.COLOR_BGR2RGB)).permute(2, 0, 1)) for i in imgs])
    return net(batch).numpy()

t = time.perf_counter()
D_test = np.concatenate([deep_features([photos[i] for i in test[j:j + 50]]) for j in range(0, len(test), 50)])
print(f"each photo becomes {D_test.shape[1]} numbers; {(time.perf_counter() - t) / len(test) * 1000:.0f} ms per photo on this CPU")

print("per class   HOG + colour   pretrained network")
for n in (5, 10, 25, 100):
    pick = np.concatenate([np.where(more_y == c)[0][:n] for c in range(4)])
    D = deep_features([more[i] for i in pick])
    a = logreg(0.01).fit(Fm[pick], more_y[pick]).score(F[test], labels[test])
    b = logreg(0.01).fit(D, more_y[pick]).score(D_test, labels[test])
    print(f"{n:9d}   {a:12.3f}   {b:18.3f}")
```

```text
each photo becomes 512 numbers; 25 ms per photo on this CPU
per class   HOG + colour   pretrained network
        5          0.620                0.810
       10          0.675                0.910
       25          0.790                0.960
      100          0.880                0.995
```

With **10 photos per object** the pretrained features score **0.910**, about what HOG reached with 200 per object; with 100, 0.995. The network never saw these drawings (though ImageNet's categories include "coffee mug", "water bottle" and "mixing bowl" [6]), but features learned from a million photos describe these shapes far better than HOG. (Both columns use Step 5's `C=0.01`, chosen for HOG and not re-tuned for the network.) `weights.transforms()` matters: torchvision warns that the wrong preprocessing "may lead to decreased accuracy or incorrect outputs" [6].

The toy cars, and the cost:

```python
pick = np.concatenate([np.where(more_y == c)[0][:100] for c in range(4)])
deep = logreg(0.01).fit(deep_features([more[i] for i in pick]), more_y[pick])
hog = logreg(0.01).fit(Fm[pick], more_y[pick])               # HOG + colour, the same 100 photos per object
rng = np.random.default_rng(5)
strangers = [draw_stranger(rng) for _ in range(100)]          # the same 100 toy cars as before
print("threshold 0.9           real test photos answered   toy cars 'not sure'")
for name, m, real, cars in (("HOG + colour", hog, F[test], np.array([features(s) for s in strangers])),
                            ("pretrained network", deep, D_test, deep_features(strangers))):
    print(f"{name:18s}   {np.mean(decide(m, real, 0.9) >= 0):27.0%}   {np.sum(decide(m, cars, 0.9) < 0):19d}")

one = photos[test[0]]
for name, fn in (("HOG + colour + logistic regression", lambda: best.predict_proba(features(one)[None])),
                 ("pretrained ResNet-18 + logistic regression", lambda: deep.predict_proba(deep_features([one])))):
    fn(); t = time.perf_counter()
    for _ in range(20):
        fn()
    print(f"{name}: {(time.perf_counter() - t) / 20 * 1000:.1f} ms for one photo")
```

```text
threshold 0.9           real test photos answered   toy cars 'not sure'
HOG + colour                                 48%                    55
pretrained network                           65%                    99
HOG + colour + logistic regression: 0.4 ms for one photo
pretrained ResNet-18 + logistic regression: 27.4 ms for one photo
```

Trained on the same 100 photos per object, the network is better at both jobs: it answers more of the real objects (65% against 48%), and it says "not sure" to 99 of the 100 cars, against 55. That is this one experiment, not a guarantee: a stranger that looks enough like a cup can still be called one with high confidence [8]. The price is speed: **about 30 ms per photo against under half a millisecond**, some 50 to 100 times slower (across our runs the network took 27 to 36 ms, HOG 0.3 to 0.5 ms). Lesson 7's camera sends a frame every 33 ms, so on this processor the network uses most of the frame time for **one** object.

## Recognising versus detecting

Everything above is **classification**: one close-up, one name, after lessons 2 to 5 found the object. On a cluttered table you want **object detection**: one network that returns a **box and a name for every object** in the picture.

- **Faster R-CNN** first proposes regions, with a proposal network that shares the image features, then classifies them; its authors report 5 frames a second on a GPU [7].
- **YOLO** predicts all boxes and class probabilities in **one pass**; the original ran at 45 frames a second in its authors' tests [7].
- Detectors are trained and compared on large labelled sets such as **COCO** (328,000 photos, 2.5 million labelled objects [7]). torchvision's pretrained COCO detectors know 80 kinds of object, including all four of ours:

```python
from torchvision.models.detection import FasterRCNN_MobileNet_V3_Large_FPN_Weights

coco = [c for c in FasterRCNN_MobileNet_V3_Large_FPN_Weights.COCO_V1.meta["categories"] if c not in ("__background__", "N/A")]
print(len(coco), "COCO categories, including:", [c for c in coco if c in CLASSES])
```

```text
80 COCO categories, including: ['bottle', 'cup', 'bowl', 'apple']
```

For your own objects, you fine-tune a detector on your own labelled boxes, with this lesson's rules: three piles, varied photos, a confusion matrix, a threshold.

## On a real robot: the limits

- **Speed.** Measure on the robot's own computer. Recognise **once** when an object appears, then **track** it with lesson 7's fast methods; and choose smaller networks: in torchvision's table, ShuffleNet V2 (×1.0) reaches 69.4% on ImageNet with 0.14 billion operations per photo, against ResNet-18's 69.8% with 1.81 billion [6].
- **Edge hardware.** The robot's own computer has limited memory, power and cooling, and that decides which network fits; see [edge AI](/atlas/concept/edge-ai). Sending pictures to a server adds network delay, and lesson 7 showed what delay does to a control loop.
- **Dataset bias.** A recogniser knows only the world its examples show. Step 7 is the small version; the large one is a model trained on one region's kitchens, one season's light or one brand of cup. Collect examples where the robot will work. A model trained on drawings, like this one, needs the same care before a real camera; see [sim-to-real transfer](/atlas/concept/sim-to-real-transfer).
- **Confidence is not certainty.** Act only when recogniser, tracker and geometry agree.

## When it goes wrong

- **Perfect in testing, poor on the robot.** You tested on training photos, or on photos as narrow as the training set (Steps 4 and 7).
- **Two objects keep getting confused.** Read the confusion matrix and add examples of exactly those cases.
- **More photos stop helping.** Often the features cannot see the difference: try pretrained CNN features.
- **It names things it was never taught.** Add an "other" class and require the tracker to agree.
- **The pretrained network does badly.** Check colour order (OpenCV gives BGR, torchvision expects RGB) and `weights.transforms()`.

## Try it

- **Run the script** with the hidden handle removed (`side = rng.choice([-1, 1])`). Do the "bottle" mistakes vanish?
- **Add a fifth class, "other"**, from toy cars and empty tables, and repeat Step 9.
- **Make your own studio trap:** train only on wood-grain backgrounds, test on the rest.
- **With a webcam,** photograph three desk objects 20 times each in different spots and light, keep 5 of each as a test set, and run Step 10.
- **Watch it.** The Quick Lesson [Computer Vision: How Robots Recognise What They See](/shorts/computer-vision).
- **Read more in the Atlas:** [machine learning](/atlas/concept/machine-learning), [convolutional neural network](/atlas/concept/convolutional-neural-network), [transfer learning](/atlas/concept/transfer-learning), [object detection](/atlas/concept/object-detection) and [few-shot learning](/atlas/concept/few-shot-learning).

## What's next

The robot can now say *where* an object is and *what* it is, or that it is not sure. In [See, Decide, Grab](/courses/robot-vision/09-see-decide-grab) those parts join into one loop with Ari: find, recognise, decide, reach, and check the cup was really picked up. When the answer is "not sure", the arm stays still and the robot looks again.

## Sources

1. scikit-learn User Guide: [Cross-validation](https://scikit-learn.org/stable/modules/cross_validation.html) (testing on training data "is a methodological mistake"; the validation set), [Nearest Neighbors](https://scikit-learn.org/stable/modules/neighbors.html) (majority vote), [Logistic regression](https://scikit-learn.org/stable/modules/linear_model.html#logistic-regression) and [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html) (multinomial case; `C` is inverse regularisation strength), [`StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html), [`confusion_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html) (rows are true groups, columns predicted).
2. N. Dalal and B. Triggs, "Histograms of Oriented Gradients for Human Detection", CVPR 2005, [doi:10.1109/CVPR.2005.177](https://doi.org/10.1109/CVPR.2005.177); OpenCV [`cv::HOGDescriptor`](https://docs.opencv.org/4.x/d5/d33/structcv_1_1HOGDescriptor.html) (source: [objdetect.hpp](https://github.com/opencv/opencv/blob/4.x/modules/objdetect/include/opencv2/objdetect.hpp)).
3. Y. LeCun, L. Bottou, Y. Bengio and P. Haffner, "Gradient-Based Learning Applied to Document Recognition", *Proceedings of the IEEE* 86(11), 1998, [doi:10.1109/5.726791](https://doi.org/10.1109/5.726791).
4. A. Krizhevsky, I. Sutskever and G. E. Hinton, ["ImageNet Classification with Deep Convolutional Neural Networks"](https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html), NeurIPS 2012 (ILSVRC-2012 top-5 error 15.3% against 26.2%).
5. J. Yosinski, J. Clune, Y. Bengio and H. Lipson, "How transferable are features in deep neural networks?", NeurIPS 2014, [arXiv:1411.1792](https://arxiv.org/abs/1411.1792).
6. PyTorch: torchvision [Models and pre-trained weights](https://docs.pytorch.org/vision/stable/models.html) (ResNet-18 and ShuffleNet V2 accuracy, parameters and GFLOPS; preprocessing warning) and the [Transfer Learning tutorial](https://docs.pytorch.org/tutorials/beginner/transfer_learning_tutorial.html) (ImageNet's 1.2 million images in 1,000 categories; fine-tuning versus fixed feature extractor). ResNet: K. He et al., "Deep Residual Learning for Image Recognition", CVPR 2016, [arXiv:1512.03385](https://arxiv.org/abs/1512.03385).
7. S. Ren et al., "Faster R-CNN", [arXiv:1506.01497](https://arxiv.org/abs/1506.01497); J. Redmon et al., "You Only Look Once", [arXiv:1506.02640](https://arxiv.org/abs/1506.02640); T.-Y. Lin et al., "Microsoft COCO: Common Objects in Context", [arXiv:1405.0312](https://arxiv.org/abs/1405.0312).
8. D. Hendrycks and K. Gimpel, "A Baseline for Detecting Misclassified and Out-of-Distribution Examples in Neural Networks", ICLR 2017, [arXiv:1610.02136](https://arxiv.org/abs/1610.02136).
