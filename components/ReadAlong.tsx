'use client'

import { useEffect, useRef } from 'react'

/** A big sentence whose words come into full ink one by one as it is scrolled up the screen. */
export default function ReadAlong({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const words = Array.from(el.children) as HTMLElement[]
    let raf = 0
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      // From the lower part of the screen to just above its middle
      const read = (0.88 - el.getBoundingClientRect().top / vh) / 0.46
      words.forEach((word, i) => {
        const on = Math.min(1, Math.max(0, read * (words.length + 3) - i))
        // Never fainter than large text may be
        word.style.opacity = String(0.55 + 0.45 * on)
      })
    }
    const queue = () => {
      raf ||= requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])

  return (
    <p ref={ref} className={className}>
      {text.split(' ').map((word, i) => (
        <span key={i}>{word} </span>
      ))}
    </p>
  )
}
