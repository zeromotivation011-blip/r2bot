'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Icon } from '@/components/icons/Icon'
import { BATTERIES, COLOURS, JOBS, MOVES, NAMES, SENSES, TOOLS, fromCode, test, toCode, works, type Job, type JobId, type Mark, type Robot } from '@/lib/robot-builder'
import { report } from '@/lib/weekly-challenge'
import { RobotDrawing } from './RobotDrawing'

const KEY = 'r2bot_built'
const FIRST: Robot = { move: 'wheels', sense: 'bump', tool: 'none', battery: 'small', colour: 'white' }
const T = {
  en: {
    goal: 'Your challenge: pick a job, build a robot for it, then send it to work.', job: 'The job', move: 'How it moves', sense: 'How it senses', tool: 'What it holds', battery: 'Battery', colour: 'Colour',
    go: 'Send it to work', yes: 'It did the job!', no: (n: number) => (n === 1 ? 'Not yet. One part is wrong for this job.' : `Not yet. ${n} parts are wrong for this job.`), all: 'All five jobs done. You think like a robot engineer.',
    count: (n: number) => `${n} of ${JOBS.length} jobs done`, next: 'Try the next job', name: 'Name your robot', hint: 'My robot', share: 'Save or share the picture', link: 'Copy a link to this robot', copied: 'Link copied', fail: 'The picture could not be made in this browser. Try the link.',
    made: 'Built on r2bot.in', label: 'Your robot', note: 'The rules are simple on purpose. Real engineers compare the same choices with numbers: weight, power, speed and cost.',
  },
  hi: {
    goal: 'आपकी चुनौती: एक काम चुनिए, उसके लिए रोबोट बनाइए, फिर उसे काम पर भेजिए।', job: 'काम', move: 'यह चलेगा कैसे', sense: 'यह महसूस कैसे करेगा', tool: 'इसके हाथ में क्या होगा', battery: 'बैटरी', colour: 'रंग',
    go: 'काम पर भेजिए', yes: 'इसने काम कर दिया!', no: (n: number) => `अभी नहीं। इस काम के लिए ${n} ${n === 1 ? 'हिस्सा' : 'हिस्से'} सही नहीं।`, all: 'पाँचों काम पूरे। आप रोबोट इंजीनियर की तरह सोचते हैं।',
    count: (n: number) => `${JOBS.length} में से ${n} काम पूरे`, next: 'अगला काम कीजिए', name: 'अपने रोबोट का नाम रखिए', hint: 'मेरा रोबोट', share: 'तस्वीर सेव या शेयर कीजिए', link: 'इस रोबोट का लिंक कॉपी कीजिए', copied: 'लिंक कॉपी हो गया', fail: 'इस ब्राउज़र में तस्वीर नहीं बन पाई। लिंक भेजकर देखिए।',
    made: 'r2bot.in पर बनाया', label: 'आपका रोबोट', note: 'नियम जान-बूझकर आसान रखे गए हैं। असली इंजीनियर इन्हीं चुनावों की तुलना नंबरों से करते हैं: वज़न, बिजली, रफ़्तार और खर्च।',
  },
}

/** A square picture of the robot, made in the browser. Nothing is uploaded. */
async function picture(svg: SVGSVGElement, name: string, jobs: string[], made: string): Promise<Blob> {
  const copy = svg.cloneNode(true) as SVGSVGElement
  copy.setAttribute('width', '680'); copy.setAttribute('height', '680'); copy.removeAttribute('class')
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    await new Promise<void>((yes, no) => { img.onload = () => yes(); img.onerror = () => no(new Error('svg')); img.src = url })
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1080
    const x = c.getContext('2d')
    if (!x) throw new Error('canvas')
    x.fillStyle = '#050D1A'; x.fillRect(0, 0, 1080, 1080)
    x.fillStyle = '#0E1B30'; x.beginPath(); x.roundRect(60, 150, 960, 700, 40); x.fill()
    x.drawImage(img, 200, 160, 680, 680)
    const text = (s: string, y: number, size: number, fill: string, bold = true) => { x.textAlign = 'center'; x.fillStyle = fill; x.font = `${bold ? '700 ' : ''}${size}px system-ui, "Noto Sans Devanagari", sans-serif`; x.fillText(s, 540, y, 960) }
    text(name, 110, 64, '#F4F7FB')
    jobs.slice(0, 2).forEach((j, i) => text(`✓ ${j}`, 912 + i * 48, 36, '#8FD8FF', false))
    text(made, 1040, 34, '#FC6818')
    return await new Promise<Blob>((yes, no) => c.toBlob((b) => (b ? yes(b) : no(new Error('png'))), 'image/png'))
  } finally { URL.revokeObjectURL(url) }
}

