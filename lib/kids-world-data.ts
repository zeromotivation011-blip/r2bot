// lib/kids-world-data.ts
// Robot World — 6 zones, 18 levels, 6 boss challenges, 6 robot parts.
// Facts told to children must be true and checkable: no numbers without a source.
// Ages 5-14. Indian context. No jargon.

export type SparkMood = 'happy' | 'excited' | 'thinking' | 'proud' | 'surprised'

export type ActivityType =
  | 'tap-to-reveal'
  | 'drag-sort'
  | 'sequence-builder'
  | 'spot-the-robot'
  | 'match-pairs'
  | 'fill-blank'
  | 'mini-simulate'
  | 'draw-path'

export interface Activity {
  type: ActivityType
  instruction: string
  content: unknown
  successMessage: string
  tryAgainMessage: string
}

export interface KidsLevel {
  id: string
  title: string
  emoji: string
  duration: string
  storyHook: string
  conceptName: string
  laymanExplanation: string
  analogy: string
  realRobotExample: string
  activities: Activity[]
  starReward: number
  funFact: string
  sparkSays: string[]
}

export interface KidsMission {
  id: string
  title: string
  story: string
  challenge: string
  type: 'block-code' | 'sequence' | 'logic-puzzle'
  starsToUnlock: number
}

export interface KidsZone {
  id: string
  name: string
  emoji: string
  tagline: string
  ageRange: string
  color: string
  bgGradient: string
  sparkMood: SparkMood
  worldMap: string
  levels: KidsLevel[]
  bossChallenge: KidsMission
  rewardPart: string
}

// ────────────────────────────────────────────────────────────────────────────
// Activity content shapes (referenced by `content: unknown` above for clarity)
// ────────────────────────────────────────────────────────────────────────────
export interface SpotTheRobotContent {
  items: string[]
  robots: number[]
  scene?: string
}
export interface MatchPairsContent {
  pairs: { left: string; right: string }[]
}
export interface TapToRevealContent {
  reveals: { front: string; back: string; fact?: string }[]
}
export interface DragSortContent {
  items: string[]
  categories: string[]
  answers: Record<string, string>
}
export interface SequenceBuilderContent {
  situation: string
  correctOrder: string[]
}
export interface FillBlankContent {
  prompt: string
  options: string[]
  correct: number
  hint?: string
}
export interface MiniSimulateContent {
  gridSize: number
  start: [number, number]
  goal: [number, number]
  startHeading: 'right' | 'left' | 'up' | 'down'
  hint?: string
  obstacles?: [number, number][]
}
export interface DrawPathContent {
  start: [number, number]
  end: [number, number]
  obstacles?: { x: number; y: number; w: number; h: number }[]
  hint?: string
}

