'use client'

import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { SiteViewCounter } from '@/components/SiteViewCounter'

const isKids = (path: string) => path === '/kids' || path.startsWith('/kids/')

/**
 * All visitor measurement, switched off in the kids area. Children must not be
 * tracked, so on /kids neither Google Analytics nor our own counter loads, and
 * if Analytics was already loaded on an earlier page it is told to stop.
 */
export function Analytics({ id }: { id?: string }) {
  const kids = isKids(usePathname() ?? '/')
  useEffect(() => {
    if (id) (window as unknown as Record<string, boolean>)[`ga-disable-${id}`] = kids
  }, [id, kids])
  if (kids) return null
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
