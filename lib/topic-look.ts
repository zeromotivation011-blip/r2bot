// What a topic page shows first: a picture, something to try, a short film.
// Rules run from top to bottom; the first match wins.
import type { GlyphName } from '@/components/icons/Icon'
import type { StoryId } from '@/lib/motion-stories'
import type { SimulatorId } from '@/lib/simulators'

const ICONS: [RegExp, GlyphName][] = [
  [/carbon-fib/, 'drone'], [/search-and-rescue/, 'people'],
  [/swarm|formation/, 'swarm'], [/space|satellite|canadarm|iss-|isro/, 'satellite'], [/planetary|lander|rover/, 'mars'], [/drone|uav|quadrotor|vtol/, 'drone'], [/quadruped|legged|hexapod/, 'dog'],
  [/biped|humanoid|gait|capture-point|whole-body|exoskeleton|push-recovery|pattern-generator/, 'walker'], [/surg|medical|laparo|capsule|rehab|elder/, 'medical'], [/agri|harvest|weed|spray|farm/, 'leaf'],
  [/clean|vacuum-robot|lawn|window/, 'vacuum'], [/vacuum-gripper|suction|grip|grasp|hand|palletizing|pick-and-place|bin-picking|peg-in/, 'gripper'], [/arm|end-effector|manipul|kinematic|jacobian|denavit|joint|unimate|workspace|tool-center|screw-theory|singularity|parallel-robot/, 'arm'],
  [/ultrasonic|lidar|radar|time-of-flight|sonar|echo|range|scanner/, 'echo'], [/camera|vision|image|visual|optical|segmentation|detection|stereo|epipolar|feature|sift|orb-|gaussian|radiance|structure-from/, 'eye'],
  [/slam|map|locali|occupancy|loop-closure|point-cloud|scan-match|costmap|pose-graph|factor-graph/, 'map'], [/path|plan|a-star|d-star|rrt|nav2|waypoint|trajectory|roadmap|potential-field|elastic-band|window-approach|navigation/, 'route'],
  [/gps|rtk|compass|heading/, 'compass'], [/battery|lipo|power|voltage|capacitor|charg/, 'battery'], [/motor|actuator|servo|solenoid|pwm|h-bridge|driver|speed-controller|torque/, 'bolt'], [/gear|harmonic|belt|screw|bearing|backlash|mechanism|linkage|drive|chassis/, 'gear'],
  [/reward|q-learning|reinforce|policy|markov|bellman|actor/, 'target'], [/learning|neural|transformer|model|network|embodied|cloning|language|brain|ai$|ai-|foundation|diffusion|synthetic/, 'brain'], [/sim|digital-twin|gazebo|mujoco|pybullet|isaac|physics/, 'puzzle'],
  [/ros|python|c-plus|program|colcon|docker|urdf|moveit|rviz|launch|topic|node|service|middleware|operating/, 'laptop'], [/arduino|esp32|stm32|raspberry|jetson|micro|embedded|fpga|gate-array|board|pcb|edge/, 'brain'], [/i2c|spi|uart|can-bus|ethercat|slip-ring|interference|ground-loop/, 'plug'],
  [/safety|iso-|emergency|risk|marking|ingress|sotif|monitor/, 'shield'], [/balance|center-of|zero-moment|gyro|imu|acceler|angular|inertia|quaternion|euler|rotation|stabil/, 'balance'], [/pid|control|feedback|gain|filter|observer|lqr|tuning|damping/, 'sliders'],
  [/sensor|encoder|gauge|load-cell|hall|tactile|resolver/, 'dish'], [/factory|industrial|manufactur|warehouse|weld|brick|construct/, 'factory'], [/delivery|cart|agv|mobile|guided/, 'cart'], [/autonomous-vehicle|ackermann|car/, 'car'], [/cobot|collab|interaction|human|ethic|social|companion|proxemics|laws/, 'hands'],
  [/law|standard|history|turing/, 'book'], [/underwater|buoyancy/, 'globe'], [/force|friction|momentum|energy|dynamics|mechanics|spring|jerk|frequency/, 'scale'],
]
const SIMS: [RegExp, SimulatorId][] = [
  [/lidar$|ultrasonic|time-of-flight|^depth-sensor|infrared|radar|safety-scanner/, 'distance-sensor'], [/slam|^mapping|occupancy|locali|loop-closure|scan-match|amcl|particle-filter|point-cloud/, 'slam'],
  [/^pid|feedback-loop|cascade|damping|gain-sch|bang-bang|open-loop|feedforward/, 'pid'], [/a-star|d-star|path-planning|rrt|random-tree|roadmap|costmap|nav2|motion-planning|potential-field/, 'astar'],
  [/kinematics|robot-arm|^joint|end-effector|jacobian|degrees-of-freedom|denavit|^workspace|redundant|singularity|tool-center/, 'ik'], [/sensor-fusion|kalman|complementary|^imu|gyro|acceler/, 'fusion'],
  [/gear|harmonic/, 'gear-ratio'], [/dc-motor|motor-driver|^pwm|h-bridge|brushless|speed-controller/, 'motor'], [/differential-drive|skid-steer|^mobile-robot|odometry|dead-reckoning/, 'two-wheel-robot'],
  [/center-of-mass|zero-moment|biped|push-recovery|center-of-pressure/, 'self-balancing-robot'], [/cleaning-robot/, 'robot-vacuum'], [/machine-learning|imitation|behavior-cloning|synthetic-data|neural-network|deep-learning|few-shot/, 'teach-a-robot'],
  [/battery|lipo/, 'robot-battery'], [/camera-vision|computer-vision|image-segmentation|object-detection|feature-extraction/, 'line-detection'], [/gripper|grasp|force-control|tactile|force-sensor|force-closure/, 'robot-gripper'],
  [/swarm|formation/, 'robot-swarm'], [/sense-think|^robot$|^robotics$|^autonomy$/, 'sense-think-act'], [/humanoid|quadruped-robot|industrial-robot|service-robot/, 'robot-types'],
]
const FILMS: Record<string, StoryId> = {
  'slam': 'how-a-robot-draws-a-map', 'mapping': 'how-a-robot-draws-a-map', 'lidar-slam': 'how-a-robot-draws-a-map', 'visual-slam': 'how-a-robot-draws-a-map', 'ekf-slam': 'how-a-robot-draws-a-map', 'localisation': 'how-a-robot-draws-a-map', 'occupancy-grid': 'how-a-robot-draws-a-map',
  'pid-controller': 'how-a-robot-stays-on-target', 'gain-scheduling': 'how-a-robot-stays-on-target', 'cascade-control': 'how-a-robot-stays-on-target',
  'servo-motor': 'how-a-servo-finds-its-angle', 'encoder': 'how-a-servo-finds-its-angle',
  'gear-ratio': 'how-gears-trade-speed', 'gear-train': 'how-gears-trade-speed', 'planetary-gearbox': 'how-gears-trade-speed', 'torque': 'how-gears-trade-speed',
  'lidar': 'how-lidar-sees', 'time-of-flight-sensor': 'how-lidar-sees', 'point-cloud': 'how-lidar-sees',
  'computer-vision': 'how-a-robot-sees-a-picture', 'camera-vision': 'how-a-robot-sees-a-picture', 'convolutional-neural-network': 'how-a-robot-sees-a-picture', 'object-detection': 'how-a-robot-sees-a-picture',
  'inverse-kinematics': 'how-a-robot-arm-reaches', 'kinematics': 'how-a-robot-arm-reaches', 'robot-arm': 'how-a-robot-arm-reaches',
  'machine-learning': 'how-a-robot-learns', 'neural-network': 'how-a-robot-learns', 'deep-learning': 'how-a-robot-learns',
  robot: 'what-makes-a-robot', 'sense-think-act-loop': 'what-makes-a-robot', robotics: 'what-makes-a-robot', drone: 'how-a-drone-hovers', 'drone-uav': 'how-a-drone-hovers', 'quadrotor-dynamics': 'how-a-drone-hovers', 'feedback-loop': 'how-a-drone-hovers',
  'ultrasonic-sensor': 'how-a-robot-measures-distance', 'path-planning': 'how-a-robot-finds-its-way', 'a-star-algorithm': 'how-a-robot-finds-its-way', 'robot-programming-basics': 'how-to-program-a-robot',
}
const BY_TYPE: Record<string, GlyphName> = { company: 'building', person: 'people', robot: 'robot' }
const pick = <T,>(rules: [RegExp, T][], s: string) => rules.find(([r]) => r.test(s))?.[1]
export const topicIcon = (type: string, slug: string): GlyphName => (type === 'concept' ? pick(ICONS, slug) : BY_TYPE[type]) ?? 'bulb'
export const topicSim = (type: string, slug: string) => (type === 'concept' ? pick(SIMS, slug) : undefined)
export const topicFilm = (type: string, slug: string): StoryId | undefined => (type === 'concept' ? FILMS[slug] : undefined)

