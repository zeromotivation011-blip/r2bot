---
updated: 2026-12-03
reviewed: 2026-12-03
---

## The idea in one sentence

A robot that picks things up runs one loop: **see** (where is it, and what is it?), **decide** (is it the right thing, can I reach it, is it still?), **grab**, then **check** that it really is holding it; the arm moves only when every question has a clear "yes", and when an answer is "no" or "not sure" the arm stays still and the robot looks again, or stops and asks.

## The plan

Lessons 2 to 8 built the parts one at a time: find the orange cup (lessons 2 to 5), turn its pixel into a spot on the table (lesson 6), follow it if it moves (lesson 7), and say what it is, or that it is not sure (lesson 8). [Ari lesson 8](/courses/robot-arms-build-ari/08-pick-and-place) built the arm's side: a state machine that picks up a cup from a fixed mark, and asks *you* whether the grip worked, because nothing on Ari can feel a cup. This lesson joins them:

1. Write the loop down as five questions, and decide what happens on every "no".
2. Give Ari **eyes for the grip check**: did the cup leave the table?
3. Test that check in 200 different lights, against the simplest alternative.
4. Put every part into code, with the error rates the earlier lessons measured.
5. Write the **blind** loop: see orange, grab, say done.
6. Write the **careful** loop: the five questions in front of the arm, the check after it.
7. Run both on the same 2,000 simulated jobs, and read where each one goes wrong.
8. See why a retry must **look again**, not reuse the old position.
9. **Test each part alone, then together**, with fake parts that fail on purpose.

Every number below comes from running the code shown, top to bottom as one script, with OpenCV 4.10 and with OpenCV 5.0 (identical output).

## The set-up

There is no robot or camera here, so the code simulates both, in two different ways, and it is worth being clear about which is which.

- **The grip check (Steps 2 and 3) is real image processing on drawn pictures.** The pictures are drawn as if from straight above, to keep the drawing short. The check compares pixels with pixels and never turns them into centimetres, so it works the same through lesson 6's tilted camera.
- **The loop (Steps 4 to 8) is simulated at the level of answers, not pixels.** Instead of drawing every frame, each part returns what the earlier lessons measured it would: the map is off by about 1.2 mm (lesson 6); a bumped camera is off by about 10 mm and moves the check mark 10.6 pixels (lesson 6); at a 0.9 threshold the recogniser answers for 74% of photos and is right 98.7% of the time when it does, and calls 83 of 100 toy cars "cup" (lesson 8). Other numbers are **assumptions for the example**, marked as such in the code: how often the table holds a bottle or a toy car, how often someone slides the cup, how often a grip slips.

So the simulation can show how the parts **combine**, which is this lesson's subject. It cannot tell you how often *your* robot will miss; only the touch test at the end can.

## Step 1: one loop, five questions

Picking up a cup, said slowly, is five questions. Each one gets an answer before the arm moves, and each "no" has a place to go, decided now, at a desk, with nothing moving:

| Question | Part that answers | If "no" or "not sure" |
|---|---|---|
| 0. Is the camera where I calibrated it? | check mark (lesson 6) | stop: calibrate again |
| 1. Is something there, and is it a cup? | colour rule + recogniser (lessons 2, 8) | nothing: say so. Not a cup: leave it. Not sure: look again, up to 5 times, then ask |
| 2. Is it standing still? | two looks 0.5 s apart (lesson 7) | wait and look again, up to 6 s, then ask |
| 3. Can Ari reach it, where it now stands? | reach check (lesson 6) | stop and ask: the arm does not move |
| 4. Grab: does Ari hold it? | the camera grip check (this lesson) | look again and retry, at most 3 tries in all, then ask |

Two rules are hiding in the table. **The arm moves only after questions 0 to 3 all say yes**, which is the quiz's point: if the cup is not found, the arm does not move, and the robot looks again. And **every question is asked of the newest picture**: the reach check comes *after* the stillness check, because a cup that was slid 6 cm while the robot waited may no longer be where it was when it was recognised.

This is a state machine, the same idea as Ari lesson 8's state table, with the questions as events. Robots also use **behaviour trees** for this, which organise the same checks and fallbacks as a tree that is easier to extend as jobs grow [5]; see [behavior trees](/atlas/concept/behavior-trees) and [finite-state machine](/atlas/concept/finite-state-machine).

## Step 2: did it really pick it up?

Ari lesson 8 had a hole: `CHECK_GRIP` asked a person, because the FS90 servo cannot report whether its fingers stopped on a cup or closed on air. A camera can fill that hole, with one condition taken from robotic-grasping research: **look after the arm has moved out of the camera's view**, so it does not hide the spot [2].

