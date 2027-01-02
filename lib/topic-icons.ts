// Which flat icon belongs to which page. Names come from components/icons/glyphs.tsx.
import type { GlyphName } from '@/components/icons/glyphs'

export const LESSON_ICON: Record<string, GlyphName> = {
  'ultrasonic-sensor': 'echo', 'computer-vision': 'eye', 'wake-word': 'speaker', 'gyroscope-imu': 'balance', gears: 'gear', 'servo-motor': 'sliders', 'robot-arm-six-motors': 'arm', repeatability: 'target',
  'feedback-control': 'loop', 'line-follower': 'follow', 'balance-moving-bus': 'balance', 'boston-dynamics-balance': 'dog', 'robot-hand-egg': 'gripper', 'prosthetic-hands': 'hand', 'surgical-robots': 'medical', 'robot-vacuum-docking': 'vacuum', 'vacuum-corners': 'vacuum',
  'warehouse-robots': 'box', stairs: 'walker', 'robot-lawn-mower': 'leaf', 'harmonic-drive': 'gear', 'tendon-driven-hand': 'hand', 'micro-robots': 'swarm', 'space-robot-arm': 'satellite', 'weld-seam-tracking': 'spark', 'stewart-platform': 'sliders', 'prosthetic-emg': 'hand', 'snake-robot': 'follow',
  'wheels-vs-legs': 'versus', 'drone-stays-level': 'drone', 'fruit-recognition': 'cart', 'laundry-folding': 'washer', 'mars-rover-delay': 'mars', 'sidewalk-robots-kerbs': 'box', 'safety-cages': 'lock', 'robot-battery-life': 'battery', 'inverse-kinematics': 'ruler', lidar: 'dish', 'pid-controller': 'sliders', slam: 'map',
  ros2: 'chat', 'robots-learn-to-walk': 'walker', 'degrees-of-freedom': 'arm', 'a-star': 'route', 'torque-vs-speed': 'scale', 'sensor-fusion': 'puzzle', 'end-effectors': 'gripper', 'pwm-motor-speed': 'bolt', 'state-machine': 'sign', 'robot-latency': 'clock', 'reward-hacking': 'trophy', 'sim-to-real': 'laptop',
  'humanoid-walking-zmp': 'walker', 'slip-detection': 'gripper', 'gain-and-damping': 'sliders', 'stepper-motor': 'ruler', 'slam-loop-closure': 'map', 'soft-grippers': 'hand', 'self-driving-perceive-predict-plan': 'car', 'swarm-robotics': 'swarm', 'robot-surgery-teleoperation': 'medical', 'motors-get-hot': 'flame',
  'robot-hand-degrees-of-freedom': 'hand', 'delta-robot': 'target', 'scara-robot': 'arm', cobot: 'hands', 'agv-vs-amr': 'versus', 'quadruped-robot-four-legs': 'dog', 'drone-hover': 'drone', 'underwater-rov': 'lens', exoskeleton: 'walker', 'weeding-robots': 'leaf', 'delivery-robot-road-crossing': 'sign', 'behavior-tree': 'sign',
  'bumper-switch': 'warning', 'brushless-vs-brushed': 'versus', 'depth-camera': 'camera', 'emergency-stop': 'warning', 'suction-gripper': 'gripper', 'gps-indoors': 'satellite', 'payload-vs-reach': 'scale', 'qr-navigation': 'map', 'potentiometer-angle': 'sliders', 'hydraulic-robots': 'arm', 'microphone-array': 'speaker',
  'dead-reckoning': 'compass', 'gecko-grippers': 'hand', 'lidar-fog-radar-fusion': 'dish', backdrivability: 'gear', 'watchdog-timer': 'clock', 'averaging-noise': 'chart', 'tool-changer': 'tools', 'sunlight-camera': 'camera', 'arm-brakes': 'lock', 'defect-inspection': 'lens', 'pneumatic-muscles': 'arm',
  'wall-climbing-robots': 'building', 'solar-robots': 'bulb', 'window-cleaner': 'home',
}
export const lessonIcon = (slug: string): GlyphName => LESSON_ICON[slug] ?? 'robot'

export const SIM_ICON: Record<string, GlyphName> = {
  'build-a-robot': 'tools', 'line-follower': 'follow', 'teach-a-robot': 'cap', 'two-wheel-robot': 'car', 'robot-gripper': 'gripper', 'robot-vacuum': 'vacuum', 'distance-sensor': 'echo', 'gear-ratio': 'gear', 'self-balancing-robot': 'balance', 'robot-battery': 'battery',
  'line-detection': 'eye', 'robot-swarm': 'swarm', 'sense-think-act': 'loop', 'robot-types': 'robot', robots: 'dog', pid: 'sliders', astar: 'route', slam: 'map', ik: 'arm', fusion: 'puzzle', motor: 'bolt', playground: 'laptop',
}
export const simIcon = (id: string): GlyphName => SIM_ICON[id] ?? 'robot'

const AI_ICON: Record<string, GlyphName> = {
  'what-is-ai-in-robotics': 'brain', 'machine-learning-for-robots': 'cap', 'computer-vision-for-robots': 'eye', 'reinforcement-learning-for-robots': 'trophy', 'large-language-models-and-robots': 'chat', 'sensor-fusion': 'puzzle', 'slam-and-navigation': 'map', 'path-planning': 'route',
  'imitation-learning': 'people', 'edge-ai-on-small-robots': 'bolt', 'safety-and-ai-limits': 'shield', 'ai-robotics-careers': 'case',
}
export const aiIcon = (slug: string): GlyphName => AI_ICON[slug] ?? 'brain'

export const DAY_ICON: Record<string, GlyphName> = {
  cooker: 'cooker', vacuum: 'vacuum', washing: 'washer', maps: 'map', parking: 'echo', metro: 'train', lift: 'lift', spam: 'mail', parcel: 'box', upi: 'coin', rice: 'grain', car: 'arm', drone: 'drone', door: 'door', speaker: 'speaker', ac: 'cool',
}
export const PATH_ICON: GlyphName[] = ['robot', 'drone', 'echo', 'route', 'laptop']
