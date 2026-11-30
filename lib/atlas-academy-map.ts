export const ATLAS_ACADEMY_MAP: Record<string, { track: string; slug: string; title: string }> = {
  'pid-controller': { track: 'wire', slug: '03', title: 'W-03: PID Control in Practice' },
  'ros': { track: 'wire', slug: '01', title: 'W-01: ROS2 Fundamentals' },
  'ros2': { track: 'wire', slug: '01', title: 'W-01: ROS2 Fundamentals' },
  'slam': { track: 'forge', slug: '01', title: 'F-01: ROS2 Navigation Stack' },
  'lidar': { track: 'wire', slug: '02', title: 'W-02: Sensor Integration' },
  'imu': { track: 'wire', slug: '02', title: 'W-02: Sensor Integration' },
  'sensor-fusion': { track: 'wire', slug: '02', title: 'W-02: Sensor Integration' },
  'computer-vision': { track: 'wire', slug: '05', title: 'W-05: Computer Vision for Robots' },
  'inverse-kinematics': { track: 'forge', slug: '02', title: 'F-02: Robot Manipulation with MoveIt2' },
  'kinematics': { track: 'forge', slug: '02', title: 'F-02: Robot Manipulation with MoveIt2' },
  'robot-arm': { track: 'forge', slug: '02', title: 'F-02: Robot Manipulation with MoveIt2' },
  'neural-network': { track: 'forge', slug: '03', title: 'F-03: Edge AI on Robots' },
  'edge-computing': { track: 'forge', slug: '03', title: 'F-03: Edge AI on Robots' },
  'mobile-robot': { track: 'wire', slug: '04', title: 'W-04: Building a Mobile Robot' },
  'odometry': { track: 'wire', slug: '04', title: 'W-04: Building a Mobile Robot' },
  'feedback-loop': { track: 'spark', slug: '04', title: 'S-04: The Brain Inside a Robot' },
  'servo-motor': { track: 'spark', slug: '02', title: 'S-02: How Robots Move' },
  'microcontroller': { track: 'spark', slug: '04', title: 'S-04: The Brain Inside a Robot' },
  'sensor': { track: 'spark', slug: '03', title: 'S-03: How Robots Sense' },
  'actuator': { track: 'spark', slug: '02', title: 'S-02: How Robots Move' },
};

const TRACK_EMOJI: Record<string, string> = {
  spark: '⚡',
  wire: '🔌',
  forge: '🔥',
  edge: '⚡️',
};

const TRACK_NAME: Record<string, string> = {
  spark: 'Spark',
  wire: 'Wire',
  forge: 'Forge',
  edge: 'Edge',
};

export function getAcademyLessonForAtlasTerm(slug: string) {
  return ATLAS_ACADEMY_MAP[slug] ?? null;
}

export { TRACK_EMOJI, TRACK_NAME };
