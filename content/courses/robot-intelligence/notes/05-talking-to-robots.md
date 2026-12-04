---
updated: 2026-12-04
reviewed: 2026-12-04
---

## The idea in one sentence

**Talking to robots** means turning what a person says into something the robot can safely do: the robot turns sound into words, works out from the words which action is meant and where, links those words to real places on its map, checks that it can and should do it, asks when it is unsure or when a mistake would be costly, then acts and says what happened.

## The plan

So far in this course the robot has learnt to map a room, find itself, plan a route and get round surprises. Until now, though, the goal always came from the programmer. In this lesson a person gives the goal by speaking. Speech is the most natural way for people to give instructions, and it is also full of noise, half-sentences and words that sound alike, so this note is mostly about the ways it goes wrong and what a robot does about them.

We build the chain one link at a time and test each link:

1. **Sound to words**, and how to measure the mistakes a speech recogniser makes.
2. **Words to meaning**: which action, and which place.
3. **Words to the map**: which spot "the table" is, and what to do when there are two tables or no kitchen.
4. **How sure is it?** Acting on everything, versus asking when unsure, in a quiet room and a noisy one.
5. **Confirm what is risky, never question "stop"**, and why a spoken stop is still not an emergency stop.
6. **From meaning to action**: the message that actually sends a ROS 2 robot on its way.
7. **Reporting back**: what the robot says while it moves and when it finishes or fails.
8. **Large language models**: what they add, and the check that has to sit between them and the motors.

Then the note shows how this maps onto ROS 2 and Nav2, the navigation software from lessons 2 to 4.

Every number below comes from running the code shown, top to bottom as one script. It needs only Python 3 and its standard library. Where the code uses random numbers it starts from a fixed seed, so you get the same numbers.

## The set-up

The robot and the room are the ones from the earlier lessons: a round robot, 44 cm across, in the 4 m × 3 m room, driving with Nav2. In lesson 1 it built a map of the room. Now somebody has saved a few **named places** on that map: spots where the robot can park, each with a position (x, y in metres) and the direction to face. There are two tables, so their names have to say which is which. The door in the top wall, where the person came in during lesson 4, is a place too, and it is marked **risky**: beyond it is the corridor, where people walk and the robot has no map.

```python
import math
import random

# Named places on the room's map (lesson 1): x, y in metres, heading in radians
PLACES = {
    "charger":      (0.40, 0.40, math.pi),
    "desk":         (3.50, 0.40, 0.0),
    "window table": (3.50, 2.40, 0.0),
    "door table":   (1.00, 2.40, math.pi / 2),
    "door":         (2.20, 2.60, math.pi / 2),
}
# The words people use for each place
NAMES = {
    "charger":      ["charger", "charging station", "dock", "home"],
    "desk":         ["desk"],
    "window table": ["table by the window", "window table"],
    "door table":   ["table by the door", "door table"],
    "door":         ["door", "doorway"],
}
RISKY_PLACES = {"door"}          # beyond it is the corridor: people, and no map
STOP_WORDS = {"stop", "halt", "freeze"}
```

The robot can do four kinds of thing: **go to** a named place, **wait**, **stop**, and change its **speed**. That short list matters. A robot that can only do a few things can check every instruction against the list, and say no to everything else.

## Step 1: from sound to words

A microphone measures air pressure thousands of times a second. A **speech recogniser** (automatic speech recognition, ASR) turns that stream of numbers into text. Most modern recognisers first turn the sound into a picture of which frequencies, from low hums to high hisses, are loud at each moment (a **spectrogram**), then a neural network turns that picture into words. OpenAI's Whisper, for example, resamples audio to 16,000 samples a second, cuts it into 30-second pieces, and computes an 80-band log-Mel spectrogram on 25 ms windows every 10 ms ([Radford et al., 2022](#sources)). Older systems kept separate parts for sounds, for which words exist and for which word sequences are likely; newer encoder-decoder recognisers such as Whisper learn all of it as one network, including, implicitly, which word sequences are likely ([Jurafsky & Martin](#sources)). See [speech recognition](/atlas/concept/speech-recognition).

A robot usually does not listen to everything. A small, always-on detector waits for a **wake word** ("Hey robot"), and a **voice activity detector** decides where speech starts and stops, so the recogniser only gets the part that matters.

However it works inside, the recogniser makes mistakes, and the standard way to count them is the **word error rate (WER)**. Line up what was said with what was heard, word by word, and count three kinds of mistake: **substitutions** (S, a wrong word), **deletions** (D, a missing word) and **insertions** (I, an extra word). Then

WER = (S + D + I) / N,

