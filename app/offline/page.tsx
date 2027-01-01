import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'No internet', robots: { index: false, follow: false }, alternates: { canonical: 'https://www.r2bot.in/offline' } }

// Plain links on purpose: this page must work with nothing else loaded.
export default function Offline() {
  return (
    <main id="main-content" className="r2-wrap r2-wrap--narrow r2-flow py-24 text-lg text-slate-300">
      <h1 className="r2-h1">No internet right now</h1>
      <p>This page is not saved on your phone yet. Pages you have opened before still work.</p>
      <p lang="hi">अभी इंटरनेट नहीं है। जो पन्ने आप पहले खोल चुके हैं, वे अब भी खुलेंगे।</p>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <p><a href="/" className="r2-btn r2-btn--primary">Go to the home page</a></p>
    </main>
  )
}
