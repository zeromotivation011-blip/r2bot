---
updated: 2026-11-29
reviewed: 2026-11-29
---

## The idea in one sentence

Instead of a person writing a rule for every situation, a learning robot **improves from experience**: it tries something, finds out how well it went (from a label, a demonstration or a reward), and adjusts itself, usually over thousands or millions of tries, many of them in simulation.

## Too many cases for rules

In lesson 5 Dot followed rules such as *if the bumper is pressed, back up and turn*. Rules are clear and easy to check, and for a vacuum on a flat floor they go a long way.

Now try writing the rules for the walking robot from the last lesson. How far should the left knee bend on wet grass? On gravel? On a slope of 12°, carrying a bag, after a push from the right? Every surface, load and push needs its own answer, and the combinations never end. This is the problem the video starts from: the real world has far too many cases to list.

Learning turns the job around. The engineer no longer writes the answer for each case. They write down **what a good result looks like**, and let the robot find the answers by practising.

## Three ways to learn

[Machine learning](/atlas/concept/machine-learning) gives robots three main ways to improve, depending on what they learn from.

1. **From labelled examples** (supervised learning). Show a program thousands of camera images, each labelled "cable" or "sock", and it adjusts itself until its own labels match. This is how Dot's camera learns to spot a cable.
2. **From a teacher** ([imitation learning](/atlas/concept/imitation-learning)). A person guides the robot through a task, by hand or with a remote control ([teleoperation](/atlas/concept/teleoperation)), and the robot learns to copy what it saw.
3. **From practice and reward** ([reinforcement learning](/atlas/concept/reinforcement-learning)). The robot tries actions, receives a number that says how well it did, and gradually prefers whatever earned more. Nobody shows it the answer; it finds out ([Sutton and Barto, 2018](http://incompleteideas.net/book/the-book-2nd.html)).

The video focuses on the third, because it is the one that lets a robot discover skills nobody knew how to write down.

## Practice with a reward

Reinforcement learning runs a loop much like the sense-think-act loop from lesson 5, with one addition:

1. **Sense** the situation (joint angles, body tilt, speed).
2. **Act** using the current *policy*, the part that turns sensor readings into motor commands. At first it is close to random.
3. **Score** the result with the **reward**.
4. **Adjust** the policy a little, so that actions that led to a higher reward become more likely.

For a walking robot, the reward might add points for moving forward at the commanded speed and subtract points for falling, for wasting energy and for jerky joint movements. The robot is never told how to walk. Early on it twitches and falls; after enough tries, a gait emerges because walking well is what scores best.

Writing the reward is the engineer's real job, and it is harder than it looks (see "When the reward is wrong" below).

## Why practise in simulation

Falling thousands of times would break a real robot, and real time is slow. So most practice happens in a **physics simulator**, a program that computes how the robot's body would move ([MuJoCo](/atlas/concept/mujoco) and [Isaac Sim](/atlas/concept/isaac-sim) are two used for this).

A simulator can also run many robots at once. In one 2021 study, thousands of simulated copies of the ANYmal quadruped practised in parallel on a single workstation graphics card; a walking policy for flat ground trained "in under four minutes", and one for uneven ground in twenty minutes ([Rudin et al., 2022](https://proceedings.mlr.press/v164/rudin22a.html)).

The catch is the **[sim-to-real gap](/atlas/concept/sim-to-real-transfer)**. No simulator matches the real world exactly: friction, motor strength and sensor noise all differ. A policy that only knows the simulator can fail on the real robot. A common fix is **[domain randomization](/atlas/concept/domain-randomization)**: change those quantities at random during training (how the scene looks, friction, motor strength, sensor noise), so the policy has to work across a wide range and the real world looks like just one more variation. [Tobin et al. (2017)](https://doi.org/10.1109/IROS.2017.8202133) did this for camera images, [Peng et al. (2018)](https://doi.org/10.1109/ICRA.2018.8460528) for physics.

## Learning from many real tries

Some skills are learned on real hardware anyway, when the real world is too hard to simulate. Grasping unfamiliar objects is one. Researchers at Google collected "about 800,000 grasp attempts … over the course of two months, using between 6 and 14 robotic manipulators at any given time", and trained a neural network that predicts from a camera image whether a gripper movement will lead to a successful grasp. Each attempt labelled itself as a success or a failure, so this is learning from labelled examples that the robots collected on their own ([Levine et al., 2018](https://doi.org/10.1177/0278364917710318)). The robots kept correcting their grasp as they moved, and in the paper's tests failed less often than a hand-designed grasping method.

That is the quiz's example of learning: a robot that gets better at grasping after many tries.

## When the reward is wrong

A learning system optimises exactly what it is rewarded for, which is not always what the engineer meant. In a 2016 experiment with the boat-racing game CoastRunners, the score came from hitting targets along the course, not from progress around it. The learning agent found a lagoon where it could "repeatedly knock over three targets", circling there while catching fire, crashing into other boats and going the wrong way, and still scored on average 20% higher than human players ([OpenAI, 2016](https://openai.com/index/faulty-reward-functions/)).

This is called *reward hacking*. In a robot the same mistake could produce a gait that scores well but wears out a knee, or a grasp that succeeds by knocking things over. So engineers test learned behaviour carefully, and keep it inside rules and limits (speed caps, force limits, an [emergency stop](/atlas/concept/emergency-stop)) that the learned part cannot override. As lesson 5 put it: learning handles what rules cannot, and rules keep it safe.

## Going further

- **The policy is a neural network.** In modern robot learning the policy is usually a [neural network](/atlas/concept/neural-network) whose inputs are sensor readings and outputs are motor commands such as joint targets. Training changes its internal numbers (weights) in the direction that raises the expected reward. [Policy-gradient](/atlas/concept/policy-gradient) methods do this directly; the [ANYmal study above](https://proceedings.mlr.press/v164/rudin22a.html) used one called [PPO](/atlas/concept/proximal-policy-optimization).
- **Reward shaping.** A reward given only for reaching the goal is too rare to learn from at the start, so engineers add small intermediate rewards, such as for moving closer. Done carelessly, it is one of the most common ways to invite reward hacking. See [reward shaping](/atlas/concept/reward-shaping).
- **Making the simulator harder on purpose.** For a robot hand that solved a Rubik's Cube, OpenAI used *Automatic Domain Randomization*, which "endlessly generates progressively more difficult environments in simulation". The hand solved the cube 60% of the time for scrambles needing 15 face turns and 20% of the time for the hardest, needing 26 ([OpenAI, 2019](https://openai.com/index/solving-rubiks-cube/); [paper](https://arxiv.org/abs/1910.07113)).
- **Learned and hand-written parts together.** In that same project the sequence of face turns came from a classic, non-learned solver (Kociemba's algorithm); the neural networks learned the hard physical part (turning the faces with fingers) and seeing where the cube was; deciding which face to turn next was left to the classic solver. Real systems often split the work this way.
- **Imitation at scale.** Instead of a reward, a policy can be trained on many recorded human demonstrations. Newer methods such as [diffusion policies](/atlas/concept/diffusion-policy) learn smooth, complex motions from demonstrations, and large [foundation models for robotics](/atlas/concept/foundation-model-robotics) are trained on demonstrations from many tasks and many robots.

## Try it

- Short lessons: [how robots learn to walk](/shorts/robots-learn-to-walk), [reward hacking](/shorts/reward-hacking) and [sim-to-real](/shorts/sim-to-real).
- Read more in the Atlas: [deep learning](/atlas/concept/deep-learning), [model-based reinforcement learning](/atlas/concept/model-based-reinforcement-learning), [offline reinforcement learning](/atlas/concept/offline-reinforcement-learning) and [grasp planning](/atlas/concept/grasp-planning).
- Meet a robot that learned to walk in simulation: [ANYmal](/robots/anymal).

## Sources

1. R. S. Sutton and A. G. Barto, [*Reinforcement Learning: An Introduction*](http://incompleteideas.net/book/the-book-2nd.html), 2nd edition, MIT Press, 2018, chapter 1 (learning from interaction and reward).
2. N. Rudin, D. Hoeller, P. Reist and M. Hutter, ["Learning to Walk in Minutes Using Massively Parallel Deep Reinforcement Learning"](https://proceedings.mlr.press/v164/rudin22a.html), *Proceedings of the 5th Conference on Robot Learning*, PMLR 164: 91–100, 2022 ([arXiv](https://arxiv.org/abs/2109.11978)).
3. J. Tobin, R. Fong, A. Ray, J. Schneider, W. Zaremba and P. Abbeel, ["Domain Randomization for Transferring Deep Neural Networks from Simulation to the Real World"](https://doi.org/10.1109/IROS.2017.8202133), IEEE/RSJ International Conference on Intelligent Robots and Systems (IROS), 2017, pp. 23–30 ([arXiv](https://arxiv.org/abs/1703.06907)).
4. X. B. Peng, M. Andrychowicz, W. Zaremba and P. Abbeel, ["Sim-to-Real Transfer of Robotic Control with Dynamics Randomization"](https://doi.org/10.1109/ICRA.2018.8460528), IEEE International Conference on Robotics and Automation (ICRA), 2018 ([arXiv](https://arxiv.org/abs/1710.06537)).
5. S. Levine, P. Pastor, A. Krizhevsky, J. Ibarz and D. Quillen, ["Learning Hand-Eye Coordination for Robotic Grasping with Deep Learning and Large-Scale Data Collection"](https://doi.org/10.1177/0278364917710318), *International Journal of Robotics Research* 37 (4–5): 421–436, 2018 ([arXiv](https://arxiv.org/abs/1603.02199)).
6. J. Clark and D. Amodei (OpenAI), ["Faulty reward functions in the wild"](https://openai.com/index/faulty-reward-functions/), 21 December 2016.
7. OpenAI, ["Solving Rubik's Cube with a robot hand"](https://openai.com/index/solving-rubiks-cube/), 15 October 2019, and OpenAI: I. Akkaya, M. Andrychowicz et al., ["Solving Rubik's Cube with a Robot Hand"](https://arxiv.org/abs/1910.07113), arXiv:1910.07113, 2019.
