// The weekly brief: a few stories, each opened and checked at its source, each
// tied to an idea the reader can try. Newest first. Unlike /news (an automatic
// feed), these pages are written by us, so they are indexable.
// Rule: say who made a claim. A company's number is "the company says".
export interface WeeklyStory {
  id: string
  title: string
  where: 'India' | 'World'
  /** One or two plain sentences, used in the Friday email. */
  short: string
  what: string
  why: string
  idea: string
  tryIt: { label: string; href: string }
  sources: { name: string; url: string }[]
}
export interface Weekly {
  slug: string
  /** The day it went up. The email goes out on a Friday to Monday, and only for a brief at most four days old. */
  date: string
  title: string
  description: string
  /** Set to true to keep this brief on the website but not email it. */
  noEmail?: boolean
  stories: WeeklyStory[]
}

export const WEEKLY: Weekly[] = [
  {
    slug: '2027-01-02',
    date: '2027-01-02',
    noEmail: true, // written before the first Friday send on 8 January
    title: 'Robotics this week: Tesla shows a new Optimus, and the first NEO robots reach homes',
    description: 'The robotics stories that matter as 2027 begins, in plain words: Tesla Optimus Gen 3, 1X NEO at home, what to expect at CES, India’s space robot, TAARA, MOOX and Atlas.',
    stories: [
      {
        id: 'optimus-gen-3',
        title: 'Tesla shows its new humanoid robot, Optimus Gen 3',
        where: 'World',
        short: 'In a new video, two Optimus robots play football and carry a sofa. Tesla says nobody was controlling them, but no one outside the company has checked that.',
        what: 'Tesla posted the video on 31 December. It runs for 2 minutes 39 seconds and shows robots playing football, carrying a sofa together and picking groceries off a shelf. Tesla says the robots worked on their own, using only their cameras and the computer inside them. It has not given a price, a battery life or a date when you could buy one.',
        why: 'Many robot videos are secretly helped by a person with a remote control, so "no remote control" is a big claim. Tesla has not said how many tries each scene took, and nobody outside the company has tested it.',
        idea: 'In the video one robot misses its grip, notices and tries again. You do the same when a wet glass slips in your hand. For a robot, noticing the mistake is the hard part.',
        tryIt: { label: 'Find the right grip for an egg and a bottle', href: '/visualizer/robot-gripper' },
        sources: [
          { name: 'TeslAnt, 31 December 2026', url: 'https://teslant.com/en/news/tesla-optimus-gen-3-unveiled-video-football-sofa-autonomous-no-price-no-sale-date-2026-12' },
          { name: 'Business Upturn, 31 December 2026', url: 'https://businessupturn.com/usa/business/tech/tesla-unveils-optimus-gen-3-humanoid-robot-with-focus-on-autonomous-ai-capabilities/' },
        ],
      },
      {
        id: 'neo-homes',
        title: 'The first NEO home robots have arrived, but only for friends and family',
        where: 'World',
        short: '1X has started delivering NEO, a humanoid robot for housework. The first ones went to friends and family of its own team near San Francisco. Other buyers have no date yet.',
        what: 'NEO is made by a company called 1X and was offered for 20,000 US dollars. You tell it what you want, and it maps the room and tries to do the job. 1X has also removed a feature that let its staff guide the robot from far away, so NEO now has to manage alone. Software developers are next in line, in 2027.',
        why: 'A home is harder than a factory, because every home is different and things keep moving. 1X itself says how well NEO does depends on the job and the house. Starting with people it knows lets the company find problems first.',
        idea: 'Think of a new helper on the first day in your kitchen. They are willing, but they do not know where anything is. NEO has to learn that in every home.',
        tryIt: { label: 'See how a robot maps a room it has never seen', href: '/visualizer/slam' },
        sources: [
          { name: 'Unite.AI, 29 December 2026', url: 'https://www.unite.ai/1x-begins-neo-home-robot-deliveries-to-friends-and-family/' },
          { name: 'The AI Insider, 29 December 2026', url: 'https://theaiinsider.tech/2026/12/29/1x-begins-neo-humanoid-deliveries-to-friends-and-family-plans-wider-rollout-in-2027/' },
        ],
      },
      {
        id: 'ces-2027',
        title: 'The world’s big gadget show opens on 6 January, and it is full of robots',
        where: 'World',
        short: 'CES opens in Las Vegas on 6 January. Samsung is expected to show its first humanoid, LG a robot that walks on two legs, and Agility its new Digit 5.',
        what: 'CES is the yearly show where companies reveal new products. Organisers had 793 robotics companies on the list by 24 December: 237 from China, 212 from the USA and 145 from South Korea. LG and Agility have announced their robots. The Samsung plan comes from Korean news reports.',
        why: 'None of this has been shown yet. A robot on a stage has had a lot of practice, so the useful question is what it does when something goes wrong. We will look at what was really shown in our next brief.',
        idea: 'It is like a car show. The shiny car on the stand tells you little about how it drives in traffic.',
        tryIt: { label: 'Build your own robot and test it on five jobs', href: '/visualizer/build-a-robot' },
        sources: [
          { name: 'Seoul Economic Daily, 2 January 2027', url: 'https://en.sedaily.com/business/2027/01/02/korea-us-china-robot-makers-clash-at-ces-2027-next-week' },
          { name: 'The Korea Herald', url: 'https://www.koreaherald.com/article/10980937' },
        ],
      },
      {
        id: 'vyommitra-2027',
        title: 'Before Indian astronauts fly, a robot called Vyommitra goes first',
        where: 'India',
        short: 'India plans to send its own astronauts to space in 2027. First, three test flights without people will carry Vyommitra, a robot with a head and arms but no legs.',
        what: 'ISRO, India’s space agency, plans its first flight with astronauts, called Gaganyaan-4, for 2027. It must first complete three flights with nobody on board. Vyommitra will ride on those to test the life-support system and the control panels.',
        why: 'If something fails on a test flight, no one is hurt. Only the Soviet Union, the United States and China have sent people to space on their own rockets so far.',
        idea: 'Before you let a child on a new swing, you push it hard while it is empty. The robot is that test push.',
        tryIt: { label: 'Meet Vyommitra', href: '/robots/vyommitra' },
        sources: [{ name: 'IEEE Spectrum, engineering milestones for 2027', url: 'https://spectrum.ieee.org/engineering-milestones-in-2027' }],
      },
      {
        id: 'taara',
        title: 'A Bengaluru startup shows a walking humanoid in New Delhi',
        where: 'India',
        short: 'A robot called TAARA, built by General Autonomy in Bengaluru, walked and turned in public in New Delhi. Its numbers come from the company.',
        what: 'General Autonomy showed its humanoid robot, TAARA, on 14 December. It walked and turned on a red carpet. The company says it is 1.43 metres tall, weighs 60 kg, has 23 degrees of freedom (ways its joints can move) and can carry 10 kg. The Indian Army has not announced any plan to use it.',
        why: 'Walking on two legs is one of the hardest things a robot can do, and few Indian teams have shown it in public. The numbers come from the company and have not been checked independently.',
        idea: 'Standing on a moving bus, you keep making tiny corrections so you do not fall. A walking robot does the same, many times a second.',
        tryIt: { label: 'Balance a drone with the same kind of correction', href: '/learn/how-a-drone-hovers' },
        sources: [{ name: 'Analytics India Magazine, 16 December 2026', url: 'https://analyticsindiamag.com/ai-news/general-autonomy-shows-humanoid-robot-taara-at-army-house-event-ahead-of-vijay-diwas' }],
      },
      {
        id: 'moox',
        title: 'Pune startup MOOX builds its own AI model for humanoids',
        where: 'India',
        short: 'MOOX says its new AI model lets a humanoid hear, see and move using a computer inside the robot, with no internet. It has not published test results.',
        what: 'MOOX described FusionMax, an AI model with 2 billion adjustable values that combines sound, sight, language and movement. The company says it runs on a computer inside the robot, without needing the cloud.',
        why: 'A robot that depends on the internet stops being useful when the signal drops. Running on board avoids that wait. The company has not published test results, so how well it works is still unknown.',
        idea: 'When someone says "pass me the blue cup", you hear, look, decide and reach. A robot has to join those same steps together.',
        tryIt: { label: 'See the loop every robot runs: sense, think, act', href: '/visualizer/sense-think-act' },
        sources: [{ name: 'Electronics For You, 30 December 2026', url: 'https://www.electronicsforu.com/news/indian-startup-builds-in-house-ai-model-for-humanoid-robots' }],
      },
      {
        id: 'atlas-hyundai',
        title: 'Atlas sorts car parts for a week, but at half the speed needed',
        where: 'World',
        short: 'Atlas finished 98% of its parts-sorting jobs in a car plant, but at about half the speed a real line needs, and with human help every 20 minutes or so.',
        what: 'Boston Dynamics tested its Atlas humanoid at Hyundai’s plant in Georgia, USA. Over a week it completed 98% of its parts-sorting jobs, taking one to two minutes per part. That is about half the pace a real line needs, and a person had to step in roughly every 20 minutes.',
        why: 'Most humanoid videos show only the best moments. Here the company shared what still goes wrong, which tells us more about when humanoids will really work in factories.',
        idea: 'Doing a job right once is a demo. Doing it all day, at full speed, without help is a product.',
        tryIt: { label: 'Move a robot arm to a target yourself', href: '/visualizer/ik' },
        sources: [
          { name: 'The Robot Report, 18 December 2026', url: 'https://www.therobotreport.com/boston-dynamics-targets-2x-speed-improvement-after-atlas-pilot/' },
          { name: 'eWeek, 18 December 2026', url: 'https://www.eweek.com/news/boston-dynamics-atlas-hyundai-parts-sequencing-test/' },
        ],
      },
      {
        id: 'ion-lung',
        title: 'A robot that helps doctors reach tiny spots deep in the lung',
        where: 'World',
        short: 'Intuitive’s Ion guides a thin tube through the lung so a doctor can reach very small spots. The doctor stays in control.',
        what: 'Intuitive’s Ion system guides a thin tube through the branching airways of the lung, so a doctor can take a sample or mark a small spot before surgery. The doctor steers it from a console. Dr Ganesh Krishna, who helped develop the marking method, says about 2,500 such markings were done worldwide in the past year.',
        why: 'He says marking the exact spot can let surgeons remove less healthy lung. The article gives no success or complication rates, so this is not a full picture of the risks.',
        idea: 'Think of finding one house in a city of ever-narrower lanes, with no view from above. The tube carries a fibre that tells the computer what shape it is bent into, and so where its tip is.',
        tryIt: { label: 'Find a path through a maze of walls', href: '/visualizer/astar' },
        sources: [{ name: 'The Robot Report, 23 December 2026', url: 'https://www.therobotreport.com/finding-tiny-lung-tumors-just-the-beginning-for-intuitives-ion-robot/' }],
      },
    ],
  },
]
export const getWeekly = (slug: string) => WEEKLY.find((w) => w.slug === slug)
