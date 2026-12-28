import { useEffect, useState } from 'react'
import { glideTime } from './glide'

/**
 * Id of the section on the middle line of the screen. Experience waits behind the hero
 * where its story is pinned, so there it only counts once it has faded in. A clicked link is active at
 * once and stays so for the whole glide, so markers never hop through the
 * sections in between.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    let raf = 0
    let timer = 0
    let gliding = false
    const update = () => {
      raf = 0
      if (gliding) return
      const middle = window.innerHeight / 2
      const passed = ids.filter((id) => {
        const el = document.getElementById(id)
        if (!el) return false
        // Below zero only where the section lies under the one before (globals.css)
        const behind = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
        return el.getBoundingClientRect().top <= (behind < 0 ? behind * 0.3 : middle)
      })
      setActive(passed.pop() ?? ids[0])
    }
    const queue = () => {
      raf ||= requestAnimationFrame(update)
    }
    const onClick = (e: MouseEvent) => {
      const id = (e.target as Element).closest?.('a[href^="#"]')?.getAttribute('href')?.slice(1)
      const el = id && ids.includes(id) && document.getElementById(id)
      if (!el) return
      setActive(id)
      gliding = true
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        gliding = false
        update()
      }, glideTime(el) + 150)
    }
    queue()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('click', onClick, true)
    // Also when the page itself changes height, such as after loading
    const size = new ResizeObserver(queue)
    size.observe(document.body)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('click', onClick, true)
      size.disconnect()
    }
  }, [ids])

  return active
}
