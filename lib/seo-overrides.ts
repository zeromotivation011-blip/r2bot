// Search titles and descriptions for pages Google already shows but people
// rarely click (Search Console, 28 days to 29 Dec 2026). Only the <title> and
// meta description change; the page heading stays. Re-check CTR after 14 days
// (from 13 Jan 2027) before changing any of these again.
export const SEO_OVERRIDES: Record<string, { title: string; description: string }> = {
  '/atlas/concept/swerve-drive': {
    title: 'What Is Swerve Drive? How It Works and Why Robots Use It',
    description: 'Swerve drive lets each wheel steer and drive on its own, so a robot can move in any direction. How it works, where it is used and what it costs you.',
  },
  '/atlas/concept/swarm-robotics': {
    title: 'What Is Swarm Robotics? Meaning, Examples and How It Works',
    description: 'Swarm robotics uses many simple robots that work together, like ants or bees. Plain-English explanation with real examples and limits.',
  },
  '/atlas/concept/nav2': {
    title: 'What Is Nav2? The ROS 2 Navigation Stack Explained',
    description: 'Nav2 takes a mobile robot from a goal to safe driving: localisation, path planning, obstacle avoidance and recovery, explained simply.',
  },
  '/atlas/concept/optical-flow-sensor': {
    title: 'Optical Flow Sensor: How Drones Hold Position Without GPS',
    description: 'An optical flow sensor watches the ground slide past and, with a height reading, gives a drone its sideways speed. How it works and when it fails.',
  },
  '/atlas/concept/depth-sensor': {
    title: 'Depth Sensor (Depth Camera): How It Works in Robots',
    description: 'How stereo, structured light and time-of-flight depth cameras measure distance, where each one fails, and how robots use depth in ROS 2.',
  },
  '/atlas/person/george-devol': {
    title: 'George Devol: Inventor of the First Programmable Robot Arm',
    description: 'George Devol (1912–2011) filed the 1954 patent behind Unimate, the first industrial robot, which started work at General Motors in 1961.',
  },
  '/atlas/person/joseph-engelberger': {
    title: 'Joseph Engelberger: The “Father of Robotics” and Unimate',
    description: 'Joseph Engelberger (1925–2015) co-founded Unimation with George Devol and put Unimate, the first industrial robot, to work in 1961.',
  },
}
