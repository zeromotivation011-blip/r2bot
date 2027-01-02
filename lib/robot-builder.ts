// "Build your own robot": the parts, the jobs and the rules that say whether a
// robot can do a job. Pure, so scripts/check-builder.ts can try every robot.
// The rules are simple on purpose: real machines are judged with numbers.
import type { GlyphName } from '@/components/icons/glyphs'

export type Words = readonly [en: string, hi: string]
export const MOVES = ['wheels', 'tracks', 'legs', 'props'] as const
export const SENSES = ['camera', 'echo', 'bump'] as const
export const TOOLS = ['none', 'gripper', 'brush'] as const
export const BATTERIES = ['small', 'medium', 'large'] as const
export const COLOURS = ['white', 'blue', 'orange', 'yellow'] as const
export type Move = (typeof MOVES)[number]
export type Sense = (typeof SENSES)[number]
export type Tool = (typeof TOOLS)[number]
export type Battery = (typeof BATTERIES)[number]
export type Colour = (typeof COLOURS)[number]
export interface Robot { move: Move; sense: Sense; tool: Tool; battery: Battery; colour: Colour }

export const NAMES: Record<Move | Sense | Tool | Battery | Colour, Words> = {
  wheels: ['Wheels', 'पहिए'], tracks: ['Tracks', 'पट्टे (टैंक जैसे)'], legs: ['Legs', 'पैर'], props: ['Propellers', 'पंखे (ड्रोन जैसे)'],
  camera: ['Camera', 'कैमरा'], echo: ['Distance sensor', 'दूरी का सेंसर'], bump: ['Bump switch', 'टक्कर वाला स्विच'],
  none: ['Nothing', 'कुछ नहीं'], gripper: ['Gripper', 'पकड़ने वाला हाथ'], brush: ['Brush', 'ब्रश'],
  small: ['Small', 'छोटी'], medium: ['Medium', 'मझोली'], large: ['Large', 'बड़ी'],
  white: ['White', 'सफ़ेद'], blue: ['Blue', 'नीला'], orange: ['Orange', 'नारंगी'], yellow: ['Yellow', 'पीला'],
}

export type JobId = 'floor' | 'stairs' | 'field' | 'shelf' | 'rubble'
export interface Job {
  id: JobId
  icon: GlyphName
  name: Words
  why: Words
  /** Parts that fail, and the reason. Anything not listed works. */
  no: Partial<Record<Move | Sense | Tool, Words>>
  /** Battery level each way of moving needs here: 1 small, 2 medium, 3 large. */
  need: Partial<Record<Move, 1 | 2 | 3>>
}
const NEED: Record<Move, 1 | 2 | 3> = { wheels: 1, tracks: 2, legs: 3, props: 2 }
const BRUSH_BOX: Words = ['A brush cannot hold a box.', 'ब्रश डिब्बा नहीं पकड़ सकता।']
const NO_HAND: Words = ['It has nothing to hold the box with.', 'डिब्बा पकड़ने के लिए इसके पास कुछ नहीं है।']

