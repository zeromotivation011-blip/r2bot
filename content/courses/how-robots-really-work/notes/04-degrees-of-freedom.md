---
updated: 2027-01-02
reviewed: 2027-01-02
---

## The idea in one sentence

A degree of freedom is one independent way something can move, and a robot arm needs six of them to put its hand anywhere in reach and point it in any direction.

## Count them with things around you

- **A door** has one. It swings on its hinge, and one number, the angle, tells you exactly where it is.
- **A book lying flat on a table** has three. You can slide it left and right, slide it forward and back, and turn it.
- **A drone in the air** has six. It can move left and right, forward and back, up and down, and it can also tip forward, tip sideways and turn.

The test is always the same: how many numbers do you need to say exactly where it is and how it is turned? That count is the **degrees of freedom**, often shortened to **DOF**.

## Why six is the important number

Any solid object in space has six degrees of freedom: three for its position and three for the way it faces. If a robot has to pick up that object in any place and at any angle, its hand must be able to match all six.

Most robot joints give one degree of freedom each, because they either turn or slide. So six well-placed joints give an arm the six it needs.

There is a catch in "well-placed". Three hinges that all turn the same way let a hand move around on one flat surface and nothing more, however many you add. The joints have to turn about different directions.

## Three real arms

| Arm | Joints | What it can do | What it cannot do |
|---|---|---|---|
| SCARA, a common factory type | 4 | Move in three directions and turn a part about the upright line | Tip a part forward or sideways |
| Universal Robots UR5e | 6 | Reach any place and any angle inside its working space, up to 850 mm away | Choose freely between many elbow positions |
| Franka Research 3 | 7 | The same as six, and also move its elbow while its hand stays still | Be as simple to control |

A SCARA is not a poor arm. Picking up a part lying flat and placing it flat somewhere else needs only four. Two joints fewer means less to buy, less to control and less to go wrong.

## Your arm has one spare

Put your palm flat on a table and keep it there. Now lift and lower your elbow. Your hand does not move, but your arm does.

That works because your arm has about **seven** degrees of freedom from shoulder to wrist, and holding your palm in place uses only six. Researchers call the extra one the **swivel angle** of the elbow. An arm with more joints than the job needs is called **redundant**, which here means "has a spare", not "useless".

A spare joint lets you reach behind a box without hitting it. A seven-joint robot arm is built for the same reason.

## How an arm plans its reach

You want the hand at a certain place, facing a certain way. The robot has to work backwards to find the angle of every joint. This is called **inverse kinematics**.

- **Fewer than six joints:** for many targets there is no answer at all.
- **Six joints:** there are usually a few answers, such as elbow up or elbow down.
- **Seven joints:** there are endless answers, so the robot needs a rule for choosing, such as "stay far from the wall".

## With enough degrees of freedom, and without them

- **Packing flat boxes.** Four joints are enough. Paying for six adds cost and gives you nothing.
- **Putting a screw into the side of a machine.** The tool has to tip over. A four-joint arm cannot do that, however strong it is. A six-joint arm can.
- **Reaching into a car past the door frame.** A six-joint arm may reach the spot only with its elbow in the metal. A seven-joint arm can move the elbow out of the way.
- **Building your first arm.** People often buy the strongest motors first. If the arm has too few joints for the job, stronger motors do not help.

## Every joint has a price

- **Errors add up along the arm.** If the base joint of an arm is wrong by just 0.1 degrees, a hand 850 mm away is off by about **1.5 mm**. Each joint adds its own small error.
- **Each motor is a load for the one before it.** The shoulder has to lift the elbow motor, the wrist motors and whatever the hand is holding.
- **More parts can fail,** and there is more to calculate for every move.

So the right number is not the largest one. It is the smallest one that does the job.

## Going further

- **Losing a degree of freedom.** When two joints line up, a six-joint arm can for a moment move in only five ways. This is a **singularity**. Near one, a small movement of the hand can demand a very fast turn of a joint.
- **The gripper is counted separately.** Opening and closing the fingers does not help to place the hand, so it is normally left out of the arm's number.
- **Wheels are a special case.** A car can end up at any place on a flat floor, facing any way, which is three degrees of freedom. But it cannot slide sideways, so it has to park with several moves.

## Try it

- Drag the hand of a robot arm in the [inverse kinematics simulator](/visualizer/ik), and watch what happens when you pull it out of reach.
- Watch the one-minute version: [why robot arms have 6 joints](/shorts/degrees-of-freedom).
- Read more in the Atlas: [degrees of freedom](/atlas/concept/degrees-of-freedom), [inverse kinematics](/atlas/concept/inverse-kinematics), [workspace](/atlas/concept/workspace), [singularity](/atlas/concept/singularity) and [redundant manipulators](/atlas/concept/redundant-manipulator).
- Previous lesson: [gyroscopes and accelerometers](/courses/how-robots-really-work/03-gyroscopes-and-accelerometers).
- Next lesson: [grippers and robot hands](/courses/how-robots-really-work/05-grippers-and-robot-hands).

## Sources

1. K. Lynch and F. Park, "Modern Robotics", chapter 2, [copy of the chapter](https://pantelis.github.io/assets/pdf/lynch-config-space.pdf) (definition, three for a flat body, six in space, freedoms of each joint type).
2. Universal Robots, UR5e data sheet, [universal-robots.com](https://www.universal-robots.com/media/1807465/ur5e_e-series_datasheets_web.pdf) (6 joints, 850 mm reach).
3. Franka Robotics, Franka Research 3 data sheet, July 2026, [franka.de](https://franka.de/hubfs/Datasheet%20Franka%20Research%203_R02212_2.6_EN_July%202026.pdf) (7 degrees of freedom).
4. FANUC America, "How to know when a SCARA robot is the right choice", [fanucamerica.com](https://www.fanucamerica.com/articles/how-to-know-when-a-scara-robot-is-the-right-choice-for-your-application) (four axes, no tipping, good for pick and place).
5. H. Kim, Z. Li, D. Milutinovic and J. Rosen, "Resolving the Redundancy of a Seven DOF Wearable Robotic System", ICRA 2012, [users.wpi.edu](https://users.wpi.edu/~zli11/papers/C2012_ICRA_Rosen_KinematicRedundancy.pdf) (seven in the arm, six needed, swivel angle).

The 1.5 mm figure is our own sum: 850 mm times the sine of 0.1 degrees.