There are two obvious ways to check, and the code tries both:

- **Subtraction:** take a picture before the grab and one after; if the pixels where the cup stood have changed, something was taken.
- **Colour:** look for orange in the after-picture, using lesson 2's rule; if there is none, the cup is gone.

The table holds an orange ball that is always there, to make the second check earn its keep.

```python
import math
import numpy as np
import cv2 as cv

W, H = 320, 240
SPOT = (160, 130)                    # where the cup stood, in pixels
CUP_R = 22                           # the cup's radius in the picture, pixels

def photo(rng, cup_at=None, light=1.0, shadow=False):
    """A simplified picture of the table seen from above: grey bench, a blue box, maybe the orange cup."""
    img = np.full((H, W, 3), (178, 176, 170), np.float32)                 # light grey bench (BGR)
    cv.rectangle(img, (250, 30), (300, 80), (160, 90, 40), -1)            # a blue box that stays put
    cv.rectangle(img, (20, 200), (40, 220), (60, 150, 60), -1)            # the green check mark
    cv.circle(img, (70, 60), 14, (40, 120, 240), -1)                      # an orange ball that lives here
    if cup_at is not None:
        cv.circle(img, cup_at, CUP_R, (30, 110, 235), -1)                 # orange cup, seen from above
        cv.circle(img, cup_at, CUP_R - 5, (20, 80, 190), -1)              # the darker inside
    if shadow:                                                            # someone leans over the table
        img[:, :200] *= 0.55
    img = img * light + rng.normal(0, 4, img.shape)
    return np.clip(img, 0, 255).astype(np.uint8)

def orange(img):
    """Lesson 2's orange rule: orange hue, strong colour, not too dark."""
    return cv.inRange(cv.cvtColor(img, cv.COLOR_BGR2HSV), (8, 200, 60), (22, 255, 255))

ROI = np.zeros((H, W), np.uint8)
cv.circle(ROI, SPOT, 40, 255, -1)    # the pick spot, with room for a small nudge

def by_subtraction(before, after, thresh=12.0):
    """The simplest test: did the picture change where the cup was?"""
    diff = cv.absdiff(cv.cvtColor(before, cv.COLOR_BGR2GRAY), cv.cvtColor(after, cv.COLOR_BGR2GRAY))
    return "picked up" if cv.mean(diff, mask=ROI)[0] > thresh else "missed"

def blobs(img, min_px=200):
    """Centres of cup-sized orange patches."""
    n, _, stats, cents = cv.connectedComponentsWithStats(orange(img))
    return [tuple(np.round(cents[i]).astype(int)) for i in range(1, n) if stats[i, cv.CC_STAT_AREA] >= min_px]

def by_colour(after, before=None):
    """Is there orange left on the table that was not there, or not only there, before the pick?"""
    old = [b for b in blobs(before) if not ROI[b[1], b[0]]] if before is not None else []
    new = [b for b in blobs(after) if all(math.dist(b, o) > 10 for o in old)]
    if not new:
        return "picked up"
    x, y = new[0]
    return "missed, cup still at the spot" if ROI[y, x] else f"missed, cup knocked to ({x}, {y})"

rng = np.random.default_rng(3)
before = photo(rng, cup_at=SPOT)
cases = {
    "picked up":                    dict(),
    "missed, cup not moved":        dict(cup_at=SPOT),
    "missed, cup knocked 6 cm":     dict(cup_at=(SPOT[0] + 60, SPOT[1] - 10)),
    "picked up, room got darker":   dict(light=0.7),
    "missed, a shadow fell":        dict(cup_at=SPOT, shadow=True),
}
print(f"{'what happened':27s} {'subtraction':10s}  {'colour alone':24s}  colour, compared with before")
for name, kw in cases.items():
    after = photo(rng, **kw)
    print(f"{name:27s} {by_subtraction(before, after):10s}  {by_colour(after):24s}  {by_colour(after, before)}")
```

```text
what happened               subtraction  colour alone              colour, compared with before
picked up                   picked up   missed, cup knocked to (70, 60)  picked up
missed, cup not moved       missed      missed, cup knocked to (70, 60)  missed, cup still at the spot
missed, cup knocked 6 cm    picked up   missed, cup knocked to (70, 60)  missed, cup knocked to (220, 120)
picked up, room got darker  picked up   missed, cup knocked to (70, 60)  picked up
missed, a shadow fell       picked up   missed, cup knocked to (70, 60)  missed, cup still at the spot
```

