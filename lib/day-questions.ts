// One lesson question for each day of the month, for the front page.
import { liveShorts } from '@/lib/shorts'
import { SHORTS_HI } from '@/lib/shorts-hi'
import { lessonIcon } from '@/lib/topic-icons'
import type { DayQuestion } from '@/components/play/QuestionOfDay'

const PER_MONTH = 31

export function dayQuestions(lang: 'en' | 'hi'): DayQuestion[] {
  const all = liveShorts().filter((s) => lang === 'en' || SHORTS_HI[s.slug])
  // Every second or third lesson, so neighbours in the list do not repeat a topic two days running.
  const step = Math.max(1, Math.floor(all.length / PER_MONTH))
  return all.filter((_, i) => i % step === 0).slice(0, PER_MONTH).map((s) => {
    const t = lang === 'hi' ? SHORTS_HI[s.slug] : s
    return { slug: s.slug, title: t.title.split(':')[0], icon: lessonIcon(s.slug), q: t.quiz.q, options: t.quiz.options, answer: s.quiz.answer, why: t.quiz.why }
  })
}
