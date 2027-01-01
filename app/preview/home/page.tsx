import type { Metadata } from 'next'
import { Nav } from '@/components/Nav'
import { CopilotProvider } from '@/components/CopilotProvider'
import { PreviewHomeClient } from './PreviewHomeClient'

// A sample for approval: not linked from anywhere and hidden from search.
export const metadata: Metadata = { title: 'New front page (preview)', robots: { index: false, follow: false } }

export default function Page() {
  return (
    <CopilotProvider>
      <Nav />
      <PreviewHomeClient />
    </CopilotProvider>
  )
}
