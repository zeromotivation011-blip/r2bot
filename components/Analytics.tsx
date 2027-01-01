'use client'

import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { SiteViewCounter } from '@/components/SiteViewCounter'
import { isApp } from '@/lib/is-app'

const isKids = (path: string) => path === '/kids' || path.startsWith('/kids/')

/**
 * All visitor measurement, switched off in the kids area. Children must not be
 * tracked, so on /kids neither Google Analytics nor our own counter loads, and
 * if Analytics was already loaded on an earlier page it is told to stop.
 * The same goes for the whole installed app: children use it and we do not ask
 * ages, so the app measures nobody.
 */
export function Analytics({ id }: { id?: string }) {
  const kids = isKids(usePathname() ?? '/')
  const [app, setApp] = useState(true) // until the browser says otherwise
  useEffect(() => setApp(isApp()), [])
  useEffect(() => {
    if (id) (window as unknown as Record<string, boolean>)[`ga-disable-${id}`] = kids
  }, [id, kids])
  if (kids || app) return null
  return (
    <>
      <SiteViewCounter />
      {id && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="lazyOnload" />
          <Script id="ga4-init" strategy="lazyOnload">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${id}');`}
          </Script>
        </>
      )}
    </>
  )
}
