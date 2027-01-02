'use client';

import { COPILOT_ENABLED } from '@/lib/features';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MiniLogo } from './MorphingLogo';
import { useCopilot } from './CopilotProvider';
import { StreakBadge } from './StreakBadge';
import { LanguageSwitcher } from './LanguageSwitcher';
import { SiteSearch } from './search/SiteSearch';
import { useAuth } from './auth/AuthProvider';

// Five links, no dropdowns (Ravi, 1 Jan 2027). Everything else is one step away
// from Learn or Explore, or in the footer. `also` lights up the right item on
// pages that live under another address.
const LINKS = [
  { label: 'Learn', href: '/courses', also: ['/learn', '/shorts', '/academy', '/build', '/diagnostic', '/hi/learn', '/hi/shorts'] },
  { label: 'Simulators', href: '/visualizer', also: ['/hi/visualizer'] },
  { label: 'Explore', href: '/explore', also: ['/atlas', '/robots', '/daily-life', '/blog', '/glossary', '/ai-robotics', '/lens', '/compare', '/history', '/hi/ai-robotics', '/hi/atlas'] },
  { label: 'News', href: '/news', also: ['/india', '/careers'] },
  { label: 'Kids', href: '/kids', also: [] },
];

function isActive(link: (typeof LINKS)[number], pathname: string): boolean {
  return [link.href, ...link.also].some((h) => pathname === h || pathname.startsWith(h + '/'));
}

