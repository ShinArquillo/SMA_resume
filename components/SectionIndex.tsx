'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { FiBriefcase, FiFileText, FiGrid, FiHome, FiMail, FiTool, FiUser } from 'react-icons/fi'
import { useActiveSection } from '@/lib/useActiveSection'
import { useBar } from '@/lib/useBar'
import { useMarker } from '@/lib/useMarker'

const sections = [
  { id: 'home', label: 'Intro', icon: FiHome },
  { id: 'experience', label: 'Experience', icon: FiBriefcase },
  { id: 'projects', label: 'Projects', icon: FiGrid },
  { id: 'skills', label: 'Skills', icon: FiTool },
  { id: 'about', label: 'About', icon: FiUser },
  { id: 'contact', label: 'Contact', icon: FiMail },
]

const ids = sections.map((s) => s.id)

/** How long the names stay out while the pointer rests, and after a choice (ms). */
const REST = 1600
const CHOSEN = 450

/**
 * The sections, one tap away. Phones and tablets: icons at the bottom edge with the chat
 * avatar at their end, from the second screen on (useBar.ts). Small laptops have the same
 * links in the menu bar. Large screens: numbers in a rail at the side, whose
 * names slide out under the pointer or with the keyboard and tuck themselves away.
 */
export default function SectionIndex() {
  const active = useActiveSection(ids)
  const [barRef, mark] = useMarker(active)
  const [open, setOpen] = useState(false)
  const bar = useBar()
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
      ref={barRef}
      aria-label="Sections"
      className="rail"
      data-open={open}
      data-bar={bar}
      onPointerMove={(e) => e.pointerType !== 'touch' && peek()}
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
      <ul
        className="glass header-glass rail-list"
        style={
          { '--at': ids.indexOf(active), '--left': `${mark.left}px`, '--size': `${mark.width}px` } as CSSProperties
        }
      >
        <li aria-hidden className="marker rail-marker" />
        {sections.map(({ id, label, icon: Icon }, i) => (
          <li key={id} className="rail-cell">
            <a
              href={`#${id}`}
              aria-current={active === id ? 'location' : undefined}
              className="nav-item rail-item"
            >
              <Icon aria-hidden className="rail-icon" />
              <span className="rail-label">{label}</span>
              <span aria-hidden className="rail-number">
                0{i}
              </span>
            </a>
          </li>
        ))}
        {/* Wide screens have this in the menu bar */}
        <li className="rail-cell xl:hidden">
          <Link href="/resume" className="nav-item rail-item">
            <FiFileText aria-hidden className="rail-icon" />
            <span className="rail-label">Resume</span>
          </Link>
        </li>
      </ul>
    </nav>
  )
}