Read the three columns:

- **Subtraction** answers "did anything change at the spot?", which is not the question. A cup knocked 6 cm sideways leaves the spot, so it reads as "picked up". So does a shadow: a person leaning over the table changes the pixels while the cup sits there. Both are **silent failures**: the robot would carry on with empty fingers.
- **Colour alone** is fooled by the ball. It sees orange, so it always says "missed", and it reports the cup "knocked to (70, 60)", where the ball has always been. It never once says "picked up".
- **Colour, compared with before** first lists the orange patches that were already on the table away from the spot (the ball), and ignores them. Then it gets all five right, *and* says where a knocked cup went, which the retry needs (Step 8).

The fix that made colour work is the same idea that makes subtraction work in research systems: **compare two pictures that differ only in the thing you are asking about.** Levine and colleagues' grasping robots compared pictures before and after a drop test [1]. Google's QT-Opt grasping robots took one picture after the grasp attempt, with the arm moved out of the camera's view, and a second after trying to drop whatever was held: "If no object was grasped, these two images would be identical" [2]. A knocked object appears in both and cancels out. Even so, the authors report that "in practice the labeling is not perfect": of 28 grasps their best model failed in an evaluation, 3 were real successes labelled wrongly, and small objects could go unnoticed [2]. Dropping is fine for a bin of toys; not for a cup of tea, which is why Ari uses colour.

## Step 3: the same check, 200 times

One picture of each case proves little. Repeat each case 200 times, each time in a different light (80% to 120% brightness), with the light allowed to drift by up to 3% between the before and after pictures, as it can in the few seconds a grab takes:

```python
HELD = {"picked up": True, "missed, cup not moved": False, "missed, cup knocked 6 cm": False,
        "picked up, room got darker": True, "missed, a shadow fell": False}
right = {name: [0, 0, 0] for name in cases}
rng = np.random.default_rng(4)
for _ in range(200):
    light = rng.uniform(0.8, 1.2)                        # each trial in a different light...
    b = photo(rng, cup_at=SPOT, light=light)
    for name, kw in cases.items():
        kw = dict(kw)
        kw["light"] = light * kw.get("light", rng.uniform(0.97, 1.03))   # ...which barely changes in 3 s
        a = photo(rng, **kw)
        right[name][0] += (by_subtraction(b, a) == "picked up") == HELD[name]
        right[name][1] += (by_colour(a) == "picked up") == HELD[name]
        right[name][2] += (by_colour(a, b) == "picked up") == HELD[name]
print(f"{'right, out of 200':27s} subtraction  colour alone  colour vs before")
for name, (s_ok, c_ok, cb_ok) in right.items():
    print(f"{name:27s} {s_ok:11d}  {c_ok:12d}  {cb_ok:16d}")
```

```text
right, out of 200           subtraction  colour alone  colour vs before
picked up                           200             0               200
missed, cup not moved               200           200               200
missed, cup knocked 6 cm              0           200               200
picked up, room got darker          200             0               200
missed, a shadow fell                 0           200               200
```

Subtraction is perfectly wrong in two cases and colour alone in two others; colour compared with before is right in all 1,000. Don't read "1,000 out of 1,000" as "perfect on a robot": these are drawn pictures, with one cup colour, no reflections and no orange crumbs. They show that the *logic* is right. On a real table, test the check on real photos of each case before you trust it; Step 9 shows how. Lesson 4's light tricks and lesson 5's size and shape checks are the next defences.

## Step 4: the parts, in code

Now the loop. Each part below is a function that answers one question, using the measured numbers from earlier lessons and a few marked assumptions. Positions are in Ari's table frame (lesson 6): X forward from the base axis, Y to the left, in centimetres.

