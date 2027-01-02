'use client'

import { FOR_YOU_KEYS, KEYS } from '@/lib/for-you'
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { loadSupabaseBrowser, hasSupabaseSessionCookie, AUTH_CHANGED_EVENT } from '@/lib/supabase/lazy'
import type { User } from '@supabase/supabase-js'

export interface Profile {
  id: string
  display_name?: string | null
  avatar_url?: string | null
  bio?: string | null
  grade?: string | null
  city?: string | null
  atlas_mastered_count?: number | null
  kids_stars?: number | null
  schools_missions_completed?: number | null
  streak_days?: number | null
  is_public?: boolean | null
  preferred_language?: string | null
  learning_goal?: string | null
}

interface AuthContextValue {
  user: User | null
  profile: Profile | null
  isLoading: boolean
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
  openAuthModal: () => void
  isAuthModalOpen: boolean
  closeAuthModal: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

// localStorage keys we sync to the cloud after sign-in.
const SYNC_KEYS: readonly string[] = [
  ...FOR_YOU_KEYS,
  'r2bot_atlas_mastered',
  'r2bot_pulse_saved',
  'r2bot_pulse_watchlist',
]
// Kids' stars are not on this list on purpose: /privacy promises they stay on the device.

function readLocal<T = unknown>(key: string): T | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    if (raw.startsWith('[') || raw.startsWith('{')) return JSON.parse(raw) as T
    return raw as unknown as T
  } catch { return null }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)

  const fetchProfile = useCallback(async (userId: string): Promise<Profile | null> => {
    const supabase = await loadSupabaseBrowser()
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
    if (error) return null
    return data as Profile | null
  }, [])

  const syncLocalToCloud = useCallback(async (userId: string) => {
    try {
      const supabase = await loadSupabaseBrowser()
      // What the account already knows comes down first and is joined with this
      // device, so signing in on a second phone never wipes the first one.
      const { data: cloud } = await supabase.from('user_progress_sync').select('progress_key, progress_data').eq('user_id', userId).in('progress_key', FOR_YOU_KEYS)
      for (const r of (cloud ?? []) as { progress_key: string; progress_data: unknown }[]) {
        const here = readLocal(r.progress_key)
        if (r.progress_key === KEYS.likes && here !== null) continue // the newest choice wins
        if (Array.isArray(r.progress_data)) window.localStorage.setItem(r.progress_key, JSON.stringify([...new Set([...(Array.isArray(here) ? here : []), ...r.progress_data])].slice(0, 300)))
        else if (here === null && typeof r.progress_data === 'string') window.localStorage.setItem(r.progress_key, r.progress_data)
      }
      window.dispatchEvent(new Event('r2bot-synced'))
      const rows: { user_id: string; progress_key: string; progress_data: unknown }[] = []
      for (const key of SYNC_KEYS) {
        const v = readLocal(key)
        if (v === null || v === undefined) continue
        rows.push({ user_id: userId, progress_key: key, progress_data: v as object })
      }
      if (rows.length === 0) return
      await supabase.from('user_progress_sync').upsert(rows, { onConflict: 'user_id,progress_key' })

      // Update profile counters from the synced data
      const mastered = readLocal<string[]>('r2bot_atlas_mastered') ?? []
      const updates: Partial<Profile> = {
        atlas_mastered_count: Array.isArray(mastered) ? mastered.length : 0,
      }
      await supabase
        .from('profiles')
        .update({ ...updates, last_active_at: new Date().toISOString() })
        .eq('id', userId)
    } catch {
      // Swallow — local sync is best-effort
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!user) return
    const p = await fetchProfile(user.id)
    setProfile(p)
  }, [user, fetchProfile])

  // Auth state listener. The Supabase client is only downloaded when this
  // browser has a session cookie, or after an in-page sign-in announces
  // itself (AUTH_CHANGED_EVENT). Signed-out visitors — nearly everyone —
  // never pay for it. Magic-link and OAuth sign-ins land on /auth/callback,
  // which sets the cookie before the next page renders.
  useEffect(() => {
    let mounted = true
    let unsubscribe: (() => void) | null = null
    let booted = false

    const boot = async () => {
      if (booted) return
      booted = true
      const supabase = await loadSupabaseBrowser()
      if (!mounted) return
      const { data: { user: u } } = await supabase.auth.getUser()
      if (!mounted) return
      setUser(u ?? null)
      if (u) setProfile(await fetchProfile(u.id))
      setIsLoading(false)
      const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
        const nu = session?.user ?? null
        setUser(nu)
        if (nu) {
          setProfile(await fetchProfile(nu.id))
          // INITIAL_SESSION is what fires after a sign-in link or Google, and on
          // later visits. Once per browser session is enough.
          if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && !sessionStorage.getItem('r2bot_synced')) {
            sessionStorage.setItem('r2bot_synced', '1')
            void syncLocalToCloud(nu.id)
          }
        } else {
          setProfile(null)
        }
      })
      unsubscribe = () => sub.subscription.unsubscribe()
    }

    if (hasSupabaseSessionCookie()) {
      void boot()
    } else {
      setIsLoading(false)
    }
    const onChanged = () => { void boot() }
    window.addEventListener(AUTH_CHANGED_EVENT, onChanged)
    return () => { mounted = false; unsubscribe?.(); window.removeEventListener(AUTH_CHANGED_EVENT, onChanged) }
  }, [fetchProfile, syncLocalToCloud])

  const signOut = useCallback(async () => {
    const supabase = await loadSupabaseBrowser()
    await supabase.auth.signOut()
    setUser(null); setProfile(null)
  }, [])

  return (
    <AuthContext.Provider value={{
      user, profile, isLoading,
      signOut, refreshProfile,
      openAuthModal: () => setIsAuthModalOpen(true),
      closeAuthModal: () => setIsAuthModalOpen(false),
      isAuthModalOpen,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    // Default stub so components outside the provider (or during prerender) don't crash.
    return {
      user: null,
      profile: null,
      isLoading: false,
      signOut: async () => {},
      refreshProfile: async () => {},
      openAuthModal: () => {},
      closeAuthModal: () => {},
      isAuthModalOpen: false,
    }
  }
  return ctx
}
