---
updated: 2026-12-01
reviewed: 2026-12-01
---

## The idea in one sentence

A finished robot is one that does **its job again and again**, so before the big day you **run Pip many times on the real track and count**, **freeze the code** that passed, and on the day you **say what job Pip does first**, then how it works, how you built it, one problem you fixed and how you tested it; and if a run fails in front of people, you **stop safely, explain, check and try again**.

## What "finished" means

Pip has safe power ([lesson 2](/courses/build-your-first-robot-pip/02-power)), a brain ([lesson 3](/courses/build-your-first-robot-pip/03-the-brain)), two driven wheels ([lesson 4](/courses/build-your-first-robot-pip/04-first-moves)), trims and a bump switch ([lesson 5](/courses/build-your-first-robot-pip/05-first-eyes)), a distance rule, `STOP_CM` ([lesson 6](/courses/build-your-first-robot-pip/06-decisions)), a debugging method ([lesson 7](/courses/build-your-first-robot-pip/07-when-things-go-wrong)), line sensors ([lesson 8](/courses/build-your-first-robot-pip/08-follow-the-line)) and a latched safe stop with a watchdog ([lesson 9](/courses/build-your-first-robot-pip/09-pip-meets-the-world)).

"Finished" does not mean "worked once on my desk". It means you can write the job in one sentence and show that Pip does it **reliably**. For lesson 9's line follower:

> **Pip's job:** follow the tape loop for one full lap, and stop safely whenever something is wrong.

Then make it a test you can mark pass or fail without arguing. Lesson 9's sketch prints a reason at the end of every run, so the test almost marks itself. Set `MAX_RUN_MS` a little over one lap's time, as lesson 9 suggests, and:

- **Pass:** Pip passes the start mark again, still on the line, and the run ends with `STOP: time up`.
- **Fail:** anything else: `STOP: lost line`, a bump or cliff stop on a clear track, or a person reaching in.

A different job, such as lesson 6's wall avoider, needs its own sentence and pass rule; the method is the same.

## Run it, and count

One good run is a story; twenty runs are evidence. So **run the whole job many times, on the real track, and count the passes.**

**Success rate = passes ÷ runs.** 18 passes in 20 runs is 18 ÷ 20 = 90%.

How long does that take? (Example numbers: measure your own.) A 6 m loop at lesson 6's example 40 cm/s takes 600 ÷ 40 = **15 s**. Allow 45 s between runs to carry Pip back, press the bumper and write a line in the log, and each run costs about a minute: **30 runs in about 30 minutes**. The motors run for only 30 × 15 s = 7.5 minutes of that, small against lesson 2's estimate of about 3.5 hours of driving from a charged pack.

## Why 5 out of 5 proves less than it feels

Suppose Pip has a hidden fault that makes **1 run in 10** fail: a bend where the line sensor sometimes slips off, say. What are the chances it passes 5 runs in a row anyway? Each run passes with chance 0.9, so five in a row is 0.9 × 0.9 × 0.9 × 0.9 × 0.9 = 0.9⁵ ≈ **0.59**. A robot that fails one run in ten goes **5 for 5 more than half the time**. Even 10 for 10 happens about 35% of the time (0.9¹⁰ ≈ 0.35). A short perfect streak cannot tell a reliable robot from a flaky one.

### The rule of three