```python
L1, L2, SHOULDER_H, GRIP_H = 10.0, 12.0, 12.0, 4.0     # Ari, from lesson 6

def reachable(X, Y):
    """Lesson 6's check: elbow, arm length and base limits."""
    d = math.hypot(math.hypot(X, Y), GRIP_H - SHOULDER_H)
    return 15.6 <= d <= L1 + L2 and abs(math.degrees(math.atan2(Y, X))) <= 80

def polar(r, deg):
    return np.array([r * math.cos(math.radians(deg)), r * math.sin(math.radians(deg))])

def new_scene(rng):
    """One job on a busy table. These rates are made up for the example, not measured."""
    r = rng.random()
    kind = "none" if r < 0.10 else "bottle" if r < 0.20 else "toy car" if r < 0.30 else "cup"
    return {
        "kind": kind,
        "pos": polar(rng.uniform(13.5, 21), rng.uniform(-85, 85)),       # cm, Ari's table frame
        "slide": rng.uniform(0.5, 3.0) if rng.random() < 0.15 else 0.0,  # someone slides it for this many s
        "dir": rng.normal(0, 1, 2), "bumped": rng.random() < 0.05,
        "bump": rng.normal(0, 1, 2), "held": False, "t": 0.0,
    }

def where_now(s):
    """The object's true position at time s['t']: it slides at 3 cm/s while someone pushes it."""
    u = s["dir"] / np.linalg.norm(s["dir"])
    return s["pos"] + u * 3.0 * min(s["t"], s["slide"])

# What the camera and recogniser report, using the earlier lessons' measured numbers.
NAMES_SEEN = {   # lesson 8 at threshold 0.9: P(answer), and what it says when it answers
    "cup":     (0.74, {"cup": 0.987, "bottle": 0.013}),
    "bottle":  (0.74, {"bottle": 0.987, "cup": 0.013}),
    "toy car": (0.84, {"cup": 83 / 84, "bottle": 1 / 84}),
}

def look(s, rng):
    """One photo: (where, what) in table cm, or (None, None) if nothing orange is there."""
    s["t"] += 0.1                                          # a look takes 0.1 s here
    if s["kind"] == "none" or s["held"]:
        return None, None
    p = where_now(s) + rng.normal(0, 0.12, 2)              # ~1.2 mm map error (lesson 6)
    if s["bumped"]:                                        # a knocked camera: ~10 mm off (lesson 6)
        p = p + s["bump"] / np.linalg.norm(s["bump"]) * 1.0
    answer_rate, says = NAMES_SEEN[s["kind"]]
    what = rng.choice(list(says), p=list(says.values())) if rng.random() < answer_rate else "not sure"
    return p, what

def check_mark_moved_px(s):
    return 10.6 if s["bumped"] else 0.5                    # lesson 6's bumped camera moved it 10.6 px

def grab(s, target, rng):
    """Ari goes to target, closes and lifts. Fingers open 8 cm round a 6 cm cup: 1 cm to spare."""
    s["t"] += 2.7                                          # above, open, lower, close, lift (Ari lesson 8)
    if not reachable(*target):
        return "arm sent out of reach"
    miss = np.linalg.norm(where_now(s) - target)
    if miss <= 1.0 and rng.random() < 0.9:                # 1 in 10 slips anyway (assumed)
        s["held"] = True
    elif miss <= 3.0 and rng.random() < 0.5:              # half the misses push it (assumed)
        s["pos"] = s["pos"] + rng.normal(0, 1.5, 2)
    return "done"

def grip_check(s):
    """The camera check from above: after the lift, with the arm out of the way."""
    s["t"] += 1.0
    return "picked up" if s["held"] else "missed"
```

Three choices to notice:

- **The grip tolerance comes from Ari's hardware.** The fingers open 8 cm round a 6 cm cup (Ari lesson 8), so the hand can be up to 1 cm off and still close around it. Further off, a finger lands on the cup instead, and may push it.
- **The timings come from Ari lesson 8's printed run**: about 2.7 s from home to a lifted cup, and 4.6 s to carry, place and go home. A look is taken as 0.1 s, an assumption: a 30-frames-a-second camera plus some processing.
- **`grip_check` is assumed perfect here.** Step 3 suggests the logic is sound, but on drawn pictures only. On your robot it will not be perfect, and the scoring would then have to count its mistakes too.

## Step 5: the blind loop

The shortest program that "works": find orange, send the arm there, say done.

```python
def blind(s, rng):
    """See orange, grab it, say done. No questions."""
    p, _ = look(s, rng)
    if p is None:
        return "said: nothing there"
    if grab(s, p, rng) == "arm sent out of reach":
        return "arm sent out of reach"                     # the simulator's record; a real robot says nothing"
    s["t"] += 4.6                                          # carry, place, retreat, home
    return "said: done"
```

In a demo, with one cup placed in the middle of the reach and nobody touching anything, this program works almost every time. That is exactly the danger of demos; Step 7 runs it on a busier table.

## Step 6: the careful loop

The same parts, with Step 1's five questions in front of the arm and the check after it:

