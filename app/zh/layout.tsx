import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { SiteChrome } from '@/components/SiteChrome'
import { DocumentLang } from '@/components/DocumentLang'

/**
 * Language wrapper plus the site header and footer.
 *
 * The translated pages had neither: a Chinese or Hindi reader landing on a
 * lesson had no way to reach anything else, which made the localised sections
 * feel like orphaned leaflets rather than part of the site.
 */
// Kept for readers, kept out of search (30 Dec 2026).
export const metadata: Metadata = { robots: { index: false, follow: true } }

export default function ZHLayout({ children }: { children: ReactNode }) {
  return (
    <div lang="zh-CN" style={{ fontFamily: '"PingFang SC","Microsoft YaHei","Noto Sans SC",system-ui,sans-serif' }}>
      <DocumentLang lang="zh-CN" />
      <SiteChrome>{children}</SiteChrome>
    </div>
  )
}
