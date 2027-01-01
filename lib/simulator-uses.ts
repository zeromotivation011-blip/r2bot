import type { SimulatorId } from '@/lib/simulators'

// "With it / without it" for each simulator: what the idea lets you do on a
// real robot, and what goes wrong when it is missing. Change both languages
// together.
export type SimulatorUse = { withIt: string; withoutIt: string }

export const SIMULATOR_USES: Record<'en' | 'hi', Record<SimulatorId, SimulatorUse>> = {
  en: {
    pid: {
      withIt: 'A drone holds its height, a line follower stays on the line and a motor keeps its speed when the load changes. The controller keeps measuring the error and correcting it.',
      withoutIt: 'If you only switch the motor on and off, or set a fixed power, the robot overshoots, wobbles around the line or slows down on a slope and never notices.',
    },
    astar: {
      withIt: 'A warehouse robot or a game character finds a short route around shelves and walls, and finds a new one when a passage is blocked.',
      withoutIt: 'A robot that only heads straight for the goal gets stuck in a U-shaped dead end. Searching every direction equally still works, but wastes time on large maps.',
    },
    slam: {
      withIt: 'A robot vacuum can clean a home it has never seen, remember which rooms are done and drive back to its charger.',
      withoutIt: 'With no map it bumps around at random, cleans some places many times and misses others. With wheel counting alone, small errors add up until its idea of where it is becomes wrong.',
    },
    ik: {
      withIt: 'You tell a robot arm where the cup is, and it works out what angle every joint needs to get the gripper there.',
      withoutIt: 'Someone has to find each joint angle by trial and error, and do it again every time the object moves a few centimetres.',
    },
    fusion: {
      withIt: 'A phone, a drone or a self-driving car gets a position that is both smooth and roughly right, by combining GPS with motion sensors.',
      withoutIt: 'GPS alone jumps around and drops out near tall buildings. An IMU alone drifts further from the truth every second.',
    },
    motor: {
      withIt: 'A microcontroller sets a motor to any speed, dims an LED or moves a hobby servo to an angle, using a pin that can only be on or off.',
      withoutIt: 'The motor runs only at full speed or not at all. Lowering the voltage with a resistor instead wastes power as heat.',
    },
    playground: {
      withIt: 'You can try a driving plan, see where it fails and fix it in seconds, before any hardware is involved.',
      withoutIt: 'The first test happens on a real robot, where one wrong number can drive it off a table or into a wall.',
    },
    robots: {
      withIt: 'Knowing how joints connect tells you what a robot can reach, how it can move and which job it suits.',
      withoutIt: 'It is easy to buy or design an arm with too few joints to reach a part from the angle the task needs.',
    },
    'sense-think-act': {
      withIt: 'A robot reacts to the world: it sees an obstacle, decides to turn and turns, then looks again.',
      withoutIt: 'It repeats the same motion whatever happens, like a wind-up toy, and hits whatever is in the way.',
    },
    'robot-types': {
      withIt: 'You can match the robot to the job: an arm for welding, a mobile base for carrying, a drone for inspecting a roof.',
      withoutIt: 'Time and money go into the wrong machine, such as a walking robot for a flat floor where wheels are simpler and cheaper.',
    },
    'line-follower': {
      withIt: 'A small robot can carry parts along a painted line, find its own way round bends and come back to the middle after every small mistake.',
      withoutIt: 'It drives straight and leaves the line at the first bend. With steering that is too weak for its speed, it turns too late and gets lost.',
    },
  },
  hi: {
    pid: {
      withIt: 'ड्रोन अपनी ऊँचाई बनाए रखता है, लाइन फ़ॉलोअर लाइन पर टिका रहता है और भार बदलने पर भी मोटर अपनी गति पकड़े रखती है। कंट्रोलर लगातार गलती नापता और सुधारता है।',
      withoutIt: 'अगर आप मोटर को बस चालू-बंद करें या एक तय ताकत दें, तो रोबोट लक्ष्य से आगे निकल जाता है, लाइन के आसपास झूलता है या चढ़ाई पर धीमा हो जाता है और उसे पता भी नहीं चलता।',
    },
    astar: {
      withIt: 'गोदाम का रोबोट या गेम का पात्र अलमारियों और दीवारों के बीच से छोटा रास्ता खोज लेता है, और रास्ता बंद होने पर नया निकाल लेता है।',
      withoutIt: 'जो रोबोट बस लक्ष्य की तरफ़ सीधा चलता है, वह U आकार की बंद गली में फँस जाता है। हर दिशा में बराबर खोजने से रास्ता तो मिलता है, पर बड़े नक्शे पर समय बर्बाद होता है।',
    },
    slam: {
      withIt: 'रोबोट वैक्यूम ऐसा घर भी साफ़ कर सकता है जो उसने कभी नहीं देखा, याद रखता है कि कौन-सा कमरा हो गया और चार्जर पर लौट आता है।',
      withoutIt: 'नक्शे के बिना वह बेतरतीब टकराता फिरता है, कुछ जगह बार-बार साफ़ करता है और कुछ छोड़ देता है। सिर्फ़ पहियों की गिनती पर चले तो छोटी गलतियाँ जुड़ती जाती हैं और उसे अपनी जगह गलत लगने लगती है।',
    },
    ik: {
      withIt: 'आप रोबोटिक आर्म को बताते हैं कि कप कहाँ है, और वह खुद निकालती है कि पकड़ को वहाँ पहुँचाने के लिए हर जोड़ को कितना मोड़ना है।',
      withoutIt: 'किसी को हर जोड़ का कोण आज़मा-आज़मा कर ढूँढना पड़ता है, और चीज़ कुछ सेंटीमीटर भी खिसके तो फिर से।',
    },
    fusion: {
      withIt: 'फ़ोन, ड्रोन या खुद चलने वाली कार GPS और गति सेंसर को मिलाकर ऐसी जगह बताती है जो स्थिर भी हो और लगभग सही भी।',
      withoutIt: 'अकेला GPS उछलता रहता है और ऊँची इमारतों के पास गायब हो जाता है। अकेला IMU हर सेकंड सच से थोड़ा और दूर होता जाता है।',
    },
    motor: {
      withIt: 'माइक्रोकंट्रोलर सिर्फ़ चालू-बंद होने वाली पिन से मोटर की कोई भी गति तय करता है, LED की रोशनी घटाता है या सर्वो को किसी कोण पर ले जाता है।',
      withoutIt: 'मोटर या तो पूरी गति से चलती है या बिल्कुल नहीं। रेज़िस्टर लगाकर वोल्टेज घटाएँ तो बिजली गर्मी बनकर बर्बाद होती है।',
    },
    playground: {
      withIt: 'किसी हार्डवेयर के बिना आप चलाने की योजना आज़मा सकते हैं, गलती देख सकते हैं और कुछ सेकंड में सुधार सकते हैं।',
      withoutIt: 'पहली जाँच असली रोबोट पर होती है, जहाँ एक गलत संख्या उसे मेज़ से गिरा या दीवार से टकरा सकती है।',
    },
    robots: {
      withIt: 'जोड़ कैसे जुड़े हैं, यह समझने से पता चलता है कि रोबोट कहाँ तक पहुँचेगा, कैसे चलेगा और किस काम के लिए ठीक है।',
      withoutIt: 'आसानी से ऐसी आर्म खरीद या बना ली जाती है जिसमें काम के लिए ज़रूरी कोण से पुर्ज़े तक पहुँचने लायक जोड़ ही नहीं होते।',
    },
    'sense-think-act': {
      withIt: 'रोबोट दुनिया के हिसाब से चलता है: रुकावट देखता है, मुड़ने का फ़ैसला करता है, मुड़ता है और फिर देखता है।',
      withoutIt: 'वह चाबी वाले खिलौने की तरह, कुछ भी हो, वही हरकत दोहराता रहता है और रास्ते में आई चीज़ से टकरा जाता है।',
    },
    'robot-types': {
      withIt: 'आप काम के हिसाब से रोबोट चुन सकते हैं: वेल्डिंग के लिए आर्म, सामान ढोने के लिए पहियों वाला रोबोट, छत की जाँच के लिए ड्रोन।',
      withoutIt: 'समय और पैसा गलत मशीन पर लग जाता है, जैसे समतल फ़र्श के लिए पैरों वाला रोबोट, जहाँ पहिये आसान और सस्ते होते।',
    },
    'line-follower': {
      withIt: 'छोटा रोबोट ज़मीन पर बनी लाइन के सहारे सामान पहुँचा सकता है, मोड़ खुद पार कर सकता है और हर छोटी चूक के बाद बीच में लौट आता है।',
      withoutIt: 'वह सीधा चलता है और पहले ही मोड़ पर लाइन छोड़ देता है। रफ़्तार के मुकाबले मोड़ने की ताकत कम हो, तो वह देर से मुड़ता है और भटक जाता है।',
    },
  },
}
