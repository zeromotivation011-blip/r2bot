// lib/simulators.ts
//
// The single registry for every interactive simulator.
//
// WHY THIS EXISTS: all ten simulators used to live as hash anchors on one
// /visualizer page. That meant Google saw a single URL for ten distinct tools,
// and sharing a link gave you "/visualizer#pid" — which most platforms treat as
// the same page and which cannot rank for its own query.
//
// Each simulator now gets a real route, its own metadata, its own OG image and
// its own sitemap entry. The keywords below deliberately target "tool" intent
// ("interactive pid simulator") rather than "explainer" intent ("what is pid"),
// because tool queries are far less contested — we are not fighting Wikipedia
// for them — and they are what people actually link to.

export type SimulatorId =
  | 'pid'
  | 'astar'
  | 'slam'
  | 'ik'
  | 'fusion'
  | 'motor'
  | 'playground'
  | 'robots'
  | 'sense-think-act'
  | 'robot-types'
  | 'line-follower'
  | 'gear-ratio'
  | 'distance-sensor'
  | 'two-wheel-robot'
  | 'self-balancing-robot'
  | 'robot-vacuum'
  | 'teach-a-robot'
  | 'robot-battery'
  | 'line-detection'
  | 'robot-gripper'
  | 'robot-swarm'
  | 'build-a-robot'

export type Simulator = {
  /** URL slug — also the anchor id on the /visualizer index page. */
  id: SimulatorId
  /** Short label used in cards and nav. */
  title: string
  /** The <h1> and OG title. Written for the query we want to win. */
  heading: string
  /** One line under the heading. */
  blurb: string
  /** <meta description> — under 160 chars, written to earn the click. */
  description: string
  /** Primary query this page targets, plus close variants. */
  keywords: string[]
  /** Shown on the page as a plain-language "what you can do here". */
  whatYouCanDo: string[]
  /** Academy lesson to deepen into, if one exists. */
  lesson?: { href: string; title: string }
  /** Related Atlas concepts — internal linking for both users and crawlers. */
  related: { href: string; label: string }[]
  /** Accent used by the OG image. */
  accent: string
  featured?: boolean
}

