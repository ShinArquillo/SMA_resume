'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import { glideTime } from '@/lib/glide'

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      touchMultiplier: 1.35,
    })

    // Leftover scrolling (trackpad momentum, one more wheel notch) would cancel
    // the glide of a clicked link, so it is swallowed until it dies out.
    // This component mounts first, so its listener runs before the story's.
    let guarded = false
    let glideEnd = 0
    let wheelAt = 0
    let wheelSize = 0
    const onWheel = (e: WheelEvent) => {
      const now = performance.now()
      const size = Math.abs(e.deltaY)
      // Momentum only shrinks, so a shrinking scroll is old even when it stutters
      const gap = now - wheelAt
      const fresh = gap > 450 || size > wheelSize * 1.4 + 4 || (gap > 150 && size >= wheelSize)
      wheelAt = now
      wheelSize = size
      if (!guarded || e.ctrlKey) return
      if ((e.target as Element).closest?.('[data-lenis-prevent], dialog')) return
      if (now > glideEnd && fresh) {
        guarded = false
        return
      }
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    window.addEventListener('wheel', onWheel, { passive: false, capture: true })

    let raf = 0
    const loop = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const onClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest('a[href^="#"]') as HTMLAnchorElement | null
      if (!target) return
      const id = target.getAttribute('href')
      if (!id || id === '#') return
      const el = document.querySelector(id)
      if (!el) return
      e.preventDefault()
      guarded = true
      const ms = glideTime(el)
      glideEnd = performance.now() + ms + 50
      lenis.scrollTo(el as HTMLElement, {
        duration: ms / 1000,
        // Sets off and lands gently, however far it is
        easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      })
    }
    document.addEventListener('click', onClick)
    const onScrollTo = (e: Event) =>
      lenis.scrollTo((e as CustomEvent<number>).detail, {
        duration: 1.3,
        easing: (t) => (1 - Math.cos(Math.PI * t)) / 2,
      })
    window.addEventListener('site:scroll-to', onScrollTo)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('wheel', onWheel, { capture: true })
      document.removeEventListener('click', onClick)
      window.removeEventListener('site:scroll-to', onScrollTo)
      lenis.destroy()
    }
  }, [])

  return null
}
