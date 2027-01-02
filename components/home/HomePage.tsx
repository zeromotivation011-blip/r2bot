import Link from 'next/link'
import ContinueStrip from '@/components/landing/ContinueStrip'
import { RobotStory } from './story/RobotStory'
import { Icon, type GlyphName } from '@/components/icons/Icon'
import { PathSteps } from '@/components/play/PathSteps'
import { QuestionOfDay, type DayQuestion } from '@/components/play/QuestionOfDay'
import { WeeklyChallenge } from '@/components/play/WeeklyChallenge'
import { MotionStory } from '@/components/motion/MotionStory'
import { NewsletterForm } from './NewsletterForm'
import { SIMULATORS } from '@/lib/simulators'
import { WEEKLY } from '@/lib/weekly'

type DoorText = [icon: GlyphName, name: string, sub: string, href: string, colour: string]
type Step = [name: string, example: string, href: string]

const T = {
  en: {
    doorsTitle: 'What do you feel like doing?',
    doors: [
      ['gripper', 'Play', `${SIMULATORS.length} robots and ideas to control yourself`, '/visualizer', 'cyan'],
      ['cap', 'Learn', '10 free courses, one small step at a time', '/courses', 'orange'],
      ['dog', 'Kids', 'Robot games, no sign-in', '/kids', 'yellow'],
      ['globe', 'Explore', 'Real robots and daily life', '/explore', 'pale'],
      ['dish', 'News', 'What is new, in plain words', '/news', 'navy'],
    ] as DoorText[],
    path: 'Your path, one step at a time', pathSub: 'New to robotics? These five steps take about half an hour.',
    steps: [
      ['What is a robot?', 'A washing machine senses, decides and acts.', '/learn/what-makes-a-robot'],
      ['How does it move?', 'Like you, turning a shower tap until the water feels right.', '/learn/how-a-drone-hovers'],
      ['How does it sense?', 'Shout at a cliff and time the echo. That is how many robots measure distance.', '/learn/how-a-robot-measures-distance'],
      ['How does it decide?', 'Like picking the shortest way through a crowded market.', '/learn/how-a-robot-finds-its-way'],
      ['Write your own commands', 'Tell a robot what to do, line by line, and watch it follow.', '/learn/how-to-program-a-robot'],
    ] as Step[],
    watch: 'How does a robot find its way?',
    question: 'Question of the day',
    brief: 'This week in robotics', read: (n: number) => `Read all ${n} stories`, briefNote: '',
    mail: 'Get the brief every Friday',
  },
  hi: {
    doorsTitle: 'आज क्या करने का मन है?',
    doors: [
      ['gripper', 'खेलिए', `${SIMULATORS.length} रोबोट और विचार, खुद चलाइए`, '/hi/visualizer', 'cyan'],
      ['film', '1 मिनट के पाठ', 'वीडियो, डेमो और एक छोटा सवाल', '/hi/shorts', 'orange'],
      ['brain', 'AI और रोबोट', 'आसान गाइड, हिंदी में', '/hi/ai-robotics', 'yellow'],
      ['book', 'रोबोट के शब्द', 'तस्वीरों और खेल से', '/hi/ai-robotics/glossary', 'pale'],
      ['cap', 'मुफ़्त कोर्स', '10 कोर्स (वीडियो अंग्रेज़ी में)', '/courses', 'navy'],
    ] as DoorText[],
    path: 'आपका रास्ता, एक-एक कदम', pathSub: 'रोबोटिक्स में नए हैं? ये पाँच कदम लगभग आधे घंटे के हैं।',
    steps: [
      ['रोबोट क्या होता है?', 'वॉशिंग मशीन महसूस करती है, तय करती है और काम करती है।', '/hi/learn/what-makes-a-robot'],
      ['वह चलता कैसे है?', 'जैसे आप पानी सही होने तक नहाने का नल घुमाते हैं।', '/hi/learn/how-a-drone-hovers'],
      ['वह महसूस कैसे करता है?', 'पहाड़ी की ओर आवाज़ दीजिए और गूँज का समय नापिए। कई रोबोट ऐसे ही दूरी नापते हैं।', '/hi/learn/how-a-robot-measures-distance'],
      ['वह फ़ैसला कैसे करता है?', 'जैसे भीड़ भरे बाज़ार में सबसे छोटा रास्ता चुनना।', '/hi/learn/how-a-robot-finds-its-way'],
      ['अपनी कमांड लिखिए', 'रोबोट को एक-एक लाइन में काम बताइए और उसे चलते देखिए।', '/hi/learn/how-to-program-a-robot'],
    ] as Step[],
    watch: 'रोबोट रास्ता कैसे खोजता है?',
    question: 'आज का सवाल',
    brief: 'इस हफ़्ते रोबोटिक्स में', read: (n: number) => `सभी ${n} खबरें पढ़िए`, briefNote: 'अभी अंग्रेज़ी में',
    mail: 'हर शुक्रवार खबरें ईमेल पर',
  },
}

