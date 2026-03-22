'use client'

/**
 * Toast — standalone auto-dismissing toast notification for local state.
 * Used by auth pages to show error/success messages as a right-side popup
 * without blocking form fields.
 *
 * Unlike FlashMessage (which reads from Zustand), this component
 * accepts message/type as props and manages its own dismiss timer.
 */

import { useEffect, useCallback, useRef } from 'react'

interface ToastProps {
  message: string | null
  type: 'error' | 'success'
  onClose: () => void
  /** Duration in ms before auto-dismiss. Default: 6000 */
  duration?: number
}

export function Toast({ message, type, onClose, duration = 6000 }: ToastProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const dismiss = useCallback(() => {
    onClose()
  }, [onClose])

  // Reset timer whenever message changes
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (!message) return

    timerRef.current = setTimeout(dismiss, duration)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [message, duration, dismiss])

  if (!message) return null

  const isError = type === 'error'
  const borderColor = isError ? '#ef4444' : '#22c55e'
  const iconClass = isError ? 'text-red-500' : 'text-green-500'

  return (
    <div
      className="flash-enter fixed top-24 right-4 z-50 max-w-sm w-full bg-white rounded-lg shadow-xl border-l-4 overflow-hidden"
      style={{ borderLeftColor: borderColor }}
      role="alert"
    >
      <div className="p-4 flex items-start">
        <div className="flex-shrink-0">
          {isError ? (
            <svg className={`h-5 w-5 ${iconClass}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) : (
            <svg className={`h-5 w-5 ${iconClass}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>
        <div className="ml-3 w-0 flex-1 pt-0.5">
          <p className={`text-sm font-medium ${isError ? 'text-red-700' : 'text-green-700'}`}>
            {message}
          </p>
        </div>
        <div className="ml-4 flex-shrink-0">
          <button onClick={dismiss} className="inline-flex text-gray-400 hover:text-gray-500 focus:outline-none">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
      {/* Progress bar — matches FlashMessage pattern */}
      <div className="h-1 w-full overflow-hidden bg-gray-100">
        <div
          className="h-full"
          style={{
            backgroundColor: borderColor,
            animation: `shrink ${duration / 1000}s linear forwards`,
          }}
        />
      </div>
    </div>
  )
}
