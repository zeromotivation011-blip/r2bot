'use client';

import { Flat } from '@/components/icons/Icon'

import { useCallback, useEffect, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

/** PDF: client-side print-to-PDF. Zero dependencies, works in every modern browser. */
export function LessonPdfButton() {
  return (
    <button
      type="button"
      onClick={() => {
        if (typeof window !== 'undefined') window.print();
      }}
      className="r2-btn r2-btn--ghost"
      title="Print or save as PDF"
    >
      Print or save as PDF
    </button>
  );
}

/** Bookmark toggle. Uses Supabase lesson_bookmarks table if authenticated, falls back to localStorage. */
export function LessonBookmarkButton({ track, slug, title }: { track: string; slug: string; title: string }) {
  const [marked, setMarked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Try Supabase first.
      try {
        const supabase = createSupabaseBrowserClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data } = await supabase
            .from('lesson_bookmarks')
            .select('user_id')
            .eq('user_id', user.id)
            .eq('track', track)
            .eq('slug', slug)
            .maybeSingle();
          if (!cancelled) setMarked(!!data);
          return;
        }
      } catch {
        // fall through
      }
      // Anonymous fallback: localStorage.
      try {
        if (typeof window === 'undefined') return;
        const raw = localStorage.getItem('r2bot_lesson_bookmarks');
        const list = raw ? (JSON.parse(raw) as string[]) : [];
        if (!cancelled) setMarked(list.includes(`${track}/${slug}`));
      } catch {
        // best-effort
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [track, slug]);

  const toggle = useCallback(async () => {
    setBusy(true);
    const newState = !marked;
    setMarked(newState);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        if (newState) {
          await supabase.from('lesson_bookmarks').insert({ user_id: user.id, track, slug });
        } else {
          await supabase.from('lesson_bookmarks').delete().eq('user_id', user.id).eq('track', track).eq('slug', slug);
        }
      } else {
        // Anonymous fallback
        const key = `${track}/${slug}`;
        const raw = localStorage.getItem('r2bot_lesson_bookmarks');
        const list = raw ? (JSON.parse(raw) as string[]) : [];
        const next = newState ? Array.from(new Set([...list, key])) : list.filter((k) => k !== key);
        localStorage.setItem('r2bot_lesson_bookmarks', JSON.stringify(next));
      }
    } catch {
      // best-effort: revert on error
      setMarked(!newState);
    } finally {
      setBusy(false);
    }
  }, [marked, track, slug]);

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={marked}
      title={marked ? `Bookmarked: ${title}` : `Bookmark this lesson`}
      className={`r2-btn r2-btn--ghost ${marked ? '!border-[var(--mist)]' : ''}`}
    >
      <Flat t={marked ? '🔖 Saved' : '🔖 Save for later'} />
    </button>
  );
}
