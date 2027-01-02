// Words for the animated explainers. The drawings are in components/motion/scenes.tsx,
// one drawing for each caption, in the same order.
export type StoryId = 'what-makes-a-robot' | 'how-a-drone-hovers' | 'how-a-robot-measures-distance' | 'how-a-robot-finds-its-way' | 'how-to-program-a-robot'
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
}
export const SCENE_SECONDS = 6
