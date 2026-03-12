'use client'

import { create } from 'zustand'
import type { AuthUser, FlashMessage } from '@/types'

/**
 * Global auth state store using Zustand.
 * Replaces: $_SESSION management in PHP project.
 * Role-based access: 'user' | 'admin'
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
