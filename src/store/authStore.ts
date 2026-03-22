'use client'

import { create } from 'zustand'
import type { AuthUser, FlashMessage, VisionNotification } from '@/types'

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

  // Notifications (shared across all NotificationBell instances)
  notifications: VisionNotification[]
  notificationsLoading: boolean
  notificationsError: boolean

  // Actions
  setUser: (user: AuthUser | null) => void
  setLoading: (loading: boolean) => void
  setFlash: (flash: FlashMessage | null) => void
  clearFlash: () => void
  logout: () => void
  fetchNotifications: () => Promise<void>
  markNotificationRead: (id: number) => Promise<void>

  // Computed
  isLoggedIn: () => boolean
  isAdmin: () => boolean
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  flash: null,
  notifications: [],
  notificationsLoading: false,
  notificationsError: false,

  setUser: (user) => set({ user, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
  setFlash: (flash) => set({ flash }),
  clearFlash: () => set({ flash: null }),
  logout: () => set({ user: null, flash: null, notifications: [] }),

  fetchNotifications: async () => {
    set({ notificationsLoading: true, notificationsError: false })
    try {
      const res = await fetch('/api/vision2035/notifications')
      if (res.ok) {
        const { data } = await res.json()
        set({ notifications: data ?? [] })
      } else {
        set({ notificationsError: true })
      }
    } catch {
      set({ notificationsError: true })
    } finally {
      set({ notificationsLoading: false })
    }
  },

  markNotificationRead: async (id: number) => {
    try {
      await fetch('/api/vision2035/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      set(state => ({
        notifications: state.notifications.map(n =>
          n.id === id ? { ...n, is_read: true } : n
        ),
      }))
    } catch {
      // Silent fail
    }
  },

  isLoggedIn: () => get().user !== null,
  isAdmin: () => get().user?.role === 'admin',
}))
