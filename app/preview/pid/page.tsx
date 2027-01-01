import type { Metadata } from 'next'
import { Nav } from '@/components/Nav'
import { CopilotProvider } from '@/components/CopilotProvider'
import { PreviewPidClient } from './PreviewPidClient'

// A sample for approval: not linked from anywhere and hidden from search.
export const metadata: Metadata = { title: 'PID lesson (preview)', robots: { index: false, follow: false } }

export default function Page() {
  return (
    <CopilotProvider>
      <Nav />
      <PreviewPidClient />
    </CopilotProvider>
  )
}