```python
def careful(s, rng, look_again=True, tries=3, log=None):
    """See, decide, grab, check. The arm moves only when every gate says yes."""
    log = log if log is not None else []
    if check_mark_moved_px(s) > 3:
        return "stopped: camera moved, calibrate"
    target = None
    for attempt in range(tries):
        if target is None or look_again:
            # 1. find and recognise: up to 5 looks, 0.3 s apart, for a confident answer
            for _ in range(5):
                p, what = look(s, rng)
                if p is None:
                    return "said: nothing there" if attempt == 0 else "stopped: cup lost, ask"
                if what != "not sure":
                    break
                s["t"] += 0.3
            if what == "not sure":
                return "stopped: not sure what it is, ask"
            if what != "cup":
                return f"said: that is a {what}, left it"
            # 2. still? two looks 0.5 s apart must agree within 5 mm; wait up to 6 s
            waited = 0.0
            while True:
                s["t"] += 0.5
                q, _ = look(s, rng)
                if q is not None and np.linalg.norm(q - p) <= 0.5:
                    break
                if q is None or waited >= 6.0:
                    return "stopped: it keeps moving, ask"
                p, waited = q, waited + 0.6
            # 3. reachable, where it now stands?
            if not reachable(*q):
                return "stopped: out of reach, ask"
            target = q
        # 4. act, only now
        log.append(("grab", s["t"]))
        grab(s, target, rng)
        # 5. check
        if grip_check(s) == "picked up":
            s["t"] += 4.6                                  # carry, place, retreat, home (Ari lesson 8)
            return "said: done"
    return "stopped: missed 3 times, ask"
```

Every way out of this function is a sentence a person can act on, and there are only three kinds: **"said: done"**, which can only come after the grip check said "picked up"; another **"said: ..."**, when the robot is sure there is nothing for it to do; and **"stopped: ..., ask"**, when it knows it cannot finish, and says why. There is no way out that means "I don't know what happened".

Two details carry weight. Looking again after a "not sure" waits 0.3 s between looks, because the same picture twice gives the same answer; and every limit (5 looks, 6 s of waiting, 3 tries) is a number written down in advance, like Ari lesson 8's timeouts, so the loop can never spin forever.

## Step 7: 2,000 jobs

Now run both loops, and a third version of the careful one that retries at the **old** position instead of looking again, on the same 2,000 simulated tables. The scoring compares what the robot *said* with what really happened:

```python
def outcome(s, said):
    if said == "arm sent out of reach":
        return "arm sent out of reach"
    if said == "said: done":
        if not s["held"]:
            return "said done, holds nothing"
        return "done: cup" if s["kind"] == "cup" else f"done, but it was a {s['kind']}"
    if said.startswith("said:"):
        if s["kind"] == "cup":
            return "left a cup it should have taken"
        return "rightly did nothing"
    return "stopped and asked"

def run(controller, n=2000, **kw):
    scenes, act = np.random.default_rng(11), np.random.default_rng(12)   # the same 2,000 tables for each
    tally, why, t_done = {}, {}, []
    for _ in range(n):
        s = new_scene(scenes)
        said = controller(s, act, **kw)
        k = outcome(s, said)
        tally[k] = tally.get(k, 0) + 1
        if k == "stopped and asked":
            why[said] = why.get(said, 0) + 1
        if k == "done: cup":
            t_done.append(s["t"])
    return tally, why, float(np.mean(t_done))

ROWS = ["done: cup", "rightly did nothing", "stopped and asked", "said done, holds nothing",
        "done, but it was a bottle", "done, but it was a toy car", "arm sent out of reach",
        "left a cup it should have taken"]
results = {"blind": run(blind), "careful, old spot": run(careful, look_again=False),
           "careful": run(careful)}
print(f"{'out of 2,000 jobs':32s}" + "".join(f"{k:>18s}" for k in results))
for row in ROWS:
    print(f"{row:32s}" + "".join(f"{r[0].get(row, 0):18d}" for r in results.values()))
print(f"{'seconds per delivered cup':32s}" + "".join(f"{r[2]:18.1f}" for r in results.values()))
for name in ("careful, old spot", "careful"):
    print(f"why '{name}' stopped:", dict(sorted(results[name][1].items(), key=lambda kv: -kv[1])))
```

