import Link from 'next/link'
import { DroneHover } from '@/components/journey/DroneHover'
import { jsonldScript } from '@/lib/seo/jsonld'
import { Quiz } from './Quiz'

// The model lesson. Shape: daily life, try it, what happened, its name, with it
// and without it, one question, one next step. Copy this shape for new lessons.
const BASE = 'https://www.r2bot.in'
export const DRONE_LESSON = {
  en: {
    path: '/learn/how-a-drone-hovers',
    title: 'How Does a Drone Stay Still in the Air?',
    description: 'A drone hovers by checking its height and correcting it again and again, like you adjusting a shower tap. Try it yourself, then learn its name: PID control.',
    step: 'Step 2 of 5: How does it move?', other: 'हिन्दी में पढ़ें', otherPath: '/hi/learn/how-a-drone-hovers',
    answer: 'A drone stays still by measuring its height many times a second and correcting every small mistake. It never stands perfectly still. It keeps falling a little and fixing it.',
    lifeTitle: 'You already do this',
    example: 'You open the shower. The water is too cold, so you turn the tap. Now it is too hot, so you turn it back, a little less each time. You keep checking and correcting until it feels right.',
    tryTitle: 'Try it: hold the drone steady',
    stuck: 'Stuck? Add some brake first. Then add a little memory.',
    what: 'What just happened',
    words: [
      ['Push back (P)', 'The further from the line, the harder it pushes. On its own it bounces, or stops short because gravity keeps pulling.'],
      ['Brake (D)', 'It slows down as it gets close, so it stops bouncing.'],
      ['Memory (I)', 'If it has been a bit low for a while, it adds a bit more push until the gap closes.'],
    ],
    nameTitle: 'Its name: PID control',
    name: 'Engineers call this PID control, after the three parts: proportional, integral and derivative. Real drones use it to hold their height, and 3D printers use it to keep the nozzle at the right heat. A real drone stacks several of these loops, one for height, one for climbing speed and one for push.',
    usesTitle: 'With it and without it',
    withIt: 'With it: a camera drone holds its height and your video stays steady.',
    without: 'Without it: the drone bounces up and down, or hangs too low and slowly sinks.',
    checkTitle: 'Check yourself',
    quiz: { q: 'Your drone keeps bouncing above and below the line. What would you add?', options: ['More push', 'More brake', 'Nothing, just wait'], answer: 1, right: 'Correct. Braking takes the energy out of the bounce.', wrong: 'Not yet. Try it on the drone above, then choose again.' },
    next: 'Next: how does a robot sense where it is?', nextHref: '/visualizer/fusion',
    moreTitle: 'Go further',
    more: [['The same idea on the ground: race a line follower', '/visualizer/line-follower'], ['See the curve engineers look at: PID tuner', '/visualizer/pid'], ['Full explanation of PID', '/atlas/concept/pid-controller']],
    sources: 'Sources', note: 'The drone here is simplified: it only moves up and down, and there is no propeller physics.',
  },
  hi: {
    path: '/hi/learn/how-a-drone-hovers',
    title: 'ड्रोन हवा में एक जगह कैसे टिकता है?',
    description: 'ड्रोन बार-बार अपनी ऊँचाई जाँचता और सुधारता है, जैसे आप नहाने का नल ठीक करते हैं। खुद आज़माइए, फिर इसका नाम जानिए: PID कंट्रोल।',
    step: 'कदम 2 / 5: वह चलता कैसे है?', other: 'Read in English', otherPath: '/learn/how-a-drone-hovers',
    answer: 'ड्रोन हर सेकंड कई बार अपनी ऊँचाई नापता है और हर छोटी चूक को सुधारता है। वह कभी पूरी तरह स्थिर नहीं होता। वह थोड़ा गिरता है और तुरंत संभल जाता है।',
    lifeTitle: 'यह तो आप रोज़ करते हैं',
    example: 'आप नहाने का नल खोलते हैं। पानी ठंडा है, तो आप नल घुमाते हैं। अब ज़्यादा गर्म है, तो थोड़ा वापस घुमाते हैं, हर बार पहले से कम। पानी सही होने तक आप जाँचते और सुधारते रहते हैं।',
    tryTitle: 'आज़माइए: ड्रोन को टिकाइए',
    stuck: 'अटक गए? पहले थोड़ा ब्रेक बढ़ाइए। फिर थोड़ी याद जोड़िए।',
    what: 'अभी क्या हुआ',
    words: [
      ['वापस धकेलना (P)', 'लाइन से जितनी दूर, उतना ज़ोर का धक्का। अकेले यह उछलता रहता है, या नीचे ही रुक जाता है, क्योंकि गुरुत्वाकर्षण खींचता रहता है।'],
      ['ब्रेक (D)', 'पास पहुँचते हुए यह धीमा होता है, इसलिए उछलना रुक जाता है।'],
      ['याद (I)', 'अगर ड्रोन देर से थोड़ा नीचे है, तो फ़र्क मिटने तक यह थोड़ा और ज़ोर जोड़ता है।'],
    ],
    nameTitle: 'इसका नाम: PID कंट्रोल',
    name: 'इंजीनियर इसे PID कंट्रोल कहते हैं। ये इसके तीन हिस्सों के नाम हैं: प्रोपोर्शनल, इंटीग्रल और डेरिवेटिव। असली ड्रोन इससे अपनी ऊँचाई बनाए रखते हैं और 3D प्रिंटर इससे नोज़ल की गर्मी सही रखते हैं। असली ड्रोन में ऐसे कई चक्र एक साथ चलते हैं: एक ऊँचाई के लिए, एक चढ़ने की रफ़्तार के लिए और एक धक्के के लिए।',
    usesTitle: 'इसके साथ और इसके बिना',
    withIt: 'इसके साथ: कैमरा ड्रोन अपनी ऊँचाई पर टिका रहता है और वीडियो हिलता नहीं।',
    without: 'इसके बिना: ड्रोन ऊपर-नीचे उछलता है, या नीचे लटककर धीरे-धीरे उतर जाता है।',
    checkTitle: 'खुद को जाँचिए',
    quiz: { q: 'आपका ड्रोन लाइन के ऊपर-नीचे उछल रहा है। आप क्या बढ़ाएँगे?', options: ['धक्का', 'ब्रेक', 'कुछ नहीं, बस इंतज़ार'], answer: 1, right: 'सही। ब्रेक उछाल की ताकत निकाल देता है।', wrong: 'अभी नहीं। ऊपर ड्रोन पर आज़माइए, फिर दोबारा चुनिए।' },
    next: 'आगे: रोबोट को कैसे पता चलता है कि वह कहाँ है?', nextHref: '/hi/visualizer/fusion',
    moreTitle: 'और जानिए',
    more: [['यही बात ज़मीन पर: लाइन फ़ॉलोअर दौड़ाइए', '/hi/visualizer/line-follower'], ['इंजीनियरों वाला ग्राफ़ देखिए: PID ट्यूनर', '/hi/visualizer/pid']],
    sources: 'स्रोत', note: 'यहाँ का ड्रोन आसान बनाया गया है: यह सिर्फ़ ऊपर-नीचे चलता है और इसमें पंखों का विज्ञान शामिल नहीं है।',
  },
} as const

