'use client'

/**
 * ReadingProgress — Fixed progress bar at top of page.
 * Tracks scroll position relative to article height.
 * Replaces the JS scroll progress bar in blog-view.php.
 */

import { useState, useEffect } from 'react'

export default function ReadingProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight
      setProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-[3px] bg-gray-200">
      <div
        className="h-full bg-[#DC143C] transition-none"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
