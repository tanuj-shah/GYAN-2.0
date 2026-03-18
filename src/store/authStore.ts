'use client'

import { create } from 'zustand'
import type { AuthUser, FlashMessage } from '@/types'

/**
 * Global auth state store using Zustand.
 * Replaces: $_SESSION management in PHP project.
 * Role-based access: 'user' | 'admin'
 *
 * Access patterns (both are valid):
 *   - useAuth()      → Initialization hook. Mount ONCE via <AuthProvider> in layout.tsx.
 *                       Subscribes to Supabase auth events and populates this store.
 *   - useAuthStore() → Direct store read. Use in any component that needs auth state
 *                       or setFlash(). Safe because AuthProvider always mounts first.
 *
 * Do NOT call useAuth() in regular components — it re-subscribes to Supabase events.
 * Use useAuthStore() for reads (user, flash, logout, setFlash, etc.).
 */

interface AuthState {
  user: AuthUser | null
  isLoading: boolean
  flash: FlashMessage | null

  // Actions
  setUser: (user: AuthUser | null) => void
  setLoading: (loading: boolean) => void
  setFlash: (flash: FlashMessage | null) => void
  clearFlash: () => void
  logout: () => void

  // Computed
  isLoggedIn: () => boolean
  isAdmin: () => boolean
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  flash: null,

  setUser: (user) => set({ user, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
  setFlash: (flash) => set({ flash }),
  clearFlash: () => set({ flash: null }),
  logout: () => set({ user: null, flash: null }),

  isLoggedIn: () => get().user !== null,
  isAdmin: () => get().user?.role === 'admin',
}))
