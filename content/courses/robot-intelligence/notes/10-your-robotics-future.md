---
updated: 2026-12-05
reviewed: 2026-12-05
---

## The idea in one sentence

The best next step in robotics is **a small project you can finish**, done with curiosity, a little building, simple code and some maths, written up in a notebook as you go, because that is the same mix of work that robotics people are paid to do: designing, building, programming and testing, with a lot of checking along the way.

## The plan

The quiz for this lesson asks four things: what a good next learning step is (build a small project), which skills help (curiosity, building, simple coding and maths), how to keep learning (projects, plus a notebook of what you learn) and what careers exist (building, programming, testing and designing robots). This note checks each answer against real evidence and turns it into a plan you can start this week.

We go step by step:

1. **Where the robots are.** How many robots work in the world today, and in which jobs, so you know where the work is.
2. **What robotics people do all day.** The official task lists for two real jobs, sorted and counted with a short program.
3. **The skills under the jobs.** What "curiosity, building, simple coding and maths" means in practice, and how far this course has already taken you.
4. **Build a small project.** A ladder of projects, each one a step up from the last, and how to choose the next one.
5. **Keep a notebook that can answer questions.** Write down what you try, then use the numbers to tell a real improvement from luck.
6. **Show your work.** Turn finished projects into something other people can see.
7. **Ways into the work.** University, technician training and the self-taught route, and what each one leads to.

Then: the course's final activity, how ROS 2 fits into your next year, the common ways a learning plan goes wrong, and things to try.

Every result below comes from running the code shown, or from simple arithmetic beside it. The code needs only Python 3 and its standard library. The job task lists are copied word for word from O*NET, the US Department of Labor's database of occupations; the robot numbers come from the International Federation of Robotics. The lap times in Step 5 are made up for this note, and the note says so where they appear.

## The set-up

You have reached the last lesson of Robot Intelligence. Look back at what you can now explain:

| Lesson | What you learned | The kind of work it is |
|---|---|---|
| 1. Maps | How a robot stores a place as a grid of squares, each holding a probability | Software, perception |
| 2. Where am I? | How a robot combines odometry and sensors to find itself | Software, maths (probability) |
| 3. Planning a route | Searching a map for a short, safe path | Software, algorithms |
| 4. Dodging the unexpected | Reacting to people and obstacles in time | Software, control, testing |
| 5. Talking to robots | Turning speech into a safe action | Software, human–robot interaction |
| 6. Learning from experience | Rewards, trial and error, simulation | Software, machine learning |
| 7. Safe robots | Risk assessment, stopping distances, e-stops | Safety engineering, testing |
| 8. Robots in teams | Sharing jobs and space between robots | Software, systems |
| 9. Design your own robot | Need, requirements, comparing ideas with a scoring table, first test | Systems engineering, design |

That is a real spread. Each row is a part of the job of someone working in robotics today. The question for this lesson is: what do you do with it next?

## Step 1: where the robots are

Before planning a future in robotics, it helps to know how big the field is and where the robots actually work. The International Federation of Robotics (IFR) counts robots every year in its *World Robotics* report. Its latest figures, published in September 2026, cover 2025:

