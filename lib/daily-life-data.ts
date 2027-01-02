// One ordinary day, and one question for each thing in it: is it a robot?
// The test is the same one the first path lesson teaches: it has to sense, decide
// and act in the physical world. Every line here describes how the thing works.
// Add a number only with a source you have opened (see DAILY_FACTS).

export type Verdict = 'robot' | 'machine' | 'software'

export const VERDICT_LABEL: Record<Verdict, string> = {
  robot: 'Yes, a robot',
  machine: 'Not quite: an automatic machine',
  software: 'No: software with no body',
}

export interface DayThing {
  id: string
  time: string
  name: string
  senses: string
  decides: string
  acts: string
  verdict: Verdict
  why: string
  link?: { label: string; href: string }
}

export const DAY_THINGS: DayThing[] = [
  {
    id: 'cooker', time: '6:30 am', name: 'The pressure cooker whistles',
    senses: 'Nothing. Steam pressure simply pushes up a weight.', decides: 'Nothing. There is no controller inside.', acts: 'The weight lifts and lets steam out.',
    verdict: 'machine', why: 'It keeps the pressure steady by clever mechanics alone. It is a very old and very good idea, but it does not make a choice.',
  },
  {
    id: 'vacuum', time: '7:00 am', name: 'A robot vacuum cleans the floor',
    senses: 'Walls, furniture and the edge of the stairs.', decides: 'Where it has been and where to go next.', acts: 'Drives, turns, sweeps and goes back to charge.',
    verdict: 'robot', why: 'It does all three: it senses the room, picks a path and moves. For many families it is the first robot at home.',
    link: { label: 'Try the robot vacuum simulator', href: '/visualizer/robot-vacuum' },
  },
  {
    id: 'washing', time: '7:30 am', name: 'The washing machine picks its own water level',
    senses: 'The weight of the clothes and the level of the water.', decides: 'How much water to use and how long to run.', acts: 'Opens valves and spins the drum.',
    verdict: 'machine', why: 'This one is close. It senses, decides and acts, but only inside its own box and always for the same job. Most people call it an automatic machine.',
    link: { label: 'How feedback control works', href: '/shorts/feedback-control' },
  },
  {
    id: 'maps', time: '8:30 am', name: 'A map app finds a faster road',
    senses: 'Traffic data sent by many phones.', decides: 'Which route is quickest now.', acts: 'Shows you a line on a screen. You do the driving.',
    verdict: 'software', why: 'It makes smart choices but it cannot move anything. A robot uses the same kind of route-finding and then drives itself.',
    link: { label: 'Play with route finding', href: '/visualizer/astar' },
  },
  {
    id: 'parking', time: '8:45 am', name: 'The car beeps as you reverse',
    senses: 'The distance to the wall, using sound you cannot hear.', decides: 'How fast to beep.', acts: 'Makes a noise. It does not stop the car.',
    verdict: 'machine', why: 'It has a robot\'s ears but no hands. If the car braked by itself, it would be much closer to a robot.',
    link: { label: 'Try the distance sensor', href: '/visualizer/distance-sensor' },
  },
  {
    id: 'metro', time: '9:00 am', name: 'A metro train runs with no driver',
    senses: 'Its own position and speed, and the trains around it.', decides: 'When to speed up, slow down and stop.', acts: 'Moves a whole train and opens the doors.',
    verdict: 'robot', why: 'It senses, decides and moves in the real world. Delhi\'s Magenta Line was the first in India to run this way, from December 2020.',
  },
  {
    id: 'lift', time: '9:15 am', name: 'The lift chooses which floor to visit first',
    senses: 'Which buttons were pressed and where the cabin is.', decides: 'The order of the stops.', acts: 'Moves the cabin and the doors.',
    verdict: 'machine', why: 'It follows a small set of fixed rules on one straight track. Add cameras, arms or free movement and the answer changes.',
  },
  {
    id: 'spam', time: '10:00 am', name: 'Junk mail disappears from your inbox',
    senses: 'The words and the sender of each message.', decides: 'Whether it looks like junk.', acts: 'Moves a message from one folder to another.',
    verdict: 'software', why: 'It learns from examples, as many modern robots do, but there is no body and nothing moves in the real world.',
    link: { label: 'Teach a robot with examples', href: '/visualizer/teach-a-robot' },
  },
  {
    id: 'parcel', time: '12:00 pm', name: 'A shelf rolls to a worker in a warehouse',
    senses: 'Markers on the floor and anything in its way.', decides: 'Its path, together with a traffic computer.', acts: 'Slides under a shelf, lifts it and carries it.',
    verdict: 'robot', why: 'The shelf comes to the person, so nobody walks for kilometres. Your last online order may have taken this ride.',
    link: { label: 'Inside a robot warehouse', href: '/daily-life/inside-the-warehouse-where-no-humans-work' },
  },
  {
    id: 'upi', time: '1:00 pm', name: 'You pay for lunch by UPI',
    senses: 'Your request, your PIN and the two accounts.', decides: 'Whether the payment can go through.', acts: 'Changes numbers in two banks.',
    verdict: 'software', why: 'It is one of the busiest payment systems in the world, and there is no robot in it. Fast and clever is not the same as a robot.',
  },
  {
    id: 'rice', time: '2:00 pm', name: 'A rice mill throws out the bad grains',
    senses: 'A camera looks at the grains as they fall.', decides: 'Which grains have the wrong colour.', acts: 'A tiny puff of air pushes each bad grain aside.',
    verdict: 'machine', why: 'It sees, decides and acts very fast, but it stays in one place and does one job. Many engineers would happily call it a robot, so you are not wrong if you did.',
    link: { label: 'How robots see', href: '/shorts/computer-vision' },
  },
  {
    id: 'car', time: '3:00 pm', name: 'A car body gets welded in a factory',
    senses: 'The angle of every joint, and sometimes the seam itself.', decides: 'How to follow the path it was taught.', acts: 'Moves a heavy welding tool to the right spot.',
    verdict: 'robot', why: 'This is the classic industrial robot. More than five million of them work in factories around the world.',
    link: { label: 'Why your car was built by a robot', href: '/daily-life/why-your-car-was-built-by-a-robot' },
  },
  {
    id: 'drone', time: '4:00 pm', name: 'A drone sprays a field',
    senses: 'Its tilt, its height and its position from satellites.', decides: 'How fast each propeller should spin.', acts: 'Flies along the rows and sprays.',
    verdict: 'robot', why: 'Even with a person choosing the route, the drone keeps itself level in the wind many times every second.',
    link: { label: 'Fly a drone', href: '/learn/how-a-drone-hovers' },
  },
  {
    id: 'door', time: '5:30 pm', name: 'A shop door opens as you walk up',
    senses: 'Movement in front of the door.', decides: 'Open or stay shut.', acts: 'Slides the door.',
    verdict: 'machine', why: 'It is the smallest example of sense, think and act. One rule is enough for a door, and not enough for most people to call it a robot.',
    link: { label: 'Sense, think and act', href: '/visualizer/sense-think-act' },
  },
  {
    id: 'speaker', time: '7:00 pm', name: 'A smart speaker plays a song',
    senses: 'Your voice, after it hears its wake word.', decides: 'What you asked for.', acts: 'Plays sound. Nothing moves.',
    verdict: 'software', why: 'It talks, so it feels alive, but it cannot do anything physical. Put the same voice on wheels and you have a robot helper.',
    link: { label: 'How a speaker hears its wake word', href: '/shorts/wake-word' },
  },
  {
    id: 'ac', time: '10:00 pm', name: 'The air conditioner keeps the room at 24 degrees',
    senses: 'The temperature of the room.', decides: 'How hard to cool.', acts: 'Speeds the compressor up or slows it down.',
    verdict: 'machine', why: 'It uses the same kind of feedback that keeps a robot arm steady. The idea is pure robotics, even if the box on the wall is not a robot.',
    link: { label: 'Play with PID control', href: '/visualizer/pid' },
  },
]

/** Numbers on this page. Each one comes from a page we opened on the date shown. */
export const DAILY_FACTS = [
  { big: '5 million', text: 'industrial robots were working in factories worldwide in 2025.', source: 'International Federation of Robotics, September 2026', href: 'https://ifr.org/ifr-press-releases/news/five-million-robots-now-operate-in-factories-globally' },
  { big: 'Nearly 10,500', text: 'new robots were installed in Indian factories in 2025. That was the sixth most in the world.', source: 'International Federation of Robotics, September 2026', href: 'https://ifr.org/ifr-press-releases/news/five-million-robots-now-operate-in-factories-globally' },
  { big: '2020', text: 'was the year India\'s first driverless metro trains began to run, on Delhi\'s Magenta Line.', source: 'Government of India (PIB), August 2025', href: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/aug/doc202589603901.pdf' },
] as const
