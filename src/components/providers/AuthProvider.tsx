'use client'

import { useAuth } from '@/hooks/useAuth'

/**
 * AuthProvider — initializes Supabase auth state for the whole app.
 * Replaces: PHP session_start() + isLoggedIn() bootstrap at top of each page.
 *
 * Drop this once inside the root layout.tsx as a wrapper around {children}.
 * It calls useAuth() which subscribes to onAuthStateChange and populates
 * the Zustand authStore — making the user available app-wide.
 */
export default function AuthProvider({ children }: { children: React.ReactNode }) {
  // Initialize auth — this is the only place useAuth() should be called with side effects
  useAuth()
  return <>{children}</>
}