const SOURCES = [
  ['ArduPilot: Altitude Hold Mode', 'https://ardupilot.org/copter/docs/altholdmode.html'],
  ['PX4: Controller Diagrams', 'https://docs.px4.io/main/en/flight_stack/controller_diagrams.html'],
  ['RepRap: PID Tuning', 'https://reprap.org/wiki/PID_Tuning'],
] as const

export function DroneLesson({ lang }: { lang: 'en' | 'hi' }) {
  const t = DRONE_LESSON[lang]
  const h = 'r2-h2'
  return (
    <main id="main-content" lang={lang} className="pb-16 pt-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonldScript({
        '@context': 'https://schema.org', '@type': 'LearningResource', name: t.title, description: t.description, url: BASE + t.path,
        inLanguage: lang, isAccessibleForFree: true, educationalLevel: 'Beginner', learningResourceType: 'Interactive lesson', teaches: 'PID control',
        datePublished: '2027-01-02', dateModified: '2027-01-02', author: { '@type': 'Organization', name: 'R2BOT', url: BASE },
      }) }} />
      <article className="r2-wrap r2-wrap--narrow r2-flow text-lg leading-relaxed text-slate-300">
        <p className="r2-meta m-0 flex flex-wrap justify-between gap-3">
          <span>{t.step}</span>
          <Link href={t.otherPath} className="r2-link" lang={lang === 'en' ? 'hi' : 'en'}>{t.other}</Link>
        </p>
        <h1 className="r2-h1 mt-3">{t.title}</h1>
        <p className="text-xl text-slate-100">{t.answer}</p>
        <h2 className={h}>{t.lifeTitle}</h2>
        <p>{t.example}</p>
        <h2 className={h}>{t.tryTitle}</h2>
        <DroneHover lang={lang} />
        <p className="text-base text-slate-400">{t.stuck}</p>
        <h2 className={h}>{t.what}</h2>
        {t.words.map(([k, v]) => <p key={k}><strong className="text-slate-100">{k}.</strong> {v}</p>)}
        <h2 className={h}>{t.nameTitle}</h2>
        <p>{t.name}</p>
        <h2 className={h}>{t.usesTitle}</h2>
        <p className="text-emerald-300">{t.withIt}</p>
        <p className="text-amber-300">{t.without}</p>
        <h2 className={h}>{t.checkTitle}</h2>
        <Quiz quiz={t.quiz} />
        <p className="mt-10"><Link href={t.nextHref} className="r2-btn r2-btn--primary">{t.next}</Link></p>
        <h2 className={h}>{t.moreTitle}</h2>
        <ul className="pl-5">{t.more.map(([label, href]) => <li key={href}><Link href={href} className="r2-link">{label}</Link></li>)}</ul>
        <p className="r2-meta mt-12">{t.note}</p>
        <p className="r2-meta">{t.sources}: {SOURCES.map(([name, url], i) => <span key={url}>{i > 0 && '; '}<a href={url} className="r2-link" target="_blank" rel="noopener">{name}</a></span>)}</p>
      </article>
    </main>
  )
}