// ────────────────────────────────────────────────────────────────────────────
// ZONE 1 — Spark's Garden  (ages 5–6)
// ────────────────────────────────────────────────────────────────────────────
const sparkGarden: KidsZone = {
  id: 'spark-garden',
  name: "Spark's Garden",
  emoji: '🌱',
  tagline: 'Where robot adventures begin!',
  ageRange: '5–6',
  color: '#10B981',
  bgGradient: 'from-emerald-900 via-green-900 to-emerald-950',
  sparkMood: 'happy',
  worldMap: 'Colourful garden with giant flowers, a small watering can, friendly robot bugs',
  rewardPart: 'robot-head',
  levels: [
    {
      id: 'what-is-spark',
      title: 'Meet Spark!',
      emoji: '🤖',
      duration: '4 min',
      storyHook: "A little robot named Spark just woke up — but doesn't know what robots ARE yet!",
      conceptName: 'What is a Robot?',
      laymanExplanation:
        'A robot is a machine that gets instructions and does jobs on its own — without a person doing it every single time.',
      analogy:
        "You know how your pressure cooker whistles by itself when the food is ready? It got instructions (the whistle setting) and does its job on its own. That's like a robot!",
      realRobotExample:
        'A robot vacuum: you press one button, and it finds its own way around the room.',
      activities: [
        {
          type: 'spot-the-robot',
          instruction: 'Tap everything that IS a robot! 🤔',
          content: {
            items: ['🤖 Robot arm', '🍎 Apple', '🏧 ATM machine', '✏️ Pencil', '🚗 Self-driving car', '🪣 Bucket'],
            robots: [0, 2, 4],
          } satisfies SpotTheRobotContent,
          successMessage: "🌟 You found them all! You're already a robot expert!",
          tryAgainMessage: "Hmm! Spark tripped too. Robots do jobs BY THEMSELVES — try again! 🤖",
        },
        {
          type: 'match-pairs',
          instruction: 'Match each robot to its job!',
          content: {
            pairs: [
              { left: '🏧 ATM',                right: 'Gives you money' },
              { left: '🧹 Roomba',             right: 'Cleans the floor' },
              { left: '🚗 Car factory robot',  right: 'Builds cars' },
              { left: '📦 Warehouse arm',      right: 'Picks boxes' },
            ],
          } satisfies MatchPairsContent,
          successMessage: 'Perfect matching! Spark is doing a happy dance! 💃',
          tryAgainMessage: 'Oops! Each robot does ONE special job. Try again!',
        },
      ],
      starReward: 3,
      funFact:
        'India has sent a robot to the Moon! A small rover called Pragyan drove there in 2023. 🇮🇳',
      sparkSays: [
        "Hi! I'm SPARK! I'm a robot — and today YOU'RE going to learn what that means!",
        'Psst… your pressure cooker is kind of a robot! Shh, don\'t tell it I said that.',
        'AMAZING! You found all the robots! I knew you could do it!',
      ],
    },
    {
      id: 'robot-senses',
      title: 'How Robots Feel Things',
      emoji: '👁️',
      duration: '5 min',
      storyHook: "Spark can't find the garden — help teach Spark to sense the world!",
      conceptName: 'Sensors — Robot Superpowers',
      laymanExplanation:
        "Sensors are how robots FEEL the world. They SEE, HEAR, TOUCH and even SMELL — using tiny electronic eyes, ears and noses!",
      analogy:
        "Close your eyes. You still know when amma walks in — you HEAR her bangles, you SMELL the dal. Robots feel the world the same way, just with electronic ears and noses!",
      realRobotExample:
        'The parking sensors in your car (the beep beep beep) — ultrasonic sensors detecting how close the wall is!',
      activities: [
        {
          type: 'tap-to-reveal',
          instruction: 'Tap each body part — then see which sensor does the same job!',
          content: {
            reveals: [
              { front: '👁️ Eyes',  back: '📷 Camera sensor',     fact: 'Robots use cameras to "see" — just like you!' },
              { front: '👂 Ears',  back: '🎤 Microphone',         fact: 'Smart speakers listen using microphone sensors' },
              { front: '🖐️ Skin', back: '📡 Ultrasonic sensor',  fact: 'Car parking sensors work like skin — feeling nearby things' },
              { front: '👃 Nose',  back: '💨 Gas sensor',          fact: 'Kitchen gas leak detectors smell danger like your nose!' },
            ],
          } satisfies TapToRevealContent,
          successMessage: '4 sensors learned! Spark is SO impressed! 🤩',
          tryAgainMessage: 'Tap each card to flip it — find the matching sensor!',
        },
      ],
      starReward: 3,
      funFact: 'Bats find their way in the dark by listening to echoes. Some robots do the same! 🦇',
      sparkSays: [
        'Did you know I have a camera, microphone AND ultrasonic sensor? I am basically a superhero!',
        'Your nose can smell samosas. A gas sensor can notice some gases that you cannot smell.',
      ],
    },
    {
      id: 'robot-moves',
      title: 'How Robots Move',
      emoji: '💪',
      duration: '5 min',
      storyHook: 'Spark wants to dance at the robot party — but doesn\'t know how to move!',
      conceptName: 'Motors — Robot Muscles',
      laymanExplanation:
        "If sensors are robot EYES, motors are robot MUSCLES! They turn electricity into MOVEMENT — spinning, pushing, gripping, lifting.",
      analogy:
        "Flex your arm! Your brain told your muscle to move. A motor is the SAME — the robot brain says 'go!' and the motor moves. Easy as that!",
      realRobotExample:
        'The fan in your house is a motor spinning blades. Your electric toothbrush is a motor spinning bristles. The robot arm building your phone uses 6 motors!',
      activities: [
        {
          type: 'drag-sort',
          instruction: 'Drag each movement to the right type of motor!',
          content: {
            items: ['Spinning fan blade', 'Opening a sliding door', 'Lifting a box', 'Turning a screw', 'Moving a wheel'],
            categories: ['🔄 Rotation motor', '↔️ Linear motor'],
            answers: {
              'Spinning fan blade': '🔄 Rotation motor',
              'Opening a sliding door': '↔️ Linear motor',
              'Lifting a box': '↔️ Linear motor',
              'Turning a screw': '🔄 Rotation motor',
              'Moving a wheel': '🔄 Rotation motor',
            },
          } satisfies DragSortContent,
          successMessage: 'Motor master! You know more about motors than most adults! 🏆',
          tryAgainMessage: 'Think: does it SPIN around, or does it push in a STRAIGHT line? Try again!',
        },
      ],
      starReward: 3,
      funFact:
        'You have hundreds of muscles to move your body. Many robot arms have just six motors! 💪',
      sparkSays: [
        'I have 6 motors just to move my arm! How many can you count in your body?',
        'Every whirring sound from a machine — that\'s a motor at work! Listen for them today!',
      ],
    },
  ],
  bossChallenge: {
    id: 'garden-boss',
    title: 'Help Spark Water the Plants!',
    story: "Spark's garden is dry! The watering robot is broken. Can you fix the code?",
    challenge: 'Put the watering steps in the right order to water all 3 plants',
    type: 'sequence',
    starsToUnlock: 7,
  },
}

