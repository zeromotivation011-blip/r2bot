import Link from 'next/link'
import ContinueStrip from '@/components/landing/ContinueStrip'
import { RobotTown } from './RobotTown'
import { Door } from './Door'
import type { ArtName } from './Art'
import { IconTile } from '@/components/icons/Icon'
import { PathSteps } from '@/components/play/PathSteps'
import { QuestionOfDay, type DayQuestion } from '@/components/play/QuestionOfDay'
import { RobotParts } from '@/components/play/RobotParts'
import { WeeklyChallenge } from '@/components/play/WeeklyChallenge'
import { MotionStory } from '@/components/motion/MotionStory'
import { simIcon } from '@/lib/topic-icons'
import { NewsletterForm } from './NewsletterForm'
import { SIMULATORS } from '@/lib/simulators'
import { SIMULATORS_HI } from '@/lib/simulators-hi'
import { WEEKLY } from '@/lib/weekly'

type DoorText = [ArtName, string, string, string]
type Step = [name: string, example: string, href: string]
const PLAY = ['build-a-robot', 'line-follower', 'teach-a-robot', 'ik'] as const

const T = {
  en: {
    title: 'Understand robots by playing with them.',
    lede: 'Start with something from daily life, try it yourself, then learn its name. Free, in plain words.',
    start: 'Start the journey', other: 'हिन्दी में सीखें', otherHref: '/hi',
    doorsTitle: 'Where do you want to go?',
    doors: [
      ['learn', 'Learn', '10 free courses, step by step', '/courses'],
      ['simulators', 'Simulators', `${SIMULATORS.length} robots and ideas to play with`, '/visualizer'],
      ['topics', 'Explore', 'Topics, real robots, daily life', '/explore'],
      ['news', 'News', 'India and the world, explained', '/news'],
      ['kids', 'Kids', 'Robot games, no sign-in', '/kids'],
    ] as DoorText[],
    path: 'Your path, one step at a time', pathSub: 'New to robotics? These five steps take about half an hour.',
    steps: [
      ['What is a robot?', 'A washing machine senses, decides and acts.', '/learn/what-makes-a-robot'],
      ['How does it move?', 'Like you, turning a shower tap until the water feels right.', '/learn/how-a-drone-hovers'],
      ['How does it sense?', 'Shout at a cliff and time the echo. That is how many robots measure distance.', '/learn/how-a-robot-measures-distance'],
      ['How does it decide?', 'Like picking the shortest way through a crowded market.', '/learn/how-a-robot-finds-its-way'],
      ['Write your own commands', 'Tell a robot what to do, line by line, and watch it follow.', '/learn/how-to-program-a-robot'],
    ] as Step[],
    watch: 'What makes a machine a robot?', watchSub: 'Watch for 24 seconds.',
    parts: 'What is inside a robot?', partsSub: 'Tap a part to see what it does.',
    question: 'Question of the day', questionSub: 'A new one every day. Try as many times as you like.',
    play: 'Play now', playSub: 'Nothing to install. Works on your phone.', all: 'See all simulators', simBase: '/visualizer',
    brief: 'This week in robotics', read: (n: number) => `Read all ${n} stories`, briefNote: '',
    mail: 'Get the brief every Friday',
  },
  hi: {
    title: 'रोबोट से खेलिए, रोबोटिक्स समझिए।',
    lede: 'रोज़ की ज़िंदगी से शुरू कीजिए, खुद आज़माइए, फिर उसका नाम जानिए। मुफ़्त, आसान भाषा में।',
    start: 'सफ़र शुरू करें', other: 'English', otherHref: '/',
    doorsTitle: 'आप कहाँ जाना चाहेंगे?',
    doors: [
      ['learn', '1 मिनट के पाठ', 'वीडियो, डेमो और एक छोटा सवाल', '/hi/shorts'],
      ['simulators', 'सिम्युलेटर', `${SIMULATORS.length} रोबोट और विचार, खुद चलाकर देखिए`, '/hi/visualizer'],
      ['ai', 'AI और रोबोटिक्स', 'आसान गाइड, हिंदी में', '/hi/ai-robotics'],
      ['topics', 'शब्दावली', 'हर शब्द एक वाक्य में', '/hi/ai-robotics/glossary'],
      ['india', 'भारत में रोबोटिक्स', 'कंपनियाँ और रास्ते (अंग्रेज़ी में)', '/india'],
      ['learn', 'मुफ़्त कोर्स', '10 कोर्स (वीडियो अंग्रेज़ी में)', '/courses'],
    ] as DoorText[],
    path: 'आपका रास्ता, एक-एक कदम', pathSub: 'रोबोटिक्स में नए हैं? ये पाँच कदम लगभग आधे घंटे के हैं।',
    steps: [
      ['रोबोट क्या होता है?', 'वॉशिंग मशीन महसूस करती है, तय करती है और काम करती है।', '/hi/learn/what-makes-a-robot'],
      ['वह चलता कैसे है?', 'जैसे आप पानी सही होने तक नहाने का नल घुमाते हैं।', '/hi/learn/how-a-drone-hovers'],
      ['वह महसूस कैसे करता है?', 'पहाड़ी की ओर आवाज़ दीजिए और गूँज का समय नापिए। कई रोबोट ऐसे ही दूरी नापते हैं।', '/hi/learn/how-a-robot-measures-distance'],
      ['वह फ़ैसला कैसे करता है?', 'जैसे भीड़ भरे बाज़ार में सबसे छोटा रास्ता चुनना।', '/hi/learn/how-a-robot-finds-its-way'],
      ['अपनी कमांड लिखिए', 'रोबोट को एक-एक लाइन में काम बताइए और उसे चलते देखिए।', '/hi/learn/how-to-program-a-robot'],
    ] as Step[],
    watch: 'मशीन रोबोट कब बनती है?', watchSub: '24 सेकंड देखिए।',
    parts: 'रोबोट के अंदर क्या होता है?', partsSub: 'किसी हिस्से को छूकर देखिए कि वह क्या करता है।',
    question: 'आज का सवाल', questionSub: 'हर दिन एक नया सवाल। जितनी बार चाहें कोशिश कीजिए।',
    play: 'अभी खेलिए', playSub: 'कुछ इंस्टॉल नहीं करना। फ़ोन पर भी चलता है।', all: 'सभी सिम्युलेटर देखिए', simBase: '/hi/visualizer',
    brief: 'इस हफ़्ते रोबोटिक्स में', read: (n: number) => `सभी ${n} खबरें पढ़िए`, briefNote: 'अभी अंग्रेज़ी में',
    mail: 'हर शुक्रवार खबरें ईमेल पर',
  },
}

