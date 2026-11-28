---
updated: 2026-11-29
reviewed: 2026-11-29
---

## The idea in one sentence

A robot "thinks" by turning numbers from its sensors into numbers for its motors, many times a second, and it can do that in four main ways: by following **rules**, by using a **map to plan**, by **measuring and correcting** with feedback, and by **learning** from examples; real robots mix all four.

## Sense, think, act

In the last lesson you met sensors. Now follow Dot, a small robot vacuum, through one morning. Nobody steers Dot, yet the floor gets clean. That works because Dot runs the same loop over and over:

1. **Sense.** Read the sensors: the bumper switch, the cliff sensors pointing at the floor, the wheel encoders, the battery level.
2. **Think.** Decide what to do with those readings.
3. **Act.** Send commands to the motors: drive, turn, spin the brushes.

Then it goes round again, because the world keeps changing: a chair is moved, a sock lands on the floor, the battery runs down. Each pass is a fresh chance to notice and correct.

## The controller: a robot's brain

The "think" step happens in the **controller**, a computer on board. In a small robot it is often a microcontroller, a whole computer on one chip; bigger robots add a more powerful computer for maps and cameras.

The controller does not understand "chair". It sees numbers coming in, such as *bumper = 1* or *distance = 0.42 m*, and produces numbers going out, such as *left wheel speed = 0.2 m/s*. The four ways below are four recipes for turning one into the other.

## Way 1: rules (if this, then that)

The simplest recipe is a list of rules:

- If the bumper is pressed, back up and turn.
- If a cliff sensor sees no floor, stop and turn away.
- If the battery is low, head for the dock.

Rules are easy to read, easy to test and behave the same way every time, so many robots still use them, especially for safety. Early Roombas worked without a map, moving in a pseudorandom pattern that covered each part of the floor about three times, in three different ways. It works, but iRobot said this way of moving could not clean more than about three rooms, and rules only cover what the programmer thought of.

## Way 2: maps and plans

With a map, a robot can choose where to go instead of wandering. Building the map is hard, because the robot must work out where it is on the map while still drawing it. Doing both at once is called **SLAM** (simultaneous localisation and mapping). In 2015, for example, iRobot gave its Roomba 980 a camera and visual SLAM, so it could map a home, remember where it had stopped, recharge and then finish the job.

With a map, a **planner** searches for a route, the way a maps app finds one through streets. If something new blocks the way, the robot marks it and **replans**. A plan is only as good as the map, and the world keeps changing under it.

## Way 3: feedback (measure, compare, correct)

A plan says "drive straight for two metres". But a wheel slips on a rug, one motor is a little weaker, the floor slopes. Sending the command and hoping is **open-loop** control, and the error adds up.

**Feedback** fixes this with three steps, repeated many times a second:

1. **Measure** what is really happening (the encoders say the left wheel is turning slower).
2. **Compare** it with what should be happening. The difference is the **error**.
3. **Correct** by changing the command in proportion to the error (more power to the left wheel).

Because the robot checks its result, this is **closed-loop** control: the same idea as cruise control opening the throttle when a car slows uphill.

## Way 4: learning from examples

Some problems are too messy for hand-written rules. Try writing a rule that tells a sock from a charging cable in a camera image, in any light, from any angle. Instead, engineers use **machine learning**: show a program many labelled examples, and it adjusts itself until it gets them right. The result, often a **neural network**, turns an image's numbers into a label like "cable".

**Reinforcement learning** learns by trial and error instead: the robot tries actions, gets a reward for good outcomes and gradually prefers what earned it, often in simulation first, because training on a real robot is complicated and expensive.

Learned skills handle what rules cannot, but they are harder to test: you cannot simply read the rules out of a neural network. So a learned part usually sits inside rules and feedback that keep the robot safe.

## Four ways together

Dot uses all four in one minute. A learned model spots a cable (**learning**). A rule says never drive over a cable (**rules**). The planner finds a way round to the next room (**maps and plans**). A feedback loop on each wheel keeps Dot on that route (**feedback**). Almost every real robot, from a vacuum to a self-driving car, mixes recipes like this.

## Going further