export const JOBS: Job[] = [
  {
    id: 'floor', icon: 'vacuum', name: ['Clean the floor at home', 'घर का फ़र्श साफ़ करना'],
    why: ['Most robot vacuums are built like this: wheels, a brush and a simple way to notice walls.', 'ज़्यादातर रोबोट वैक्यूम ऐसे ही बनते हैं: पहिए, ब्रश और दीवार पहचानने का एक आसान तरीका।'],
    no: {
      tracks: ['Tracks scrape a smooth floor when they turn.', 'मुड़ते समय पट्टे चिकने फ़र्श पर निशान डालते हैं।'],
      legs: ['Legs are for steps and rough ground. On a flat floor, wheels are simpler and save power.', 'पैर सीढ़ियों और ऊबड़-खाबड़ ज़मीन के लिए हैं। सपाट फ़र्श पर पहिए आसान हैं और बिजली बचाते हैं।'],
      props: ['The wind from the propellers blows the dust around.', 'पंखों की हवा धूल को और उड़ा देती है।'],
      none: ['Nothing on this robot picks up dust.', 'इस रोबोट में धूल उठाने वाला कुछ नहीं है।'],
      gripper: ['A gripper picks up one thing at a time. Dust needs a brush.', 'यह हाथ एक बार में एक चीज़ उठाता है। धूल के लिए ब्रश चाहिए।'],
    }, need: {},
  },
  {
    id: 'stairs', icon: 'walker', name: ['Carry a box up the stairs', 'डिब्बा लेकर सीढ़ियाँ चढ़ना'],
    why: ['Stairs are made for legs. Tracks can also climb them, if they are long enough to rest on two steps at once.', 'सीढ़ियाँ पैरों के लिए बनी हैं। पट्टे भी चढ़ सकते हैं, अगर वे इतने लंबे हों कि एक साथ दो सीढ़ियों पर टिकें।'],
    no: {
      wheels: ['Small wheels stop at the first step.', 'छोटे पहिए पहली सीढ़ी पर ही रुक जाते हैं।'],
      props: ['A heavy box takes too much power to lift into the air.', 'भारी डिब्बे को हवा में उठाने में बहुत ज़्यादा बिजली लगती है।'],
      echo: ['It can tell how far away the stairs are, but not where each step begins.', 'यह बता सकता है कि सीढ़ियाँ कितनी दूर हैं, पर यह नहीं कि हर सीढ़ी कहाँ शुरू होती है।'],
      bump: ['It learns about each step by hitting it.', 'इसे हर सीढ़ी का पता टकराकर ही चलता है।'],
      none: NO_HAND, brush: BRUSH_BOX,
    }, need: {},
  },
  {
    id: 'field', icon: 'leaf', name: ['Find sick plants in a big field', 'बड़े खेत में बीमार पौधे खोजना'],
    why: ['From the air, a camera can check a whole field and never step on a plant. A light drone stays up longer.', 'हवा से कैमरा पूरा खेत देख लेता है और किसी पौधे पर पैर नहीं पड़ता। हल्का ड्रोन ज़्यादा देर उड़ता है।'],
    no: {
      wheels: ['Small wheels sink into soft mud.', 'छोटे पहिए गीली मिट्टी में धँस जाते हैं।'],
      tracks: ['Tracks can cross mud, but they flatten the plants on the way.', 'पट्टे कीचड़ पार कर लेते हैं, पर रास्ते के पौधे कुचल देते हैं।'],
      legs: ['Legs can cross mud, but walking a big field takes far too long.', 'पैर कीचड़ पार कर लेते हैं, पर बड़ा खेत पैदल घूमने में बहुत देर लगती है।'],
      echo: ['It measures distance. It cannot see the colour of a leaf.', 'यह दूरी नापता है। पत्ते का रंग नहीं देख सकता।'],
      bump: ['It only knows what it touches.', 'इसे सिर्फ़ वही पता चलता है जिसे यह छूता है।'],
      gripper: ['Extra weight. A drone has to stay light.', 'बेकार का वज़न। ड्रोन को हल्का रहना होता है।'],
      brush: ['Extra weight. A drone has to stay light.', 'बेकार का वज़न। ड्रोन को हल्का रहना होता है।'],
    }, need: {},
  },
  {
    id: 'shelf', icon: 'box', name: ['Bring a box from a warehouse shelf', 'गोदाम की शेल्फ़ से डिब्बा लाना'],
    why: ['Smooth floors suit wheels. The camera reads the label, so it brings the right box.', 'चिकने फ़र्श पर पहिए सबसे अच्छे हैं। कैमरा लेबल पढ़ता है, इसलिए सही डिब्बा आता है।'],
    no: {
      tracks: ['Tracks would work, but on a smooth floor they are slower and wear out.', 'पट्टे चल जाएँगे, पर चिकने फ़र्श पर वे धीमे हैं और घिस जाते हैं।'],
      legs: ['Legs would work, but on a smooth floor wheels do the same job with much less power.', 'पैर चल जाएँगे, पर चिकने फ़र्श पर पहिए वही काम बहुत कम बिजली में करते हैं।'],
      props: ['A heavy box is too much for a small drone, and it is not safe above people.', 'छोटे ड्रोन के लिए भारी डिब्बा बहुत ज़्यादा है, और लोगों के ऊपर यह सुरक्षित नहीं।'],
      echo: ['It can avoid a wall, but it cannot read which box is the right one.', 'यह दीवार से बच सकता है, पर यह नहीं पढ़ सकता कि सही डिब्बा कौन सा है।'],
      bump: ['It would find the shelves by hitting them.', 'इसे शेल्फ़ का पता टकराकर ही चलेगा।'],
      none: NO_HAND, brush: BRUSH_BOX,
    }, need: { wheels: 2 },
  },
  {
    id: 'rubble', icon: 'building', name: ['Look for people in a fallen building', 'गिरी हुई इमारत में लोगों को खोजना'],
    why: ['Tracks and legs can cross broken ground, and the camera shows rescuers what the robot sees.', 'पट्टे और पैर टूटी ज़मीन पार कर लेते हैं, और कैमरा बचाव दल को दिखाता है कि रोबोट क्या देख रहा है।'],
    no: {
      wheels: ['Small wheels get stuck between broken bricks.', 'छोटे पहिए टूटी ईंटों के बीच फँस जाते हैं।'],
      props: ['In tight gaps the propellers hit the walls and blow up dust.', 'तंग जगहों में पंखे दीवार से टकराते हैं और धूल उड़ाते हैं।'],
      echo: ['It measures distance, but it cannot show rescuers a person.', 'यह दूरी नापता है, पर बचाव दल को इंसान नहीं दिखा सकता।'],
      bump: ['It only knows what it touches. That is no way to find a person.', 'इसे सिर्फ़ वही पता चलता है जिसे यह छूता है। इंसान को ऐसे नहीं खोजते।'],
      brush: ['A brush has no use here. Leave the weight at home.', 'यहाँ ब्रश का कोई काम नहीं। यह वज़न घर पर ही छोड़िए।'],
    }, need: {},
  },
]