// ────────────────────────────────────────────────────────────────────────────
// ZONE 2 — Robot Home  (ages 6–7)
// ────────────────────────────────────────────────────────────────────────────
const robotHome: KidsZone = {
  id: 'robot-home',
  name: 'Robot Home',
  emoji: '🏠',
  tagline: 'Robots live in your house already!',
  ageRange: '6–7',
  color: '#3B82F6',
  bgGradient: 'from-blue-900 via-indigo-900 to-indigo-950',
  sparkMood: 'surprised',
  worldMap: "Cozy Indian living room — TV, sofa, pressure cooker visible through kitchen door",
  rewardPart: 'robot-body',
  levels: [
    {
      id: 'kitchen-robots',
      title: 'Robots in Your Kitchen',
      emoji: '🍳',
      duration: '5 min',
      storyHook: 'Spark is visiting YOUR house — and finding robots everywhere you didn\'t know about!',
      conceptName: 'Robots in Daily Life',
      laymanExplanation:
        'You live with robots every day — pressure cooker, mixer grinder, washing machine, microwave. They each get instructions and do their job without you doing it manually every time.',
      analogy:
        "Your amma's washing machine: she puts clothes in, sets temperature, presses start. The machine does the rest — wash, rinse, spin — all by itself. That IS a robot.",
      realRobotExample: 'A washing machine feels how much water is inside, then decides when to wash, rinse and spin.',
      activities: [
        {
          type: 'spot-the-robot',
          instruction: 'Tap every robot hiding in this kitchen! 🔍',
          content: {
            items: ['🍲 Pressure cooker', '📺 Microwave', '🥤 Mixer grinder', '🔪 Knife', '🧺 Washing machine', '❄️ Smart fridge', '🍳 Gas stove', '💧 Auto water purifier'],
            robots: [0, 1, 2, 4, 5, 7],
            scene: 'kitchen',
          } satisfies SpotTheRobotContent,
          successMessage: "WOW! 6 robots in one kitchen! You'll never look at your house the same way! 🏠🤖",
          tryAgainMessage: 'If it gets instructions and works by itself — it\'s a robot! Look again!',
        },
      ],
      starReward: 3,
      funFact: 'People do not all agree on what counts as a robot. Some say a dishwasher does. What do you think? 🤔',
      sparkSays: [
        'Your washing machine is my COUSIN!',
        'I bet your pressure cooker has been working harder than me all morning!',
      ],
    },
    {
      id: 'robot-brain',
      title: 'The Robot\'s Brain',
      emoji: '🧠',
      duration: '6 min',
      storyHook: 'Spark forgot how to think! Help rebuild the robot brain step by step.',
      conceptName: 'The Robot Brain',
      laymanExplanation:
        "Every robot has a brain — a tiny chip that READS the sensors, THINKS, and TELLS the motors what to do. It does this thousands of times every second!",
      analogy:
        "You touch a hot pan → your skin (sensor) sends signal → brain thinks 'HOT! DANGER!' → brain tells arm muscles (motor) → you pull back. A robot's brain follows the same 3-step loop: SENSE → THINK → ACT.",
      realRobotExample:
        'The Arduino UNO — a few-dollar chip the size of a credit card — IS a robot brain. It can control motors, read sensors and make decisions. Kids your age use it to build robots!',
      activities: [
        {
          type: 'sequence-builder',
          instruction: 'Put the SENSE → THINK → ACT steps in the right order!',
          content: {
            situation: 'Robot is about to hit a wall',
            correctOrder: [
              'Distance sensor detects wall 10 cm away',
              'Brain calculates: TOO CLOSE! Turn!',
              'Motors spin to turn robot left',
            ],
          } satisfies SequenceBuilderContent,
          successMessage: "You just programmed a robot brain! That's literally what engineers do! 🧠⚡",
          tryAgainMessage: 'Think about YOU — do you move first, or do you feel something first? Robots are the same way!',
        },
        {
          type: 'sequence-builder',
          instruction: 'One more! Sort a red box on a conveyor.',
          content: {
            situation: 'Robot needs to sort a red box',
            correctOrder: [
              'Colour sensor scans the box',
              'Brain compares: RED = go right!',
              'Arm motor pushes box to right bin',
            ],
          } satisfies SequenceBuilderContent,
          successMessage: 'Brain-builder pro! You\'re thinking like a robot now! 🤖',
          tryAgainMessage: 'Sense first, think next, then ACT. Try again!',
        },
      ],
      starReward: 4,
      funFact:
        'The clock inside an Arduino UNO ticks 16 million times every second! ⏱️',
      sparkSays: [
        'My brain is fast at counting. You are better at ideas!',
        'SENSE → THINK → ACT. That\'s literally how I work. Now you know my secret!',
      ],
    },
    {
      id: 'robot-rules',
      title: 'Same Every Time',
      emoji: '🔁',
      duration: '5 min',
      storyHook: 'Spark made tea five times. Every cup was exactly the same. How?',
      conceptName: 'Robots follow rules',
      laymanExplanation:
        'A robot does the same steps in the same way every time. That is great for boring jobs, but it does not notice when something odd happens unless you tell it.',
      analogy:
        'Think of a song on repeat. It never gets tired and never changes. But it also does not know if you have left the room.',
      realRobotExample:
        'In many car factories, robot arms join metal parts at the same spots on car after car.',
      activities: [
        {
          type: 'drag-sort',
          instruction: 'Who should do this job? Sort them!',
          content: { items: ['Lift the same heavy box all day', 'Comfort a sad friend', 'Put a lid on every bottle', 'Think up a new game'], categories: ['Good for a robot', 'Good for a person'], answers: { 'Lift the same heavy box all day': 'Good for a robot', 'Comfort a sad friend': 'Good for a person', 'Put a lid on every bottle': 'Good for a robot', 'Think up a new game': 'Good for a person' } } satisfies DragSortContent,
          successMessage: 'Yes! Robots are good at the same job again and again. People are good at caring and inventing.',
          tryAgainMessage: 'Ask: is it the same every time? Then a robot can help.',
        },
        {
          type: 'fill-blank',
          instruction: 'Help Spark finish the sentence.',
          content: { prompt: 'A robot puts lids on bottles. One bottle is missing. What does a simple robot do?', options: ['It puts a lid on nothing', 'It looks for the bottle', 'It asks for help'], correct: 0, hint: 'Nobody told it what to do when a bottle is missing.' } satisfies FillBlankContent,
          successMessage: 'Right! It only follows its rules. Somebody has to add a rule for missing bottles.',
          tryAgainMessage: 'Remember, a simple robot does only what it was told.',
        },
      ],
      starReward: 4,
      funFact: 'The word robot comes from a play from about a hundred years ago. It comes from a Czech word for hard, forced work.',
      sparkSays: ['I never get bored. But I also never get jokes!', 'If something strange happens, I need a rule for it.'],
    },
  ],
  bossChallenge: {
    id: 'home-boss',
    title: "Program Spark's Morning Routine",
    story: 'Spark needs to wake up, make chai and water the plants — in the right order!',
    challenge: 'Sequence 6 morning steps in the correct order',
    type: 'sequence',
    starsToUnlock: 10,
  },
}

