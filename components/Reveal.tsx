'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Uncovers its content with a mask that opens downward, once. The outer box is
 * what gets observed: a fully masked element never counts as on screen.
 */
export default function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        // Several entries can arrive at once after a fast jump; any hit counts.
        if (!entries.some((entry) => entry.isIntersecting)) return
        setShown(true)
        io.disconnect()
      },
      { rootMargin: '0px 0px -10% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className={className}>
      <div
        className={`reveal h-full ${shown ? 'is-shown' : ''}`}
        style={{ transitionDelay: `${delay}ms` }}
      >
        {children}
      </div>
    </div>
  )
}