export function HomePage({ lang, questions = [] }: { lang: 'en' | 'hi'; questions?: DayQuestion[] }) {
  const t = T[lang]
  const brief = WEEKLY[0]
  return (
    <main id="main-content" lang={lang} className="pb-10">
      <RobotTown lang={lang}>
        <h1 className="r2-display m-0">{t.title}</h1>
        <p className="r2-lede">{t.lede}</p>
        <div className="mt-5 flex flex-wrap items-center gap-5">
          <a href="#path" className="r2-btn r2-btn--primary">{t.start}</a>
          <a href={t.otherHref} className="r2-link inline-flex min-h-[44px] items-center" lang={lang === 'en' ? 'hi' : 'en'}>{t.other}</a>
        </div>
      </RobotTown>

      <div className="mt-8"><ContinueStrip lang={lang} /></div>

      <section className="r2-wrap r2-section">
        <h2 className="r2-h2 m-0">{t.doorsTitle}</h2>
        <div className={`r2-doors ${t.doors.length === 5 ? 'r2-doors--5' : ''}`}>
          {t.doors.map(([art, name, sub, href]) => <Door key={href} art={art} name={name} sub={sub} href={href} />)}
        </div>
      </section>

      <section id="path" className="r2-wrap r2-section grid scroll-mt-24 items-start gap-10 lg:grid-cols-2">
        <div>
          <h2 className="r2-h2 m-0">{t.path}</h2>
          <p className="r2-body mt-2">{t.pathSub}</p>
          <PathSteps steps={t.steps} lang={lang} />
        </div>
        <div className="lg:sticky lg:top-24">
          <h2 className="r2-h2 m-0">{t.watch}</h2>
          <p className="r2-body mb-6 mt-2">{t.watchSub}</p>
          <MotionStory id="what-makes-a-robot" lang={lang} />
        </div>
      </section>

      <section className="r2-section r2-section--band my-10">
        <div className="r2-wrap">
          <h2 className="r2-h2 m-0">{t.parts}</h2>
          <p className="r2-body mb-8 mt-2">{t.partsSub}</p>
          <RobotParts lang={lang} />
        </div>
      </section>

      <section className="r2-wrap r2-section">
        <h2 className="r2-h2 m-0">{t.play}</h2>
        <p className="r2-body mt-2">{t.playSub}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PLAY.map((id) => {
            const s = lang === 'hi' ? SIMULATORS_HI[id] : SIMULATORS.find((x) => x.id === id)!
            return (
              <Link key={id} href={`${t.simBase}/${id}`} className="r2-card r2-card--interactive flex items-start gap-4 p-5 sm:block">
                <IconTile name={simIcon(id)} className="sm:mb-4" />
                <span className="block"><span className="block text-lg font-semibold">{s.title}</span><span className="mt-1 block text-sm text-slate-400">{s.blurb}</span></span>
              </Link>
            )
          })}
        </div>
        <Link href={t.simBase} className="r2-link mt-5 inline-flex min-h-[44px] items-center">{t.all} ({SIMULATORS.length})</Link>
        <div className="mt-4"><WeeklyChallenge lang={lang} /></div>
      </section>

      <section className="r2-wrap r2-section">
        <h2 className="r2-h2 m-0">{t.brief}</h2>
        {t.briefNote && <p className="r2-meta mt-2">{t.briefNote}</p>}
        <div className="mt-6 grid gap-3 md:grid-cols-3" lang="en">
          {brief.stories.slice(0, 3).map((s) => (
            <Link key={s.id} href={`/news/weekly/${brief.slug}#${s.id}`} className="r2-card r2-card--interactive block p-5">
              <span className="r2-meta block">{s.where}</span>
              <span className="mt-1 block text-lg font-semibold">{s.title}</span>
              <span className="mt-2 block text-slate-400">{s.short}</span>
            </Link>
          ))}
        </div>
        <Link href={`/news/weekly/${brief.slug}`} className="r2-link mt-4 inline-flex min-h-[44px] items-center">{t.read(brief.stories.length)}</Link>
      </section>

      <section className="r2-wrap r2-section grid items-start gap-10 lg:grid-cols-2">
        {questions.length > 0 && (
          <div>
            <h2 className="r2-h2 m-0">{t.question}</h2>
            <p className="r2-body mb-5 mt-2">{t.questionSub}</p>
            <QuestionOfDay items={questions} lang={lang} />
          </div>
        )}
        <div>
          <h2 className="r2-h2 m-0">{t.mail}</h2>
          <NewsletterForm lang={lang} />
        </div>
      </section>
    </main>
  )
}
