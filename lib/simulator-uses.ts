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
    'gear-ratio': {
      withIt: 'A small, light motor can lift a heavy arm or push a robot up a ramp. The gear trades speed the robot does not need for strength it does.',
      withoutIt: 'The motor stalls. It stands still, draws a lot of current and gets hot, and the arm never moves.',
    },
    'distance-sensor': {
      withIt: 'The robot knows how far the wall is, and starts braking early enough for its speed. Parking sensors in cars use the same echo.',
      withoutIt: 'It finds the wall by hitting it. Or it knows the distance but brakes at the same point at every speed, and crashes when it goes fast.',
    },
    'two-wheel-robot': {
      withIt: 'Two motors are enough to go forward, turn and even spin on the spot. Robot vacuums and many delivery robots move this way.',
      withoutIt: 'A robot with one drive speed for both wheels can only go straight. It needs a separate steering part, like a car, and cannot turn round in a narrow corridor.',
    },
    'self-balancing-robot': {
      withIt: 'A tall, narrow robot can stand on two wheels, take a push and recover. Walking robots solve a harder version of the same problem.',
      withoutIt: 'The robot needs a wide, heavy base to stay up, or it falls at the first bump.',
    },
    'robot-vacuum': {
      withIt: 'With a map and planned rows, the robot visits each spot once, finishes sooner and can go back to its charger.',
      withoutIt: 'It cleans the middle of the room many times while one corner stays dirty, and the battery may run out first.',
    },
    'teach-a-robot': {
      withIt: 'With varied examples the robot can sort fruit it has never seen before, without anyone writing a rule for each one.',
      withoutIt: 'If it has seen only red apples, it calls a green apple a banana, and it cannot tell you that it is unsure.',
    },
    'build-a-robot': {
      withIt: 'You choose parts by starting from the job. A warehouse gets wheels and a camera, a staircase gets legs or tracks.',
      withoutIt: 'People buy impressive parts first and look for a job later. The robot ends up heavy, costly and stuck at the first step.',
    },
    'robot-battery': {
      withIt: 'The robot finishes its round and comes home, because its speed, load and battery were chosen together.',
      withoutIt: 'It stops halfway with a parcel on board. Or it carries a battery so large that it has less room for the job.',
    },
    'line-detection': {
      withIt: 'The robot finds the line in sun and in shade, because it compares each spot with what is around it.',
      withoutIt: 'A robot tuned in a bright room takes the first shadow for a line and drives off the path.',
    },
    'robot-gripper': {
      withIt: 'One hand can pack eggs, cups and bottles, because it squeezes just enough for each.',
      withoutIt: 'A fixed squeeze drops the heavy bottle or breaks the egg. There is often no single setting that suits everything.',
    },
    'robot-swarm': {
      withIt: 'Many cheap robots can search a field or fly a light show together. If one fails, the others carry on.',
      withoutIt: 'One leader has to control everyone. If it breaks or loses its signal, the whole group stops.',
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
    'gear-ratio': {
      withIt: 'छोटी और हल्की मोटर भी भारी बाँह उठा सकती है या रोबोट को ढलान पर चढ़ा सकती है। गियर फ़ालतू रफ़्तार देकर ज़रूरी ताकत देता है।',
      withoutIt: 'मोटर अटक जाती है। वह रुकी रहती है, बहुत करंट खींचती है, गर्म होती है और बाँह हिलती तक नहीं।',
    },
    'distance-sensor': {
      withIt: 'रोबोट को पता होता है कि दीवार कितनी दूर है और वह अपनी रफ़्तार के हिसाब से समय पर ब्रेक लगाता है। कारों के पार्किंग सेंसर भी यही गूँज इस्तेमाल करते हैं।',
      withoutIt: 'उसे दीवार का पता टकराकर चलता है। या वह हर रफ़्तार पर एक ही जगह ब्रेक लगाता है और तेज़ चलने पर टकरा जाता है।',
    },
    'two-wheel-robot': {
      withIt: 'आगे बढ़ने, मुड़ने और अपनी जगह घूमने के लिए दो मोटर काफ़ी हैं। रोबोट वैक्यूम और कई डिलीवरी रोबोट ऐसे ही चलते हैं।',
      withoutIt: 'दोनों पहियों की एक ही रफ़्तार हो, तो रोबोट सिर्फ़ सीधा चल सकता है। उसे कार जैसा अलग स्टीयरिंग चाहिए और वह तंग गलियारे में घूम नहीं सकता।',
    },
    'self-balancing-robot': {
      withIt: 'ऊँचा और पतला रोबोट दो पहियों पर खड़ा रह सकता है और धक्का खाकर भी संभल जाता है। चलने वाले रोबोट इसी सवाल का कठिन रूप हल करते हैं।',
      withoutIt: 'रोबोट को खड़ा रहने के लिए चौड़ा और भारी आधार चाहिए, वरना वह पहले ही झटके में गिर जाता है।',
    },
    'robot-vacuum': {
      withIt: 'नक्शे और कतारों के साथ रोबोट हर जगह एक बार जाता है, जल्दी काम पूरा करता है और चार्जर तक लौट सकता है।',
      withoutIt: 'वह कमरे के बीच का हिस्सा कई बार साफ़ करता है, जबकि एक कोना गंदा रह जाता है, और बैटरी पहले ख़त्म हो सकती है।',
    },
    'teach-a-robot': {
      withIt: 'अलग-अलग उदाहरण मिलें, तो रोबोट ऐसे फल भी छाँट सकता है जो उसने पहले नहीं देखे, और हर फल के लिए नियम लिखना नहीं पड़ता।',
      withoutIt: 'अगर उसने सिर्फ़ लाल सेब देखे हैं, तो वह हरे सेब को केला कहेगा, और यह भी नहीं बताएगा कि उसे पक्का नहीं पता।',
    },
    'build-a-robot': {
      withIt: 'आप काम से शुरू करके हिस्से चुनते हैं। गोदाम के लिए पहिए और कैमरा, सीढ़ी के लिए पैर या पट्टे।',
      withoutIt: 'लोग पहले महँगे हिस्से खरीदते हैं और काम बाद में ढूँढते हैं। रोबोट भारी और महँगा बनता है, और पहली सीढ़ी पर ही अटक जाता है।',
    },
    'robot-battery': {
      withIt: 'रोबोट अपना चक्कर पूरा करके लौट आता है, क्योंकि उसकी रफ़्तार, वज़न और बैटरी साथ में सोचकर चुनी गई थीं।',
      withoutIt: 'वह पार्सल लिए बीच रास्ते में रुक जाता है। या इतनी बड़ी बैटरी ढोता है कि काम के लिए जगह ही नहीं बचती।',
    },
    'line-detection': {
      withIt: 'रोबोट धूप और छाया दोनों में लाइन खोज लेता है, क्योंकि वह हर जगह की तुलना उसके आसपास से करता है।',
      withoutIt: 'तेज़ रोशनी वाले कमरे में सेट किया गया रोबोट पहली छाया को ही लाइन समझकर रास्ता छोड़ देता है।',
    },
    'robot-gripper': {
      withIt: 'एक ही हाथ अंडे, कप और बोतलें पैक कर सकता है, क्योंकि वह हर चीज़ को बस ज़रूरत भर दबाता है।',
      withoutIt: 'एक ही तय दबाव से भारी बोतल गिर जाती है या अंडा टूट जाता है। अक्सर कोई एक सेटिंग सबके लिए सही नहीं होती।',
    },
    'robot-swarm': {
      withIt: 'कई सस्ते रोबोट मिलकर खेत में खोज कर सकते हैं या रोशनी का शो दिखा सकते हैं। एक ख़राब हो, तो बाकी काम करते रहते हैं।',
      withoutIt: 'एक मुखिया को सबको चलाना पड़ता है। वह ख़राब हो या उसका सिग्नल टूटे, तो पूरा झुंड रुक जाता है।',
    },
  },
}
