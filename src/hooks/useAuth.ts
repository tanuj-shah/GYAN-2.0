'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'
import type { AuthUser } from '@/types'

/**
 * useAuth — Initializes and returns the current auth state.
 * Replaces: PHP isLoggedIn() / getUserId() / session checks at top of each page.
 *
 * Usage in any Client Component:
 *   const { user, isLoading, isLoggedIn, isAdmin } = useAuth()
 *
 * Mount this once at the top level via <AuthProvider> in layout.tsx.
 * In other components, just read from useAuthStore() directly (no re-subscription).
 */
export function useAuth() {
  const { user, isLoading, setUser, setLoading, logout } = useAuthStore()

  useEffect(() => {
    const supabase = createClient()

    async function fetchAndSetUser(userId: string, email: string) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, role, status, photo_url')
        .eq('user_id', userId)
        .single()

      // If profile doesn't exist (deleted or missing), treat as unauthenticated
      // to prevent creating a fake AuthUser with default role/status.
      if (!profile) {
        setUser(null)
        return
      }

      const appUser: AuthUser = {
        id: userId,
        email,
        full_name: profile.full_name ?? '',
        role: profile.role ?? 'user',
        status: profile.status ?? 'pending',
        photo_url: profile.photo_url ?? null,
      }
      setUser(appUser)
    }

    // Listen for login / logout / token refresh events.
    // Supabase auth.onAuthStateChange immediately fires an INITIAL_SESSION event
    // on subscription, so this replaces the need for a separate getUser() call.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session?.user) {
          fetchAndSetUser(session.user.id, session.user.email ?? '').catch(() => {
            setUser(null)
          })
        } else {
          // No session found (or logged out)
          setUser(null)
          if (event === 'SIGNED_OUT') {
            logout()
          }
        }
      }
    )

    return () => subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    user,
    isLoading,
    isLoggedIn: () => user !== null,
    isAdmin: () => user?.role === 'admin',
  }
}