```text
out of 2,000 jobs                            blind careful, old spot           careful
done: cup                                      914              1014              1048
rightly did nothing                            206               377               376
stopped and asked                                0               444               402
said done, holds nothing                       393                 0                 0
done, but it was a bottle                      136                 3                 1
done, but it was a toy car                     136               142               151
arm sent out of reach                          215                 0                 0
left a cup it should have taken                  0                20                22
seconds per delivered cup                      7.4               9.5               9.7
why 'careful, old spot' stopped: {'stopped: out of reach, ask': 286, 'stopped: camera moved, calibrate': 109, 'stopped: missed 3 times, ask': 47, 'stopped: not sure what it is, ask': 2}
why 'careful' stopped: {'stopped: out of reach, ask': 286, 'stopped: camera moved, calibrate': 109, 'stopped: not sure what it is, ask': 5, 'stopped: missed 3 times, ask': 2}
```

The blind loop delivered 914 cups. It also **said "done" 393 times while holding nothing**, carried off 272 bottles and toy cars, and drove the arm at **215 spots it could not reach**. On Ari that last line is a servo pushing against its limit, or a gripper swinging behind the robot. None of those 880 failures produced a message: by its own report, the blind loop never failed once.

The careful loop delivered **more** cups, 1,048: partly because its check let it try again after a slipped grip, and partly because it waited for moving cups to stop and grabbed at the newest position. It never said done with empty fingers and never sent the arm somewhere impossible. When it could not finish, it stopped and said why, 402 times: 286 things it took for cups that were out of reach (some had been slid or pushed there while it waited, which is why the reach check uses the newest position), 109 jobs where the camera had been bumped, and a handful of misses and unsure answers. It was slower, 9.7 s per delivered cup against 7.4 s, because looking twice and checking cost time. That is the trade: **a few seconds per job buy an honest answer every time.**

### Why the toy cars still get through

One line even went up: the careful loop carried off **151 toy cars**, against 136, because its retries help toy cars too. Lesson 8 measured why. The recogniser was trained on four kinds of object, and a toy car looks more like a mug than a bottle, apple or bowl, so it is called "cup" with at least 90% confidence 83 times in 100. None of the five questions can catch that: the toy car is there, still, reachable, and really picked up. **Checks catch only what they look for.** The fixes are lesson 8's: teach an "other" class from things the robot will meet, and add a check the toy car fails, such as its height (lesson 6's height correction needs each object's height anyway). Then measure again.

The 22 cups left behind are the other side of the same coin: the recogniser said "bottle" for a real cup, 1.3% of its answers. A careful loop does not make the parts better; it stops their mistakes turning into actions nobody notices.

## Step 8: look again, not at the old spot

The middle column is the careful loop with one change: after a missed grip, it retries at the **old** target instead of looking again. It stopped 47 times with "missed 3 times", against 2 for the loop that looks again. A missed grip often pushes the cup: in this simulation half of the near misses move it by a centimetre or two (an assumption), and Step 2's check could even say where it went. Retrying at the old position then misses again, and again. This is why the quiz says "not move the arm and look again": **every new attempt starts from a new picture.** Ari lesson 8's retry asked a person to put the cup back on its mark; the camera makes that person unnecessary.

Looking again works best **when something has changed**. If the light makes the cup hard to recognise, five looks from the same spot give five similar answers (the simulation treats every look as a fresh draw, which is optimistic). Robots improve their odds by changing the view: waiting for a hand to move away, turning the camera, or moving the arm aside. Choosing how to look in order to see better is called **active perception** [4].

## Step 9: test each part, then together

The quiz's last question is how to build this without chaos: **test each part first, then together.** Each part above was tested in its own lesson. Now test the joins, with **fake parts** that fail on purpose, and check that the loop does the right thing and moves the arm only when it should:

```python
assert reachable(14.0, 12.0) and not reachable(8.0, 3.0) and not reachable(-5.0, 15.0)   # lesson 6's spots

def fake_scene(**changes):
    s = new_scene(np.random.default_rng(0))
    s.update(kind="cup", pos=polar(17, 0), slide=0.0, bumped=False)   # an easy cup, straight ahead
    s.update(changes)
    return s

def check(name, expect, **changes):
    log = []
    said = careful(fake_scene(**changes), np.random.default_rng(1), log=log)
    print(f"{name:26s} {said:34s} arm moved {len(log)}x  {'OK' if said == expect else 'FAIL'}")

check("easy cup", "said: done")
check("nothing there", "said: nothing there", kind="none")
check("a bottle", "said: that is a bottle, left it", kind="bottle")
check("cup behind Ari", "stopped: out of reach, ask", pos=polar(17, 150))
check("cup keeps moving", "stopped: it keeps moving, ask", slide=100.0)
check("camera bumped", "stopped: camera moved, calibrate", bumped=True)

saved = NAMES_SEEN["cup"]
NAMES_SEEN["cup"] = (0.0, saved[1])                 # a recogniser that is never sure
check("recogniser never sure", "stopped: not sure what it is, ask")
NAMES_SEEN["cup"] = saved

real_grab = grab
grab = lambda s, target, rng: "done"                # fingers that never hold anything
check("fingers never hold", "stopped: missed 3 times, ask")
grab = real_grab
```

