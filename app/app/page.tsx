import type { Metadata } from 'next'
import { SiteChrome } from '@/components/SiteChrome'
import { InstallButton } from '@/components/app/InstallButton'

const url = 'https://www.r2bot.in/app'
export const metadata: Metadata = {
  title: 'Get the R2BOT App on Your Phone',
  description: 'Put R2BOT on your home screen. Lessons, robot simulators, news and the kids area open like an app, and pages you have opened work without internet.',
  alternates: { canonical: url },
  openGraph: { url, title: 'Get the R2BOT app', description: 'All of R2BOT on your home screen.', images: ['/og-default.png'] },
}

const HOW = [
  ['Android phone', ['Open r2bot.in in Chrome.', 'Tap the three dots at the top.', 'Tap Add to home screen, then Install.']],
  ['iPhone or iPad', ['Open r2bot.in in Safari.', 'Tap the Share button.', 'Tap Add to Home Screen, then Add.']],
  ['Computer', ['Open r2bot.in in Chrome or Edge.', 'Click the install icon at the right end of the address bar.']],
] as const

export default function AppPage() {
  return (
    <SiteChrome>
      <main id="main-content" className="pb-16 pt-28">
        <div className="r2-wrap r2-wrap--narrow r2-flow text-lg text-slate-300">
          <h1 className="r2-h1">R2BOT on your phone</h1>
          <p>All of R2BOT, on your home screen: lessons, simulators, real robots, news and the kids area. It is free and takes a few seconds.</p>
          <InstallButton />
          {HOW.map(([name, steps]) => [
            <h2 key={name} className="r2-h2">{name}</h2>,
            <ol key={`${name}-steps`} className="list-decimal space-y-1 pl-6">{steps.map((s) => <li key={s}>{s}</li>)}</ol>,
          ])}
          <h2 className="r2-h2">What is different in the app</h2>
          <p>The five sections sit at the bottom, under your thumb. Pages you have already opened can be read again without internet. Videos and the latest news still need a connection.</p>
          <p>The app does not use Google Analytics, and the kids area never asks for an account.</p>
        </div>
      </main>
    </SiteChrome>
  )
}