where N is the number of words actually said ([Jurafsky & Martin](#sources)). The line-up is the one with the fewest mistakes, found by filling in a table (dynamic programming). It is really a shortest path through a grid of said-word × heard-word pairs: the same problem as the routes in lesson 3, solved in a different way. Because extra words count, WER can be more than 100%.

```python
def align(ref, hyp):
    """Edit distance between two word lists, split into substitutions, deletions, insertions."""
    r, h = ref.split(), hyp.split()
    # cost[i][j] = (errors, S, D, I) for the first i reference and j recognised words
    cost = [[None] * (len(h) + 1) for _ in range(len(r) + 1)]
    for i in range(len(r) + 1):
        cost[i][0] = (i, 0, i, 0)
    for j in range(len(h) + 1):
        cost[0][j] = (j, 0, 0, j)
    for i in range(1, len(r) + 1):
        for j in range(1, len(h) + 1):
            e, s, d, n = cost[i - 1][j - 1]
            same = r[i - 1] == h[j - 1]
            options = [(e + (not same), s + (not same), d, n)]       # match or substitute
            e, s, d, n = cost[i - 1][j]
            options.append((e + 1, s, d + 1, n))                      # a word was dropped
            e, s, d, n = cost[i][j - 1]
            options.append((e + 1, s, d, n + 1))                      # a word was added
            cost[i][j] = min(options)
    errors, s, d, n = cost[len(r)][len(h)]
    return s, d, n, errors / len(r)

said = "go to the table by the window"
heard = [
    "go to the table by the window",
    "go to the cable by the window",
    "go the table by the widow",
    "no go to the table by the window",
    "go to the table by the door",
]
for h in heard:
    s, d, n, wer = align(said, h)
    print(f"{h:34s} S={s} D={d} I={n}  WER {wer:5.1%}")
```

```
go to the table by the window      S=0 D=0 I=0  WER  0.0%
go to the cable by the window      S=1 D=0 I=0  WER 14.3%
go the table by the widow          S=1 D=1 I=0  WER 28.6%
no go to the table by the window   S=0 D=0 I=1  WER 14.3%
go to the table by the door        S=1 D=0 I=0  WER 14.3%
```

Look at the second and the last line. Both have exactly one wrong word out of seven, so both score 14.3%. But "cable by the window" is nonsense in this room and the robot will notice, while "the table by the door" is a perfectly good command for the wrong table. **WER counts mistakes; it does not say which ones matter.** For a robot, the dangerous mistakes are the ones that still make sense.

How good are real recognisers? It depends on who is speaking and where. A study of five commercial recognisers (from Amazon, Apple, Google, IBM and Microsoft) on 19.8 hours of interviews found an average WER of 0.35 (35%) for Black speakers and 0.19 for white speakers in the United States, and traced the gap to the acoustic models ([Koenecke et al., 2020](#sources)). Noise, distance from the microphone, accents, children's voices and words the system rarely heard in training all push WER up. Whisper was trained on 680,000 hours of audio from the internet to be more robust to exactly these things, and its authors report that it approaches human accuracy and robustness on their tests ([Radford et al., 2022](#sources)). Even so, no recogniser is perfect, so everything after this step has to expect wrong words.

## Step 2: from words to meaning

Once there are words, the robot has to work out what is wanted. Language-understanding systems usually split this into an **intent** (which action: go somewhere, stop, wait) and **slots**, the details the action needs (which place). The simplest way to do it is with rules, and for a robot with four actions, rules work well and are easy to check.

```python
def find_places(text):
    """Every known place named in the text (longest names first, so 'table by the door' beats 'door')."""
    found, rest = [], f" {text} "
    pairs = sorted(((n, p) for p, ns in NAMES.items() for n in ns), key=lambda x: -len(x[0]))
    for name, place in pairs:
        if f" {name} " in rest:
            found.append(place)
            rest = rest.replace(f" {name} ", " _ ")
    return found, rest

def parse(text):
    words = "".join(c for c in text.lower() if c.isalnum() or c == " ").split()
    if STOP_WORDS & set(words):                      # stop is checked first, always
        return {"intent": "stop"}
    text = " ".join(w for w in words if w not in {"please", "can", "could", "you", "now"})
    if text in {"slower", "go slower", "slow down"}:
        return {"intent": "speed", "change": "slower"}
    if text in {"faster", "go faster", "speed up"}:
        return {"intent": "speed", "change": "faster"}
    if text in {"wait", "wait here", "pause"}:
        return {"intent": "wait"}
    if text in {"charge", "go charge", "go and charge"}:
        return {"intent": "go_to", "place": "charger"}
    for verb in ("go to the ", "go to ", "drive to the ", "go back to the ", "take this to the "):
        if text.startswith(verb):
            target = text[len(verb):]
            places, rest = find_places(target)
            if len(places) == 1 and rest.strip() == "_":
                return {"intent": "go_to", "place": places[0]}
            if target == "table":
                return {"intent": "go_to", "place": None, "ambiguous": "table"}
            return {"intent": "go_to", "place": None, "unknown": target}
    return {"intent": "unknown", "text": text}

for said in [
    "Go to the desk, please",
    "Could you drive to the charging station?",
    "go to the table by the door",
    "Go to the table",
    "Go to the kitchen",
    "go to the cable by the window",
    "STOP!",
    "Please stop at the desk",
    "slow down",
    "open the door",
]:
    print(f"{said:42s} -> {parse(said)}")
```

```
Go to the desk, please                     -> {'intent': 'go_to', 'place': 'desk'}
Could you drive to the charging station?   -> {'intent': 'go_to', 'place': 'charger'}
go to the table by the door                -> {'intent': 'go_to', 'place': 'door table'}
Go to the table                            -> {'intent': 'go_to', 'place': None, 'ambiguous': 'table'}
Go to the kitchen                          -> {'intent': 'go_to', 'place': None, 'unknown': 'kitchen'}
go to the cable by the window              -> {'intent': 'go_to', 'place': None, 'unknown': 'cable by the window'}
STOP!                                      -> {'intent': 'stop'}
Please stop at the desk                    -> {'intent': 'stop'}
slow down                                  -> {'intent': 'speed', 'change': 'slower'}
open the door                              -> {'intent': 'unknown', 'text': 'open the door'}
```

A few things to notice:

- **Polite words are dropped.** "Could you drive to the charging station?" becomes "drive to the charging station", and "charging station" is one of the names for the charger.
- **Longest name first.** "the table by the door" contains the word "door", which is also a place. Matching the longest name first finds the door table, not the door.
- **"Go to the table" is not wrong, just incomplete.** There are two tables, so the parser says so instead of picking one.
- **The misheard command from Step 1 is caught.** "cable by the window" is not a place, so it ends up as unknown, not as a trip somewhere.
- **Stop is checked first, always.** "Please stop at the desk" is read as plain **stop**. That is a deliberate choice: when a sentence contains "stop", stopping is the safe reading. The person can always give the destination again.
- **"Open the door" is not something this robot can do**, so it is not turned into the nearest thing it can do (like driving to the door).

Rules like these break as soon as people say things the rule-writer did not think of ("head over to the desk", "the desk, please"). Real systems therefore either collect many examples and train a model to find intents and slots, or use a language model (Step 8). The rule of the last bullet carries over to all of them: the output must be one of the robot's actions, or nothing.

## Step 3: from words to the map

Knowing that the person wants "the window table" is not enough to drive there. The robot needs the place on its own map: the coordinates it will hand to its planner (lesson 3). Linking words to things in the world is called **grounding**. Here it is a dictionary lookup, but the same idea scales up to commands like "put the tire pallet on the truck", which a 2011 MIT system grounded by building a probabilistic model from the structure of the sentence and searching for the objects, places and paths that fit it best ([Tellex et al., 2011](#sources)). See [natural language and robots](/atlas/concept/natural-language-robotics).

Grounding is also where the robot decides what to say back.

```python
def respond(cmd):
    """Turn a parsed command into what the robot does, or the question it asks."""
    known = ", ".join(PLACES)
    if cmd["intent"] == "stop":
        return "STOP now (no question asked)"
    if cmd["intent"] == "unknown":
        return f"Sorry, I can't do '{cmd['text']}'. I can go to a place, wait, stop, or change speed."
    if cmd["intent"] == "go_to":
        if cmd.get("ambiguous") == "table":
            return "Which table: the one by the window or the one by the door?"
        if cmd["place"] is None:
            return f"I don't know a place called '{cmd['unknown']}'. I know: {known}."
        x, y, _ = PLACES[cmd["place"]]
        if cmd["place"] in RISKY_PLACES:
            return f"Going to the {cmd['place']} at ({x:.2f}, {y:.2f}). People come through there. OK?"
        return f"Going to the {cmd['place']} at ({x:.2f}, {y:.2f})."
    if cmd["intent"] == "speed" and cmd["change"] == "faster":
        return "Faster is up to 0.5 m/s here. OK?"
    return f"OK: {cmd['intent']} {cmd.get('change', '')}".strip() + "."

for said in ["go to the table", "go to the kitchen", "go to the door",
             "go to the window table", "open the door", "faster", "stop"]:
    print(f"{said:24s} -> {respond(parse(said))}")
```

```
go to the table          -> Which table: the one by the window or the one by the door?
go to the kitchen        -> I don't know a place called 'kitchen'. I know: charger, desk, window table, door table, door.
go to the door           -> Going to the door at (2.20, 2.60). People come through there. OK?
go to the window table   -> Going to the window table at (3.50, 2.40).
open the door            -> Sorry, I can't do 'open the door'. I can go to a place, wait, stop, or change speed.
faster                   -> Faster is up to 0.5 m/s here. OK?
stop                     -> STOP now (no question asked)
```

Each answer does a job:

- **Ambiguous**: ask a question that offers the choices ("by the window or by the door?"), not "please repeat". People answer choices quickly.
- **Unknown place**: say which word was not understood, and list what the robot does know, so the person can rephrase.
- **Can't do it**: say so, and say what it can do. Never quietly do something else.
- **Risky**: read the command back with what it will do, and wait for a yes.
- **Clear and safe**: say what it is doing and go. Reading back "the window table" lets the person catch a mistake while the robot is still moving.
- **Stop**: stop. No reply first.

## Step 4: how sure is it?

Most recognisers give each result a **confidence**: a number from 0 to 1 for how likely they think it is right. A natural rule is "if confidence is low, ask again". To see what that rule really does, we need many commands and a recogniser that makes mistakes. So here is a **toy** recogniser. It is made up, and simpler than any real one: each word in a command may come out as a sound-alike word, with probability p, and the confidence is lower, on average, when that happens. Some sound-alikes give nonsense ("deck", "cable", "widow"); one pair swaps two real places ("door" and "dock", one of the charger's names), which is the dangerous kind from Step 1.

We send 2,000 commands, chosen at random from nine everyday ones, through it. A **quiet room** swaps 3% of the words that have a sound-alike; a **noisy room** swaps 15%. The robot then follows one of two policies:

- **act**: do whatever the words parse to (it still asks if they make no sense).
- **ask if unsure**: if the confidence is below 0.70, say "Sorry, say that again?" and do nothing.

`run` also has a third policy, **careful**, used in Step 5.

```python
# A toy recogniser: each word can come out as a sound-alike. Real recognisers make
# other mistakes too (dropped and extra words); this keeps only the substitutions.
SOUND_ALIKE = {
    "desk": "deck", "table": "cable", "window": "widow", "door": "dock", "dock": "door",
    "charger": "larger", "stop": "top", "wait": "weight", "to": "two", "go": "no",
}
COMMANDS = [
    "go to the desk", "go to the charger", "go to the dock", "go to the table by the window",
    "go to the table by the door", "go to the door", "stop", "wait", "faster",
]

def hear(text, p, rng):
    """Each word is swapped for its sound-alike with probability p. Also returns a confidence."""
    out, swapped = [], False
    for w in text.split():
        if w in SOUND_ALIKE and rng.random() < p:
            out.append(SOUND_ALIKE[w])
            swapped = True
        else:
            out.append(w)
    # made-up confidence: lower, on average, when something was swapped
    conf = rng.uniform(0.20, 0.80) if swapped else rng.uniform(0.65, 1.00)
    return " ".join(out), conf

def is_stop(heard, lenient):
    """Strict: only the stop words. Lenient: also the near-misses a noisy room makes of them."""
    alike = {"top", "shop", "stopped", "stops"} if lenient else set()
    return bool((STOP_WORDS | alike) & set(heard.split()))

def run(p, policy, n=2000, seed=7):
    rng = random.Random(seed)
    tally = dict(right=0, wrong=0, wrong_risky=0, asked=0, missed_stop=0)
    for _ in range(n):
        said = rng.choice(COMMANDS)
        meant = parse(said)
        heard, conf = hear(said, p, rng)
        if policy == "careful" and is_stop(heard, lenient=True):
            got = {"intent": "stop"}                # stop first, before any doubt
        elif policy != "act" and conf < 0.70:
            tally["asked"] += 1                     # "Sorry, say that again?"
            if meant["intent"] == "stop":
                tally["missed_stop"] += 1           # it asked instead of stopping
            continue
        else:
            got = parse(heard)
        if meant["intent"] == "stop" and got["intent"] != "stop":
            tally["missed_stop"] += 1
        if got["intent"] == "unknown" or got.get("place", "x") is None:
            tally["asked"] += 1                     # nonsense or unknown place: the robot asks
            continue
        risky = got.get("place") in RISKY_PLACES or got.get("change") == "faster"
        if policy == "careful" and risky:
            tally["asked"] += 1                     # read back + "OK?"; the person says no if wrong
            if got != meant:
                continue
        if got == meant:
            tally["right"] += 1
        else:
            tally["wrong"] += 1
            tally["wrong_risky"] += risky
    return tally

def show(label, p, policy):
    t = run(p, policy)
    print(f"{label:10s} {policy:14s} right {t['right']:4d}  wrong {t['wrong']:3d}"
          f" (risky {t['wrong_risky']:2d})  questions {t['asked']:4d}  missed stops {t['missed_stop']:2d}")

for p, label in [(0.03, "quiet room"), (0.15, "noisy room")]:
    for policy in ["act", "ask if unsure"]:
        show(label, p, policy)
```

```
quiet room act            right 1861  wrong  13 (risky  5)  questions  126  missed stops  8
quiet room ask if unsure  right 1597  wrong   2 (risky  1)  questions  401  missed stops 47
noisy room act            right 1359  wrong  56 (risky 24)  questions  585  missed stops 36
noisy room ask if unsure  right 1167  wrong  11 (risky  6)  questions  822  missed stops 64
```

How to read a line: **right** is commands done as meant; **wrong** is a different action done (in brackets, how many of those were risky: the door, or speeding up); **questions** is how many times the robot asked something; **missed stops** is how many times "stop" was said and the robot did not stop.

- **Noise multiplies mistakes.** Acting on everything, wrong actions go from 13 in the quiet room to 56 in the noisy one, and 24 of those 56 were risky.
- **Asking when unsure cuts wrong actions sharply** (56 to 11 in the noisy room), at the price of hundreds more questions. Every question is a small annoyance: a robot that keeps asking "say that again?" gets switched off.
- **But it made stopping much worse.** Missed stops went from 8 to 47 in the quiet room and from 36 to 64 in the noisy one. A "stop" heard with low confidence was answered with "say that again?", while the robot kept moving. That is the worst possible place to be careful.

In this toy, the confidence ranges are invented, so only the pattern matters, not the exact counts. Real systems choose the threshold by measuring, on recordings from the robot's own microphones in its own rooms, how often each confidence level was right.

## Step 5: confirm what is risky, never question "stop"

Mistakes do not all cost the same. Driving to the wrong table costs a few seconds. Driving out into the corridor, or speeding up next to people, can hurt someone. Not stopping when asked is the worst of all. So a careful robot treats commands differently by what a mistake would cost:

1. **Stop comes first, and it is lenient.** Check for "stop" before anything else, before the confidence test, and accept the near-misses a noisy room makes of it ("top", "shop"). A needless stop is an annoyance; a missed one may hurt someone.
2. **Ask when unsure** (confidence below 0.70), for everything except stop.
3. **Confirm risky commands**: read them back and wait for a yes. In this toy, the person answers "no" when the read-back is wrong (we assume the yes or no itself is heard correctly).

```python
for lenient in (False, True):
    rng = random.Random(11)
    missed = needless = 0
    for _ in range(2000):
        said = rng.choice(COMMANDS)
        heard, _ = hear(said, 0.15, rng)
        if said == "stop" and not is_stop(heard, lenient):
            missed += 1
        if said != "stop" and is_stop(heard, lenient):
            needless += 1
    print(f"lenient={lenient!s:5s}  missed stops {missed:3d}   needless stops {needless:3d}")

for p, label in [(0.03, "quiet room"), (0.15, "noisy room")]:
    show(label, p, "careful")
```

```
lenient=False  missed stops  28   needless stops   0
lenient=True   missed stops   0   needless stops   0
quiet room careful        right 1644  wrong   1 (risky  0)  questions  688  missed stops  0
noisy room careful        right 1231  wrong   5 (risky  0)  questions 1046  missed stops  0
```

Accepting the sound-alikes of "stop" catches every one of the 28 stops that strict matching missed in the noisy room. In this toy nothing else turns into "top" or "shop", so it costs no needless stops; in a real room, a television or a conversation will sometimes trigger one. That is the right trade.

The **careful** robot does better than both earlier policies on the mistakes that matter: no missed stops, no risky mistakes, and only 1 wrong action in the quiet room (5 in the noisy one), each a harmless trip to the wrong, non-risky place. It also gets more commands right than "ask if unsure", because a stop it is unsure of is now obeyed instead of questioned (it still gets fewer right first time than "act", because it asks more). The price is questions: 688 out of 2,000 in the quiet room, partly because two of the nine everyday commands (the door and "faster") are risky and always get read back. In a real deployment, how many commands count as risky is a design decision, made with the people who will use the robot.

**A spoken stop is not an emergency stop.** Speech can fail in exactly the moments it is needed: someone shouting over a loud machine, a microphone covered or broken, the recogniser's program frozen. ISO 13850, the standard for emergency stop functions on machinery, describes the emergency stop as a function "initiated by a single human action", and adds that it "is a complementary protective measure and shall not be applied as a substitute for safeguarding measures and other functions or safety functions" ([ISO 13850:2015](#sources)). A robot that listens for "stop" still needs a real [emergency stop](/atlas/concept/emergency-stop) button within reach, and the safety layers from lesson 4 (the Collision Monitor and, where people are at risk, safety-rated sensors). The voice stop is a convenient extra, never the only way to stop.

## Step 6: from meaning to action

Once the command is known, grounded and, if needed, confirmed, it has to reach the motors. In a ROS 2 robot running Nav2, "go to the window table" becomes a goal for the **NavigateToPose** action. A ROS 2 **action** is the kind of request used for jobs that take time: the caller sends a goal, receives regular feedback, can cancel it, and gets a result at the end ([ROS 2 actions](/atlas/concept/ros2-actions)). The goal is a pose on the map: a position, and a heading written as a quaternion (for a robot on a flat floor, a turn of yaw θ is z = sin(θ/2), w = cos(θ/2)).

```python
def yaw_to_quaternion(yaw):
    return {"x": 0.0, "y": 0.0, "z": round(math.sin(yaw / 2), 4), "w": round(math.cos(yaw / 2), 4)}

def navigate_to_pose_goal(place):
    """The goal message for Nav2's NavigateToPose action (nav2_msgs/action/NavigateToPose)."""
    x, y, yaw = PLACES[place]
    return {"pose": {"header": {"frame_id": "map"},
                     "pose": {"position": {"x": x, "y": y, "z": 0.0},
                              "orientation": yaw_to_quaternion(yaw)}},
            "behavior_tree": ""}               # empty = the navigator's default tree

print(navigate_to_pose_goal("window table"))
```

```
{'pose': {'header': {'frame_id': 'map'}, 'pose': {'position': {'x': 3.5, 'y': 2.4, 'z': 0.0}, 'orientation': {'x': 0.0, 'y': 0.0, 'z': 0.0, 'w': 1.0}}}, 'behavior_tree': ''}
```

This is the same goal you could send from a terminal with `ros2 action send_goal /navigate_to_pose nav2_msgs/action/NavigateToPose "{pose: {header: {frame_id: map}, pose: {position: {x: 3.5, y: 2.4}, orientation: {w: 1.0}}}}"`. The `behavior_tree` field can name a different behaviour tree for this one goal; left empty, Nav2 uses its default tree, the one from lessons 3 and 4 that replans and recovers ([NavigateToPose.action](#sources), [Nav2 parameters](#sources)).

From here on, everything from the earlier lessons takes over: the planner finds a route on the map, the controller follows it and dodges surprises. Speech only chose the goal.

A spoken **stop** works differently: it cancels the goal (Nav2's controller then stops the robot), and, so as not to wait for that, the command node also sends zero speed through a higher-priority input that the controller's commands cannot override, such as a velocity multiplexer in front of the motors. It is also sensible to slow down while waiting for the answer to a question.

## Step 7: reporting back

A robot that goes quiet after a command leaves people guessing whether it heard. While a NavigateToPose goal runs, Nav2 sends feedback that includes the robot's current pose, the time spent, an estimate of the time remaining, the number of recoveries so far, and the distance remaining. When the goal ends, the action reports whether it succeeded, was aborted or was cancelled, and the result carries an `error_code` and `error_msg` saying why it failed. In recent Nav2 (Kilted and the development branch), the codes in the action definition include `TF_ERROR` (9002: a coordinate-frame lookup failed, for example because localisation is missing) and `TIMEOUT` (9003); older releases such as Jazzy only report `error_code` 0 and a message ([NavigateToPose.action](#sources)).

Feedback arrives many times a second, far too often to read out. So the robot turns it into speech only now and then:

```python
ERRORS = {0: "I'm there.", 9002: "I've lost track of where I am.",
          9003: "That took too long, so I gave up."}

def progress(distance_remaining, recoveries):
    msg = f"{distance_remaining:.1f} m to go"
    return msg + (f", I had to back off {recoveries} time(s)" if recoveries else "")

# a 3.4 m trip at 0.5 m/s: feedback arrives often, the robot speaks only every metre
spoken, next_mark = [], 3.0
for k in range(0, 70):
    remaining = max(0.0, 3.4 - 0.05 * k)          # 0.05 m per 0.1 s
    if remaining <= next_mark and next_mark > 0:
        spoken.append(progress(remaining, 0))
        next_mark -= 1.0
print(spoken)
print(ERRORS[0], "|", ERRORS[9003])
```

```
['3.0 m to go', '2.0 m to go', '1.0 m to go']
I'm there. | That took too long, so I gave up.
```

Good spoken reports are short, say what the robot is doing rather than what it "thinks", and on failure say what the person can do about it ("Something is in the way. Shall I try another route?"). Turning the message into sound is the last link, **text-to-speech** (TTS), the mirror image of the recogniser in Step 1. Robots also report without words: a light ring that shows "listening", "thinking" and "moving" is often clearer than a sentence. See [human-robot interaction](/atlas/concept/human-robot-interaction).

## Step 8: large language models

The rule parser of Step 2 knows a handful of phrasings. A **large language model** (LLM) can handle almost any phrasing, multi-step requests ("take this to the kitchen, then come back and charge") and even vague ones ("I spilled something"). That is why research has moved fast here:

- **SayCan** (Google, 2022) combined a language model, which rates how useful each of the robot's skills would be as the next step towards the instruction, with value functions that say how likely each of the robot's existing skills is to succeed from where it is now. It picks the step that is both useful and possible. On 101 instructions in a mock kitchen, the system with the PaLM language model planned correctly 84% of the time and carried out the instruction 74% of the time ([Ahn et al., 2022](#sources)).
- **Code as Policies** (Google, 2022) asked a code-writing language model to write short robot programs that call the robot's own perception and control functions, given a few examples ([Liang et al., 2022](#sources)).
- **Vision-language-action models** go further and output motor commands directly; see [vision-language-action model](/atlas/concept/vision-language-action-model) and [large language models in robotics](/atlas/concept/large-language-model-robotics).

The SayCan paper names the problem: language models "lack real-world experience", so a fluent plan "may not be applicable to a particular agent, such as a robot" ([Ahn et al., 2022](#sources)). A language model can confidently plan a trip to a kitchen that is not on the map, or an action the robot does not have. So whatever the model proposes goes through the same gate as everything else in this note: it must be a list of the robot's own actions, with arguments that make sense, before any of it runs.

```python
ALLOWED = {"go_to": {"place"}, "wait": {"seconds"}, "say": {"text"}}

def check_plan(steps):
    """Accept a plan from a language model only if every step is a known action with known arguments."""
    problems = []
    for i, s in enumerate(steps, 1):
        act, args = s.get("action"), {k: v for k, v in s.items() if k != "action"}
        if act not in ALLOWED:
            problems.append(f"step {i}: '{act}' is not something this robot can do")
        elif set(args) != ALLOWED[act]:
            problems.append(f"step {i}: '{act}' needs {sorted(ALLOWED[act])}, got {sorted(args)}")
        elif act == "go_to" and args["place"] not in PLACES:
            problems.append(f"step {i}: no place called '{args['place']}' on the map")
        elif act == "wait" and not 0 < args["seconds"] <= 60:
            problems.append(f"step {i}: wait of {args['seconds']} s is outside 0-60 s")
    return problems or ["plan OK"]

# what a language model might return for "take this to the kitchen, then come back and charge"
plan = [
    {"action": "go_to", "place": "kitchen"},
    {"action": "open", "object": "door"},
    {"action": "wait", "seconds": 10},
    {"action": "go_to", "place": "charger"},
]
for line in check_plan(plan):
    print(line)
```

```
step 1: no place called 'kitchen' on the map
step 2: 'open' is not something this robot can do
```

The plan is rejected, and the robot can say why ("I don't know where the kitchen is, and I can't open doors"). The check knows nothing about language at all: it only knows what this robot can do and where its places are, which is exactly why it is reliable. In practice, systems ask the model to answer in a fixed format such as JSON, list the allowed actions and places in its instructions, check its answer like this, and still confirm risky steps with the person. The language model makes understanding easier; it does not replace Steps 3 to 7.

## How ROS 2 does it

ROS 2 itself does not include a speech recogniser, so speech usually lives in a few nodes of your own (or from community packages) in front of Nav2:

- **An audio node** reads the microphone and publishes the audio, or runs wake-word detection and voice activity detection itself.
- **A recogniser node** runs the speech recogniser, on the robot or on a server, and publishes text with its confidence.
- **A command node** does Steps 2 to 5: parse, ground against the named places, check, ask, confirm. It is the only node that may send goals, and it keeps the named places from Step 3.
- **Nav2's BT navigator** serves the `navigate_to_pose` action (and `navigate_through_poses` for several stops in a row). It also listens on the `goal_pose` topic, where RViz's standard "2D Goal Pose" tool publishes (Nav2's own RViz panel sends the action goal directly) ([Nav2 parameters](#sources)).
- **A speech output node** turns the command node's replies and Nav2's feedback and results into speech or lights (Step 7).

Keeping these separate means you can change the recogniser, or add a language model in the command node, without touching navigation. And the robot's safety does not depend on any of them: the Collision Monitor and the emergency stop work whether or not anyone is talking.

## When it goes wrong

- **The wrong words still make sense.** "The table by the door" for "the table by the window". Nothing in the words shows the mistake. Reading the command back ("Going to the window table") is what lets the person catch it.
- **Questioning a stop.** Step 4's "ask if unsure" robot missed more stops than the one that just acted. Stop must bypass every check.
- **Too many questions.** A robot that confirms everything is tiring, and people learn to say "yes" without listening, which makes the confirmations worthless. Confirm what is risky; just do what is safe.
- **Speech that wasn't for the robot.** A television, a radio or two people talking can trigger the wake word or a command. Wake words, "is this addressed to me?" checks and confirmation of risky commands limit the damage.
- **It works for some voices and not others.** Recognisers do worse on voices that are unlike most of the speech they were trained on. In one study, five commercial systems made almost twice as many errors for Black American speakers as for white American speakers ([Koenecke et al., 2020](#sources)). Test with the people who will actually use the robot, in the place they will use it.
- **A place that has moved.** "The desk" is a spot saved on the map. If the desk is moved, the robot drives confidently to an empty corner. Named places need to be kept up to date, like the map itself (lesson 1).
- **An eager language model.** It produces a plan for everything, including things the robot cannot do or places that do not exist (Step 8). Check every step before any of it runs.

## Going further

- **Pointing and looking.** People say "put it there" and point. Combining speech with gestures and gaze is a big part of [human-robot interaction](/atlas/concept/human-robot-interaction) and [social robotics](/atlas/concept/social-robotics).
- **Hearing better.** Robots often use several microphones (a microphone array) to tell which direction speech comes from and to focus on it, which also lets the robot turn towards the speaker.
- **Dialogue.** Real conversations need memory ("go there again", "no, the other one"). Dialogue systems track what has been said so far and what is still missing.
- **Language all the way down.** Models that go from camera images and words straight to motor commands are covered in [vision-language-action model](/atlas/concept/vision-language-action-model).
- **Underneath the recogniser.** [Transformers](/atlas/concept/transformer-architecture) are the network design behind Whisper and most language models.

## Try it

- **Run the script**, then add your own phrasings to the list in Step 2 ("head over to the desk", "desk please"). Which fail? Make the parser accept them without breaking the others.
- **Add a place**: "the sofa" at (2.0, 1.2). Add it to `PLACES` and `NAMES`, and check that Step 3 lists it.
- **Change the threshold** in Step 4 from 0.70 to 0.50 or 0.85. How do wrong actions and questions change in the noisy room?
- **Make the room noisier**: try p = 0.30. Does the careful robot still miss no stops?
- **Break the gate**: in Step 8, change "kitchen" to "desk" and "open" to "wait" (with `"seconds": 5` instead of `"object"`). Does the plan pass now?
- **Read more in the Atlas**: [speech recognition](/atlas/concept/speech-recognition), [natural language and robots](/atlas/concept/natural-language-robotics), [large language models in robotics](/atlas/concept/large-language-model-robotics), [ROS 2 actions](/atlas/concept/ros2-actions) and [Nav2](/atlas/concept/nav2).

## What's next

The robot can now take instructions from people and check them before it acts. Every rule it uses so far was written by a person. Next, in [Learning from experience](/courses/robot-intelligence/06-learning-from-experience), it improves by practising: trying, scoring how it did, and doing better next time.

## Sources

1. A. Radford, J. W. Kim, T. Xu, G. Brockman, C. McLeavey and I. Sutskever, "Robust Speech Recognition via Large-Scale Weak Supervision", [arXiv:2212.04356](https://arxiv.org/abs/2212.04356), 2022 (trained on 680,000 hours of multilingual and multitask supervision; "When compared to humans, the models approach their accuracy and robustness"; audio "re-sampled to 16,000 Hz", "80-channel log-magnitude Mel spectrogram" on "25-millisecond windows with a stride of 10 milliseconds"; 30-second segments).
2. D. Jurafsky and J. H. Martin, [*Speech and Language Processing*](https://web.stanford.edu/~jurafsky/slp3/), 3rd edition draft, chapter on automatic speech recognition (chapter 16, Automatic Speech Recognition: word error rate from substitutions, deletions and insertions by minimum edit distance, which can exceed 100%; HMM/GMM systems in the historical notes; encoder-decoder recognisers such as Whisper, which implicitly learn a language model).
3. A. Koenecke, A. Nam, E. Lake, J. Nudell, M. Quartey, Z. Mengesha, C. Toups, J. R. Rickford, D. Jurafsky and S. Goel, "Racial disparities in automated speech recognition", *Proceedings of the National Academy of Sciences* 117(14), 7684–7689, 2020, [doi:10.1073/pnas.1915768117](https://doi.org/10.1073/pnas.1915768117) (five systems from Amazon, Apple, Google, IBM and Microsoft; 19.8 h of interviews with 42 white and 73 Black speakers; average WER 0.35 vs 0.19; disparities traced to the acoustic models).
4. S. Tellex, T. Kollar, S. Dickerson, M. R. Walter, A. G. Banerjee, S. Teller and N. Roy, "Understanding Natural Language Commands for Robotic Navigation and Mobile Manipulation", *Proceedings of the AAAI Conference on Artificial Intelligence* 25(1), 1507–1514, 2011, [doi:10.1609/aaai.v25i1.7979](https://doi.org/10.1609/aaai.v25i1.7979) (Generalized Grounding Graphs; "Put the tire pallet on the truck").
5. M. Ahn, A. Brohan, N. Brown, Y. Chebotar et al., "Do As I Can, Not As I Say: Grounding Language in Robotic Affordances", [arXiv:2204.01691](https://arxiv.org/abs/2204.01691), 2022 (language models "lack real-world experience"; pretrained skills and their value functions provide grounding; 101 instructions; PaLM-SayCan planning success 84% and execution 74% in the mock kitchen, as reported in v2).
6. J. Liang, W. Huang, F. Xia, P. Xu, K. Hausman, B. Ichter, P. Florence and A. Zeng, "Code as Policies: Language Model Programs for Embodied Control", [arXiv:2209.07753](https://arxiv.org/abs/2209.07753), 2022 (code-writing language models, prompted with example commands and code, write robot policy code that calls perception and control APIs).
7. ISO 13850:2015, [*Safety of machinery: Emergency stop function, Principles for design*](https://www.iso.org/standard/59970.html) (catalogue page); clauses 3.1 and 4.1.1.3 read in the publicly available [preview](https://cdn.standards.iteh.ai/samples/59970/06ad76004ab746ff90b82cf44a8b0752/ISO-13850-2015.pdf) (emergency stop "initiated by a single human action"; "a complementary protective measure" that "shall not be applied as a substitute for safeguarding measures and other functions or safety functions").
8. Nav2, [`nav2_msgs/action/NavigateToPose.action`](https://github.com/ros-navigation/navigation2/blob/main/nav2_msgs/action/NavigateToPose.action) (goal: `geometry_msgs/PoseStamped pose`, `string behavior_tree`; result: `error_code`, `error_msg`, codes including `TF_ERROR=9002`, `TIMEOUT=9003` on the main branch (Jazzy has only `NONE=0`); feedback: `current_pose`, `navigation_time`, `estimated_time_remaining`, `number_of_recoveries`, `distance_remaining`).
9. Nav2, [`nav2_bringup/params/nav2_params.yaml`](https://github.com/ros-navigation/navigation2/blob/main/nav2_bringup/params/nav2_params.yaml) (BT navigator `navigators: ["navigate_to_pose", "navigate_through_poses"]`, `global_frame: map`) and [`navigate_to_pose.cpp`](https://github.com/ros-navigation/navigation2/blob/main/nav2_bt_navigator/src/navigators/navigate_to_pose.cpp) (subscribes to `goal_pose`; default tree `navigate_to_pose_w_replanning_and_recovery.xml`).
