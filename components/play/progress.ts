'use client'

import { useEffect, useState } from 'react'

const KEY = 'r2bot_path_done'
const EVENT = 'r2bot-path-done'
const read = (): string[] => { try { const v: unknown = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [] } catch { return [] } }

/** Steps of the five-step path finished on this device. No account needed. */
export function usePathDone(): string[] {
  const [done, setDone] = useState<string[]>([])
  useEffect(() => { const sync = () => setDone(read()); sync(); window.addEventListener(EVENT, sync); return () => window.removeEventListener(EVENT, sync) }, [])
  return done
}
export function markPathDone(slug: string) {
  const now = read()
  if (now.includes(slug)) return
  try { localStorage.setItem(KEY, JSON.stringify([...now, slug])) } catch { /* private mode: no tick, nothing lost */ }
  window.dispatchEvent(new Event(EVENT))
}