export type Mark = { part: Move | Sense | Tool | Battery; ok: boolean; say: Words }
const FITS: Words = ['A good choice for this job.', 'इस काम के लिए अच्छा चुनाव।']

/** One line for each part, in the order they are chosen. */
export function test(r: Robot, job: Job): Mark[] {
  const marks: Mark[] = [r.move, r.sense, r.tool].map((part) => ({ part, ok: !job.no[part], say: job.no[part] ?? FITS }))
  const need = job.need[r.move] ?? NEED[r.move], has = BATTERIES.indexOf(r.battery) + 1
  marks.push(
    r.move === 'props' && has === 3 ? { part: r.battery, ok: false, say: ['This battery is so heavy that the drone can hardly take off.', 'यह बैटरी इतनी भारी है कि ड्रोन मुश्किल से उड़ पाता है।'] }
      : has < need ? { part: r.battery, ok: false, say: ['It runs out before the job is done.', 'काम पूरा होने से पहले ही खत्म हो जाती है।'] }
        : has > need ? { part: r.battery, ok: true, say: ['It works. A smaller one would also do, and it would be lighter and quicker to charge.', 'काम चल जाएगा। छोटी बैटरी भी चल जाती, जो हल्की होती और जल्दी चार्ज होती।'] }
          : { part: r.battery, ok: true, say: ['Just the right size.', 'बिल्कुल सही साइज़।'] },
  )
  return marks
}
export const works = (r: Robot, job: Job): boolean => test(r, job).every((m) => m.ok)

/** The robot as a short link, such as "legs-camera-gripper-large-blue". */
export const toCode = (r: Robot): string => [r.move, r.sense, r.tool, r.battery, r.colour].join('-')
export function fromCode(code: string): Robot | null {
  const [a, b, c, d, e] = code.replace(/^#/, '').split('-')
  const move = MOVES.find((x) => x === a), sense = SENSES.find((x) => x === b), tool = TOOLS.find((x) => x === c), battery = BATTERIES.find((x) => x === d), colour = COLOURS.find((x) => x === e)
  return move && sense && tool && battery && colour ? { move, sense, tool, battery, colour } : null
}
