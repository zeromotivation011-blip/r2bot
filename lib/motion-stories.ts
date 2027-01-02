// Words for the animated explainers. The drawings are in components/motion/scenes.tsx,
// one drawing for each caption, in the same order.
export type StoryId = 'what-makes-a-robot' | 'how-a-drone-hovers' | 'how-a-robot-measures-distance' | 'how-a-robot-finds-its-way' | 'how-to-program-a-robot'
  | 'how-a-robot-draws-a-map' | 'how-a-robot-stays-on-target' | 'how-a-servo-finds-its-angle' | 'how-gears-trade-speed' | 'how-lidar-sees' | 'how-a-robot-sees-a-picture' | 'how-a-robot-arm-reaches' | 'how-a-robot-learns'
interface Words { title: string; scenes: readonly [string, string, string, string] }
export const STORIES: Record<StoryId, { en: Words; hi: Words }> = {
  'what-makes-a-robot': {
    en: { title: 'What makes a machine a robot', scenes: ['Sense. The robot vacuum sends out a signal and notices a chair leg ahead.', 'Think. Its computer compares the choices. Straight on means a bump. The side is free.', 'Act. One wheel turns faster than the other, and it drives around the leg.', 'Then it starts again, many times a second. That loop is what makes it a robot.'] },
    hi: { title: 'मशीन रोबोट कब बनती है', scenes: ['महसूस करना। रोबोट वैक्यूम एक सिग्नल भेजता है और आगे कुर्सी का पाया पहचान लेता है।', 'सोचना। इसका कंप्यूटर रास्तों की तुलना करता है। सीधे जाने पर टक्कर है। बगल खाली है।', 'करना। एक पहिया दूसरे से तेज़ घूमता है और यह पाये के बगल से निकल जाता है।', 'फिर यह सब दोबारा, एक सेकंड में कई बार। यही चक्र इसे रोबोट बनाता है।'] },
  },
  'how-a-drone-hovers': {
    en: { title: 'How a drone stays in one place', scenes: ['Gravity pulls the drone down all the time.', 'The propellers push air down, and the air pushes the drone up. When both are equal, it hovers.', 'Too low? The propellers spin faster. Too high? They slow down.', 'It makes these small corrections hundreds of times a second. To you it looks still.'] },
    hi: { title: 'ड्रोन एक जगह कैसे टिकता है', scenes: ['गुरुत्वाकर्षण ड्रोन को हर समय नीचे खींचता है।', 'पंखे हवा को नीचे धकेलते हैं और हवा ड्रोन को ऊपर। दोनों बराबर हों तो वह टिका रहता है।', 'नीचे आ गया? पंखे तेज़ घूमते हैं। ऊपर चला गया? धीमे हो जाते हैं।', 'ऐसे छोटे सुधार एक सेकंड में सैकड़ों बार होते हैं। आपको वह रुका हुआ दिखता है।'] },
  },
  'how-a-robot-measures-distance': {
    en: { title: 'How a robot measures distance with sound', scenes: ['The sensor makes a short sound, too high for you to hear.', 'The sound hits the wall and comes back as an echo.', 'A clock times the whole trip, there and back.', 'Half of that trip is the distance. If the echo takes about 6 thousandths of a second, the wall is 1 metre away.'] },
    hi: { title: 'रोबोट आवाज़ से दूरी कैसे नापता है', scenes: ['सेंसर एक छोटी आवाज़ निकालता है, इतनी पतली कि आपको सुनाई नहीं देती।', 'आवाज़ दीवार से टकराकर गूँज बनकर लौटती है।', 'एक घड़ी पूरे सफ़र का समय नापती है, जाने और आने का।', 'इस सफ़र का आधा ही दूरी है। गूँज एक सेकंड के लगभग 6 हज़ारवें हिस्से में लौटे, तो दीवार 1 मीटर दूर है।'] },
  },
  'how-a-robot-finds-its-way': {
    en: { title: 'How a robot finds the shortest way', scenes: ['The robot sees its map as squares. It wants to reach the flag.', 'Some squares are blocked, like shelves in a shop.', 'It checks the squares around it first, and prefers the ones closer to the flag.', 'Then it joins the best squares into one path and drives.'] },
    hi: { title: 'रोबोट सबसे छोटा रास्ता कैसे खोजता है', scenes: ['रोबोट अपना नक्शा खानों में देखता है। उसे झंडे तक पहुँचना है।', 'कुछ खाने बंद हैं, जैसे दुकान में रखी अलमारियाँ।', 'वह पहले आसपास के खाने देखता है, और झंडे के पास वालों को पहले चुनता है।', 'फिर सबसे अच्छे खानों को जोड़कर एक रास्ता बनाता है और चल पड़ता है।'] },
  },
  'how-to-program-a-robot': {
    en: { title: 'What a robot program is', scenes: ['A program is a list of steps. The robot does them in order, and nothing else.', 'Forward, forward, turn, forward. It follows your list.', 'One wrong step, and it hits a wall. It did what you wrote, not what you meant.', 'Change that step and run it again. Now it arrives. That is programming.'] },
    hi: { title: 'रोबोट का प्रोग्राम क्या होता है', scenes: ['प्रोग्राम कदमों की एक सूची है। रोबोट उन्हें एक-एक करके करता है, और कुछ नहीं।', 'आगे, आगे, मुड़ो, आगे। वह आपकी सूची पर चलता है।', 'एक कदम गलत, और वह दीवार से टकराता है। उसने वही किया जो आपने लिखा, वह नहीं जो आप चाहते थे।', 'वह कदम बदलिए और फिर चलाइए। अब वह पहुँच गया। यही प्रोग्रामिंग है।'] },
  },
  'how-a-robot-draws-a-map': {
    en: { title: "How a robot draws its own map", scenes: ["The robot wakes up in a room it does not know. It measures the distance all around.", "Every measurement becomes a dot. Dots in a row are a wall.", "It drives on, measures again, and lines up the new dots with the old ones.", "Now it has a map, and it knows where it is on it. This is called SLAM."] },
    hi: { title: "रोबोट अपना नक्शा कैसे बनाता है", scenes: ["रोबोट एक अनजान कमरे में जागता है। वह चारों ओर की दूरी नापता है।", "हर नाप एक बिंदु बनती है। एक कतार में बिंदु यानी दीवार।", "वह आगे बढ़ता है, फिर नापता है, और नए बिंदुओं को पुराने बिंदुओं से मिलाता है।", "अब उसके पास नक्शा है, और उसे पता है कि वह कहाँ है। इसे SLAM कहते हैं।"] },
  },
  'how-a-robot-stays-on-target': {
    en: { title: "How a robot stays on target", scenes: ["The dashed line is where the robot should be. It is not there yet.", "Push harder when it is far away. That is P. Alone, it swings past the line again and again.", "Ease off when it is closing in fast. That is D. The swinging dies down.", "A small gap can stay. I adds up that gap over time until the robot closes it. Together: PID."] },
    hi: { title: "रोबोट निशाने पर कैसे टिकता है", scenes: ["टूटी रेखा वह जगह है जहाँ रोबोट को होना चाहिए। अभी वह वहाँ नहीं है।", "जितना दूर, उतना ज़ोर। यह P है। अकेला P बार-बार रेखा के पार निकल जाता है।", "तेज़ी से पास आ रहा हो तो ज़ोर कम करो। यह D है। झूलना थम जाता है।", "थोड़ा फ़ासला बच सकता है। I उसे समय के साथ जोड़ता है, जब तक वह मिट न जाए। तीनों मिलकर: PID।"] },
  },
  'how-a-servo-finds-its-angle': {
    en: { title: "How a servo finds its angle", scenes: ["You tell the servo: go to this angle.", "A sensor inside tells it where the arm is now. It compares the two.", "The motor turns the arm until the difference is zero.", "Push the arm away and it comes back. It keeps checking all the time."] },
    hi: { title: "सर्वो सही कोण कैसे पाता है", scenes: ["आप सर्वो से कहते हैं: इस कोण पर जाओ।", "अंदर का सेंसर बताता है कि भुजा अभी कहाँ है। सर्वो दोनों की तुलना करता है।", "मोटर भुजा को तब तक घुमाती है जब तक फ़र्क शून्य न हो जाए।", "भुजा को धक्का दीजिए, वह लौट आएगी। वह हर समय जाँचता रहता है।"] },
  },
  'how-gears-trade-speed': {
    en: { title: "How gears trade speed for strength", scenes: ["The small gear has 12 teeth, the big one 36. Three turns of the small one turn the big one once.", "The big gear is three times slower, and about three times stronger. Now it can lift the weight.", "Swap them and it is the other way round: fast, but weak. The weight stays down.", "So a robot that climbs gets slow, strong gears. A racing robot gets fast ones."] },
    hi: { title: "गियर गति के बदले ताकत कैसे देते हैं", scenes: ["छोटे गियर में 12 दाँते हैं, बड़े में 36। छोटा तीन बार घूमे तो बड़ा एक बार घूमता है।", "बड़ा गियर तीन गुना धीमा है, और लगभग तीन गुना ताकतवर। अब यह वज़न उठा सकता है।", "दोनों को बदल दीजिए तो उल्टा होगा: तेज़, पर कमज़ोर। वज़न नहीं उठता।", "इसलिए चढ़ने वाले रोबोट को धीमे, ताकतवर गियर मिलते हैं। दौड़ने वाले को तेज़।"] },
  },
  'how-lidar-sees': {
    en: { title: "How lidar sees in the dark", scenes: ["Lidar sends out a flash of laser light. It hits something and comes back.", "Light is so fast that a trip to a wall 1 metre away and back takes about 7 billionths of a second. Lidar times it.", "It spins and does this thousands of times, in every direction.", "The dots together show the shape of the room, even in the dark. Glass is its weak spot: the light can go through."] },
    hi: { title: "लाइडार अँधेरे में कैसे देखता है", scenes: ["लाइडार लेज़र रोशनी की एक चमक भेजता है। वह किसी चीज़ से टकराकर लौटती है।", "रोशनी इतनी तेज़ है कि 1 मीटर दूर दीवार तक जाकर लौटने में एक सेकंड के लगभग 7 अरबवें हिस्से लगते हैं। लाइडार यही नापता है।", "वह घूमता है और हर दिशा में हज़ारों बार ऐसा करता है।", "सारे बिंदु मिलकर कमरे का आकार दिखाते हैं, अँधेरे में भी। काँच इसकी कमज़ोरी है: रोशनी उसके पार जा सकती है।"] },
  },
  'how-a-robot-sees-a-picture': {
    en: { title: "How a robot sees a picture", scenes: ["You see a cup. The robot gets a grid of tiny squares.", "Each square is only a number: how bright it is.", "It looks for places where the numbers change suddenly. Those are edges.", "It has learned from many pictures that edges like these mean a cup. It makes a good guess, not a certain one."] },
    hi: { title: "रोबोट तस्वीर कैसे देखता है", scenes: ["आपको एक कप दिखता है। रोबोट को छोटे-छोटे खानों की जाली मिलती है।", "हर खाना बस एक नंबर है: वह कितना चमकीला है।", "वह वे जगहें खोजता है जहाँ नंबर अचानक बदलते हैं। वे किनारे हैं।", "उसने बहुत सी तस्वीरों से सीखा है कि ऐसे किनारे यानी कप। यह एक अच्छा अंदाज़ा है, पक्की बात नहीं।"] },
  },
  'how-a-robot-arm-reaches': {
    en: { title: "How a robot arm reaches for something", scenes: ["The hand should go to the ball. But the robot can only turn its joints.", "So it has to ask: which two angles put the hand exactly there?", "Often there are two answers, elbow up and elbow down. It picks one.", "Then both joints turn together and the hand arrives. Working out the angles is called inverse kinematics."] },
    hi: { title: "रोबोट की भुजा किसी चीज़ तक कैसे पहुँचती है", scenes: ["हाथ को गेंद तक जाना है। पर रोबोट सिर्फ़ अपने जोड़ घुमा सकता है।", "तो उसे पूछना पड़ता है: कौन से दो कोण हाथ को ठीक वहाँ पहुँचाएँगे?", "अक्सर दो जवाब होते हैं, कोहनी ऊपर या कोहनी नीचे। वह एक चुनता है।", "फिर दोनों जोड़ साथ घूमते हैं और हाथ पहुँच जाता है। कोण निकालने को इनवर्स काइनेमैटिक्स कहते हैं।"] },
  },
  'how-a-robot-learns': {
    en: { title: "How a robot learns from examples", scenes: ["Every dot is a fruit someone has checked. Orange ones are ripe, blue ones are not.", "The robot draws a line to separate them. Its first try is bad.", "It counts its mistakes, moves the line a little, and tries again. Many times.", "A new fruit arrives. It is on the ripe side, so the robot picks it. That is machine learning."] },
    hi: { title: "रोबोट उदाहरणों से कैसे सीखता है", scenes: ["हर बिंदु एक फल है जिसे किसी ने जाँचा है। नारंगी पके हैं, नीले नहीं।", "रोबोट उन्हें अलग करने के लिए एक रेखा खींचता है। पहली कोशिश खराब है।", "वह अपनी गलतियाँ गिनता है, रेखा थोड़ी खिसकाता है, और फिर कोशिश करता है। कई बार।", "एक नया फल आता है। वह पके वाली तरफ़ है, तो रोबोट उसे तोड़ लेता है। यही मशीन लर्निंग है।"] },
  },
}
export const SCENE_SECONDS = 6