export const SIMULATORS: Simulator[] = [
  {
    id: 'pid',
    title: 'PID Tuner',
    // "pid visualizer" had 46 impressions at position 7 and no clicks (Search
    // Console, Nov 2026): the old title never said "visualizer". Lead with the
    // query, keep the simulator wording after it. Measure CTR from 7 Dec.
    heading: 'PID Visualizer: Interactive PID Controller Simulator',
    blurb: 'Drag P, I and D and watch the system settle, overshoot or oscillate in real time.',
    description:
      'A free PID visualizer: drag the P, I and D gains and watch the response curve overshoot, oscillate or settle on target in real time. Runs in your browser.',
    keywords: [
      'pid visualizer',
      'interactive pid simulator',
      'pid tuner online',
      'pid controller visualizer',
      'pid tuning simulator free',
    ],
    whatYouCanDo: [
      'Drag each gain and see overshoot, settling time and steady-state error change live',
      'Watch what happens when D is too high and the system starts chattering',
      'Find the difference between a fast-but-unstable and a slow-but-safe tune',
    ],
    lesson: { href: '/academy/wire/03', title: 'W-03: PID Control in Practice' },
    related: [
      { href: '/atlas/concept/pid-controller', label: 'PID Controller' },
      { href: '/atlas/concept/feedback-loop', label: 'Feedback Loop (Closed-Loop Control)' },
    ],
    accent: '#00E5FF',
    featured: true,
  },
  {
    id: 'astar',
    title: 'A* Pathfinder',
    heading: 'A* Pathfinding Algorithm Visualizer',
    blurb: 'Draw walls, drop a start and goal, and watch A* search the grid step by step.',
    description:
      'A free interactive A* pathfinding visualizer. Draw a maze and watch the algorithm expand nodes and find the shortest path, one step at a time.',
    keywords: [
      'a star pathfinding visualizer',
      'a* algorithm simulator',
      'pathfinding visualizer online',
      'a star visualization robotics',
    ],
    whatYouCanDo: [
      'Draw your own obstacles and re-run the search instantly',
      'Watch the open and closed sets grow so the heuristic stops being abstract',
      'See why A* explores far fewer nodes than a naive breadth-first search',
    ],
    lesson: { href: '/academy/forge/01', title: 'F-01: ROS2 Navigation Stack' },
    related: [
      { href: '/atlas/concept/a-star-algorithm', label: 'A* Algorithm' },
      { href: '/atlas/concept/path-planning', label: 'Path Planning' },
      { href: '/visualizer/compare', label: 'A* vs Dijkstra, side by side' },
      { href: '/atlas/concept/kinematics', label: 'Kinematics' },
    ],
    accent: '#A56BFF',
  },
  {
    id: 'slam',
    title: 'SLAM Simulator',
    // 25 Nov 2026: the copy promised driving, drift and loop closure. The demo
    // is a wall-following robot building a map from 16 range rays with its
    // position known (components/visuals/SLAMVisual.tsx). Copy now says that;
    // adding pose drift + loop closure is the upgrade that would earn "SLAM".
    heading: 'SLAM Mapping Demo: Watch a Robot Map an Unknown Room',
    blurb: 'A robot follows the walls of an unknown room and builds a map from its range-sensor hits.',
    description:
      'A free interactive mapping demo: a robot explores an unknown room with a 16-ray range sensor and builds the map in real time. The mapping half of SLAM, shown simply.',
    keywords: [
      'slam simulator online',
      'interactive slam visualization',
      'simultaneous localization and mapping demo',
      'slam robotics simulator free',
    ],
    whatYouCanDo: [
      'Watch the map fill in from the range-sensor hits as the robot follows the walls',
      'Change the speed, pause, and see how much of the room each lap uncovers',
      'See the mapping half of SLAM; the demo knows the robot\'s position, which real SLAM must estimate at the same time',
    ],
    lesson: { href: '/academy/forge/01', title: 'F-01: ROS2 Navigation Stack' },
    related: [
      { href: '/atlas/concept/slam', label: 'SLAM' },
      { href: '/atlas/concept/occupancy-grid', label: 'Occupancy Grid' },
      { href: '/atlas/concept/loop-closure', label: 'Loop Closure' },
    ],
    accent: '#22C55E',
    featured: true,
  },
  {
    id: 'ik',
    title: 'IK Solver',
    heading: 'Inverse Kinematics Solver — Interactive Robot Arm',
    blurb: 'Drag the gripper anywhere and watch the joint angles solve themselves.',
    description:
      'A free interactive inverse kinematics demo. Drag a robot arm gripper to any point and watch the joint angles solve in real time. No install needed.',
    keywords: [
      'inverse kinematics simulator',
      'robot arm ik visualizer',
      'interactive inverse kinematics demo',
      'ik solver online',
    ],
    whatYouCanDo: [
      'Drag the end effector and watch every joint angle recompute instantly',
      'Push the gripper outside the arm’s reach and see the solver fail — and why',
      'Feel the difference between forward and inverse kinematics in a few seconds',
    ],
    lesson: { href: '/academy/forge/02', title: 'F-02: Robot Manipulation' },
    related: [
      { href: '/atlas/concept/inverse-kinematics', label: 'Inverse Kinematics' },
      { href: '/atlas/concept/forward-kinematics', label: 'Forward Kinematics' },
      { href: '/atlas/concept/degrees-of-freedom', label: 'Degrees of Freedom' },
    ],
    accent: '#FC6818',
  },
  {
    id: 'fusion',
    title: 'Sensor Fusion',
    heading: 'Sensor Fusion Simulator — GPS + IMU',
    blurb: 'Two noisy sensors, one clean estimate. Watch a filter combine them live.',
    description:
      'A free interactive sensor fusion demo. Watch noisy GPS and drifting IMU data combine into a single smooth position estimate, in real time.',
    keywords: [
      'sensor fusion simulator',
      'complementary filter demo',
      'gps imu fusion demo',
      'interactive sensor fusion robotics',
    ],
    whatYouCanDo: [
      'Crank up the GPS noise and watch the fused estimate stay stable',
      'Let the IMU drift alone and see how fast dead reckoning falls apart',
      'See why neither sensor alone is good enough for a real robot',
    ],
    lesson: { href: '/academy/wire/02', title: 'W-02: Sensor Integration' },
    related: [
      { href: '/atlas/concept/sensor-fusion', label: 'Sensor Fusion' },
      { href: '/atlas/concept/kalman-filter', label: 'Kalman Filter' },
      { href: '/atlas/concept/imu', label: 'IMU' },
    ],
    accent: '#00B8D4',
  },
  {
    id: 'motor',
    title: 'Motor Controller',
    heading: 'PWM Motor Control Simulator',
    blurb: 'Change the duty cycle and watch torque, speed and current respond.',
    description:
      'A free interactive PWM motor control simulator. Adjust the duty cycle and watch how a DC motor’s speed and torque respond in real time.',
    keywords: [
      'pwm simulator online',
      'motor control simulator',
      'dc motor pwm demo',
      'interactive motor controller robotics',
    ],
    whatYouCanDo: [
      'Sweep the duty cycle from 0 to 100% and watch the speed curve follow',
      'See why a motor stalls under load even at high duty cycle',
      'Build intuition for what your Arduino analogWrite() is actually doing',
    ],
    lesson: { href: '/academy/spark/02', title: 'S-02: How Robots Move' },
    related: [
      { href: '/atlas/concept/pwm-signal', label: 'PWM' },
      { href: '/atlas/concept/dc-motor', label: 'DC Motor' },
      { href: '/atlas/concept/motor-driver', label: 'Motor Driver' },
      { href: '/tools/motor-torque-calculator', label: 'Motor torque calculator' },
    ],
    accent: '#F97316',
  },
  {
    id: 'playground',
    title: 'Code Playground',
    // 25 Nov 2026: this used to promise "real Python". The playground runs a
    // fixed set of Python-style commands line by line (no loops or if), so the
    // copy now says exactly that — it is the page we send Hacker News to.
    heading: 'Robot Code Playground: Drive a Robot with Python-Style Commands',
    blurb: 'Type Python-style commands in the browser and watch a simulated robot drive, turn and read its distance sensor.',
    description:
      'Type Python-style robot commands in your browser and watch a simulated robot run them line by line. A free robot code playground: no install, no signup.',
    keywords: [
      'robot programming playground online',
      'python robot simulator browser',
      'learn robot coding online free',
      'robotics code sandbox',
    ],
    whatYouCanDo: [
      'Write Python-style commands (forward, turn, wait, set_speed, sensor.distance) and watch the robot run them line by line',
      'Break it, fix it, re-run it — nothing to install and nothing to damage',
      'Plan a route around the obstacles one command at a time, then compare it with the built-in examples',
    ],
    lesson: { href: '/academy/wire/06', title: 'W-06: Capstone Navigator' },
    related: [
      { href: '/atlas/concept/robot-programming-basics', label: 'Robot Programming Basics' },
      { href: '/atlas/concept/python-robotics', label: 'Python for Robotics' },
    ],
    accent: '#00E5FF',
    featured: true,
  },
  {
    id: 'robots',
    title: '3D Robot Explorer',
    // 25 Nov 2026: the copy said these were "rendered from their URDF files".
    // They are simplified Three.js models built in code (components/visuals/
    // URDFViewer.tsx), with joints you can move. The copy now says so, and no
    // longer targets "urdf viewer" queries this page cannot answer.
    heading: '3D Robot Explorer: Move the Joints of Four Robot Types',
    blurb: 'Rotate, zoom and move the joints of simplified 3D models of an arm, a quadruped, a mobile base and a drone.',
    description:
      'Rotate, zoom and move the joints of simplified 3D models of a six-axis arm, a quadruped, a TurtleBot-style base and a quadrotor, right in your browser.',
    keywords: [
      '3d robot model viewer',
      'interactive 3d robot explorer',
      'robot joints 3d browser',
    ],
    whatYouCanDo: [
      'Rotate and zoom simplified models of four common robot types',
      'Move individual joints and see the kinematic chain respond',
      'Compare how an arm, a quadruped and a mobile base are actually built',
    ],
    related: [
      { href: '/atlas/concept/urdf', label: 'URDF' },
      { href: '/atlas/concept/kinematics', label: 'Kinematics' },
      { href: '/atlas/concept/joint', label: 'Joints' },
    ],
    accent: '#00E5FF',
    featured: true,
  },
  {
    id: 'sense-think-act',
    title: 'Sense–Think–Act',
    heading: 'Sense–Think–Act Loop — Interactive Demo',
    blurb: 'The loop every robot runs, shown one stage at a time.',
    description:
      'An interactive walkthrough of the sense–think–act loop that every robot runs. See how sensing, decision and actuation chain together.',
    keywords: [
      'sense think act loop robotics',
      'robot control loop demo',
      'how robots work interactive',
    ],
    whatYouCanDo: [
      'Step through each stage and see what the robot knows at that moment',
      'Break one stage and watch the whole behaviour fall over',
      'Understand the loop that underpins every robot ever built',
    ],
    lesson: { href: '/academy/spark/01', title: 'S-01: What is a Robot?' },
    related: [
      { href: '/atlas/concept/sense-think-act-loop', label: 'Sense–Think–Act Loop' },
      { href: '/atlas/concept/feedback-loop', label: 'Closed-Loop Control' },
    ],
    accent: '#A56BFF',
  },
  {
    id: 'robot-types',
    title: 'Robot Types',
    heading: 'Types of Robots — Interactive Explorer',
    blurb: 'Arms, mobile bases, drones, humanoids — what separates them and why it matters.',
    description:
      'An interactive explorer of robot types: manipulators, mobile robots, drones, humanoids and more. See what distinguishes each class.',
    keywords: [
      'types of robots explained',
      'robot classification interactive',
      'kinds of robots comparison',
    ],
    whatYouCanDo: [
      'Compare robot classes side by side on the properties that actually differ',
      'See which type suits which job, and why the wrong choice fails',
    ],
    lesson: { href: '/courses/robotics-foundations/03-kinds-of-robots', title: 'Robotics Foundations 03: Kinds of Robots' },
    related: [
      { href: '/atlas/concept/mobile-robot', label: 'Mobile Robots' },
      { href: '/atlas/concept/redundant-manipulator', label: 'Manipulators' },
    ],
    accent: '#22C55E',
  },
  {
    id: 'line-follower',
    title: 'Line Follower',
    heading: 'Line Follower Robot Simulator: Can You Finish a Lap?',
    blurb: 'Like walking along a painted line while looking only at your feet. Set the speed and steering, then race the clock.',
    description:
      'Free line follower robot simulator: change speed and steering, watch the robot follow a black line or lose it, and try to beat your lap time. No install.',
    keywords: [
      'line follower robot simulator',
      'line following robot simulation online',
      'line follower robot game',
      'line follower robot for beginners',
    ],
    whatYouCanDo: [
      'Start with weak steering and see exactly where the robot loses the line',
      'Raise the speed and find out why a faster robot needs stronger steering',
      'Use "Calm the wobble" to slow the steering as the robot reaches the line, then try to beat your best lap',
    ],
    lesson: { href: '/learn/how-a-drone-hovers', title: 'The same idea in the air: how a drone hovers' },
    related: [
      { href: '/build/line-follower', label: 'Build a real line follower' },
      { href: '/atlas/concept/pid-controller', label: 'PID Controller' },
      { href: '/atlas/concept/differential-drive', label: 'Differential Drive' },
    ],
    accent: '#FC6818',
    featured: true,
  },
  {
    id: 'gear-ratio',
    title: 'Gear Ratio',
    heading: 'Gear Ratio Simulator: Strong or Fast?',
    blurb: 'Like the low gear on a bicycle going uphill. Pick a gear and lift a heavy box with a small motor.',
    description:
      'Free gear ratio simulator: change the gear size, lift a heavy box with a small motor, and see why more strength always means less speed. Runs in your browser.',
    keywords: ['gear ratio simulator', 'gear ratio explained', 'gears torque and speed interactive'],
    whatYouCanDo: [
      'Start with no gearing and watch the motor get stuck',
      'Use a bigger gear and see the box rise, slowly',
      'Find the one gear that lifts the box fastest',
    ],
    lesson: { href: '/shorts/gears', title: 'Gears in one minute' },
    related: [
      { href: '/atlas/concept/gear-ratio', label: 'Gear Ratio' },
      { href: '/atlas/concept/torque', label: 'Torque' },
      { href: '/tools/motor-torque-calculator', label: 'Motor torque calculator' },
    ],
    accent: '#22D3EE',
  },
  {
    id: 'distance-sensor',
    title: 'Distance Sensor',
    heading: 'Ultrasonic Distance Sensor Simulator: Stop Before the Wall',
    blurb: 'Like a bat, it shouts and listens for the echo. Choose when to brake, and stop close to the wall without a crash.',
    description:
      'Free ultrasonic sensor simulator: a robot times its echo to measure distance. Choose its speed and braking point, and stop just before the wall.',
    keywords: ['ultrasonic sensor simulator', 'obstacle avoiding robot simulation', 'how robots measure distance'],
    whatYouCanDo: [
      'Watch the sound go out and the echo come back',
      'Brake too late and see why a faster robot needs more room',
      'Stop less than 15 cm from the wall',
    ],
    lesson: { href: '/shorts/ultrasonic-sensor', title: 'The echo sensor in one minute' },
    related: [
      { href: '/atlas/concept/ultrasonic-sensor', label: 'Ultrasonic Sensor' },
      { href: '/atlas/concept/time-of-flight-sensor', label: 'Time-of-Flight Sensor' },
      { href: '/atlas/concept/lidar', label: 'LiDAR' },
    ],
    accent: '#FACC15',
  },
  {
    id: 'two-wheel-robot',
    title: 'Two-Wheel Driving',
    heading: 'Two-Wheel Robot Simulator: Steer Without a Steering Wheel',
    blurb: 'Like turning a shopping trolley by pushing one side harder. Set the speed of each wheel and collect the stars.',
    description:
      'Free differential drive simulator: set the left and right wheel speeds, watch the robot go straight, turn or spin on the spot, and collect three stars.',
    keywords: ['differential drive simulator', 'two wheel robot simulation', 'how robots turn'],
    whatYouCanDo: [
      'Give both wheels the same speed and go straight',
      'Make one wheel faster and see which way it turns',
      'Spin on the spot with one wheel forward and one back',
    ],
    lesson: { href: '/shorts/wheels-vs-legs', title: 'Wheels or legs, in one minute' },
    related: [
      { href: '/atlas/concept/differential-drive', label: 'Differential Drive' },
      { href: '/visualizer/line-follower', label: 'Line follower simulator' },
      { href: '/build/line-follower', label: 'Build a real line follower' },
    ],
    accent: '#34D399',
  },
  {
    id: 'self-balancing-robot',
    title: 'Balancing Robot',
    heading: 'Self-Balancing Robot Simulator: Push It, Keep It Standing',
    blurb: 'Like balancing a broom on your palm. Set how the robot catches itself, then give it a push.',
    description:
      'Free self-balancing robot simulator: set how hard it drives under its own lean, give it a push and see if it stays up. Try it in your browser.',
    keywords: ['self balancing robot simulator', 'inverted pendulum simulation', 'how balancing robots work'],
    whatYouCanDo: [
      'Use too little drive and watch it fall',
      'Add drive without calm and see it rock back and forth',
      'Push it and keep it standing for four seconds',
    ],
    lesson: { href: '/shorts/balance-moving-bus', title: 'Balancing on a moving bus, in one minute' },
    related: [
      { href: '/visualizer/pid', label: 'PID tuner' },
      { href: '/atlas/concept/imu-sensor', label: 'IMU Sensor' },
      { href: '/learn/how-a-drone-hovers', label: 'How a drone hovers' },
    ],
    accent: '#FC6818',
  },
  {
    id: 'robot-vacuum',
    title: 'Robot Vacuum',
    heading: 'Robot Vacuum Simulator: Random or Rows?',
    blurb: 'You would mop a room in rows, not by wandering about. See what happens when a robot does each.',
    description:
      'Free robot vacuum simulator: compare random bouncing with neat rows, watch the floor get clean, and see how much time a map saves.',
    keywords: ['robot vacuum simulator', 'coverage path planning simulation', 'how robot vacuums navigate'],
    whatYouCanDo: [
      'Let it bounce about and watch the last few spots take longest',
      'Switch to neat rows and compare the time',
      'Look at how it gets round the furniture',
    ],
    lesson: { href: '/shorts/vacuum-corners', title: 'Why vacuums miss corners, in one minute' },
    related: [
      { href: '/atlas/concept/path-planning', label: 'Path Planning' },
      { href: '/visualizer/slam', label: 'SLAM simulator: how it makes the map' },
      { href: '/daily-life', label: 'Robots in daily life' },
    ],
    accent: '#A56BFF',
  },
  {
    id: 'teach-a-robot',
    title: 'Teach a Robot',
    heading: 'Teach a Robot to Sort Fruit: Machine Learning You Can Touch',
    blurb: 'Like teaching a small child with examples. Show it fruit, then see what it gets wrong and why.',
    description:
      'Free machine learning game: teach a robot to tell apples from bananas by showing examples, and find out why unusual examples matter most.',
    keywords: ['machine learning simulator for beginners', 'teach a robot game', 'machine learning for kids interactive'],
    whatYouCanDo: [
      'Show it one apple and watch it call everything an apple',
      'Add a banana and see the two areas appear',
      'Show a green apple and a red banana to fix its mistakes',
    ],
    lesson: { href: '/shorts/fruit-recognition', title: 'How robots recognise fruit, in one minute' },
    related: [
      { href: '/atlas/concept/machine-learning', label: 'Machine Learning' },
      { href: '/atlas/concept/computer-vision', label: 'Computer Vision' },
      { href: '/ai-robotics', label: 'AI and robotics guides' },
    ],
    accent: '#F43F5E',
  },
  {
    id: 'build-a-robot',
    title: 'Build a Robot',
    heading: 'Build Your Own Robot and Test It',
    blurb: 'Like packing for a trip: what you need depends on where you are going. Pick a job, choose the parts and see if your robot can do it.',
    description:
      'Free build-a-robot game: choose wheels or legs, a sensor, a tool and a battery, then send your robot to one of five real jobs and learn why it works or fails.',
    keywords: ['build a robot game', 'build your own robot online', 'robot design game', 'design a robot online'],
    whatYouCanDo: [
      'Build a robot for the floor, the stairs, a field, a warehouse and a fallen building',
      'Find out why one robot cannot do every job',
      'Name your robot, save its picture or send a friend the link',
    ],
    lesson: { href: '/shorts/wheels-vs-legs', title: 'Wheels or legs, in one minute' },
    related: [
      { href: '/build', label: 'Build a real robot, step by step' },
      { href: '/robots', label: 'Real robots and their jobs' },
      { href: '/daily-life', label: 'Robot or not?' },
    ],
    accent: '#FC6818',
  },
  {
    id: 'robot-battery',
    title: 'Robot Battery',
    heading: 'Robot Battery Life Simulator: Can It Reach the House?',
    blurb: 'Like choosing how much water to carry on a long walk. Pick the battery, speed and load for a delivery.',
    description:
      'Free robot battery life simulator: choose battery size, speed and load, and see how far a delivery robot gets. Find out why slowest is not the best.',
    keywords: ['robot battery life calculator', 'robot battery simulator', 'how long does a robot battery last'],
    whatYouCanDo: [
      'Drive fast and watch the battery drain',
      'Drive very slowly and find out why that fails too',
      'Deliver the parcel with the smallest battery you can',
    ],
    lesson: { href: '/shorts/robot-battery-life', title: 'Robot battery life in one minute' },
    related: [
      { href: '/atlas/concept/battery-power-systems', label: 'Battery Power Systems' },
      { href: '/atlas/concept/lipo-battery', label: 'LiPo Battery' },
      { href: '/tools/motor-torque-calculator', label: 'Motor torque calculator' },
    ],
    accent: '#84CC16',
  },
  {
    id: 'line-detection',
    title: 'Robot Eyes',
    heading: 'Robot Vision Simulator: Find the Line in the Shadow',
    blurb: 'You can read a page with your hand’s shadow on it. For a robot camera, that is hard. Help it.',
    description:
      'Free robot vision simulator: see a camera picture as numbers, set how dark counts as a line, add a shadow and learn the trick real robots use.',
    keywords: ['robot vision simulator', 'image thresholding interactive', 'computer vision for beginners'],
    whatYouCanDo: [
      'Slide the limit until the robot sees only the line',
      'Add a shadow and watch a good setting fail',
      'Compare each spot with its neighbours and fix it',
    ],
    lesson: { href: '/shorts/computer-vision', title: 'Computer vision in one minute' },
    related: [
      { href: '/atlas/concept/computer-vision', label: 'Computer Vision' },
      { href: '/atlas/concept/image-segmentation', label: 'Image Segmentation' },
      { href: '/build/vision-line-follower', label: 'Build a camera line follower' },
    ],
    accent: '#38BDF8',
  },
  {
    id: 'robot-gripper',
    title: 'Robot Gripper',
    heading: 'Robot Gripper Simulator: Lift an Egg Without Breaking It',
    blurb: 'You hold an egg and a steel bottle differently without thinking. A robot has to be told how hard to squeeze.',
    description:
      'Free robot gripper simulator: choose the squeeze and the fingertips, lift an egg, a paper cup and a steel bottle, and see what slips or breaks.',
    keywords: ['robot gripper simulator', 'robot grip force', 'how robots pick up an egg'],
    whatYouCanDo: [
      'Squeeze the egg too hard, then too softly',
      'Lift the full paper cup with metal tips, then with rubber',
      'Find a squeeze that works for all three things',
    ],
    lesson: { href: '/shorts/robot-hand-egg', title: 'A robot hand and an egg, in one minute' },
    related: [
      { href: '/atlas/concept/gripper', label: 'Gripper' },
      { href: '/atlas/concept/friction-model', label: 'Friction Model' },
      { href: '/atlas/concept/tactile-sensor', label: 'Tactile Sensor' },
    ],
    accent: '#FB923C',
  },
  {
    id: 'robot-swarm',
    title: 'Robot Swarm',
    heading: 'Robot Swarm Simulator: A Group With No Leader',
    blurb: 'Like a flock of birds turning together. Give every robot three simple rules and watch a group appear.',
    description:
      'Free robot swarm simulator: give 36 robots three simple rules and watch them move as one group, with no leader. Runs in your browser.',
    keywords: ['robot swarm simulator', 'boids simulation online', 'swarm robotics explained'],
    whatYouCanDo: [
      'Start with no shared rules and see 36 separate robots',
      'Let them copy their neighbours and watch a direction appear',
      'Balance space against closeness to get one calm group',
    ],
    lesson: { href: '/shorts/swarm-robotics', title: 'Robot swarms in one minute' },
    related: [
      { href: '/atlas/concept/swarm-robotics', label: 'Swarm Robotics' },
      { href: '/learn/how-a-drone-hovers', label: 'How one drone hovers' },
      { href: '/explore', label: 'Explore more topics' },
    ],
    accent: '#2DD4BF',
  },
]