export function RobotBuilder() {
  const lang = usePathname()?.startsWith('/hi') ? 'hi' : 'en'
  const k = lang === 'hi' ? 1 : 0
  const t = T[lang]
  const svg = useRef<SVGSVGElement>(null)
  const [robot, setRobot] = useState<Robot>(FIRST)
  const [job, setJob] = useState<Job>(JOBS[0])
  const [marks, setMarks] = useState<Mark[] | null>(null)
  const [done, setDone] = useState<JobId[]>([])
  const [name, setName] = useState('')
  const [said, setSaid] = useState('')

  useEffect(() => {
    const shared = fromCode(window.location.hash)
    if (shared) setRobot(shared)
    try { const v: unknown = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) setDone(JOBS.map((j) => j.id).filter((id) => v.includes(id))) } catch { /* private mode */ }
  }, [])

  const change = (patch: Partial<Robot>) => { setRobot((r) => ({ ...r, ...patch })); setMarks(null); setSaid('') }
  const choose = (j: Job) => { setJob(j); setMarks(null); setSaid('') }
  const go = () => {
    const m = test(robot, job)
    setMarks(m)
    if (!m.every((x) => x.ok)) return
    const now = done.includes(job.id) ? done : [...done, job.id]
    setDone(now)
    report({ jobs: now.length })
    try { localStorage.setItem(KEY, JSON.stringify(now)) } catch { /* private mode */ }
  }
  const title = name.trim() || t.hint
  const copyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${toCode(robot)}`
    try { await navigator.clipboard.writeText(url); setSaid(t.copied) } catch { setSaid(url) }
  }
  const save = async () => {
    setSaid('')
    try {
      if (!svg.current) return
      const blob = await picture(svg.current, title, JOBS.filter((j) => works(robot, j)).map((j) => j.name[k]), t.made)
      const file = new File([blob], 'my-robot.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title }).catch(() => undefined); return }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    } catch { setSaid(t.fail) }
  }

  const ok = marks?.every((m) => m.ok) ?? false
  const nextJob = JOBS.find((j) => !done.includes(j.id))
  const pick = <K extends keyof Robot>(key: K, label: string, options: readonly Robot[K][]) => (
    <div role="group" aria-label={label} className="mb-4">
      <p className="m-0 mb-1 text-sm text-slate-300">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => <button key={o} type="button" aria-pressed={robot[key] === o} onClick={() => change({ [key]: o } as Partial<Robot>)} className={`r2-pick ${robot[key] === o ? 'r2-pick--on' : ''}`}>{NAMES[o][k]}</button>)}
      </div>
    </div>
  )

  return (
    <div className="r2-card" translate="no">
      <p className="m-0 mb-4 font-semibold">{t.goal}</p>
      <div role="group" aria-label={t.job} className="flex flex-wrap gap-2">
        {JOBS.map((j) => (
          <button key={j.id} type="button" aria-pressed={j.id === job.id} onClick={() => choose(j)} className={`r2-pick inline-flex items-center gap-2 text-left ${j.id === job.id ? 'r2-pick--on' : ''}`}>
            <Icon name={done.includes(j.id) ? 'check' : j.icon} size={22} /> {j.name[k]}
          </button>
        ))}
      </div>
      <div className="mt-5 grid items-start gap-6 md:grid-cols-2">
        <div className="sticky top-[72px] z-[5] -mx-2 rounded-xl bg-[var(--surface-1)] pb-2 md:top-24">
          <div className="mx-auto w-44 md:w-full"><div key={marks ? (ok ? 'yes' : 'no') : 'idle'} className={marks ? (ok ? 'r2-built--yes' : 'r2-built--no') : ''}><RobotDrawing ref={svg} robot={robot} label={`${t.label}: ${[robot.move, robot.sense, robot.tool, robot.battery].map((x) => NAMES[x][k]).join(', ')}`} /></div></div>
          <p className="m-0 mt-2 text-center text-lg font-semibold">{title}</p>
        </div>
        <div>
          {pick('move', t.move, MOVES)}
          {pick('sense', t.sense, SENSES)}
          {pick('tool', t.tool, TOOLS)}
          {pick('battery', t.battery, BATTERIES)}
          {pick('colour', t.colour, COLOURS)}
          <button type="button" className="r2-btn r2-btn--primary" onClick={go}>{t.go}</button>
          <div role="status" className="mt-4">
            {marks && (
              <>
                <p className={`m-0 text-lg font-semibold ${ok ? 'text-emerald-400' : 'text-amber-300'}`}>{ok ? t.yes : t.no(marks.filter((m) => !m.ok).length)}</p>
                <ul className="m-0 mt-3 list-none space-y-2 p-0">
                  {marks.map((m, i) => <li key={`${m.part}-${i}`} className="flex gap-3"><Icon name={m.ok ? 'check' : 'cross'} size={24} /><span><strong className="text-slate-100">{i === 3 ? `${t.battery}: ` : ''}{NAMES[m.part][k]}.</strong> {m.say[k]}</span></li>)}
                </ul>
                {ok && <p className="mb-0 mt-3">{job.why[k]}</p>}
                <p className="mb-0 mt-3 text-slate-400">{done.length === JOBS.length ? t.all : t.count(done.length)}</p>
              </>
            )}
          </div>
          {ok && nextJob && <button type="button" className="r2-btn r2-btn--ghost mt-3" onClick={() => choose(nextJob)}>{t.next}</button>}
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-end gap-3 border-t border-white/10 pt-5">
        <label className="block text-sm text-slate-300"><span className="mb-1 block">{t.name}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={18} placeholder={t.hint} autoComplete="off" className="h-11 w-56 rounded-xl border border-white/15 bg-white/5 px-4 text-base text-white" />
        </label>
        <button type="button" className="r2-btn r2-btn--ghost" onClick={save}>{t.share}</button>
        <button type="button" className="r2-btn r2-btn--ghost" onClick={copyLink}>{t.link}</button>
      </div>
      <p role="status" className="m-0 mt-2 min-h-[1.5rem] break-all text-slate-300">{said}</p>
      <p className="r2-meta m-0 mt-2">{t.note}</p>
    </div>
  )
}