export interface Section { title: string; icon: GlyphName; body: string }
const SECTION_ICONS: [RegExp, GlyphName][] = [
  [/question|faq/i, 'question'], [/example|see it|where|real|used|robots that/i, 'globe'], [/why|matter/i, 'star'], [/how|works|step|idea/i, 'gear'], [/limit|trade|mistake|wrong|fail|problem|risk/i, 'warning'],
  [/math|formula|equation|number/i, 'ruler'], [/code|python|ros|command/i, 'laptop'], [/deep|advanced|research|edge/i, 'flask'], [/type|kind|compare|versus| vs /i, 'versus'], [/reading|source/i, 'book'], [/try|build/i, 'tools'], [/history|origin|began/i, 'clock'],
]
/** Cut an entry into its "## " parts. Lines inside a code fence are never a heading. */
export function topicSections(body: string): { intro: string; sections: Section[]; quiz: string | null } {
  let intro = '', fence = false, quiz: string | null = null
  const sections: Section[] = []
  for (const line of body.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence
    const h = fence ? null : /^##\s+(.+?)\s*$/.exec(line)
    if (h) { const title = h[1].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, ''); sections.push({ title, icon: pick(SECTION_ICONS, title) ?? 'bulb', body: '' }) }
    else if (sections.length) sections[sections.length - 1].body += line + '\n'
    else intro += line + '\n'
  }
  const kept = sections.filter((s) => {
    if (/^(quick )?quiz$/i.test(s.title) || /```quiz/.test(s.body)) { quiz = s.body; return !/quiz/i.test(s.title) }
    return s.body.trim() && !/^(related|see also|related (topics|concepts|entries))$/i.test(s.title)
  })
  for (const s of kept) if (quiz && s.body.includes('```quiz')) s.body = s.body.replace(/```quiz[\s\S]*?```/g, '')
  return { intro: intro.replace(/^#\s+.*$/m, '').trim(), sections: kept, quiz }
}