```text
easy cup                   said: done                         arm moved 1x  OK
nothing there              said: nothing there                arm moved 0x  OK
a bottle                   said: that is a bottle, left it    arm moved 0x  OK
cup behind Ari             stopped: out of reach, ask         arm moved 0x  OK
cup keeps moving           stopped: it keeps moving, ask      arm moved 0x  OK
camera bumped              stopped: camera moved, calibrate   arm moved 0x  OK
recogniser never sure      stopped: not sure what it is, ask  arm moved 0x  OK
fingers never hold         stopped: missed 3 times, ask       arm moved 3x  OK
```

The column that matters is **"arm moved"**: zero in every case where the robot had no business moving, and exactly three tries when the fingers never hold. Each line takes milliseconds, so run the whole list after every change to the code. This is how professional robot software is built: each part tested alone, then the joins tested with stand-ins, then the whole robot in simulation, and only then the real arm. Running the whole control program against simulated parts like this is called **software-in-the-loop** testing; running it on the real controller board, wired to a simulated robot, is [hardware-in-the-loop](/atlas/concept/hardware-in-the-loop) testing.

On the real robot, the order is the same, one part at a time:

1. **Camera alone.** Point it at the table and print what it finds: position, name, "not sure". Move the cup by hand and watch the numbers.
2. **Grip check alone.** Take before and after photos of each Step 2 case *by hand* (lift the cup yourself, knock it, lean over the table) and check every verdict.
3. **Arm alone.** Ari lesson 8's pick-and-place from a fixed mark, with you answering `CHECK_GRIP`.
4. **Camera and arm, arm empty.** A gentler version of lesson 6's touch test: send the open gripper to hover 2 cm above wherever the camera says the cup is, and measure the miss with a ruler.
5. **Everything.** Only now let the loop close the fingers, with your hand on the servo pack's power switch and the robot's log printing every question and answer.

## On a real robot

- **The arm hides the cup.** A camera on a stand cannot see under the hand, which is why the loop looks *before* the arm moves and checks only *after* it has lifted away, as QT-Opt did [2]. A camera on the gripper can watch the cup all the way in; see [visual servoing](/atlas/concept/visual-servoing).
- **Closing the loop during the reach.** This lesson's loop looks, then moves blind for 2.7 s. Research robots keep looking: Levine and colleagues' grasping robot chose a new motor command from the newest picture as soon as each calculation finished, at "around 2 to 5 Hz" [1], and QT-Opt "continuously updates its grasp strategy based on the most recent observations", reaching 96% grasp success on objects it had never seen [2]. Lesson 7's tracker is the small version of that idea.
- **Even research robots check the grip twice.** Levine's team first counted a grasp as successful if the gripper had not closed fully (its position reading above 1 cm), found this "often missed thin objects", and added a drop test that compared images [1]. One sensor's "yes" is weaker than two that agree.
- **Log every answer.** A line per question (time, question, answer) turns "it sometimes fails" into "it fails when the camera was bumped", which is the only kind of failure you can fix.
- **Safety stays outside the loop.** The careful loop decides when the arm *should* move; it is not what stops it when something goes wrong. The stop button from Ari lesson 8 must work in every state, whatever the camera thinks, and because that button is only code, the servo pack's power switch, the real stop, must stay within reach. See [emergency stop](/atlas/concept/emergency-stop).

## When it goes wrong

- **It says "done" but the cup is still there.** The grip check is fooled: a shadow, a second orange object, or the arm still in view. Repeat Step 3 with photos of the failure.
- **It keeps saying "out of reach" for cups that look reachable.** The camera map is off (check the check mark) or the reach limits are too strict; test `reachable` alone with a ruler.
- **It waits for ever for the cup to stop.** The stillness limit (5 mm) is smaller than your camera's jitter: lesson 7 showed blob centres wobble. Measure the wobble on a cup that is really still, and set the limit above it.
- **It retries at the same wrong spot.** The retry reuses the old target (Step 8). Look again.
- **It picks up the wrong thing.** The recogniser is confident about something outside its list (Step 7). Add an "other" class or a size or height check.

## Going further