// ────────────────────────────────────────────────────────────────────────────
// ZONE 3 — Build-It Bay  (ages 7–9)
// ────────────────────────────────────────────────────────────────────────────
const buildItBay: KidsZone = {
  id: 'build-it-bay',
  name: 'Build-It Bay',
  emoji: '🔧',
  tagline: 'Take robots apart and put them back together!',
  ageRange: '7–9',
  color: '#FC6818',
  bgGradient: 'from-amber-900 via-orange-900 to-amber-950',
  sparkMood: 'thinking',
  worldMap: 'A workshop with floating robot parts, wrenches, and rolling toolboxes',
  rewardPart: 'robot-arm',
  levels: [
    {
      id: 'robot-parts',
      title: "Every Robot's 4 Parts",
      emoji: '🔩',
      duration: '7 min',
      storyHook: "Spark's robot friend exploded into pieces! Help put it back together!",
      conceptName: 'The 4 Parts of Every Robot',
      laymanExplanation:
        "Every robot — tiny Roomba or giant Mars rover — has 4 parts. SENSORS to feel. BRAIN to think. MOTORS to move. POWER to run. Mix them differently — get a different robot!",
      analogy:
        'Like every food dish has: ingredients + recipe + cooking method + heat. Change the ingredients = different dish. Change the robot parts = different robot. Same 4 categories, infinite possibilities.',
      realRobotExample:
        'Mars Rover Perseverance: Sensors (17 cameras + weather + spectrometers), Brain (RAD750 computer), Actuators (6 wheels + arm), Power (nuclear battery lasting 14 years).',
      activities: [
        {
          type: 'drag-sort',
          instruction: 'Drag each part to the right category to rebuild Spark!',
          content: {
            items: ['Camera', 'Battery', 'DC Motor', 'Arduino', 'Ultrasonic sensor', 'Wheels', 'Solar panel', 'Temperature sensor', 'Servo arm', 'Raspberry Pi'],
            categories: ['🎯 Sensors', '🧠 Brain', '💪 Actuators', '⚡ Power'],
            answers: {
              'Camera': '🎯 Sensors',
              'Ultrasonic sensor': '🎯 Sensors',
              'Temperature sensor': '🎯 Sensors',
              'Arduino': '🧠 Brain',
              'Raspberry Pi': '🧠 Brain',
              'DC Motor': '💪 Actuators',
              'Wheels': '💪 Actuators',
              'Servo arm': '💪 Actuators',
              'Battery': '⚡ Power',
              'Solar panel': '⚡ Power',
            },
          } satisfies DragSortContent,
          successMessage: 'SPARK IS REBUILT! 🎉 You know more about robot architecture than most engineering students!',
          tryAgainMessage: 'Think about what that part DOES — feel? think? move? give energy? Try again!',
        },
        {
          type: 'fill-blank',
          instruction: 'Finish the robot description!',
          content: {
            prompt: "A Roomba's _____ detects furniture so it doesn't crash.",
            options: ['sensor', 'motor', 'battery'],
            correct: 0,
            hint: 'Which part FEELS things around it?',
          } satisfies FillBlankContent,
          successMessage: 'Flawless! 🔒🧠',
          tryAgainMessage: 'Think about the 4 parts: Sense, Think, Move, Power. Which one fits?',
        },
      ],
      starReward: 5,
      funFact: 'The Mars Perseverance Rover has 17 cameras — more eyes than any creature on Earth OR Mars! 👁️×17',
      sparkSays: [
        'Most robots have the same 4 parts as me. We are all cousins!',
        'A bee has sensors (eyes/antennae), brain, actuators (wings/legs), power (honey energy). Bees are biological robots! 🐝',
      ],
    },
    {
      id: 'strong-gears',
      title: 'Strong or Fast?',
      emoji: '⚙️',
      duration: '6 min',
      storyHook: 'Spark cannot climb the hill. The motor is spinning, but the wheels are stuck!',
      conceptName: 'Gears',
      laymanExplanation:
        'Gears are wheels with teeth. A small gear turning a big gear makes the robot slower but stronger.',
      analogy:
        'On a bicycle you use an easy gear to go uphill. Your feet go round many times and the wheel turns slowly, but you get up the hill.',
      realRobotExample:
        'Robot arms have gears inside their joints, so a small motor can lift something heavy.',
      activities: [
        {
          type: 'drag-sort',
          instruction: 'Which gears does each robot need?',
          content: { items: ['Robot pulling a heavy cart', 'Robot racing on a flat track', 'Robot climbing a ramp', 'Robot chasing a ball'], categories: ['Strong gears', 'Fast gears'], answers: { 'Robot pulling a heavy cart': 'Strong gears', 'Robot racing on a flat track': 'Fast gears', 'Robot climbing a ramp': 'Strong gears', 'Robot chasing a ball': 'Fast gears' } } satisfies DragSortContent,
          successMessage: 'Great choices! You cannot have the most strength and the most speed at the same time.',
          tryAgainMessage: 'Is the job heavy or uphill? Then it needs strength.',
        },
        {
          type: 'fill-blank',
          instruction: 'What happens next?',
          content: { prompt: 'A small gear turns a bigger gear. The bigger gear turns...', options: ['faster and weaker', 'slower and stronger', 'not at all'], correct: 1, hint: 'Think of the easy gear on a bicycle.' } satisfies FillBlankContent,
          successMessage: 'Yes! Slower and stronger.',
          tryAgainMessage: 'Think about your feet and the wheel on a steep hill.',
        },
      ],
      starReward: 5,
      funFact: 'A bicycle, a wall clock and a robot arm can all have gears in them.',
      sparkSays: ['Small motor, big job? I use gears!', 'Strong or fast? Pick one. You cannot have the most of both.'],
    },
    {
      id: 'gentle-hands',
      title: 'Gentle Hands',
      emoji: '🥚',
      duration: '6 min',
      storyHook: 'Spark wants to help make breakfast. First problem: the eggs!',
      conceptName: 'Robot grippers',
      laymanExplanation:
        'A robot hand is called a gripper. It must hold hard enough so things do not slip, but softly enough so they do not break.',
      analogy:
        'You hold an egg softly and a hammer tightly. You do it without thinking. A robot has to be told.',
      realRobotExample:
        'Some robots that pick fruit have soft, bendy fingers so they do not bruise it.',
      activities: [
        {
          type: 'match-pairs',
          instruction: 'Match each thing to the best robot hand.',
          content: { pairs: [{ left: '🥚 Egg', right: 'Soft fingers' }, { left: '📄 Sheet of glass', right: 'Suction cup' }, { left: '🔩 Steel nail', right: 'Magnet' }] } satisfies MatchPairsContent,
          successMessage: 'Perfect! Different jobs need different hands.',
          tryAgainMessage: 'What sticks to steel? What can hold something flat and smooth?',
        },
        {
          type: 'sequence-builder',
          instruction: 'Put the steps in order so the egg stays safe.',
          content: { situation: 'Spark must move one egg to the bowl', correctOrder: ['Open the fingers and move to the egg', 'Close slowly until the fingers touch it', 'Hold softly and lift', 'Open the fingers over the bowl'] } satisfies SequenceBuilderContent,
          successMessage: 'The egg is safe. Breakfast is saved!',
          tryAgainMessage: 'You cannot lift before you hold. And hold before you let go!',
        },
      ],
      starReward: 5,
      funFact: 'Suction cups can lift flat, smooth things that are hard to hold with fingers.',
      sparkSays: ['Too tight: crack! Too loose: splat!', 'My fingers feel how hard I am squeezing.'],
    },
  ],
  bossChallenge: {
    id: 'bay-boss',
    title: 'Design Your First Robot!',
    story: 'A farmer needs a robot to water crops. Design it using the 4 parts!',
    challenge: 'Choose the right sensors, brain, actuators and power source for the farm robot',
    type: 'logic-puzzle',
    starsToUnlock: 14,
  },
}