/** Big colour tiles. Each world keeps its colour across the site. */
function Tile({ href, name, sub, icon, colour, big }: { href: string; name: string; sub: string; icon: GlyphName; colour: string; big?: boolean }) {
  return (
    <Link href={href} className={`h-tile h-tile--${colour} ${big ? 'h-tile--big' : ''}`}>
      <span className="h-tile__art"><Icon name={icon} size="100%" live /></span>
      <span className="h-tile__text"><span className="h-tile__name">{name}</span><span className="block">{sub}</span></span>
    </Link>
  )
}

export function HomePage({ lang, questions = [] }: { lang: 'en' | 'hi'; questions?: DayQuestion[] }) {
  const t = T[lang]
  const brief = WEEKLY[0]
  return (
    <main id="main-content" lang={lang} className="pb-10">
      <RobotStory lang={lang} />

      <div className="mt-8"><ContinueStrip lang={lang} /></div>

      <section className="r2-wrap r2-section">
        <h2 className="h-head">{t.doorsTitle}</h2>
        <div className="h-tiles">{t.doors.map(([icon, name, sub, href, colour], i) => <Tile key={href} href={href} name={name} sub={sub} icon={icon} colour={colour} big={i < 2} />)}</div>
      </section>

      <section id="path" className="r2-wrap r2-section scroll-mt-24">
        <h2 className="h-head">{t.path}</h2>
        <p className="r2-lede mt-2">{t.pathSub}</p>
        <PathSteps steps={t.steps} lang={lang} />
      </section>

      <section className="r2-wrap r2-section grid items-start gap-10 lg:grid-cols-2">
        <div>
          <h2 className="h-head mb-6">{t.watch}</h2>
          <MotionStory id="how-a-robot-finds-its-way" lang={lang} />
        </div>
        {questions.length > 0 && (
          <div>
            <h2 className="h-head mb-6">{t.question}</h2>
            <QuestionOfDay items={questions} lang={lang} />
          </div>
        )}
      </section>

      <section className="r2-wrap r2-section"><WeeklyChallenge lang={lang} /></section>

      <section className="r2-wrap r2-section">
        <h2 className="h-head">{t.brief}</h2>
        {t.briefNote && <p className="r2-meta mt-2">{t.briefNote}</p>}
        <div className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-3" lang="en">
          {brief.stories.slice(0, 3).map((s) => (
            <Link key={s.id} href={`/news/weekly/${brief.slug}#${s.id}`} className="h-story">
              <span className="block text-xl font-bold leading-snug text-white">{s.title}</span>
              <span className="mt-2 block text-slate-300">{s.short}</span>
            </Link>
          ))}
        </div>
        <Link href={`/news/weekly/${brief.slug}`} className="r2-link mt-4 inline-flex min-h-[44px] items-center">{t.read(brief.stories.length)}</Link>
      </section>

      <section className="r2-wrap r2-section">
        <h2 className="h-head">{t.mail}</h2>
        <NewsletterForm lang={lang} />
      </section>
    </main>
  )
}