export function Nav() {
  const { user: authUser, isLoading: authLoading } = useAuth();
  const pathname = usePathname() ?? '/';
  const [scrolled, setScrolled] = useState(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [emailInitial, setEmailInitial] = useState<string>('?');
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openDrawer } = useCopilot();
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Signed-in state comes from AuthProvider (which only loads the Supabase
  // client when a session cookie exists) instead of a second client here.
  useEffect(() => {
    if (authLoading) return;
    setSignedIn(!!authUser);
    if (authUser?.email) setEmailInitial(authUser.email[0].toUpperCase());
  }, [authUser, authLoading]);

  // Close dropdowns on outside click + Escape.
  useEffect(() => {
    if (!mobileOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!navRef.current) return;
      if (!navRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  // Close menus when navigating.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll while mobile menu open.
  useEffect(() => {
    if (mobileOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [mobileOpen]);

  return (
    <nav ref={navRef} className={`r2nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-wrap">
        <a href="/" className="nav-logo" aria-label="R2BOT — ROBOT, decoded">
          <MiniLogo size={36} />
          <span className="wordmark">R<span className="two">2</span>BOT</span>
        </a>

        <div className="nav-groups">
          {LINKS.map((l) => (
            <div key={l.href} className={`nav-group ${isActive(l, pathname) ? 'active' : ''}`}>
              <a href={l.href} className="nav-group-trigger" aria-current={isActive(l, pathname) ? 'page' : undefined}>
                {l.label}
              </a>
            </div>
          ))}
        </div>

        <div className="nav-right">
          <StreakBadge />

          <div className="nav-lang-desktop"><LanguageSwitcher /></div>

          <AuthMenu />

          {/* Search finds a page that exists; Ask R2 answers a question. Two
              different jobs, so two affordances: "/" opens search, ⌘K the
              Co-pilot. Until now the site had 923 indexable URLs and no way
              to search them. */}
          <SiteSearch />

          {COPILOT_ENABLED && (
            <button type="button" className="nav-ask" onClick={openDrawer} aria-label="Ask R2 Co-pilot">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 2 L13.5 8.5 L20 10 L13.5 11.5 L12 18 L10.5 11.5 L4 10 L10.5 8.5 Z" />
                <circle cx="19" cy="5" r="1.4" fill="currentColor" />
              </svg>
              <span>Ask R2</span>
              <kbd className="nav-ask__key">⌘K</kbd>
            </button>
          )}

          <button
            type="button"
            className="nav-hamburger"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span className={`hb-bars ${mobileOpen ? 'x' : ''}`} aria-hidden>
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      {/*
        `inert` is what actually takes the closed menu out of the tab order.
        `aria-hidden` alone was a lie the browser did not enforce: the panel is
        hidden with opacity + pointer-events, so every link inside stayed
        focusable and a keyboard user tabbed through invisible navigation on all
        23 audited pages (Lighthouse `aria-hidden-focus`, weight 7). The CSS
        adds `visibility: hidden` for the same reason, delayed so the fade-out
        still plays.
      */}
      <div
        className={`nav-mobile ${mobileOpen ? 'open' : ''}`}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
      >
        <div className="nav-mobile-inner">
          <div className="nav-mob-section open">
            <div className="nav-mob-body">
              {LINKS.map((l) => (
                <a key={l.href} href={l.href} className="nav-mob-item">
                  <strong>{l.label}</strong>
                </a>
              ))}
            </div>
          </div>

          <div className="nav-mob-lang"><LanguageSwitcher /></div>
          <div className="nav-mob-foot">
            {signedIn === true ? (
              <a href="/dashboard" className="btn btn-primary">Dashboard</a>
            ) : signedIn === false ? (
              <>
                <a href="/login" className="btn btn-ghost">Login</a>
                <a href="/signup" className="btn btn-primary">Get started</a>
              </>
            ) : null}
            {COPILOT_ENABLED && (
              <button type="button" className="nav-ask wide" onClick={() => { setMobileOpen(false); openDrawer(); }}>
                Ask R2
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

// ─── AuthMenu — signed-in avatar dropdown + signed-out "Sign In" button ────
function AuthMenu() {
  const { user, profile, signOut, openAuthModal } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  if (!user) {
    return (
      <>
        <button
          type="button"
          onClick={openAuthModal}
          className="nav-login"
          style={{ cursor: 'pointer' }}
        >
          Sign in
        </button>
        <a
          href="/signup"
          className="nav-cta"
        >
          Start free
        </a>
      </>
    );
  }

  const name = profile?.display_name || user.email?.split('@')[0] || 'You';
  const initial = name.slice(0, 1).toUpperCase();

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open profile menu"
        style={{
          width: 36, height: 36, borderRadius: '50%',
          background: 'linear-gradient(135deg, #f97316, #FC6818)',
          color: 'var(--void)', border: 'none',
          fontWeight: 900, fontSize: 14, cursor: 'pointer',
          display: 'grid', placeItems: 'center',
        }}
      >
        {initial}
      </button>
      {open && (
        <div
          style={{
            position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 50,
            minWidth: 220,
            background: 'var(--surface-1)', border: '1px solid var(--border)',
            borderRadius: 12, padding: 6,
            boxShadow: '0 16px 40px rgba(18, 23, 30, 0.1)',
          }}
        >
          <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)' }}>
            <p style={{ color: '#12171E', fontSize: 14, fontWeight: 700, margin: 0 }}>{name}</p>
            {user.email && <p style={{ color: '#5F6B78', fontSize: 11, margin: 0 }}>{user.email}</p>}
          </div>
          <a href="/profile" className="auth-menu-item" onClick={() => setOpen(false)}>👤 My Profile</a>
          <a href="/profile/settings" className="auth-menu-item" onClick={() => setOpen(false)}>⚙️ Settings</a>
          <button
            type="button"
            className="auth-menu-item"
            onClick={async () => { setOpen(false); await signOut(); }}
            style={{ width: '100%', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer' }}
          >
            🚪 Sign out
          </button>
          <style jsx>{`
            .auth-menu-item {
              display: block; padding: 9px 12px;
              color: #12171E; font-size: 13px; font-weight: 600;
              text-decoration: none; border-radius: 8px;
            }
            .auth-menu-item:hover { background: var(--border-2); color: #12171E; }
          `}</style>
        </div>
      )}
    </div>
  );
}