// ────────────────────────────────────────────────────────────────────────────
// ZONE 4 — Think Tank  (ages 8–10)
// ────────────────────────────────────────────────────────────────────────────
const thinkTank: KidsZone = {
  id: 'think-tank',
  name: 'Think Tank',
  emoji: '💡',
  tagline: 'How do robots make decisions?',
  ageRange: '8–10',
  color: '#7C3AED',
  bgGradient: 'from-purple-900 via-violet-900 to-purple-950',
  sparkMood: 'thinking',
  worldMap: 'A glowing library with floating thought bubbles and decision trees',
  rewardPart: 'robot-legs',
  levels: [
    {
      id: 'if-then-logic',
      title: 'If This, Then That',
      emoji: '🔀',
      duration: '7 min',
      storyHook: 'Spark needs to learn how to make decisions — just like you do all day!',
      conceptName: 'IF This → THEN That',
      laymanExplanation:
        "Every robot choice is an IF-THEN rule. IF something is true, THEN do something. You do this all day without noticing!",
      analogy:
        "IF it rains → take umbrella. IF amma calls → answer FAST. IF dabbawala arrives → grab tiffin. Robots think the same way — just written as code.",
      realRobotExample:
        'A robot vacuum: IF it bumps into a chair, THEN it backs up and turns.',
      activities: [
        {
          type: 'fill-blank',
          instruction: 'Pick the right THEN action!',
          content: {
            prompt: 'IF distance < 20 cm  →  THEN _____',
            options: ['turn left', 'speed up', 'play music'],
            correct: 0,
            hint: "Spark's about to hit a wall — what's the safe choice?",
          } satisfies FillBlankContent,
          successMessage: 'You\'re writing robot logic! This IS computer science! 💻🏆',
          tryAgainMessage: 'What would YOU do? Robots follow the same common sense!',
        },
        {
          type: 'fill-blank',
          instruction: 'One more — sorting boxes!',
          content: {
            prompt: 'IF colour = RED  →  THEN _____',
            options: ['go to blue bin', 'go to red bin', 'stop'],
            correct: 1,
            hint: 'Red goes with red!',
          } satisfies FillBlankContent,
          successMessage: 'Sorting expert! 📦',
          tryAgainMessage: 'Match the colours!',
        },
      ],
      starReward: 5,
      funFact:
        'An automatic door uses a simple rule: IF someone is near, THEN open. 🚪',
      sparkSays: [
        'Right now I am checking: IF you are learning, THEN I feel proud! ✅',
        'When you dodged that ball earlier — that was IF ball_coming → THEN duck. Instant!',
      ],
    },
    {
      id: 'loops-and-repeat',
      title: 'Do It Again and Again',
      emoji: '🔄',
      duration: '6 min',
      storyHook: 'Spark has to water 100 plants but only knows how to water 1. There must be a shortcut!',
      conceptName: 'Loops — Do It Again!',
      laymanExplanation:
        "A loop tells a robot: 'Do this X times!' Instead of writing the SAME instruction 100 times, you write it ONCE and the robot repeats it.",
      analogy:
        "Teacher says: 'Practice 10 sums.' That's a LOOP! REPEAT [solve sum] 10 TIMES. Or auntie's chai: REPEAT [stir spoon] 20 TIMES till it's perfect!",
      realRobotExample:
        'A car painting robot runs a loop: [move arm left, spray, move arm right, spray] — repeated thousands of times until the whole car is painted.',
      activities: [
        {
          type: 'fill-blank',
          instruction: 'Spark needs to water 5 plants. Fill in the loop!',
          content: {
            prompt: 'REPEAT _____ TIMES:  move_forward()  →  spray_water()',
            options: ['2', '5', '10', '100'],
            correct: 1,
            hint: 'How many plants are there?',
          } satisfies FillBlankContent,
          successMessage: 'LOOP MASTER! 10 instructions reduced to 3! That\'s elegant code! 🎨',
          tryAgainMessage: 'Count the plants: 🌱🌱🌱🌱🌱',
        },
      ],
      starReward: 4,
      funFact:
        'A traffic light is a loop: green, yellow, red, and then green again, all day long! 🚦',
      sparkSays: [
        'Loops changed everything in programming. Before loops: code for 100 plants was HUGE. After loops: 3 lines.',
        'I use a loop just to walk — left, right, left, right — REPEAT forever until I reach the destination!',
      ],
    },
    {
      id: 'teach-by-examples',
      title: 'Teach Spark With Pictures',
      emoji: '🍎',
      duration: '7 min',
      storyHook: 'Spark has never seen fruit. You are the teacher today!',
      conceptName: 'Learning from examples',
      laymanExplanation:
        'Some robots learn from examples instead of rules. You show them many pictures and tell them what each one is. Then they guess about new ones.',
      analogy:
        'You learned what a dog is by seeing many dogs: big, small, fluffy, spotty. Nobody gave you a list of rules.',
      realRobotExample:
        'Some farms use cameras that learned from thousands of pictures to sort ripe fruit from unripe fruit.',
      activities: [
        {
          type: 'fill-blank',
          instruction: 'What will Spark say?',
          content: { prompt: 'You showed Spark only RED apples. Now it sees a GREEN apple. What might happen?', options: ['It always knows it is an apple', 'It may think it is not an apple', 'It turns the apple red'], correct: 1, hint: 'Spark has never seen a green one.' } satisfies FillBlankContent,
          successMessage: 'Right! It only knows what it has seen.',
          tryAgainMessage: 'Think about which pictures Spark has seen so far.',
        },
        {
          type: 'fill-blank',
          instruction: 'Be a good teacher!',
          content: { prompt: 'Which set of pictures will teach Spark best?', options: ['The same red apple ten times', 'Red, green, big, small and cut apples', 'Only pictures of bananas'], correct: 1, hint: 'Different examples help the most.' } satisfies FillBlankContent,
          successMessage: 'Excellent teaching! Many different examples work best.',
          tryAgainMessage: 'Would one picture, shown ten times, teach you anything new?',
        },
      ],
      starReward: 5,
      funFact: 'A robot that learns from pictures can still be wrong, and it may not know that it is wrong. So people check.',
      sparkSays: ['Show me lots of different ones!', 'If I get it wrong, maybe I have not seen one like that yet.'],
    },
  ],
  bossChallenge: {
    id: 'think-boss',
    title: "Program Spark's Entire Day",
    story: 'Spark needs a full day schedule using IF-THEN rules AND loops!',
    challenge: 'Build a 6-step program using loops and IF-THEN conditions',
    type: 'logic-puzzle',
    starsToUnlock: 22,
  },
}

