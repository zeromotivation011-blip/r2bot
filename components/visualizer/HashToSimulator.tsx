'use client'

import { useEffect } from 'react'

/** Old links such as /visualizer#pid pointed into one long page. Send them to that simulator. */
export function HashToSimulator({ ids, base }: { ids: string[]; base: string }) {
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (ids.includes(id)) window.location.replace(`${base}/${id}`)
  }, [ids, base])
  return null
}