- **Factories.** About **5 million industrial robots** were working in factories around the world at the end of 2025, up 9% in a year, and "more than double the number seven years ago". Factories installed **more than 600,000** new ones during 2025, 11% more than in 2024 ([IFR, 24 Sep 2026](#sources)).
- **Where they go.** China installed 354,000 of them, 59% of the world total. The United States, Japan, the Republic of Korea and Germany follow, with India sixth (almost 10,500) and one of the fastest-growing markets ([IFR, 24 Sep 2026](#sources)).
- **Outside factories.** Sales of **professional service robots**, the ones used for work outside factories, rose 24% to almost **250,000** in 2025. The biggest group, at about 117,500 units (47%), moves goods and materials from place to place (transport and logistics), the kind of fleet you met in lesson 8. Hospitality robots that guide or inform people come second, and cleaning robots third ([IFR, 30 Sep 2026](#sources)).
- **Humanoids.** About 7,000 full-size humanoid robots (taller than 140 cm) were sold for commercial and professional use in 2025. The IFR notes that "most current applications remain specialized and often require human teleoperation" ([IFR, 30 Sep 2026](#sources)).

Two things follow for your plan. First, most robots at work today are not humanoids: they are arms in factories and wheeled robots that carry things. Those are where most jobs are now. Second, every one of those millions of machines had to be designed, built, programmed, installed, tested and kept running, and that work is done by people in many different roles.

## Step 2: what robotics people do all day

"Robotics engineer" sounds like one job. It is not. To see what the work really is, we can read the official task lists for two jobs.

O*NET is a free database of occupations run by the US Department of Labor. For each job it lists the tasks people in that job report doing, ranked by importance. Two of its jobs are about robots: **Robotics Engineers**, who "research, design, develop, or test robotic applications", and **Robotics Technicians**, who "build, install, test, or maintain robotic equipment or related automated production systems" ([O*NET 17-2199.08 and 17-3024.01](#sources)). O*NET describes jobs in the United States, but the same two roles appear in the European Union's own classification, ESCO, with very similar descriptions: robotics engineers "design and develop robotic devices and applications", and robotics engineering technicians "build, test, install and calibrate robotic equipment" ([ESCO](#sources)). The work is much the same wherever you live.

The code below holds all 24 engineer tasks and all 22 technician tasks, copied word for word. Next to each one we have written our own labels: is it designing, building, programming, testing, fixing, writing things down, research or working with people? Some tasks get two or three labels. The labels are our judgement, not O*NET's, so read them and change any you disagree with. Then the program counts them.

```python
# ---- Step 2: what robotics people do all day ----
# Task statements from O*NET OnLine (US Department of Labor), updated 2026:
# 17-2199.08 Robotics Engineers (24 tasks) and 17-3024.01 Robotics Technicians (22 tasks).
ENGINEER = [
    ('Review or approve designs, calculations, or cost estimates.', 'design'),
    ('Process or interpret signals or sensor data.', 'program'),
    ('Debug robotics programs.', 'program test'),
    ('Build, configure, or test robots or robotic applications.', 'build test'),
    ('Create back-ups of robot programs or parameters.', 'program'),
    ('Provide technical support for robotic systems.', 'people'),
    ('Design end-of-arm tooling.', 'design'),
    ('Design robotic systems, such as automatic vehicle control, autonomous vehicles, advanced displays, advanced sensing, robotic platforms, computer vision, or telematics systems.', 'design'),
    ('Supervise technologists, technicians, or other engineers.', 'people'),
    ('Design software to control robotic systems for applications, such as military defense or manufacturing.', 'design program'),
    ('Conduct research on robotic technology to create new robotic systems or system capabilities.', 'research'),
    ('Investigate mechanical failures or unexpected maintenance problems.', 'test fix'),
    ('Integrate robotics with peripherals, such as welders, controllers, or other equipment.', 'build'),
    ('Evaluate robotic systems or prototypes.', 'test'),
    ('Install, calibrate, operate, or maintain robots.', 'build test fix'),
    ('Conduct research into the feasibility, design, operation, or performance of robotic mechanisms, components, or systems, such as planetary rovers, multiple mobile robots, reconfigurable robots, or man-machine interactions.', 'research'),
    ('Document robotic application development, maintenance, or changes.', 'document'),
    ('Design automated robotic systems to increase production volume or precision in high-throughput operations, such as automated ribonucleic acid (RNA) analysis or sorting, moving, or stacking production materials.', 'design'),
    ('Write algorithms or programming code for ad hoc robotic applications.', 'program'),
    ('Make system device lists or event timing charts.', 'document'),
    ('Design or program robotics systems for environmental clean-up applications to minimize human exposure to toxic or hazardous materials or to improve the quality or speed of clean-up operations.', 'design program'),
    ('Plan mobile robot paths and teach path plans to robots.', 'program'),
    ('Design robotics applications for manufacturers of green products, such as wind turbines or solar panels, to increase production time, eliminate waste, or reduce costs.', 'design'),
    ('Automate assays on laboratory robotics.', 'program'),
]
TECHNICIAN = [
    ('Make repairs to robots or peripheral equipment, such as replacement of defective circuit boards, sensors, controllers, encoders, or servomotors.', 'fix'),
    ('Troubleshoot robotic systems, using knowledge of microprocessors, programmable controllers, electronics, circuit analysis, mechanics, sensor or feedback systems, hydraulics, or pneumatics.', 'test fix'),
    ('Install, program, or repair programmable controllers, robot controllers, end-of-arm tools, or conveyors.', 'build program fix'),
    ('Maintain service records of robotic equipment or automated production systems.', 'document'),
    ('Modify computer-controlled robot movements.', 'program'),
    ('Perform preventive or corrective maintenance on robotic systems or components.', 'fix'),
    ('Align, fit, or assemble components, using hand tools, power tools, fixtures, templates, or microscopes.', 'build'),
    ('Attach wires between controllers.', 'build'),
    ('Evaluate the efficiency and reliability of industrial robotic systems, reprogramming or calibrating to achieve maximum quantity and quality.', 'test program'),
    ('Test performance of robotic assemblies, using instruments such as oscilloscopes, electronic voltmeters, or bridges.', 'test'),
    ('Train customers or other personnel to install, use, or maintain robots.', 'people'),
    ('Build or assemble robotic devices or systems.', 'build'),
    ('Document robotics test procedures and results.', 'test document'),
    ('Assist engineers in the design, configuration, or application of robotic systems.', 'design people'),
    ('Install new robotic systems in stationary positions or on tracks.', 'build'),
    ('Program complex robotic systems, such as vision systems.', 'program'),
    ('Develop robotic path motions to maximize efficiency, safety, and quality.', 'program'),
    ('Fabricate housings, jigs, fittings, or fixtures, using metalworking machines.', 'build'),
    ('Train robots, using artificial intelligence software or interactive training techniques, to perform simple or complex tasks, such as designing and carrying out a series of iterative tests of chemical samples.', 'program test'),
    ('Inspect installation sites.', 'test'),
    ('Maintain inventories of robotic production supplies, such as sensors or cables.', 'document'),
    ('Develop three-dimensional simulations of automation systems.', 'program'),
]

# Each task carries our own labels (one task can have several). You may
# disagree with a label: change it and run again.
GROUPS = ["design", "build", "program", "test", "fix", "document", "research", "people"]

for name, tasks in (("Robotics engineer", ENGINEER), ("Robotics technician", TECHNICIAN)):
    counts = {g: 0 for g in GROUPS}
    for task, labels in tasks:
        for g in labels.split():
            counts[g] += 1
    print(f"{name}: {len(tasks)} tasks")
    for g in sorted(GROUPS, key=lambda g: -counts[g]):
        print(f"  {g:9s} {counts[g]:2d}  {'#' * counts[g]}")
    checking = sum(1 for _, labels in tasks if "test" in labels.split() or "document" in labels.split())
    print(f"  tasks that involve testing or writing things down: {checking} of {len(tasks)}")
    print()

```

```text
Robotics engineer: 24 tasks
  program    8  ########
  design     7  #######
  test       5  #####
  build      3  ###
  fix        2  ##
  document   2  ##
  research   2  ##
  people     2  ##
  tasks that involve testing or writing things down: 7 of 24

Robotics technician: 22 tasks
  program    7  #######
  build      6  ######
  test       6  ######
  fix        4  ####
  document   3  ###
  people     2  ##
  design     1  #
  research   0  
  tasks that involve testing or writing things down: 8 of 22

```

### What the counts say

**The quiz answer holds up.** Designing, building, programming and testing all appear in both jobs. "Careers in robotics include building, programming, testing and designing robots" is a fair summary of the official lists.

**The two jobs lean different ways.** The engineer's list leans towards programming (8 tasks) and design (7): "Design robotic systems", "Design software to control robotic systems", "Write algorithms or programming code". The technician's list also has the most programming tasks (7), but it leans towards hands-on work far more than the engineer's: building (6), testing (6) and fixing (4): "Make repairs to robots", "Troubleshoot robotic systems", "Align, fit, or assemble components". Design appears only once. Both write programs. Only the engineer's list mentions research.

**Checking is a large part of both.** In each job, roughly a third of the tasks (7 of 24, 8 of 22) are about testing something or writing it down: "Debug robotics programs", "Evaluate robotic systems or prototypes", "Test performance of robotic assemblies, using instruments such as oscilloscopes", "Document robotics test procedures and results". This is why the quiz pairs projects with a notebook. Testing and recording are not chores around the real work; they are the real work, and you can practise them from your very first project.

**Many more jobs touch robots.** These two lists are only the jobs with "robotics" in their name. A software engineer who writes the perception code for a warehouse robot, an electronics engineer who designs its motor drivers, a safety engineer who signs off its risk assessment (lesson 7), a field engineer who sets up a fleet in a new building (lesson 8) and a product manager who decides what it should do next (lesson 9) all work in robotics too. ESCO also has occupations such as mechatronics engineer and automation engineer whose work overlaps heavily with robotics ([ESCO](#sources)).

### The tools people list

O*NET also lists software used in the job, much of it taken from job advertisements. Among them: Python, C++, C, Linux, Git (for keeping track of changes to code), MATLAB and Simulink, the Gazebo robot simulator, and computer-aided design programs such as SolidWorks and AutoCAD. Both lists include PLC software, which programs the controllers that run factory machines; the technician list adds ABB RobotStudio, a simulator for one maker's industrial arms ([O*NET](#sources)). You do not need all of these. You need one programming language, a way to save your work, and one tool for drawing or simulating, and you can start all three for free.

## Step 3: the skills under the jobs

The quiz says the skills that help are "curiosity, building, simple coding and maths". Here is what each one looks like in practice, and where you already stand.

**Curiosity** is the habit of asking "why did it do that?" and then finding out. In lesson 4 you met "ghost obstacles": a robot that keeps steering round a person who has already walked away. A curious engineer does not just restart the robot; she finds out why the map never cleared. Curiosity is also reading: a datasheet, a paper, a bug report. It is the one skill that keeps the others growing.

**Building** means turning an idea into a real thing that works: wiring a sensor, mounting a motor, choosing a battery (lesson 9's budgets), or putting a simulated robot together from a description file. It includes the unglamorous parts, such as cable tidiness and labelling, because a robot that is easy to fix gets fixed.

**Simple coding** is enough to start. Every lesson in this course used short Python programs, with at most one common library (NumPy). Real robots also use C and C++ for code that must run fast or on small chips, and the R2BOT [C++ for robotics](/atlas/concept/c-plus-plus-robotics) and [Python for robotics](/atlas/concept/python-robotics) entries explain when each one fits. The next big step is learning one robot software framework, and for most people that is ROS 2 (see "How ROS 2 fits" below).

**Maths** is the one people worry about most, so here is exactly which maths this course used:

- **Arithmetic and ratios**: speeds, times, battery energy, stopping distances (lessons 4, 7, 9).
- **Geometry and trigonometry**: angles, distances, where a sensor beam lands (lessons 1, 2).
- **Probability**: how sure a robot is of its position, how often a test passes by luck (lessons 2, 6, 9, and Step 5 below).
- **Search**: finding a shortest route on a grid, step by step (lessons 3, 8).

Next come **vectors and matrices** (how a robot arm's joints combine into a hand position, see [kinematics](/atlas/concept/kinematics)) and a little **calculus** (how controllers react to change, see [PID control](/atlas/concept/pid-controller)). You do not need them all before you start building. Most people learn the maths when a project needs it, and remember it better that way.

## Step 4: build a small project

The quiz's first answer is the most important one: **a good next learning step is to build a small project**. Not a big one. A small project you finish teaches you more than a big one you abandon, because the last part of any project (making it reliable, writing it up, fixing the thing that only fails on Tuesdays) is where a lot of the learning happens.

Here is a ladder of projects. Each rung uses what the one below taught you, and each one looks like a part of a real robotics job.

| Rung | Project | What it teaches | Real job it resembles |
|---|---|---|---|
| 1 | Read a sensor and react: a light that turns on when something is close | Wiring, reading a datasheet, a first program on a microcontroller | Technician: "Attach wires between controllers" |
| 2 | A robot that follows a line or avoids walls | The sense–think–act loop, tuning, measuring | Technician and engineer: "Test performance of robotic assemblies" |
| 3 | A simulated robot in ROS 2 that drives to a goal | Robot software, maps, planning (lessons 1–4) | Engineer: "Plan mobile robot paths" |
| 4 | Your lesson 9 paper design, built as a rough prototype | Requirements, budgets, the riskiest-first test | Engineer: "Evaluate robotic systems or prototypes" |
| 5 | A small robot or tool for a real person's real need | Everything, plus listening to a user | The whole job |

R2BOT has guided builds for several rungs: an [obstacle avoider](/build/obstacle-avoider) and a [line follower](/build/line-follower) for rung 2, a [ROS 2 navigation robot](/build/ros2-nav-robot) for rung 3 (written for ROS 2 Humble), and the [Pip](/courses/build-your-first-robot-pip) and [Ari](/courses/robot-arms-build-ari) video courses, which build a small wheeled robot and a robot arm from parts. If you have no parts yet, the [simulators](/visualizer) let you start rung 2 thinking in a browser: tune a controller in the [PID tuner](/visualizer/pid) or try a planner in [A* Pathfinder](/visualizer/astar).

### How to choose your next project

Three questions, all from lesson 9, work for learning projects too:

1. **What will I be able to do when it is finished that I cannot do now?** If the answer is "nothing new", pick something one rung higher.
2. **What is the smallest version that still teaches that?** Cut everything else. A line follower does not need Bluetooth.
3. **How will I know it works?** Write one number you can check before you start: "completes the track 10 times in a row", "stops within 20 cm of the wall". This is a requirement, exactly as in lesson 9.

A project at the right size usually takes a few weekends, not a few months. If it is taking much longer, find the smallest piece that works and finish that.

## Step 5: keep a notebook that can answer questions

The quiz's third answer pairs projects with "a notebook of what you learn". Step 2 showed why: writing down tests and results is a large part of real robotics work. A good notebook does two jobs. It helps you remember, and it lets you answer questions with evidence instead of memory.

A useful entry is short. Write the date, what you are trying to find out, what you changed, what you measured, and what you concluded. For example:

> **5 Dec.** Question: does a higher steering gain make the line follower faster? Change: Kp 0.8 → 1.2. Kept the same: track, battery (charged to full), floor. Measured: 10 laps each, stopwatch from the start line. Result: see below. Next: try Kp 1.5 and watch for wobbling on the tight bend.

Now suppose the notebook holds these lap times. **They are made up for this note**, but they are the kind of numbers a small robot really produces: never the same twice.

```python
# ---- Step 5: a notebook that can answer a question ----
import random, statistics

# Lap times (seconds) of a small line-following robot on the same track.
# Made-up numbers for this note. Entry 1: before a change. Entry 2: after
# turning the steering gain up (Kp 0.8 -> 1.2), same battery, same track.
before = [14.2, 13.8, 14.9, 14.1, 13.6, 14.4, 15.0, 13.9, 14.3, 14.6]
after  = [13.5, 13.9, 13.2, 14.6, 13.4, 13.7, 13.1, 14.0, 13.6, 13.3]

def summary(label, xs):
    print(f"{label}: n={len(xs)}  mean={statistics.mean(xs):.2f} s  "
          f"spread (sd)={statistics.stdev(xs):.2f} s  best={min(xs)}  worst={max(xs)}")

summary("before", before)
summary("after ", after)
gain = statistics.mean(before) - statistics.mean(after)
print(f"after is faster by {gain:.2f} s on average")

def chance_of_gain_by_luck(a, b, trials=100000, seed=1):
    # Permutation test: if the change did nothing, the labels "before" and
    # "after" are arbitrary. Shuffle them many times and count how often a
    # gain at least this big appears by luck alone.
    rng = random.Random(seed)
    observed = statistics.mean(a) - statistics.mean(b)
    pooled = a + b
    hits = 0
    for _ in range(trials):
        rng.shuffle(pooled)
        x, y = pooled[:len(a)], pooled[len(a):]
        # (the tiny 1e-9 keeps exact ties, which rounding could otherwise drop)
        if statistics.mean(x) - statistics.mean(y) >= observed - 1e-9:
            hits += 1
    return hits / trials

print(f"chance of a gain this big by luck (10 laps each): {chance_of_gain_by_luck(before, after):.4f}")
# What if we had only written down the first three laps of each?
print(f"chance of a gain this big by luck (3 laps each):  {chance_of_gain_by_luck(before[:3], after[:3]):.4f}")
print(f"  first 3 laps: before mean {statistics.mean(before[:3]):.2f} s, after mean {statistics.mean(after[:3]):.2f} s")
```

```text
before: n=10  mean=14.28 s  spread (sd)=0.46 s  best=13.6  worst=15.0
after : n=10  mean=13.63 s  spread (sd)=0.45 s  best=13.1  worst=14.6
after is faster by 0.65 s on average
chance of a gain this big by luck (10 laps each): 0.0032
chance of a gain this big by luck (3 laps each):  0.1008
  first 3 laps: before mean 14.30 s, after mean 13.53 s
```

The new gain looks better: 0.65 seconds faster on average. But the laps also vary by about half a second on their own (that is the "spread", or standard deviation, sd, in the output), so how do you know the difference is the change and not luck?

The program answers that with a **permutation test**. If the new gain did nothing, then "before" and "after" are just labels, and shuffling them should make gains this big quite often. It shuffles 100,000 times and counts. With 10 laps each, a gain of 0.65 s or more came up by luck only about 3 times in 1,000 (0.0032). That is good evidence that the change helped.

Now look at what happens with only **3 laps each**. The first three laps make the new gain look even better, 0.77 s faster. But a gain at least that big came up by pure luck about 1 time in 10 (0.1008), which is not convincing at all. With 3 laps each there are only 20 different ways to split six times into two groups, so even a perfect result could not get below 1 in 20. Few tries can mislead you in either direction, which is the same lesson as "ten out of ten is not proof" in lesson 9.

This is the habit that separates a robotics engineer from a hobbyist who only tinkers: **change one thing, measure several times, write it down, and check whether the difference is bigger than the noise**. You can do it from your very first project.

### Reading your notebook again

A notebook also helps you remember, but only if you read it again. Research on learning has found this many times: practice spread out over days or weeks leads to better long-term memory than the same amount of practice crammed into one session. A large review of hundreds of experiments by Cepeda and colleagues found this "spacing effect" again and again, and also found that the best gap between reviews grows with how long you want to remember something ([Cepeda et al., 2006](#sources)). So a simple routine works: reread this week's notebook entries at the end of the week, and skim the month at the end of the month. When a new project needs an old idea, your own notes, with your own mistakes in them, will be faster to use than any textbook.

## Step 6: show your work

A finished project that nobody can see helps you learn. A finished project that others can see also helps you get your next opportunity, whether that is a place on a team, a university course or a job. You do not need a website. A free code-hosting account and a short write-up are enough:

- **A one-paragraph summary.** What the robot does, for whom, and the one number that shows it works.
- **A short video.** Thirty seconds of the robot doing its job, including a failure if you can show how you fixed it.
- **The code and a parts list**, so someone else could rebuild it.
- **Your notebook's best page.** A test you ran, the numbers, and what you changed because of them. Someone who reads it learns how you think, which matters more than how polished the robot looks.
- **What you would do next.** Honest limits show that you understand the system.

Teams and competitions are another way to build and show skills, and to meet people who know more than you. Large international ones include [FIRST](https://www.firstinspires.org/) and the [World Robot Olympiad](https://wro-association.org/); many universities and cities also run their own robotics clubs. The [Robot competitions and first projects](/courses/how-robots-really-work/10-robot-competitions-and-first-projects) lesson covers them in more detail.

## Step 7: ways into the work

There is more than one way in, and each leads to a different kind of first job.

- **University.** Most robotics engineers have a degree. O*NET puts Robotics Engineers in its "Job Zone Four", where most jobs "require a four-year bachelor's degree, but some do not" ([O*NET](#sources)). Robotics is built on several subjects, so people arrive from mechanical engineering, electrical and electronic engineering, computer science, mechatronics and physics, as well as dedicated robotics degrees. Pick the subject you most enjoy; you can add the others through projects.
- **Technician training.** Robotics Technicians sit in O*NET's "Job Zone Three", where most jobs "require training in vocational schools, related on-the-job experience, or an associate's degree" (in the US, a two-year college qualification) ([O*NET](#sources)). Technicians build, install, test and repair real robots every day, and many move into engineering later with that experience behind them.
- **Software first.** Much of a modern robot is software. People who are good programmers and learn robot software (ROS 2, simulation, perception) can move into robotics teams, especially in companies that build mobile robots and robot software.
- **Research.** University labs and company research groups push the field forward: new ways for robots to learn (lesson 6) or work in teams (lesson 8). This path usually goes through a master's degree or a PhD.

The details vary by country: what a degree is called, how long it takes, and how technicians are trained. What stays the same everywhere is what Step 2 showed: employers want people who can design, build, program and test, and who can show that they have done it.

R2BOT's [Career paths](/careers) page sets out roadmaps for four levels, from a first project to research, with the concepts to learn and projects to build at each one. The video lesson [What a robotics engineer really does](/courses/how-robots-really-work/09-what-a-robotics-engineer-really-does) shows a working day.

## The final activity: design your own robot on paper

The course ends with one activity that uses everything you have learned: **design your own robot on paper**. Write its job in one sentence, list its parts (what it senses, decides and does), and describe a first small test.

Lesson 9 showed the full method on a tennis-ball collector. Here is the short version as a checklist for your page:

1. **The need, in one sentence.** Who has the problem, and how you will know it is solved. A problem, not a machine.
2. **Two or three "shall" requirements, each with a number.** "Shall finish within 15 minutes", "shall stop within 0.5 m of a person".
3. **Sense, decide, act.** A small table: what it must notice, what it must choose, what it must do, and which part does each.
4. **One safety line.** What is the worst thing it could do, and what stops that? (Lesson 7.)
5. **The riskiest guess, and a first small test for it.** The guess that would hurt most if it were wrong, and the quickest test that could prove it wrong, with how many tries you need.

Keep the page in your notebook. If you build the robot later, that page is your first entry.

## How ROS 2 fits into your next year

ROS 2 is the most widely used open-source software framework for connecting a robot's sensors, planners and motors; it appeared in several lessons of this course (lesson 4's Collision Monitor, lesson 8's namespaces). **Jazzy Jalisco** is a long-term-support release, supported until May 2029, and its top-tier ("Tier 1") platforms are Ubuntu 24.04 and Windows 10 ([REP 2000](#sources)). The newest long-term-support release, Lyrical Luth (May 2026), runs until May 2031 ([ROS 2 releases](#sources)). Most tutorials, including R2BOT's, still use Jazzy or the older Humble, and the ideas carry over almost unchanged from one release to the next.

A good order is: the official beginner tutorials ([ROS 2 documentation](#sources)), which use a small 2D simulator called turtlesim, then topics and services (see [ROS 2 topics](/atlas/concept/ros2-topics)), then a simulated mobile robot with Nav2, then your own robot. R2BOT's [ROS 2 overview](/atlas/concept/ros2), the [ROS 2 fixes](/ros2) collection and the [Wire](/academy/wire) and [Forge](/academy/forge) Academy tracks follow the same path in writing.

Later, once you know some vectors and matrices, *Modern Robotics* by Kevin Lynch and Frank Park (Cambridge University Press, 2017) covers the maths and mechanics underneath. It has a free preprint and matching online courses; the roboticist Matthew Mason describes it on the book's page as written "with a clarity that makes it accessible to undergraduate students" ([Modern Robotics](#sources)).

## When it goes wrong

- **Waiting until you feel ready.** Nobody does. The quiz's wrong answer "wait for years" is a real trap; start rung 1 this week.
- **Starting too big.** A walking humanoid as a first project usually ends half-built. Climb the ladder (Step 4).
- **Only watching.** Videos and notes explain ideas; only building tests whether you understood them. Watch one lesson, then make something.
- **Changing three things at once.** Then you cannot tell which change helped. Change one, measure, write it down (Step 5).
- **Trusting one good run.** Three laps can mislead you; measure enough times to beat the noise (Step 5).
- **Never finishing.** Ten half-built robots show less than one finished and written up (Step 6).
- **Learning alone.** Ask questions in clubs, forums and teams. The quiz's wrong answer "never ask questions" is wrong for a reason: robotics is team work (Step 2's "people" tasks).

## Going further

- **What the jobs involve.** Read the full O*NET pages for [Robotics Engineers](https://www.onetonline.org/link/details/17-2199.08) and [Robotics Technicians](https://www.onetonline.org/link/details/17-3024.01): tasks, tools, skills and related jobs ([Sources](#sources)).
- **Where the field is going.** The IFR's yearly *World Robotics* press releases give the numbers behind the headlines.
- **The next course.** Every R2BOT [course](/courses) is free. If you have not built anything yet, [Build your first robot: Pip](/courses/build-your-first-robot-pip) is the natural next step after this course. For cameras, try [Robot Vision](/courses/robot-vision); for arms, [Robot Arms: Build Ari](/courses/robot-arms-build-ari).
- **The written tracks.** The Academy's [Spark](/academy/spark), [Wire](/academy/wire), [Forge](/academy/forge) and [Edge](/academy/edge) tracks go from first ideas to ROS 2, navigation and AI on robots.
- **Daily practice.** The [Daily Challenge](/challenge) is one short robotics question a day, a small habit that keeps ideas fresh.

## Try it

- **Your own labels.** In Step 2, change the labels on five tasks you disagree with and run the program again. Does the engineer's list still lean towards programming and design? Does the technician's still have more building and fixing than the engineer's?
- **A third job.** Look up another job on O*NET, such as Mechatronics Engineers or Electro-Mechanical and Mechatronics Technologists and Technicians, add its tasks with your own labels, and compare.
- **Your own laps.** Time something you can repeat ten times: a toy car down a ramp, your walk to school, a program's run time. Change one thing and measure ten more. Put your numbers into Step 5's `before` and `after` lists. Is your difference bigger than the noise?
- **How many tries?** In Step 5, try 5 laps each (`before[:5]` and `after[:5]`). Is the gain convincing yet?
- **Your plan.** Write three lines in your notebook: the rung you are on, the next project, and the one number that will tell you it works. Put a date next to it.

## What's next

This is the last lesson of Robot Intelligence. You can now explain how a robot remembers a place, finds itself, plans a route, dodges people, understands a request, learns, stays safe, shares work and gets designed in the first place. Do the final activity, pick your next rung, and start your notebook today. Then choose your next course from the [course path](/courses).

## Sources

1. International Federation of Robotics, ["Five Million Robots now Operate in Factories Globally"](https://ifr.org/ifr-press-releases/news/five-million-robots-now-operate-in-factories-globally), press release for *World Robotics 2026*, Frankfurt, 24 September 2026: operational stock of industrial robots up 9% to a record 5 million units in 2025; more than 600,000 installed, an 11% jump; "more than double the number seven years ago"; China 354,000 installations, 59% of global deployments; the United States, Japan, Republic of Korea, Germany and India in the top six; India almost 10,500 units, sixth place.
2. International Federation of Robotics, ["Global Sales of Professional Service Robots Surge 24%"](https://ifr.org/ifr-press-releases/news/global-sales-of-professional-service-robots-surge-24-percent), press release for *World Robotics 2026 Service Robots*, Frankfurt, 30 September 2026: almost 250,000 professional service robots in 2025, up 24%; transport and logistics 117,500 units, 47%; hospitality second, cleaning third; about 7,000 full-size humanoids (above 140 cm) sold in 2025; "most current applications remain specialized and often require human teleoperation".
3. O*NET OnLine, US Department of Labor, Employment and Training Administration, [17-2199.08 Robotics Engineers](https://www.onetonline.org/link/details/17-2199.08) (updated 2026): summary "Research, design, develop, or test robotic applications"; the 24 task statements used in Step 2; software skills including Python, C++, C, Linux, Git, MATLAB, Simulink, Gazebo, SolidWorks, AutoCAD; Job Zone Four ("Most of these occupations require a four-year bachelor's degree, but some do not"). Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
4. O*NET OnLine, US Department of Labor, Employment and Training Administration, [17-3024.01 Robotics Technicians](https://www.onetonline.org/link/details/17-3024.01) (updated 2026): summary "Build, install, test, or maintain robotic equipment or related automated production systems"; the 22 task statements used in Step 2; software including PLC software and ABB RobotStudio; Job Zone Three ("Most occupations in this zone require training in vocational schools, related on-the-job experience, or an associate's degree"). Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
5. European Commission, ESCO (European Skills, Competences, Qualifications and Occupations), occupations [robotics engineer](http://data.europa.eu/esco/occupation/551a6797-3ca9-41fc-9dca-9a982a8fd8a6) ("design and develop robotic devices and applications in combination with mechanical engineering principles") and [robotics engineering technician](http://data.europa.eu/esco/occupation/7833d5cd-873d-4fdd-b2f8-9762d68494a7) ("build, test, install and calibrate robotic equipment"); mechatronics engineer and automation engineer as separate, overlapping occupations.
6. N. J. Cepeda, H. Pashler, E. Vul, J. T. Wixted and D. Rohrer, "Distributed practice in verbal recall tasks: A review and quantitative synthesis", *Psychological Bulletin* 132(3):354–380, 2006, [doi:10.1037/0033-2909.132.3.354](https://doi.org/10.1037/0033-2909.132.3.354).
7. Open Robotics, [REP 2000: ROS 2 Releases and Target Platforms](https://github.com/ros-infrastructure/rep/blob/master/rep-2000.rst): Jazzy Jalisco, May 2024 – May 2029; Tier 1 on Ubuntu Noble (24.04) amd64 and arm64 and Windows 10 (VS2019) amd64.
8. ROS 2 documentation, [Releases](https://docs.ros.org/en/rolling/Releases.html) (read in the [ros2_documentation source](https://github.com/ros2/ros2_documentation/blob/rolling/source/Releases.rst)): Lyrical Luth, released 22 May 2026, end of life May 2031; Jazzy Jalisco, May 2029; Humble Hawksbill, May 2027.
9. ROS 2 documentation, [Tutorials](https://docs.ros.org/en/jazzy/Tutorials.html) (Jazzy; read in the [ros2_documentation source](https://github.com/ros2/ros2_documentation/tree/jazzy/source/Tutorials)): the beginner command-line and client-library tutorials, including "Using turtlesim, ros2, and rqt".
10. K. M. Lynch and F. C. Park, *Modern Robotics: Mechanics, Planning, and Control*, Cambridge University Press, 2017, ISBN 9781107156302; [book page with the free preprint and online courses](https://hades.mech.northwestern.edu/index.php/Modern_Robotics) (Matthew T. Mason, Carnegie Mellon University: "with a clarity that makes it accessible to undergraduate students").