// ────────────────────────────────────────────────────────────────────────────
// ZONE 5 — Code Cave  (ages 9–11)
// ────────────────────────────────────────────────────────────────────────────
const codeCave: KidsZone = {
  id: 'code-cave',
  name: 'Code Cave',
  emoji: '💻',
  tagline: 'Write real code. Control real robots.',
  ageRange: '9–11',
  color: '#06B6D4',
  bgGradient: 'from-cyan-900 via-teal-900 to-slate-950',
  sparkMood: 'excited',
  worldMap: 'A glowing cave with floating code blocks and a small robot waiting for instructions',
  rewardPart: 'robot-sensor-pack',
  levels: [
    {
      id: 'block-coding',
      title: 'Tell Spark What To Do',
      emoji: '🧩',
      duration: '8 min',
      storyHook: 'Spark can\'t move unless YOU give instructions. Time to become a programmer!',
      conceptName: 'Block Coding',
      laymanExplanation:
        "Programming is just giving a robot clear instructions, step by step. Block coding uses puzzle pieces — snap them together, the robot follows them.",
      analogy:
        "Like giving an auto-rickshaw bhaiya directions: 'Straight, left at the temple, third building on the right.' Code is the same — step, step, step. No skipping!",
      realRobotExample:
        'Scratch, made at MIT, lets you build programs from blocks just like these.',
      activities: [
        {
          type: 'mini-simulate',
          instruction: 'Drag code blocks to make Spark reach the ⭐!',
          content: {
            gridSize: 5,
            start: [0, 2],
            goal: [4, 2],
            startHeading: 'right',
            hint: 'Spark is facing right — just go forward!',
          } satisfies MiniSimulateContent,
          successMessage: 'YOU JUST WROTE YOUR FIRST PROGRAM! 🎊 Spark reached the star because of YOUR code!',
          tryAgainMessage: 'Look at where Spark is facing. Count the squares! Try a different path!',
        },
        {
          type: 'mini-simulate',
          instruction: 'Trickier! Spark needs to TURN to reach the star.',
          content: {
            gridSize: 5,
            start: [0, 0],
            goal: [3, 3],
            startHeading: 'right',
            hint: 'Go forward, then turn right, then forward again!',
          } satisfies MiniSimulateContent,
          successMessage: 'You just used a TURN! Now your robot can go anywhere on the grid.',
          tryAgainMessage: 'Try turning when you reach the right column. Then go forward!',
        },
      ],
      starReward: 6,
      funFact:
        'Scratch, the block-coding tool from MIT, is free, and children all over the world use it. 🐱',
      sparkSays: [
        'I moved because of YOUR code! You\'re my programmer now!',
        'In 1843 Ada Lovelace published what many call the first computer program, long before computers like ours! 🌟',
      ],
    },
    {
      id: 'find-the-bug',
      title: 'Catch the Bug',
      emoji: '🐞',
      duration: '8 min',
      storyHook: 'Spark keeps bumping into the wall. There is a mistake hiding in the code!',
      conceptName: 'Debugging',
      laymanExplanation:
        'A mistake in code is called a bug. Finding it and fixing it is called debugging. Everyone who writes code does it every day.',
      analogy:
        'If a friend gets lost on the way to your house, you do not build a new house. You find the wrong turn and fix it.',
      realRobotExample:
        'Before a rover on Mars gets its commands, people on Earth test them on a computer first, to catch mistakes.',
      activities: [
        {
          type: 'fill-blank',
          instruction: 'Find the bug!',
          content: { prompt: 'Spark must go forward, turn RIGHT, go forward. The code says: 1 forward, 2 turn left, 3 forward. Which step has the bug?', options: ['Step 1', 'Step 2', 'Step 3'], correct: 1, hint: 'Compare each step with what Spark should do.' } satisfies FillBlankContent,
          successMessage: 'You caught it! Change only that step.',
          tryAgainMessage: 'Read the steps one by one. Which one does not match?',
        },
        {
          type: 'mini-simulate',
          instruction: 'Now drive round the wall to the star!',
          content: { gridSize: 5, start: [0, 2], goal: [4, 2], startHeading: 'right', obstacles: [[2, 2], [2, 3]], hint: 'Go round the top of the wall.' } satisfies MiniSimulateContent,
          successMessage: 'Round the wall and home! You tested, fixed and won.',
          tryAgainMessage: 'Run it, see where it bumps, and fix only that step.',
        },
      ],
      starReward: 6,
      funFact: 'In 1947 engineers in the USA found a real moth stuck inside a computer and taped it into their notebook.',
      sparkSays: ['Bugs are normal. Every programmer has them!', 'Run it. Watch it. Fix one thing. Run it again.'],
    },
    {
      id: 'long-way-round',
      title: 'The Crystal Path',
      emoji: '💎',
      duration: '8 min',
      storyHook: 'The cave is full of crystals. One wrong step and... clink!',
      conceptName: 'Planning a path',
      laymanExplanation:
        'Before it moves, a robot can plan the whole path in its head. Then it follows the plan step by step.',
      analogy:
        'Before you cross a stream on stones, you look and choose which stones to step on.',
      realRobotExample:
        'A robot vacuum with a map plans its rows before it starts cleaning.',
      activities: [
        {
          type: 'mini-simulate',
          instruction: 'Plan first, then go. Reach the star!',
          content: { gridSize: 6, start: [0, 0], goal: [5, 5], startHeading: 'right', obstacles: [[2, 0], [2, 1], [2, 2], [4, 3], [4, 4], [4, 5]], hint: 'Go down first, then across, then look for the gap.' } satisfies MiniSimulateContent,
          successMessage: 'What a path! You planned it like a real robot.',
          tryAgainMessage: 'Trace the path with your finger before you add the steps.',
        },
      ],
      starReward: 6,
      funFact: 'There is often more than one good path. Robots usually look for the shortest safe one.',
      sparkSays: ['I look at the whole map before I take one step.', 'A longer safe path is better than a short crash!'],
    },
  ],
  bossChallenge: {
    id: 'cave-boss',
    title: 'Navigate the Crystal Maze!',
    story: 'Spark is trapped in a crystal cave. Only your code can guide the way out!',
    challenge: 'Write a multi-step block-code program to navigate Spark through the maze',
    type: 'block-code',
    starsToUnlock: 32,
  },
}

