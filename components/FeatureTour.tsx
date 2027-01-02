'use client';

// First-visit guided tour. Shows once (localStorage flag), then never again.
// A centered, dismissible stepper that walks a new visitor through R2BOT's core
// surfaces so they immediately understand what the platform offers.

import { useEffect, useState } from 'react';

const FLAG = 'r2bot_tour_v1';

type Step = {
  icon: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  accent: string;
};

const STEPS: Step[] = [
  {
    icon: '📚',
    title: 'Atlas — the robotics knowledge base',
    body: 'Clear, beginner-to-advanced explanations of every robotics concept — from what a servo is to how SLAM and transformers work. Better than the top search result, and free forever to read.',
    href: '/atlas',
    cta: 'Explore the Atlas',
    accent: 'var(--amber)',
  },
  {
    icon: '🤖',
    title: 'R2 Co-pilot — your AI mentor',
    body: 'An AI tutor grounded in the Atlas that answers any robotics question, at your level, with sources. Press ⌘K anywhere on the site to ask.',
    href: '/copilot',
    cta: 'Meet R2 Co-pilot',
    accent: '#0C6E9A',
  },
  {
    icon: '🎓',
    title: 'Academy — zero to job-ready',
    body: 'Structured tracks: Spark (beginner) → Wire → Forge → Edge (research). Hands-on lessons with progress tracking. Start free with Spark.',
    href: '/academy',
    cta: 'Start learning',
    accent: '#6F44F0',
  },
  {
    icon: '🛠️',
    title: 'Build — projects & simulators',
    body: 'Guided robot builds with full parts lists and code, plus interactive simulators and a ROS2 playground — learn by actually doing, right in the browser.',
    href: '/build',
    cta: 'Start building',
    accent: '#1A7856',
  },
  {
    icon: '🌐',
    title: 'Explore — news, videos & more',
    body: 'Stay current with automated robotics news, the best explainer videos in Lens, and robots in daily life. Fresh every day.',
    href: '/news',
    cta: 'See what’s new',
    accent: '#D1112D',
  },
];

export function FeatureTour() {
  const [show, setShow] = useState(false);
  const [i, setI] = useState(0);
  // Direction of the last step change: 1 = forward, -1 = back. Drives the slide direction.
  const [dir, setDir] = useState(1);

  const go = (n: number) => {
    setDir(n >= i ? 1 : -1);
    setI(n);
  };

  useEffect(() => {
    try {
      // One popup at a time: wait until the welcome modal has been completed.
      if (!window.localStorage.getItem(FLAG) && window.localStorage.getItem('r2bot_onboarded')) {
        // Small delay so the page paints first — the tour feels like a welcome, not a wall.
        const t = setTimeout(() => setShow(true), 900);
        return () => clearTimeout(t);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const dismiss = () => {
    try {
      window.localStorage.setItem(FLAG, '1');
    } catch {
      /* ignore */
    }
    setShow(false);
  };

  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
      if (e.key === 'ArrowRight' && i < STEPS.length - 1) go(i + 1);
      if (e.key === 'ArrowLeft' && i > 0) go(i - 1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [show, i]);

  if (!show) return null;

  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to R2BOT"
      onClick={dismiss}
      className="r2tour-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        background: '#F4F6F8',
        backdropFilter: 'blur(6px)',
        animation: 'r2TourFade 260ms ease',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="r2tour-card"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 460,
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 100%)',
          border: '1px solid rgba(18, 23, 30, 0.108)',
          borderRadius: 20,
          padding: '30px 28px 24px',
          boxShadow: '0 30px 80px rgba(18, 23, 30, 0.12)',
          animation: 'r2TourPop 320ms cubic-bezier(0.16,1,0.3,1)',
        }}
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close tour"
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            width: 30,
            height: 30,
            display: 'grid',
            placeItems: 'center',
            background: 'rgba(18, 23, 30, 0.036)',
            border: '1px solid rgba(18, 23, 30, 0.09)',
            borderRadius: 8,
            color: 'var(--text-2)',
            fontSize: 16,
            cursor: 'pointer',
          }}
        >
          ×
        </button>

        {/* Keyed on `i` so React remounts it each step, replaying the slide+fade. */}
        <div
          key={i}
          className="r2tour-step"
          style={{
            animation: 'r2TourStep 400ms cubic-bezier(0.16,1,0.3,1)',
            ['--r2dx' as string]: dir === 1 ? '22px' : '-22px',
          } as React.CSSProperties}
        >
          {i === 0 && (
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.6, color: 'var(--amber)', textTransform: 'uppercase', marginBottom: 10 }}>
              Welcome to R2BOT
            </div>
          )}

          <div
            className="r2tour-icon"
            style={{
              width: 58,
              height: 58,
              display: 'grid',
              placeItems: 'center',
              fontSize: 30,
              borderRadius: 16,
              background: `${step.accent}22`,
              border: `1px solid ${step.accent}55`,
              marginBottom: 16,
              animation: 'r2TourIcon 460ms cubic-bezier(0.34,1.56,0.64,1) 60ms both',
            }}
            aria-hidden
          >
            {step.icon}
          </div>

          <h2 style={{ margin: '0 0 10px', fontSize: 21, fontWeight: 800, color: '#12171E', lineHeight: 1.25 }}>
            {step.title}
          </h2>
          <p style={{ margin: '0 0 22px', fontSize: 15, lineHeight: 1.6, color: 'var(--text-2)' }}>
            {step.body}
          </p>

          <a
            href={step.href}
            onClick={dismiss}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '9px 16px',
              background: step.accent,
              color: '#0b1220',
              fontWeight: 700,
              fontSize: 14,
              borderRadius: 999,
              textDecoration: 'none',
              marginBottom: 24,
            }}
          >
            {step.cta} <span aria-hidden>→</span>
          </a>
        </div>

        {/* Progress dots */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 18 }}>
          {STEPS.map((s, n) => (
            <button
              key={s.title}
              type="button"
              aria-label={`Go to step ${n + 1}`}
              onClick={() => setI(n)}
              style={{
                height: 6,
                flex: 1,
                borderRadius: 999,
                border: 'none',
                cursor: 'pointer',
                background: n <= i ? step.accent : 'rgba(18, 23, 30, 0.084)',
                transition: 'background 0.25s',
              }}
            />
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            type="button"
            onClick={dismiss}
            style={{ background: 'none', border: 'none', color: 'var(--text-3)', fontSize: 13.5, cursor: 'pointer', fontWeight: 500 }}
          >
            Skip tour
          </button>

          <div style={{ display: 'flex', gap: 8 }}>
            {i > 0 && (
              <button
                type="button"
                onClick={() => setI((n) => n - 1)}
                style={{
                  padding: '8px 14px',
                  background: 'rgba(18, 23, 30, 0.036)',
                  border: '1px solid rgba(18, 23, 30, 0.108)',
                  borderRadius: 999,
                  color: '#12171E',
                  fontSize: 13.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => (last ? dismiss() : setI((n) => n + 1))}
              style={{
                padding: '8px 18px',
                background: 'var(--amber)',
                border: 'none',
                borderRadius: 999,
                color: '#1a0f00',
                fontSize: 13.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {last ? 'Get started' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