export function getSimulator(id: string): Simulator | undefined {
  return SIMULATORS.find((s) => s.id === id)
}

export function getAllSimulatorIds(): SimulatorId[] {
  return SIMULATORS.map((s) => s.id)
}

/**
 * Older links pointed at descriptive slugs that were never real routes.
 * They must keep resolving — inbound links are the whole point of this work.
 */
export const SLUG_ALIASES: Record<string, SimulatorId> = {
  'line-following-robot': 'line-follower',
  'pid-controller': 'pid',
  'pid-tuner': 'pid',
  'a-star': 'astar',
  'a-star-pathfinding': 'astar',
  'pathfinding': 'astar',
  'grid-navigator': 'astar',
  'grid-pathfinder': 'astar',
  'arm-kinematics': 'ik',
  'inverse-kinematics': 'ik',
  'sensor-fusion': 'fusion',
  'kalman': 'fusion',
  'kalman-filter': 'fusion',
  'motor-control': 'motor',
  'pwm': 'motor',
  'code-playground': 'playground',
  '3d': 'robots',
  'urdf': 'robots',
  'urdf-viewer': 'robots',
  'robot-explorer': 'robots',
  'stl': 'sense-think-act',
  'types-of-robots': 'robot-types',
}

/** Resolves a slug or a legacy alias to a canonical simulator id. */
export function resolveSimulatorId(slug: string): SimulatorId | undefined {
  const s = slug.toLowerCase()
  if (SIMULATORS.some((sim) => sim.id === s)) return s as SimulatorId
  return SLUG_ALIASES[s]
}