// ────────────────────────────────────────────────────────────────────────────
// ZONE 6 — Launch Pad  (ages 10–12)
// ────────────────────────────────────────────────────────────────────────────
const launchPad: KidsZone = {
  id: 'launch-pad',
  name: 'Launch Pad',
  emoji: '🚀',
  tagline: 'Build robots that do real things.',
  ageRange: '11–14',
  color: '#F43F5E',
  bgGradient: 'from-rose-900 via-red-900 to-red-950',
  sparkMood: 'proud',
  worldMap: 'A space station with a rocket on the launch pad and a Mars rover in the bay',
  rewardPart: 'robot-rocket-pack',
  levels: [
    {
      id: 'python-first-look',
      title: 'Your First Python Code',
      emoji: '🐍',
      duration: '8 min',
      storyHook: 'Spark is upgrading from blocks to REAL code. Want to upgrade too?',
      conceptName: 'Python for Robotics',
      laymanExplanation:
        'Python is the most popular robot programming language in the world. It reads almost like English. Companies like Google, NASA and Instagram use Python. Now so will you.',
      analogy:
        'Block code is like training wheels. Python is riding without them. The road is the same — you\'re just going faster and further.',
      realRobotExample:
        'The Raspberry Pi, a small computer used in many robots, runs Python. So does ROS, the software many robot builders use.',
      activities: [
        {
          type: 'fill-blank',
          instruction: 'Complete the Python line to move Spark forward!',
          content: {
            prompt: 'spark._____(3)   # move forward 3 steps',
            options: ['move_forward', 'go_forward', 'forwards', 'fwd'],
            correct: 0,
            hint: 'It\'s two words connected by an underscore.',
          } satisfies FillBlankContent,
          successMessage: 'You wrote Python! Real Python! The same language used on the actual Mars Rover! 🚀🐍',
          tryAgainMessage: 'Python loves clear names. Look at the comment — what does it say?',
        },
        {
          type: 'fill-blank',
          instruction: 'How many degrees in a right turn?',
          content: {
            prompt: 'spark.turn(____)   # turn right',
            options: ['45', '90', '180', '360'],
            correct: 1,
            hint: 'A square has four right turns to come back. 360 ÷ 4 = ?',
          } satisfies FillBlankContent,
          successMessage: '90° right! You speak my language now! 🐍',
          tryAgainMessage: '360° is a full circle. A quarter turn is one-fourth of that.',
        },
      ],
      starReward: 7,
      funFact:
        'Python was named after Monty Python\'s Flying Circus — a British comedy show. The creator wanted programming to be fun! 😄🐍',
      sparkSays: [
        'You just wrote Python! I run on Python. You\'re now speaking my language!',
        'Every programmer started with a first line. This is yours!',
      ],
    },
    {
      id: 'python-loop',
      title: 'Say It Once, Do It Ten Times',
      emoji: '🐍',
      duration: '8 min',
      storyHook: 'Spark must water ten plants. Do you want to write the same line ten times?',
      conceptName: 'Loops in Python',
      laymanExplanation:
        'A loop tells Python to repeat something. "for i in range(10):" means: do the next part ten times.',
      analogy:
        'Your teacher says "clap ten times". She does not say "clap, clap, clap..." That is a loop.',
      realRobotExample:
        'A robot that checks its distance sensor does it in a loop, again and again, while it drives.',
      activities: [
        {
          type: 'fill-blank',
          instruction: 'Read the code.',
          content: { prompt: 'for i in range(3):\n    robot.beep()\n\nHow many beeps?', options: ['1', '3', '10'], correct: 1, hint: 'Look at the number in range.' } satisfies FillBlankContent,
          successMessage: 'Three beeps! You can read a loop.',
          tryAgainMessage: 'The number inside range( ) tells you how many times.',
        },
        {
          type: 'fill-blank',
          instruction: 'Fix the code.',
          content: { prompt: 'Spark should draw a square. A square has 4 sides. Fill the gap:\n\nfor i in range(__):\n    robot.forward()\n    robot.turn_right()', options: ['2', '3', '4'], correct: 2, hint: 'One forward and one turn for each side.' } satisfies FillBlankContent,
          successMessage: 'A perfect square from three short lines!',
          tryAgainMessage: 'Count the sides of a square.',
        },
      ],
      starReward: 7,
      funFact: 'In Python the spaces at the start of a line matter. They show what is inside the loop.',
      sparkSays: ['Why write it ten times? Use a loop!', 'Change one number and I make a different shape.'],
    },
    {
      id: 'safe-robot',
      title: 'Safety First',
      emoji: '🛑',
      duration: '7 min',
      storyHook: 'Spark is going to work next to people. What must it know first?',
      conceptName: 'Safe robots',
      laymanExplanation:
        'A robot that works near people must be able to stop. It needs sensors to notice people, and a big red button that stops it at once.',
      analogy:
        'A swing is fun, but you look before you walk past one. Moving machines need the same care.',
      realRobotExample:
        'Many factory robots stand behind fences. Others are made to slow down or stop when a person comes close.',
      activities: [
        {
          type: 'sequence-builder',
          instruction: 'A person walks close to the robot. Put the steps in order.',
          content: { situation: 'A person steps into the robot\'s space', correctOrder: ['Sensor notices the person', 'Robot slows down and stops', 'Person walks away', 'Robot checks that it is clear', 'Robot starts again'] } satisfies SequenceBuilderContent,
          successMessage: 'Safe and smart. That robot can work with people.',
          tryAgainMessage: 'What must it do before anything else? Notice the person!',
        },
        {
          type: 'drag-sort',
          instruction: 'Safe or not safe?',
          content: { items: ['Press the red button if something goes wrong', 'Put your hand near moving gears', 'Ask an adult before you open a battery', 'Tie back long hair near motors'], categories: ['Safe', 'Not safe'], answers: { 'Press the red button if something goes wrong': 'Safe', 'Put your hand near moving gears': 'Not safe', 'Ask an adult before you open a battery': 'Safe', 'Tie back long hair near motors': 'Safe' } } satisfies DragSortContent,
          successMessage: 'You are ready for the workshop!',
          tryAgainMessage: 'Think about what could get caught or hurt.',
        },
      ],
      starReward: 7,
      funFact: 'The red stop button has a name: the emergency stop, or e-stop.',
      sparkSays: ['If I cannot see you, I should not move.', 'Stopping is the most important thing I can do.'],
    },
  ],
  bossChallenge: {
    id: 'launch-boss',
    title: 'Build the Robot Rocket!',
    story: 'Spark is going to space! Program the launch sequence in Python.',
    challenge: 'Sequence the rocket launch countdown and liftoff in the right order',
    type: 'sequence',
    starsToUnlock: 44,
  },
}

