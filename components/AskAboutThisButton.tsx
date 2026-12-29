'use client';
import { COPILOT_ENABLED } from '@/lib/features';
import { useCopilot } from './CopilotProvider';

export function AskAboutThisButton({ topic }: { topic: string }) {
  const { openWith } = useCopilot();
  if (!COPILOT_ENABLED) return null;
  return (
    <button
      onClick={() => openWith(`Tell me more about ${topic}`)}
      className="btn btn-primary"
      style={{ padding: '12px 22px' }}
    >
      Ask R2 about {topic} →
    </button>
  );
}
