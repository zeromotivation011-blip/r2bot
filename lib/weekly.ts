// The weekly brief: a few stories, each opened and checked at its source, each
// tied to an idea the reader can try. Newest first. Unlike /news (an automatic
// feed), these pages are written by us, so they are indexable.
// Rule: say who made a claim. A company's number is "the company says".
export interface WeeklyStory {
  id: string
  title: string
  where: 'India' | 'World'
  what: string
  why: string
  idea: string
  tryIt: { label: string; href: string }
  sources: { name: string; url: string }[]
}
export interface Weekly { slug: string; date: string; title: string; description: string; stories: WeeklyStory[] }

export const WEEKLY: Weekly[] = [
  {
    slug: '2027-01-02',
    date: '2027-01-02',
    title: 'Robotics this week: a walking Indian humanoid and a factory test for Atlas',
    description: 'Four robotics stories from late December 2026, explained in plain words: TAARA in New Delhi, MOOX in Pune, Atlas at Hyundai and a robot that reaches tiny lung nodules.',
    stories: [
      {
        id: 'taara',
        title: 'A Bengaluru startup shows a walking humanoid in New Delhi',
        where: 'India',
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