// ────────────────────────────────────────────────────────────────────────────
// Exports
// ────────────────────────────────────────────────────────────────────────────
export const KIDS_ZONES: KidsZone[] = [sparkGarden, robotHome, buildItBay, thinkTank, codeCave, launchPad]

export function getZone(id: string): KidsZone | undefined {
  return KIDS_ZONES.find(z => z.id === id)
}

export function getLevel(zoneId: string, levelId: string): KidsLevel | undefined {
  return getZone(zoneId)?.levels.find(l => l.id === levelId)
}

export function getMission(missionId: string): { zone: KidsZone; mission: KidsMission } | undefined {
  for (const z of KIDS_ZONES) {
    if (z.bossChallenge.id === missionId) return { zone: z, mission: z.bossChallenge }
  }
  return undefined
}

export const ROBOT_PARTS = [
  { id: 'robot-head',         name: "Spark's Head",          emoji: '🤖', zone: 'spark-garden',  description: 'Camera eyes and microphone ears — the thinking part!' },
  { id: 'robot-body',         name: 'Control Center Body',   emoji: '⬛', zone: 'robot-home',    description: 'Houses the Arduino brain and all the wires!' },
  { id: 'robot-arm',          name: 'Mighty Arm',            emoji: '🦾', zone: 'build-it-bay',  description: 'A 3-joint servo arm — picks and places objects!' },
  { id: 'robot-legs',         name: 'Speedy Wheels',         emoji: '⚙️', zone: 'think-tank',    description: 'Differential drive wheels — turn by spinning at different speeds!' },
  { id: 'robot-sensor-pack',  name: 'Sensor Backpack',       emoji: '📡', zone: 'code-cave',     description: 'Ultrasonic + colour + temperature combo!' },
  { id: 'robot-rocket-pack',  name: 'Rocket Booster',        emoji: '🚀', zone: 'launch-pad',    description: 'For reaching new heights!' },
] as const

export function partForZone(zoneId: string): string | undefined {
  return ROBOT_PARTS.find(p => p.zone === zoneId)?.id
}

// Zone-unlock star thresholds — matches bossChallenge.starsToUnlock semantically.
export const ZONE_UNLOCK_STARS: Record<string, number> = {
  'spark-garden': 0,
  'robot-home': 7,
  'build-it-bay': 14,
  'think-tank': 22,
  'code-cave': 32,
  'launch-pad': 44,
}

export function getRecommendedZone(age: number): string {
  if (age <= 6) return 'spark-garden'
  if (age <= 7) return 'robot-home'
  if (age <= 9) return 'build-it-bay'
  if (age <= 10) return 'think-tank'
  if (age <= 11) return 'code-cave'
  return 'launch-pad'
}

// ────────────────────────────────────────────────────────────────────────────
// Random praise + try-again phrases (kid-friendly)
// ────────────────────────────────────────────────────────────────────────────
export const PRAISE = [
  '⭐ Amazing!',
  '🔥 You got it!',
  '🎉 Brilliant!',
  '🌟 Robot legend!',
  '✨ Crushed it!',
  '💪 Strong work!',
  '🏆 Top scientist!',
  '🚀 Onwards!',
]

export const TRY_AGAIN = [
  'Oops! Try again!',
  'Almost! One more go!',
  'So close! Have another look!',
  'Hmm — let\'s try a different path!',
]

// ────────────────────────────────────────────────────────────────────────────
// Spark random tips (for the floating guide)
// ────────────────────────────────────────────────────────────────────────────
export const SPARK_TIPS = [
  'A robot senses, thinks and acts. Then it does it all again!',
  'India\'s rover Pragyan drove on the Moon in 2023! 🇮🇳',
  'A rover on Mars cannot be steered live. The signal takes minutes to get there!',
  'The first factory robot started work in 1961.',
  'A little helicopter called Ingenuity flew on Mars 72 times! 🚁',
  'Some robots measure distance with an echo, just like a bat. 🦇',
  'The first humanoid robot, WABOT-1, was built in Japan in 1973.',
  'Stuck? Run it, watch it, and fix just one thing.',
  'Finding and fixing mistakes has a name: debugging! 🐞',
  'An automatic door follows a rule: IF someone is near, THEN open.',
  'A drone stays in one place by fixing tiny mistakes again and again.',
  'In 1997, a computer called Deep Blue beat the world chess champion! ♟️',
]
