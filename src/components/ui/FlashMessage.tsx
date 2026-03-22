'use client'

/**
 * FlashMessage — auto-dismissing toast notifications
 * Replaces: PHP getFlashMessage() toasts in header.php
 * Reads from Zustand authStore flash state.
 */

import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'

export default function FlashMessage() {
  const { flash, clearFlash } = useAuthStore()

  // Auto-dismiss after 5 seconds
  useEffect(() => {
    if (!flash) return
    const timer = setTimeout(clearFlash, 5000)
    return () => clearTimeout(timer)
  }, [flash, clearFlash])

  if (!flash) return null

  const colorMap = {
    success: { border: '#22c55e', icon: 'text-green-500' },
    error:   { border: '#ef4444', icon: 'text-red-500' },
    warning: { border: '#f59e0b', icon: 'text-amber-500' },
    info:    { border: '#3b82f6', icon: 'text-blue-500' },
  }
  const { border, icon } = colorMap[flash.type] ?? colorMap.info

  return (
    <div className="flash-enter fixed top-24 left-4 right-4 md:left-auto z-50 max-w-sm w-auto md:w-full bg-white rounded-lg shadow-xl border-l-4 overflow-hidden"
      style={{ borderLeftColor: border }}
    >
      <div className="p-4 flex items-start">
        <div className="flex-shrink-0">
          {flash.type === 'success' && (
            <svg className={`h-5 w-5 ${icon}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          {flash.type === 'error' && (
            <svg className={`h-5 w-5 ${icon}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          {flash.type === 'warning' && (
            <svg className={`h-5 w-5 ${icon}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          )}
          {flash.type === 'info' && (
            <svg className={`h-5 w-5 ${icon}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>
        <div className="ml-3 w-0 flex-1 pt-0.5">
          <p className="text-sm font-medium text-gray-900">{flash.message}</p>
        </div>
        <div className="ml-4 flex-shrink-0">
          <button onClick={clearFlash} className="inline-flex text-gray-400 hover:text-gray-500 focus:outline-none">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
      {/* Progress bar */}
      <div className="h-1 w-full overflow-hidden bg-gray-100">
        <div
          className="h-full"
          style={{
            backgroundColor: border,
            animation: 'shrink 5s linear forwards',
          }}
        />
      </div>
    </div>
  )
}
