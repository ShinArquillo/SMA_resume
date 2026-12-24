'use client'

import { useEffect, useRef, useState } from 'react'
import { useActiveSection } from '@/lib/useActiveSection'

const sections = [
  { id: 'home', label: 'Intro' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

const ids = sections.map((s) => s.id)

/** How long the names stay out while the pointer rests, and after a choice (ms). */
const REST = 1600
const CHOSEN = 450

/** Numbered rail on wide screens. Names slide out under the pointer or with the
    keyboard and tuck themselves away again; one gold marker glides between numbers. */
export default function SectionIndex() {
  const active = useActiveSection(ids)
  const [open, setOpen] = useState(false)
  const timer = useRef(0)
  /** Set by a choice: stay closed until the pointer has left. */
  const chosen = useRef(false)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const closeIn = (ms: number) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(false), ms)
  }
  const peek = () => {
    if (chosen.current) return
    setOpen(true)
    closeIn(REST)
  }

  return (
    <nav
      aria-label="Section numbers"
      className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 xl:block"
      onPointerMove={peek}
      onPointerLeave={() => {
        chosen.current = false
        closeIn(150)
      }}
      onFocus={(e) => {
        if (!e.target.matches(':focus-visible')) return
        window.clearTimeout(timer.current)
        setOpen(true)
      }}
      onBlur={() => closeIn(150)}
      onClick={() => {
        chosen.current = true
        closeIn(CHOSEN)
      }}
    >
      <ul className="glass header-glass relative rounded-[1.75rem] p-1.5">
        <li
          aria-hidden
          className="marker inset-x-1.5 top-1.5 h-11"
          style={{ transform: `translateY(${ids.indexOf(active) * 2.75}rem)` }}
        />
        {sections.map(({ id, label }, i) => (
          <li key={id} className="relative">
            <a
              href={`#${id}`}
              aria-current={active === id ? 'location' : undefined}
              className="nav-item flex h-11 min-w-11 items-center justify-end text-sm"
            >
              <span
                className={`overflow-hidden whitespace-nowrap transition-all duration-500 ${
                  open ? 'max-w-28 pl-4 opacity-100' : 'max-w-0 opacity-0'
                }`}
              >
                {label}
              </span>
              <span className="w-11 text-center tabular-nums">0{i}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