- **Behaviour trees.** Rewrite `careful` as a tree with "sequence" and "fallback" nodes: a sequence runs its children in order until one fails; a fallback tries alternatives until one succeeds [5]. Adding a new check becomes adding a node. ROS 2's navigation stack, Nav2, is built this way: its navigator "is a Behavior Tree-based implementation of navigation" [6].
- **Count the cost of a mistake.** Not every failure costs the same: a toy car carried off is a nuisance, a dropped cup of tea is not. Give each outcome a cost, and choose the recogniser's threshold (lesson 8) to make the total smallest rather than the error count.
- **Learn the whole loop.** QT-Opt learned which grasp to try, when to close and when to stop, from over 580,000 real grasp attempts, plus about 28,000 more to fine-tune its best version [2]; see [visual grasp detection](/atlas/concept/visual-grasp-detection) and [grasp planning](/atlas/concept/grasp-planning).

## Try it

- **Run the script** with `tries=1`. How many cups does the careful loop deliver now, and where do the others go?
- **Make the table calmer:** set the slide chance to 0 in `new_scene`. Which "stopped" reason shrinks?
- **Add a height check:** give each kind a height (cup 9 cm, toy car 4 cm), let `look` report it with 0.5 cm of noise, and refuse anything under 6 cm. How many toy cars get through now?
- **Break the grip check on purpose:** make `grip_check` say "picked up" one time in ten when the hand is empty. What happens to the "said done, holds nothing" line?
- **Watch it.** The Quick Lessons [Computer Vision: How Robots Recognise What They See](/shorts/computer-vision) and [Feedback Control](/shorts/feedback-control).
- **Read more in the Atlas:** [sense-think-act loop](/atlas/concept/sense-think-act-loop), [pick and place](/atlas/concept/pick-and-place), [open-loop control](/atlas/concept/open-loop-control), [feedback loop](/atlas/concept/feedback-loop) and [gripper](/atlas/concept/gripper).

## What's next

The loop works on a quiet table, with you and a power switch within reach. In [The Big Fair](/courses/robot-vision/10-the-big-fair) the robot goes out among people: bright lights and glare, a crowd that moves things, and no second chance. That needs a checklist, a rehearsal in the same light, and a safe stop that works whatever happens.

## Sources

1. S. Levine, P. Pastor, A. Krizhevsky, J. Ibarz and D. Quillen, ["Learning Hand-Eye Coordination for Robotic Grasping with Deep Learning and Large-Scale Data Collection"](https://arxiv.org/abs/1603.02199), arXiv:1603.02199 (2016), later in *The International Journal of Robotics Research*: §4.2 (new commands issued as soon as each optimisation completes; "the controller runs at around 2 to 5 Hz"), §5.2 (grasp success from the gripper's position reading above 1 cm, which "often missed thin objects", plus a drop test comparing images).
2. D. Kalashnikov et al., ["QT-Opt: Scalable Deep Reinforcement Learning for Vision-Based Robotic Manipulation"](https://arxiv.org/abs/1806.10293), CoRL 2018, arXiv:1806.10293: abstract ("continuously updates its grasp strategy based on the most recent observations"; 96% grasp success on unseen objects; over 580,000 real-world grasp attempts), §6 (about 28,000 further on-policy grasps for the 96% model), §3 (a grasp is successful if the robot holds an object above a certain height at the end), Appendix D (success by image subtraction, first image with "the arm moved out of camera view", second after trying to drop the object; "in practice the labeling is not perfect"; 3 of 28 failed grasps were real successes; small objects can be missed).
3. OpenCV reference: [core array operations](https://docs.opencv.org/4.x/d2/de8/group__core__array.html) (`absdiff`, `inRange`, `mean` with a mask) and [structural analysis](https://docs.opencv.org/4.x/d3/dc0/group__imgproc__shape.html) (`connectedComponentsWithStats`, the `CC_STAT_AREA` statistic).
4. R. Bajcsy, "Active Perception", *Proceedings of the IEEE* 76(8), 966–1005, 1988, [doi:10.1109/5.5968](https://doi.org/10.1109/5.5968).
5. M. Colledanchise and P. Ögren, *Behavior Trees in Robotics and AI: An Introduction*, CRC Press, 2018, [arXiv:1709.00084](https://arxiv.org/abs/1709.00084) (sequence and fallback nodes; behaviour trees compared with finite-state machines).
6. ROS 2 Navigation (Nav2), [`nav2_bt_navigator` README](https://github.com/ros-navigation/navigation2/blob/main/nav2_bt_navigator/README.md) ("a Behavior Tree-based implementation of navigation").
