'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * One gold marker glides between the items of a menu, which differ in width.
 * Put the ref on the menu; the current item is the one with aria-current.
 */
export function useMarker(current: string) {
  const ref = useRef<HTMLElement>(null)
  const [mark, setMark] = useState({ left: 0, width: 0 })
  useEffect(() => {
    const nav = ref.current
    if (!nav) return
    const measure = () => {
      const el = nav.querySelector<HTMLElement>('[aria-current]')
      // With nothing current (the hero) it stays where it was
      if (el?.offsetWidth) setMark({ left: el.offsetLeft, width: el.offsetWidth })
    }
    measure()
    // Also when fonts arrive or the menu appears on a wider window
    const size = new ResizeObserver(measure)
    size.observe(nav)
    const item = nav.querySelector('[aria-current]')
    if (item) size.observe(item)
    return () => size.disconnect()
  }, [current])
  return [ref, mark] as const
}
