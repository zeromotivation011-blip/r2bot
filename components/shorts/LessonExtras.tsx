import Link from 'next/link'
import { LESSON_EXTRAS } from '@/lib/shorts-examples'

export type ExtraLang = 'en' | 'es' | 'hi'

const T = {
  en: { example: 'A real example', tryIt: 'Try it yourself', sim: 'Play with it in a simulator', more: 'More lessons on this topic' },
  es: { example: 'Un ejemplo real', tryIt: 'Pruébalo tú', sim: 'Juega con ello en un simulador (en inglés)', more: 'Más lecciones de este tema' },
  hi: { example: 'असली उदाहरण', tryIt: 'खुद करके देखिए', sim: 'सिम्युलेटर में चलाकर देखिए', more: 'इसी विषय के और पाठ' },
} as const

/** Lessons that have a matching simulator. */
const SIM: Record<string, string> = {
  'ultrasonic-sensor': 'distance-sensor', 'computer-vision': 'line-detection', 'fruit-recognition': 'teach-a-robot', gears: 'gear-ratio', 'torque-vs-speed': 'gear-ratio',
  'line-follower': 'line-follower', 'balance-moving-bus': 'self-balancing-robot', 'robot-latency': 'self-balancing-robot', 'gyroscope-imu': 'self-balancing-robot',
  'robot-hand-egg': 'robot-gripper', 'slip-detection': 'robot-gripper', 'end-effectors': 'robot-gripper', 'robot-vacuum-docking': 'robot-vacuum', 'vacuum-corners': 'robot-vacuum', 'robot-lawn-mower': 'robot-vacuum',
  'robot-battery-life': 'robot-battery', 'inverse-kinematics': 'ik', 'robot-arm-six-motors': 'ik', 'degrees-of-freedom': 'ik', 'pid-controller': 'pid', 'gain-and-damping': 'pid', 'feedback-control': 'pid', 'servo-motor': 'motor', 'pwm-motor-speed': 'motor',
  slam: 'slam', lidar: 'slam', 'slam-loop-closure': 'slam', 'a-star': 'astar', 'agv-vs-amr': 'astar', 'sensor-fusion': 'fusion', 'swarm-robotics': 'robot-swarm', 'warehouse-robots': 'robot-swarm', 'self-driving-perceive-predict-plan': 'sense-think-act',
}

export function LessonExtras({ slug, lang }: { slug: string; lang: ExtraLang }) {
  const x = LESSON_EXTRAS[slug]?.[lang]
  const sim = SIM[slug]
  if (!x) return null
  return (
    <>
      <h2 className="r2-h2 r2-lesson__h2">{T[lang].example}</h2>
      <p className="r2-body r2-lesson__p">{x[0]}</p>
      <h2 className="r2-h2 r2-lesson__h2">{T[lang].tryIt}</h2>
      <p className="r2-body r2-lesson__p">{x[1]}</p>
      {sim && <p><Link href={`${lang === 'hi' ? '/hi' : ''}/visualizer/${sim}`} className="r2-btn r2-btn--ghost">{T[lang].sim}</Link></p>}
    </>
  )
}

export function MoreLessons({ lang, items }: { lang: ExtraLang; items: { href: string; title: string }[] }) {
  if (items.length === 0) return null
  return (
    <>
      <h2 className="r2-h2 r2-lesson__h2">{T[lang].more}</h2>
      <ul className="r2-linklist">{items.map((i) => <li key={i.href}><Link href={i.href}>{i.title}</Link></li>)}</ul>
    </>
  )
}
