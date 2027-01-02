import Link from 'next/link'
import { LineFollowerVisual } from '@/components/visuals/LineFollowerVisual'
import { HindiSimulatorText } from '@/components/visualizer/HindiSimulatorText'
import { IconTile } from '@/components/icons/Icon'
import { SurpriseMe } from '@/components/play/SurpriseMe'
import { WeeklyChallenge } from '@/components/play/WeeklyChallenge'
import { simIcon } from '@/lib/topic-icons'
import { HashToSimulator } from '@/components/visualizer/HashToSimulator'
import { SIMULATORS, getSimulator, type SimulatorId } from '@/lib/simulators'
import { SIMULATORS_HI } from '@/lib/simulators-hi'

// Easiest first. Every simulator must be in exactly one group; the last group
// picks up anything new, so nothing can go missing.
const EASY: SimulatorId[] = ['build-a-robot', 'line-follower', 'teach-a-robot', 'two-wheel-robot', 'robot-gripper', 'robot-vacuum', 'distance-sensor']
const NEXT: SimulatorId[] = ['gear-ratio', 'self-balancing-robot', 'robot-battery', 'line-detection', 'robot-swarm', 'sense-think-act', 'robot-types', 'robots']
const HARD = SIMULATORS.map((s) => s.id).filter((id) => !EASY.includes(id) && !NEXT.includes(id))

const T = {
  en: { h1: 'Robot simulators you can play with', lede: 'No install and no sign-in. Move something and see what happens.', try: 'Try one now', all: 'All simulators', groups: [['Start here', 'No experience needed.'], ['One step further', 'How robots move, see and work together.'], ['The tools engineers use', 'The same ideas with their real names and graphs.']], calc: 'Sizing a real build? Use the motor torque calculator', calcHref: '/tools/motor-torque-calculator' },
  hi: { h1: 'रोबोट सिम्युलेटर: खुद चलाकर देखिए', lede: 'न इंस्टॉल, न साइन-इन। कुछ बदलिए और देखिए क्या होता है।', try: 'अभी एक आज़माइए', all: 'सभी सिम्युलेटर', groups: [['यहाँ से शुरू कीजिए', 'पहले से कुछ जानने की ज़रूरत नहीं।'], ['एक कदम आगे', 'रोबोट कैसे चलते, देखते और साथ काम करते हैं।'], ['इंजीनियरों वाले औज़ार', 'वही बातें, असली नामों और ग्राफ़ के साथ।']], calc: '', calcHref: '' },
} as const

export function SimulatorHub({ lang }: { lang: 'en' | 'hi' }) {
  const t = T[lang]
  const base = lang === 'hi' ? '/hi/visualizer' : '/visualizer'
  return (
    <main id="main-content" lang={lang} className="pb-16 pt-28">
      <HashToSimulator ids={SIMULATORS.map((s) => s.id)} base={base} />
      <div className="r2-wrap">
        <h1 className="r2-h1">{t.h1}</h1>
        <p className="r2-lede">{t.lede}</p>
        <div className="pt-4"><SurpriseMe label={lang === 'hi' ? 'कोई भी एक खोलिए' : 'Surprise me'} hrefs={SIMULATORS.map((s) => `${base}/${s.id}`)} /></div>
        <div className="max-w-3xl pt-8"><WeeklyChallenge lang={lang} /></div>
        <h2 className="r2-h2 pb-4 pt-10">{t.try}</h2>
        <div className="dark-zone max-w-3xl rounded-2xl bg-[#0E151E] p-3 sm:p-5">{lang === 'hi' ? <HindiSimulatorText><LineFollowerVisual /></HindiSimulatorText> : <LineFollowerVisual />}</div>
        {[EASY, NEXT, HARD].map((ids, n) => (
          <div key={t.groups[n][0]} className="pt-9 sm:pt-14">
            <h2 className="r2-h2">{t.groups[n][0]}</h2>
            <p className="r2-body pb-4 pt-1">{t.groups[n][1]}</p>
            <ul className="m-tiles m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {ids.map((id) => {
                const s = lang === 'hi' ? SIMULATORS_HI[id] : getSimulator(id)
                return s ? (
                  <li key={id}>
                    <Link href={`${base}/${id}`} className="r2-card r2-card--interactive flex h-full gap-4">
                      <IconTile name={simIcon(id)} />
                      <span>
                      <span className="block text-lg font-semibold text-slate-100">{s.title}</span>
                      <span className="m-hide mt-1 block text-base text-slate-400">{s.blurb}</span>
                      </span>
                    </Link>
                  </li>
                ) : null
              })}
            </ul>
          </div>
        ))}
        {t.calc && <p className="pt-10"><Link href={t.calcHref} className="r2-link min-h-[44px]">{t.calc}</Link></p>}
      </div>
    </main>
  )
}
