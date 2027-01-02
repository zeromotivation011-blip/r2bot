// Jobs in robotics, for /careers. What people do all day comes from the task
// lists of O*NET, the job database of the US Department of Labor (opened
// 2 January 2027). No pay figures: they differ by country and go out of date.
import type { GlyphName } from '@/components/icons/Icon'
import type { SimulatorId } from '@/lib/simulators'

export interface RobotJob {
  id: string; like: string; icon: GlyphName; title: string; line: string
  day: [string, string, string]; learn: [string, string][]; sim: { id: SimulatorId; text: string }
  school: string; source: string
}
const onet = (code: string) => `https://www.onetonline.org/link/summary/${code}`

export const ROBOT_JOBS: RobotJob[] = [
  { id: 'technician', like: 'Fixing things', icon: 'tools', title: 'Robot technician', line: 'Keeps robots running. When an arm stops, this is who gets the call.',
    day: ['Finds out why a robot stopped, with a meter and a good ear', 'Swaps a worn motor, cable or sensor', 'Adjusts the robot’s movements and checks that it is safe to start'],
    learn: [['Electricity and motors', '/academy/spark/02'], ['Sensors', '/academy/spark/03'], ['How robots fail', '/academy/spark/05']], sim: { id: 'gear-ratio', text: 'Change the gears and feel the trade' },
    school: 'Often a two-year technical course or a certificate. In the US survey, fewer than one job in five asked for a bachelor’s degree.', source: onet('17-3024.01') },
  { id: 'mechatronics', like: 'Building machines', icon: 'gear', title: 'Mechatronics engineer', line: 'Joins metal, motors and electronics into one machine that works.',
    day: ['Draws parts on a computer and has them made', 'Chooses the sensors and motors', 'Builds a first version, tests it and improves it'],
    learn: [['Gears', '/atlas/concept/gear-ratio'], ['Servo motors', '/atlas/concept/servo-motor'], ['Robot projects', '/build']], sim: { id: 'build-a-robot', text: 'Choose the parts for a robot and test it' },
    school: 'Mostly a bachelor’s degree, in mechanical, electrical or mechatronics engineering.', source: onet('17-2199.05') },
  { id: 'software', like: 'Writing code', icon: 'laptop', title: 'Robot software engineer', line: 'Writes the programs that read the sensors and move the motors.',
    day: ['Writes code that controls a robot', 'Watches the robot do something silly, and finds out why', 'Talks with the people who build the hardware'],
    learn: [['Python for robots', '/atlas/concept/python-robotics'], ['ROS 2 from the start', '/academy/wire/01'], ['Your first robot program', '/learn/how-to-program-a-robot']], sim: { id: 'playground', text: 'Write commands and watch the robot obey' },
    school: 'Mostly a bachelor’s degree. Projects you can show count for a lot.', source: onet('15-1252.00') },
  { id: 'robotics', like: 'A bit of everything', icon: 'robot', title: 'Robotics engineer', line: 'Sees the whole robot: body, brain and job.',
    day: ['Works out what sensor readings mean', 'Plans the path a robot should take', 'Builds, tests and fixes a new robot'],
    learn: [['The robot loop', '/academy/spark/01'], ['Two-wheel robots', '/academy/wire/04'], ['Keeping a robot steady', '/academy/wire/03']], sim: { id: 'pid', text: 'Tune a robot until it stops wobbling' },
    school: 'Half of the jobs in the US survey asked for a bachelor’s degree, and about one in six for a master’s.', source: onet('17-2199.08') },
  { id: 'electronics', like: 'Circuits', icon: 'bolt', title: 'Electronics engineer', line: 'Designs the boards that carry power and signals inside the robot.',
    day: ['Designs a circuit on a computer', 'Measures it on the bench and finds what is wrong', 'Checks that it meets the safety rules'],
    learn: [['Microcontrollers', '/atlas/concept/microcontroller'], ['Motor drivers', '/atlas/concept/motor-driver'], ['Batteries', '/atlas/concept/lipo-battery']], sim: { id: 'robot-battery', text: 'See how long a robot’s battery lasts' },
    school: 'Mostly a bachelor’s degree in electrical or electronics engineering.', source: onet('17-2072.00') },
  { id: 'research', like: 'Hard puzzles', icon: 'flask', title: 'Robot researcher', line: 'Works on what robots cannot do yet.',
    day: ['Turns a problem into maths that a computer can solve', 'Tries an idea, and finds out most ideas do not work', 'Writes down what was learned so others can use it'],
    learn: [['Machine learning', '/atlas/concept/machine-learning'], ['Building SLAM yourself', '/academy/edge/02'], ['Many robots together', '/academy/edge/01']], sim: { id: 'teach-a-robot', text: 'Teach a robot with examples' },
    school: 'Usually a master’s degree or a doctorate.', source: onet('15-1221.00') },
]
