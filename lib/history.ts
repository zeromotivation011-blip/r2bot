// The robotics history page. Every entry was checked against the source it
// links to on 2 Jan 2027. Add an entry only with a source you have opened.
import type { GlyphName } from '@/components/icons/glyphs'

export interface Moment {
  year: string
  icon: GlyphName
  title: string
  what: string
  today: string
  india?: boolean
  link: { label: string; href: string }
  sources: { name: string; url: string }[]
}

export const MOMENTS: Moment[] = [
  {
    icon: 'book', year: '1921', title: 'A play gives robots their name',
    what: 'Karel Čapek’s play R.U.R. was first performed in January 1921. Its workers were called robots, from the Czech word robota, which means forced labour. They were not metal machines. They were made of artificial flesh.',
    today: 'We still use his word, and we still argue about his question: what happens when the machines do all the work?',
    link: { label: 'What makes a machine a robot?', href: '/learn/what-makes-a-robot' },
    sources: [{ name: 'MIT Press Reader', url: 'https://thereader.mitpress.mit.edu/origin-word-robot-rur' }],
  },
  {
    icon: 'dog', year: '1948', title: 'Two tortoises that could find the light',
    what: 'In Bristol, brain scientist W. Grey Walter built Elmer and Elsie, two small machines that moved on their own. They steered towards light, and when they bumped into something they backed away and tried another path.',
    today: 'A robot vacuum still does something similar: sense, turn, try again. Nobody steers it.',
    link: { label: 'Try the sense, think, act loop', href: '/visualizer/sense-think-act' },
    sources: [{ name: 'University of Bristol', url: 'https://www.bristol.ac.uk/news/2008/212017945378.html' }, { name: 'IEEE Spectrum', url: 'https://spectrum.ieee.org/meet-roombas-ancestor-cybernetic-tortoise' }],
  },
  {
    icon: 'factory', year: '1961', title: 'The first robot goes to work in a factory',
    what: 'Unimate was installed at a General Motors plant in New Jersey. It unloaded a press that made hot metal car parts. George Devol invented it and Joseph Engelberger turned it into a business.',
    today: 'Robots still start with the same kind of job: hot, heavy, dangerous and repeated all day.',
    link: { label: 'Move a robot arm yourself', href: '/visualizer/ik' },
    sources: [{ name: 'The Henry Ford museum', url: 'https://artsandculture.google.com/asset/robot-first-unimate-robot-ever-installed-on-an-assembly-line-1961/GQHHgKp0XejHeg' }, { name: 'IEEE Spectrum', url: 'https://spectrum.ieee.org/unimation-robot' }],
  },
  {
    icon: 'box', year: '1966 to 1972', title: 'Shakey plans before it moves',
    what: 'Shakey, built at the Stanford Research Institute in California, was the first mobile robot to reason about its own actions. Told to push a block off a platform, it worked out the steps itself. A large computer did the thinking and talked to it by radio.',
    today: 'When a map app finds you a route, it is solving the kind of problem Shakey’s team worked on.',
    link: { label: 'Find a path through a maze', href: '/visualizer/astar' },
    sources: [{ name: 'Computer History Museum', url: 'https://www.computerhistory.org/revolution/story/289' }, { name: 'SRI', url: 'https://sri.com/hoi/shakey-the-robot' }],
  },
  {
    icon: 'mars', year: '1997', title: 'A rover drives on Mars',
    what: 'NASA’s Sojourner landed on 4 July 1997. It was planned for seven Martian days and worked for 83. It drove about 100 metres in total, but never went more than about 12 metres from its lander, because its radio could not reach further.',
    today: 'Every Mars rover since has used the same idea: let the robot avoid small dangers itself, because help from Earth arrives too late.',
    link: { label: 'How robots combine clues to know where they are', href: '/visualizer/fusion' },
    sources: [{ name: 'US Geological Survey', url: 'https://usgs.gov/centers/astrogeology-science-center/news/month-history-memory-first-rover-rove-mars' }, { name: 'IEEE Spectrum', url: 'https://spectrum.ieee.org/mars-pathfinder-rover' }],
  },
  {
    icon: 'walker', year: '2000', title: 'ASIMO walks like a person',
    what: 'Honda showed ASIMO in Tokyo on 20 November 2000. The work had started in 1986 with a pair of legs called E0. Honda’s first full walking humanoid to be shown in public, P2, weighed 210 kg.',
    today: 'The humanoid robots in today’s news are still working on the same hard problem: not falling over.',
    link: { label: 'Balance a drone to feel the problem', href: '/learn/how-a-drone-hovers' },
    sources: [{ name: 'Honda, 2000', url: 'https://global.honda/en/newsroom/news/2000/c001120b-eng.html' }, { name: 'Honda robot history', url: 'https://global.honda/en/ASIMO/history/' }],
  },
  {
    icon: 'vacuum', year: '2002', title: 'A robot starts cleaning the floor at home',
    what: 'iRobot launched the Roomba in the United States in September 2002. It was not the first robot vacuum. Electrolux’s Trilobite was sold earlier. But Roomba is the one that many homes bought.',
    today: 'It showed that a home robot does not need to look like a person. It needs to do one job well.',
    link: { label: 'Robots in daily life', href: '/daily-life' },
    sources: [{ name: 'iRobot, 2002', url: 'https://media.irobot.com/2002-09-18-iRobot-Introduces-Roomba-Intelligent-FloorVac-The-First-Automatic-Floor-Cleaner-In-The-U-S' }, { name: 'Fortune', url: 'https://fortune.com/2013/11/29/the-history-of-the-roomba/' }],
  },
  {
    icon: 'car', year: '2005', title: 'Cars cross a desert with nobody driving',
    what: 'In 2004 no vehicle finished the DARPA Grand Challenge, a race for driverless vehicles. In October 2005 five of them completed the 132-mile (212 km) desert course. Stanford University’s car, Stanley, won.',
    today: 'The race helped start the modern work on self-driving cars.',
    link: { label: 'How a robot builds a map', href: '/visualizer/slam' },
    sources: [{ name: 'DARPA', url: 'https://www.darpa.mil/node/2037' }, { name: 'Smithsonian', url: 'https://si.edu/object/nmah_1377824' }],
  },
  {
    icon: 'shield', year: '2011', india: true, title: 'Daksh joins the Indian Army',
    what: 'Daksh is a remote-controlled robot made to handle bombs, so a soldier can stay far away. India’s defence research organisation, DRDO, designed it in Pune and handed over the first batch on 19 December 2011.',
    today: 'It is a good example of why we build robots: to send a machine where a person should not go.',
    link: { label: 'Robotics in India', href: '/india' },
    sources: [{ name: 'DRDO newsletter, via Livefist', url: 'https://www.livefistdefence.com/indian-daksh-rov-enters-service/' }, { name: 'Army Technology', url: 'https://www.army-technology.com/projects/remotely-operated-vehicle-rov-daksh/' }],
  },
  {
    icon: 'drone', year: '2021', title: 'A helicopter flies on Mars',
    what: 'NASA’s Ingenuity made the first powered, controlled flight on another planet on 19 April 2021. It was built for up to five flights. It made 72, the last on 18 January 2024.',
    today: 'The signal from Earth takes minutes to arrive, so nobody could steer it live. It had to fly itself.',
    link: { label: 'How does a drone stay still?', href: '/learn/how-a-drone-hovers' },
    sources: [{ name: 'NASA', url: 'https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/' }],
  },
  {
    icon: 'flag', year: '2023', india: true, title: 'India drives on the Moon',
    what: 'Chandrayaan-3 landed near the Moon’s south pole on 23 August 2023. Its 26 kg rover, Pragyan, rolled down a ramp and drove a little over 100 metres, studying the soil on the way.',
    today: 'India became the fourth country to land softly on the Moon, and the first to do it so close to the south pole.',
    link: { label: 'Robotics in India', href: '/india' },
    sources: [{ name: 'ISRO', url: 'https://www.isro.gov.in/NSPD2024/assets/pdf/CH3%20Landing%20Brochure-Pagewise.pdf' }, { name: 'Space.com', url: 'https://www.space.com/chandrayaan-3-rover-first-steps-on-moon' }, { name: 'Deccan Herald', url: 'https://www.deccanherald.com/science/chandrayaan-3-rover-moves-100-metres-from-the-lander-2670708' }],
  },
]