Doctors face the same question when a treatment has never gone wrong: how bad could the true rate still be? A 1983 paper in *JAMA* by Hanley and Lippman-Hand, titled "If nothing goes wrong, is everything all right?", gave a shortcut. A 1995 *BMJ* paper summarises it as "Hanley's simple formula", which gives "the upper limit of the 95% confidence interval": "upper limit of 95% confidence interval = maximum risk = 3/n (for n > 30)" ([Eypasch et al., *BMJ*](https://doi.org/10.1136/bmj.311.7005.619)).

For Pip: **if Pip passes all *n* runs, its true failure rate could still be as high as about 3 ÷ *n*.**

- **10 out of 10:** 3 ÷ 10 = **30%** (the shortcut is rough below 30 runs: the exact figure, in the step-up, is about 26%). Pip might still fail one run in four.
- **30 out of 30:** 3 ÷ 30 = **10%**.
- **100 out of 100:** 3 ÷ 100 = **3%**.

That is why a test log needs many runs, and why "it worked three times this morning" is a hope, not a result.

### Step up: where the 3 comes from, and what happens with failures

If the true failure rate is *p*, the chance of *n* passes in a row is (1 − *p*)ⁿ. The 95% upper bound is the failure rate at which that chance has fallen to 5%, so solve (1 − *p*)ⁿ = 0.05:

**p = 1 − 0.05^(1/n)**

Taking logarithms, *n* × ln(1 − *p*) = ln 0.05 ≈ **−3.0**, and for small *p*, ln(1 − *p*) is close to −*p*, so *p* ≈ 3 ÷ *n*. That is the rule of three. The approximation is rough for small *n*, and the *BMJ* paper states it only "for n > 30":

| Passes in a row, *n* | Rule of three, 3 ÷ *n* | Exact, 1 − 0.05^(1/*n*) |
|---|---|---|
| 5 | 60% | 45.1% |
| 10 | 30% | 25.9% |
| 20 | 15% | 13.9% |
| 30 | 10% | 9.5% |
| 100 | 3% | 2.95% |

So if you want to say "Pip fails at most 1 run in 10, at 95% confidence", you need about **29 passes in a row**: 1 − 0.05^(1/28) ≈ 10.1%, just over, and 1 − 0.05^(1/29) ≈ 9.8%.

With failures, the bound is the failure rate at which the chance of *k* or fewer failures in *n* runs has fallen to 5%, found by trial with the binomial formula. **2 failures in 20 runs** is an observed 10%, but the bound is about **28%**.

Two limits. The sums assume the runs are **alike and independent**; a draining pack or a moving patch of sun makes them less alike, which is why the log records voltage and venue. And the bound covers only the conditions you tested: 30 passes in a dim room say little about a sunny hall (lesson 9).

## Keep a test log

Lesson 7's debugging log records what you changed; a **test log** records what happened, one line per run. An **example**, with made-up readings:

| Run | Venue | Pack at rest | Result | Stop reason, notes |
|---|---|---|---|---|
| 1 | Kitchen, evening | 5.3 V | Pass | time up after 1 lap |
| 2 | Kitchen, evening | – | Pass | time up |
| 3 | Kitchen, evening | – | Fail | lost line on tight bend, near the fridge |
| 4 | Kitchen, evening | – | Pass | time up |
| … | … | … | … | … |
| 20 | Kitchen, evening | 5.1 V | Pass | time up; total 18 of 20 |

- **Measure the pack** at the start and every ten runs or so (lesson 7). Lesson 9 found about 12% less push near empty at the same PWM, so if failures bunch up as the voltage falls, you have found a cause.
- **Write the stop reason** the Serial Monitor prints. If every failure says `lost line` at the same bend, that is one problem, not five.
- **A change starts a new count.** If you fix that bend by lowering `BASE`, runs before the change tell you about the old Pip. Start a new block of runs and count again.

Judges look for exactly this. The robotics competition *FIRST* LEGO League Challenge scores robot design with a rubric. Its "ITERATE" row reads: "Team repeatedly tested their robot and code to identify areas for improvement and incorporated the findings into their solutions", and its "Accomplished" level reads "Clear evidence of repeated testing of their robot and code" ([*FIRST* LEGO League Challenge rubrics](https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-rubrics-grayscale.pdf), Robot Design page). A log is that evidence.

## Freeze the code

The night before is the most dangerous time to "just improve one thing". A change tried once has, by the rule of three, told you almost nothing. So:

1. **Pick the version that passed your test block.** That is your **known-good** sketch.
2. **Save a copy under a new name** with the date, such as `pip_demo_2026_12_05`. In Arduino, "it is the folder that is the sketch", and the `.ino` file's name must match the folder's ([Arduino sketch specification](https://github.com/arduino/arduino-cli/blob/master/docs/sketch-specification.md)), so rename the folder and the file together. If you use Git, a tag marks the commit; Git's documentation says "Annotated tags are meant for release" ([git-tag documentation](https://github.com/git/git/blob/master/Documentation/git-tag.adoc)), as in `git tag -a demo-day -m "passed 28 of 30"`.
3. **Upload that copy to Pip**, and keep it on the laptop you bring.
4. **Stop editing logic.** No new features, no "tidying" on the day.

One planned exception: lesson 9 calls some numbers **venue numbers** (`threshold`, `CLIFF_LEVEL`, `BASE`, the trims and, if Pip uses its distance sensor, `STOP_CM`), and calibrating at the venue may change them. Decide in advance which you may touch, log each change, then test every stop and run a few full laps again. That will not prove the new number good, but it catches a typo that would send Pip off the table.

## Pack for the day

Lesson 9's venue checklist still applies. Add to it:

- **Power:** the charged pack in Pip, a **second charged set**, and the board's own battery if you use the split supply from lesson 2. Measure both before you leave.
- **Code:** the laptop with the Arduino IDE and the frozen sketch, and a **USB cable that carries data**. Lesson 3 warned that charge-only cables "light the board but carry no data". Test that cable with an upload before you pack it.
- **Paper:** the test log, the calibration printouts from home (lesson 9 compares them with the venue), and your one-page talk outline.
- **Tools:** a multimeter, a small screwdriver for screw terminals, spare jumper wires, tape, card for shading the sensors, and a few spare AA cells.

On arrival, work through lesson 9's list: walk the course, measure the pack, recalibrate in the real light, check speed and stopping distance, and **test every stop**. Then do **three to five full practice laps** on the real track before anyone is watching. If one fails, use lesson 7's method, not a guess.

## Presenting Pip

*FIRST* LEGO League Challenge gives a useful model. Its judging session gives a team **5 minutes** for its "Robot Design Team Explanation", then **5 minutes** of questions; judges "ask questions to help them score the team’s progress according to the rubrics, then give positive and constructive feedback" ([*FIRST* LEGO League judging session flowchart](https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-judging-session-flowchart.pdf)). The rubric's "CREATE" row asks for a "Clear explanation of innovative code and/or sensor use", and its "COMMUNICATE" row asks that the team "effectively explained what they learned from the robot design process and celebrated their progress" ([rubrics](https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-rubrics-grayscale.pdf), Robot Design page). Five minutes is a good length even if nobody is scoring.

### Six parts, in this order

1. **The job.** One sentence: what Pip does.
2. **How it works.** The [sense–think–act loop](/atlas/concept/sense-think-act-loop): infrared sensors *sense* the tape, the Uno *thinks* (which side has the line drifted to?) and the DRV8833 and two gearmotors *act*. Point at each part on the robot as you name it.
3. **How you built it.** Power, brain, motors, sensors, decisions, line following, safety: this course's order.
4. **One problem you fixed.** The best part of most talks. Use lesson 7's shape: what you saw, what you suspected, the one thing you changed, and what happened.
5. **How you tested it.** Numbers from the log: how many runs, how many passes, where, and what the failures were.
6. **What you would do next.** One honest weakness and how you would fix it.

### An example talk (about a minute; example numbers)

> "This is Pip. Its job is to follow a black tape line all the way round a loop, and to stop safely if anything goes wrong.
>
> Three infrared sensors underneath look at the floor. The tape reflects less light than the floor, so a sensor over the tape reads higher. If the left sensor sees tape, the line has drifted left, so the Arduino stops the left wheel and Pip turns back towards it. It does that more than a thousand times a second.
>
> One problem: at home it worked perfectly, then by the window it drove straight off the line. I printed the sensor readings. The tape read 880 in lamplight but only 430 in sunshine, below my threshold of 475, so Pip thought the tape was floor. Sunlight contains infrared too. I recalibrated in the real light and shaded the sensors with card, and it followed the line again.
>
> I tested it with 30 laps on this track: 28 passed. Both failures were on the tight bend when the batteries were low, so I start every demo on fresh cells. Next I would add wheel encoders so it can measure its own speed."

It leaves out every pin number and any claim that Pip "never fails". "28 out of 30, and here is why the other two failed" is more convincing, because it shows you tested.

### Questions you can expect

Practise short answers to: *What happens if it loses the line?* (Lesson 9: after 300 ms without seeing it, Pip brakes and the stop latches.) *Why two batteries?* (Lesson 2: a motor surge can drag a shared supply down and reset the board, so the board gets its own.) *What would make it fail?* (Sunlight, a glossy floor, a curve whose radius is under half the wheel spacing: lessons 8 and 9.) "I don't know, but here is how I would find out" is a good answer.

## When the demo fails

It might. That is normal in robotics, and how you handle it is part of the demo.

1. **Make it safe first.** Lesson 9's stop latches, so Pip should already be braking. If it is not, use the power switch. Hands off the wheels until it is still.
2. **Say what you see.** "It stopped on the bend: I think it lost the line." Calm and specific beats silence.
3. **Read the reason.** If the laptop is connected, the Serial Monitor shows the stop reason. If not, see the step-up below.
4. **Check the obvious, quickly**, power first (lesson 7): pack voltage, a loose sensor bracket, sunlight on that part of the track, a lifted tape edge.
5. **Retry once.** Put Pip back at the start, press the bumper and run it again. If it fails the same way twice, stop and explain what you would test next, rather than tinkering in front of everyone. **Do not edit the code on the spot**: that is the untested change the freeze was for.

Big teams have bad days too. On 13 March 2004, 15 driverless vehicles started DARPA's first Grand Challenge, a 142-mile (about 229 km) desert course from near Barstow, California, to Primm, Nevada. DARPA's account: "None finished the course—the top-scoring vehicle traveled only 7.5 miles" (about 12 km, roughly 5% of the way). At the second challenge, on 8 October 2005, "after analyzing lessons learned, five vehicles out of the 195 teams that entered successfully completed a 132-mile course" ([DARPA](https://www.darpa.mil/news/2014/grand-challenge-ten-years-later); date from the [DARPA timeline](https://www.darpa.mil/about/innovation-timeline/grand-challenge)). The failure was where the learning started. See [autonomous vehicle](/atlas/concept/autonomous-vehicle).

### Step up: show the stop reason without a laptop

Only a connected laptop can read the printed stop reason. The Uno's built-in LED, `LED_BUILTIN` on pin 13, from Blink in lesson 3, can show it instead: one blink for a bump, two for a cliff, three for a lost line, four for time up, then a pause. Pip's wiring does not use pin 13. Add this **before** the freeze, test every stop with it, then freeze.

```cpp
// Changes to lesson 9's safe-stop sketch (this safeStop() replaces the old one)
int stopCode = 0;                        // 1 bump, 2 cliff, 3 lost line, 4 time up

void safeStop(const char* why, int code) {
  brake();
  if (!stopReason) { stopReason = why; stopCode = code; Serial.println(why); }
}

void showStopCode() {                    // blink stopCode times, then pause
  unsigned long t = millis() % ((stopCode + 2) * 400UL);
  bool on = (t < stopCode * 400UL) && (t % 400 < 200);
  digitalWrite(LED_BUILTIN, on ? HIGH : LOW);
}

// in setup():  pinMode(LED_BUILTIN, OUTPUT);
// in loop():   if (stopReason) { brake(); showStopCode(); return; }
// and each check passes its code, e.g.  safeStop("STOP: lost line", 3);
```

Each blink is 200 ms on, 200 ms off, and two dark slots (800 ms) follow the last one: for a lost line, three blinks every 2 seconds.

**Why no `delay()`?** Lesson 9 set the watchdog to about 250 ms: if `loop()` goes that long without `wdt_reset()`, the chip resets. A blink built from `delay(300)` would trip it, `setup()` would brake and wait for the bumper, and the stop reason would be lost. Working out the LED's state from `millis()` keeps `loop()` fast.

## Common faults on the day

| What you see | Likely cause | Fix |
|---|---|---|
| Worked at home, loses the line here | Different light or floor: the threshold no longer sits between floor and tape | Recalibrate at the venue; shade the sensors (lesson 9) |
| Passed the practice laps, fails later | Pack running down, or the sun has moved | Measure the pack; swap to the spare set; recalibrate |
| Upload fails at the venue | Charge-only cable, wrong port | Use the tested data cable; lesson 3's checklist |
| You changed a number and now everything is odd | An untested change | Re-upload the frozen known-good sketch; log it |
| Bump or cliff stop on a clear track | Bumper catching on the track edge, or a dark patch read as a cliff | Check the bumper's travel; recalibrate `CLIFF_LEVEL` over the darkest floor |

## Going further

- **Measuring instead of trimming.** Many of Pip's venue numbers exist because it cannot measure its own motion. Wheel encoders and [odometry](/atlas/concept/odometry) let it measure; a [PID controller](/atlas/concept/pid-controller) holds a speed on any floor.
- **Clear behaviour.** Lesson 6's FORWARD, TURNING and STOPPED states made Pip easier to explain as well as to debug. As robots grow, a [finite-state machine](/atlas/concept/finite-state-machine) keeps each behaviour and its exits on one page.
- **Safety at scale.** Pip's latched stop and person-starts-the-run rule are tiny versions of what bigger machines do: see [emergency stop](/atlas/concept/emergency-stop) and [robot safety](/atlas/concept/robot-safety).

## Try it

- **Run the numbers.** Do 30 laps on your track and fill in the log. Work out your success rate and your upper bound with the table above.
- **Rehearse.** Give the talk to someone who has never seen Pip, then ask them what Pip's job is. If they cannot say it, make the job your first line.
- **Practise a failure.** Have a friend slide a strip of paper over the tape mid-lap; stop, explain, check and retry as if it were the real day.
- **Watch it.** The Quick Lessons on [why robots are so good at repeating](/shorts/repeatability), [state machines](/shorts/state-machine) and [feedback control](/shorts/feedback-control).
- **On screen.** Explain each stage of the [Sense–Think–Act demo](/visualizer/sense-think-act) aloud, as you would for Pip, and tune a loop in the [PID visualizer](/visualizer/pid).
- **Read more in the Atlas:** [sense–think–act loop](/atlas/concept/sense-think-act-loop), [encoder](/atlas/concept/encoder), [differential drive](/atlas/concept/differential-drive) and [robot arm](/atlas/concept/robot-arm).

## What's next

You built Pip from a box of parts into a robot that senses, decides, stops safely and passes a test you can show. Next on the course path is [Robot Arms: Build Ari](/courses/robot-arms-build-ari), where you build a small arm from servos, teach it to pick up a cup, and finally mount it on Pip so the two robots do a job together.

## Sources

1. J. A. Hanley and A. Lippman-Hand, "If nothing goes wrong, is everything all right? Interpreting zero numerators", *JAMA* 249(13):1743–1745, 1 April 1983, [doi:10.1001/jama.1983.03330370053031](https://doi.org/10.1001/jama.1983.03330370053031), PMID 6827763 (origin of the rule of three; bibliographic record only).
2. E. Eypasch, R. Lefering, C. K. Kum and H. Troidl, "Probability of adverse events that have not yet occurred: a statistical reminder", *BMJ* 311:619–620, 1995, [doi:10.1136/bmj.311.7005.619](https://doi.org/10.1136/bmj.311.7005.619) (abstract: "Hanley's simple formula", upper limit of the 95% confidence interval = 3/n, for n > 30).
3. *FIRST* LEGO League Challenge, [Rubrics (grayscale)](https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-rubrics-grayscale.pdf), posted with the 2026–27 season's judging materials, page 3, "Robot Design" (ITERATE, CREATE and COMMUNICATE rows).
4. *FIRST* LEGO League Challenge, [Judging Session Flowchart](https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-judging-session-flowchart.pdf), 2026–27 season materials (5-minute Robot Design explanation and 5-minute question session; judges' questions and feedback).
5. DARPA, [*The DARPA Grand Challenge: Ten Years Later*](https://www.darpa.mil/news/2014/grand-challenge-ten-years-later), 13 March 2014 (2004: 15 vehicles, 142-mile course, none finished, best 7.5 miles; 2005: five vehicles of 195 teams entered completed 132 miles).
6. DARPA, [Innovation timeline: Grand Challenge](https://www.darpa.mil/about/innovation-timeline/grand-challenge) (no vehicle completed the route on 13 March 2004; second race on 8 October 2005).
7. Arduino, [Sketch specification](https://github.com/arduino/arduino-cli/blob/master/docs/sketch-specification.md), arduino-cli documentation (the folder is the sketch; the primary `.ino` file name must match the folder).
8. Git project, [git-tag documentation](https://github.com/git/git/blob/master/Documentation/git-tag.adoc) (annotated tags for releases).
