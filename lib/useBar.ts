import { useEffect, useState } from 'react'

/**
 * Phones and tablets show one bar at a time: the menu bar on the first screen, and as soon
 * as the page moves on from there the icons at the bottom, which then always stay.
 */
export function useBar() {
  const [bar, setBar] = useState<'top' | 'bottom'>('top')

  useEffect(() => {
    const update = () => setBar(window.scrollY < window.innerHeight * 0.2 ? 'top' : 'bottom')
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return bar
}