- **Reactive and deliberative.** Shakey (SRI, 1966–1972) sent its camera and touch-sensor data to a large remote computer, which planned waypoints around obstacles and sent movement commands back: sense, plan, then act. In 1986 Rodney Brooks proposed a different split: instead of one chain from sensing through planning to acting, [layers of simple behaviours](https://doi.org/10.1109/JRA.1986.1087032) stacked by level of competence, where higher layers can take control from lower ones. Textbooks call these two kinds of function **reactive** (sensing straight to acting) and **deliberative** (planning ahead). Many robots combine them: a fast loop for safety and control beneath a slower one that plans.
- **Loops at different speeds.** In the default configuration of Nav2, the ROS 2 navigation stack, the path-following controller runs at 20 Hz, the behaviour tree is ticked every 10 ms and the global path is replanned once a second.
- **State machines and behaviour trees.** A **finite-state machine** gives the robot states (*cleaning*, *docking*, *charging*) and the events that move it between them. A **behaviour tree** arranges tasks with built-in fallbacks ("if this fails, try that"), so large behaviours stay easy to change; [Nav2 is organised around one](https://arxiv.org/abs/2003.00368).
- **Dijkstra and A\*.** [Dijkstra's algorithm](https://doi.org/10.1007/BF01386390) (1959) finds the shortest path by always expanding the cheapest point reached so far. [A\*](https://doi.org/10.1109/TSSC.1968.300136) (Hart, Nilsson and Raphael, 1968, from the Shakey project) adds an estimate of the distance left; if that estimate never overestimates, A\* still finds the shortest path, usually while searching far fewer points. Nav2's default planner, NavFn, runs Dijkstra unless `use_astar` is set.
- **SLAM as estimation.** SLAM [estimates the robot's position and the map together](https://doi.org/10.1109/MRA.2006.1638022), both uncertain. Recognising a place seen before after a long trip (*loop closure*) is especially hard, and matching the wrong place can corrupt the map.
- **PID.** The most common feedback controller adds three terms: **P**roportional to the error now, **I**ntegral of past error (removes a steady offset) and **D**erivative of the error (damps overshoot). Tuning the gains trades speed against wobble.
- **Learned control on real hardware.** In a [2019 *Science Robotics* paper](https://doi.org/10.1126/scirobotics.aau5872), researchers trained a neural-network policy for the ANYmal quadruped by reinforcement learning in simulation, then ran it on the real robot: it ran faster than before and could recover from falls.

## Try it

- Step through the loop and break one stage: [Sense–Think–Act demo](/visualizer/sense-think-act). Then watch a route being searched: [A\* pathfinding](/visualizer/astar), and tune a feedback loop: [PID visualizer](/visualizer/pid).
- Quick Lessons: [state machine](/shorts/state-machine), [behaviour tree](/shorts/behavior-tree) and [feedback control](/shorts/feedback-control).
- Read more in the Atlas: [sense–think–act loop](/atlas/concept/sense-think-act-loop), [finite-state machine](/atlas/concept/finite-state-machine), [behaviour trees](/atlas/concept/behavior-trees), [SLAM](/atlas/concept/slam), [path planning](/atlas/concept/path-planning), [A\* algorithm](/atlas/concept/a-star-algorithm), [feedback loop](/atlas/concept/feedback-loop), [PID controller](/atlas/concept/pid-controller), [reinforcement learning](/atlas/concept/reinforcement-learning), [Roomba](/atlas/robot/roomba) and [Shakey](/atlas/robot/shakey).

## Sources

1. E. Ackerman and E. Guizzo, ["iRobot Brings Visual Mapping and Navigation to the Roomba 980"](https://spectrum.ieee.org/irobot-brings-visual-mapping-and-navigation-to-the-roomba-980), IEEE Spectrum, 16 September 2015 (earlier Roombas navigated pseudorandomly without a map, covering the floor about three times; the 980 uses a camera and VSLAM, and can remember where it left off, recharge and finish).
2. R. A. Brooks, ["A robust layered control system for a mobile robot"](https://doi.org/10.1109/JRA.1986.1087032), *IEEE Journal on Robotics and Automation*, 2(1), 14–23, 1986.
3. R. R. Murphy, [*Introduction to AI Robotics*](https://www.penguinrandomhouse.com/books/657816/introduction-to-ai-robotics-second-edition-by-robin-r-murphy/), 2nd edition, MIT Press (Bradford Books), 2019 (reactive and deliberative functions).
4. Computer History Museum, ["Shakey"](https://www.computerhistory.org/revolution/artificial-intelligence-robotics/13/289), Revolution exhibition (SRI, 1966–1972; remote computer planned waypoints; A\* developed for it).
5. P. E. Hart, N. J. Nilsson and B. Raphael, ["A Formal Basis for the Heuristic Determination of Minimum Cost Paths"](https://doi.org/10.1109/TSSC.1968.300136), *IEEE Transactions on Systems Science and Cybernetics*, 4(2), 100–107, 1968.
6. E. W. Dijkstra, ["A note on two problems in connexion with graphs"](https://doi.org/10.1007/BF01386390), *Numerische Mathematik*, 1, 269–271, 1959.
7. H. Durrant-Whyte and T. Bailey, ["Simultaneous localization and mapping: part I"](https://doi.org/10.1109/MRA.2006.1638022), *IEEE Robotics & Automation Magazine*, 13(2), 99–110, 2006.
8. K. J. Åström and R. M. Murray, [*Feedback Systems: An Introduction for Scientists and Engineers*](https://fbswiki.org/), 2nd edition, Princeton University Press, 2021 (open and closed loop, cruise control, PID as the most common technique, integral action removing steady-state error).
9. M. Colledanchise and P. Ögren, [*Behavior Trees in Robotics and AI: An Introduction*](https://arxiv.org/abs/1709.00084), CRC Press, 2018.
10. S. Macenski, F. Martín, R. White and J. Ginés Clavero, ["The Marathon 2: A Navigation System"](https://arxiv.org/abs/2003.00368), IROS 2020 (Nav2 uses a behaviour tree), and the Nav2 default [parameters](https://github.com/ros-navigation/navigation2/blob/main/nav2_bringup/params/nav2_params.yaml) and [navigation behaviour tree](https://github.com/ros-navigation/navigation2/blob/main/nav2_bt_navigator/behavior_trees/navigate_to_pose_w_replanning_and_recovery.xml) (20 Hz controller, 10 ms tick, 1 Hz replanning, NavFn `use_astar: false`).
11. R. S. Sutton and A. G. Barto, [*Reinforcement Learning: An Introduction*](http://incompleteideas.net/book/the-book-2nd.html), 2nd edition, MIT Press, 2018.
12. J. Hwangbo et al., ["Learning agile and dynamic motor skills for legged robots"](https://doi.org/10.1126/scirobotics.aau5872), *Science Robotics*, 4(26), 2019 (trained in simulation because real-robot training is complicated and expensive; faster running, recovery from falls).
