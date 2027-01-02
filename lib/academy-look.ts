// What a written lesson shows besides its words: a picture, a simulator to try
// first, and questions with answers. Keys are "<track>/<lesson>".
import type { GlyphName } from '@/components/icons/Icon'
import type { SimulatorId } from '@/lib/simulators'
import type { StoryId } from '@/lib/motion-stories'
import type { Check } from '@/components/topic/QuickCheck'

interface Look { icon: GlyphName; sim?: SimulatorId; film?: StoryId; quiz: Check[] }
const q = (question: string, options: string[], answer: number, explain: string): Check => ({ q: question, options, answer, explain })

export const LESSON_LOOK: Record<string, Look> = {
  'spark/01': { icon: 'robot', film: 'what-makes-a-robot', sim: 'sense-think-act', quiz: [
    q('A light switches on when you walk past. Which part is "sense"?', ['The lamp', 'The motion detector', 'The wall switch'], 1, 'The detector notices you. The lamp is the "act" part.'),
    q('A robot vacuum bumps a chair, then turns. What happened?', ['It broke', 'The loop worked: it felt the bump, decided, and turned', 'It acted without sensing'], 1, 'The bump is the sensing. Turning away is the right answer to it.')] },
  'spark/02': { icon: 'bolt', film: 'how-a-servo-finds-its-angle', sim: 'motor', quiz: [
    q('A small robot arm must lift to 90 degrees and stay there. Which motor?', ['Plain DC motor', 'Servo motor', 'Any motor, they are the same'], 1, 'A servo knows its own angle and keeps correcting it.'),
    q('A stepper motor is pushed too hard and misses a step. What does it know?', ['It notices and goes back', 'Nothing. It carries on, now slightly wrong', 'It switches itself off'], 1, 'It only counts the steps it was told to make. Nobody checks whether they happened.')] },
  'spark/03': { icon: 'eye', film: 'how-a-robot-measures-distance', sim: 'fusion', quiz: [
    q('A robot works in a completely dark room. Which sensor is useless without its own lamp?', ['Lidar', 'Ultrasonic', 'Camera'], 2, 'Lidar and ultrasonic send out their own signal. A camera needs light from somewhere.'),
    q('How does a robot vacuum know it is at the top of the stairs?', ['A map of your house', 'Sensors under its front edge stop seeing the floor', 'It falls once and learns'], 1, 'They shine infrared light down. No reflection means no floor.')] },
  'spark/04': { icon: 'brain', film: 'how-to-program-a-robot', sim: 'playground', quiz: [
    q('You build a small robot that follows a black line. Which brain fits best?', ['A microcontroller', 'A computer with a graphics chip', 'A laptop on top'], 0, 'The job is small and must happen on time, every time. A microcontroller does that on a tiny battery.'),
    q('What is ROS?', ['A robot', 'Tools that let a robot’s programs pass messages', 'A replacement for Linux'], 1, 'The name says operating system, but it usually runs on top of Linux.')] },
  'spark/05': { icon: 'warning', quiz: [
    q('A car’s camera mistakes a white truck for bright sky. Where is the fault?', ['It sensed and understood the picture wrongly', 'The brakes were worn', 'The tyres were flat'], 0, 'The brakes would have worked. Nobody told them to.'),
    q('What does "fail small" look like?', ['The robot drives on as if nothing happened', 'The robot slows down, uses its other sensors and asks for help', 'The robot never breaks'], 1, 'Every part fails one day. The plan for that day is what counts.')] },
  'spark/06': { icon: 'route', sim: 'robot-types', quiz: [
    q('Which of these is hardest for a robot today?', ['Welding the same car door all day', 'Picking a toy it has never seen out of a messy box', 'Following a line'], 1, 'Every object has a new shape, weight and softness. A child finds it easy; robots do not.'),
    q('About how many industrial robots were at work at the end of 2025?', ['About 50 thousand', 'About 5 million', 'About 500 million'], 1, 'The International Federation of Robotics counted just over five million.')] },
  'wire/01': { icon: 'laptop', sim: 'sense-think-act', quiz: [
    q('A camera sends pictures without stopping. Which ROS2 pattern fits?', ['Topic', 'Service', 'Action'], 0, 'A topic is a stream. Anyone who needs it can listen.'),
    q('"Drive to the kitchen and tell me how it is going." Which pattern?', ['Parameter', 'Service', 'Action'], 2, 'An action takes time, reports progress and can be cancelled.')] },
  'wire/02': { icon: 'dish', film: 'how-lidar-sees', sim: 'distance-sensor', quiz: [
    q('The laser publishes BEST_EFFORT. You subscribe as RELIABLE. What do you get?', ['Every scan, twice', 'No scans, and one easy-to-miss warning', 'A slower stream'], 1, 'You asked for a promise the publisher does not make, so ROS2 does not connect you.'),
    q('Why throw away a reading of "inf"?', ['The laser did not see anything in range', 'The wall is on fire', 'It means zero metres'], 0, 'It is an honest "nothing came back", not a distance you can use.')] },
  'wire/03': { icon: 'sliders', film: 'how-a-robot-stays-on-target', sim: 'pid', quiz: [
    q('You turn Kp up and the robot swings past the target again and again. What now?', ['More Kp', 'Less Kp, or some Kd to calm it', 'More Ki'], 1, 'Kp pushes harder. Kd slows the approach. Ki would make the swinging worse.'),
    q('What is integral windup?', ['The motor cable twists', 'The I part keeps growing while the motor is already at its limit', 'The wheels spin in the air'], 1, 'It has to empty again before the robot obeys, so it overshoots. Stop adding while the output is at its limit.')] },
  'wire/04': { icon: 'gear', sim: 'two-wheel-robot', quiz: [
    q('Both wheels turn at the same speed, one forward and one backward. What happens?', ['It drives straight', 'It turns on the spot', 'It does not move'], 1, 'The average speed is zero, so it goes nowhere. The difference is large, so it spins.'),
    q('The wheels slip on a wet floor. What does odometry say?', ['The true position', 'A position that is now wrong', 'Nothing'], 1, 'It counts wheel turns, not real distance. That is why robots also look around.')] },
  'wire/05': { icon: 'camera', film: 'how-a-robot-sees-a-picture', sim: 'line-detection', quiz: [
    q('A red ball rolls into the shade. Which number stays almost the same?', ['The red value in RGB', 'The hue in HSV', 'The brightness'], 1, 'Hue is the colour itself. Shade changes the brightness, not the hue.'),
    q('Why does red need two ranges in OpenCV?', ['There are two kinds of red', 'Hue is a circle, and red sits where the end meets the start', 'Cameras see red twice'], 1, 'Part of red is near 0 and the rest near 179.')] },
  'wire/06': { icon: 'route', sim: 'robot-vacuum', quiz: [
    q('A robot only reacts to what it sees now. Where does it get stuck?', ['In an open hall', 'In a dead end shaped like a U', 'On a smooth floor'], 1, 'Every way looks blocked, and it has no map to tell it to go back.'),
    q('Your robot drives into a glass door. Why?', ['Laser light can go through glass', 'Glass is too heavy', 'The battery was low'], 0, 'Add a sensor that works differently, such as ultrasonic or a bumper.')] },
  'forge/01': { icon: 'map', film: 'how-a-robot-finds-its-way', sim: 'astar', quiz: [
    q('Why must SLAM and AMCL never run together?', ['They use too much disk', 'Both say where the robot is on the map, and they disagree', 'They need two lasers'], 1, 'Each publishes the map to odom transform. The robot jumps between two answers.'),
    q('Your robot scrapes the corners. What do you change first?', ['The inflation radius', 'The map colour', 'The goal'], 0, 'A larger radius makes the planner keep more distance from every obstacle.')] },
  'forge/02': { icon: 'arm', film: 'how-a-robot-arm-reaches', sim: 'ik', quiz: [
    q('What does inverse kinematics work out?', ['Joint angles that put the hand where you want it', 'How heavy the arm is', 'The speed of the motors'], 0, 'You give the place. It gives the angles. There can be several answers, or none.'),
    q('The plan works on screen, but the real arm hits the table. What is the likely reason?', ['Nobody told the planning scene about the table', 'The table moved by itself', 'The arm is the wrong colour'], 0, 'MoveIt avoids only the things it knows about.')] },
  'forge/03': { icon: 'brain', film: 'how-a-robot-learns', sim: 'teach-a-robot', quiz: [
    q('Why run the vision model on the robot itself?', ['It looks better', 'The link to a server can be slow or gone', 'Servers cannot see'], 1, 'A robot has to stop in time even when the network does not answer.'),
    q('The camera gives 10 pictures a second. You run the detector 30 times a second. What do you gain?', ['Three times the detail', 'Nothing. You look at the same picture three times', 'Better colours'], 1, 'New information arrives only with a new picture.')] },
  'forge/04': { icon: 'factory', sim: 'playground', quiz: [
    q('What separates a demo robot from one you can use every day?', ['A shinier body', 'A plan for each thing that can go wrong', 'A faster motor'], 1, 'Boxes go missing and aisles get blocked. Recovery is most of the work.'),
    q('The gripper closes on nothing. What should the robot do?', ['Drive on and report success', 'Notice, try again, then skip it and say so', 'Stop for ever'], 1, 'First it has to notice, for example by feeling that there is no weight.')] },
  'edge/01': { icon: 'swarm', sim: 'robot-swarm', quiz: [
    q('Each robot has its own ROS_DOMAIN_ID. What can the central manager hear?', ['Everything', 'Only robots in its own domain, unless a bridge passes messages on', 'Only the closest robot'], 1, 'Domains are separate rooms. The domain_bridge package opens a door for chosen topics.'),
    q('Giving every task to the nearest free robot is simple. What is the catch?', ['It never works', 'The total distance can be longer than it needs to be', 'Robots argue'], 1, 'A choice that is best for one task can leave a bad one for the next.')] },
  'edge/02': { icon: 'map', film: 'how-a-robot-draws-a-map', sim: 'slam', quiz: [
    q('The robot sees a landmark it knew from the start. What happens to its doubt?', ['It grows', 'It shrinks, for the whole map', 'It stays the same'], 1, 'This is loop closure. One known place pulls everything connected to it back into line.'),
    q('What most often breaks this kind of SLAM?', ['Mixing up two landmarks that look alike', 'Too much light', 'A slow printer'], 0, 'One wrong match and the filter becomes sure of something false.')] },
  'edge/03': { icon: 'leaf', sim: 'build-a-robot', quiz: [
    q('Which question should you answer first?', ['Which motor?', 'Who is it for, and what do they do today?', 'What is its name?'], 1, 'Without that, you cannot tell a good choice from a bad one.'),
    q('You have money for a 30-day test. How do you start?', ['Ten robots at once', 'One robot, and the three things you are least sure about', 'A nicer logo'], 1, 'Cheap, early answers to the scariest questions.')] },
}
