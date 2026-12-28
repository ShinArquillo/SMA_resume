'use client'

import { useActiveSection } from '@/lib/useActiveSection'
import { useBar } from '@/lib/useBar'
import { useMarker } from '@/lib/useMarker'
import { useTheme } from '@/contexts/ThemeContext'
import { FiFileText, FiMoon, FiSun } from 'react-icons/fi'
import Link from 'next/link'

const links = [
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
]

const ids = ['home', ...links.map((l) => l.href.slice(1))]

/** Name, day and night, resume. The section links are here on wide screens. On phones and
    tablets this bar belongs to the first screen, and the icons at the bottom take over
    (SectionIndex.tsx). */
export default function Header() {
  const section = useActiveSection(ids)
  // In the hero no menu item is current
  const active = section === 'home' ? '' : `#${section}`
  const { theme, toggleTheme } = useTheme()
  const away = useBar() !== 'top'

  const [navRef, mark] = useMarker(active)

  return (
    <header className="top-bar fixed inset-x-0 top-0 z-50 px-3 pt-3 short:pt-1.5" data-away={away}>
      <div className="glass header-glass mx-auto flex h-[4.25rem] max-w-container items-center justify-between gap-2 rounded-[2.25rem] pl-5 pr-2.5 min-[360px]:gap-4 min-[360px]:pl-6 short:h-14 short:pr-1">
        <a
          href="#home"
          className="flex h-12 items-center whitespace-nowrap font-display text-lg font-bold"
        >
          Sheena<span className="max-[339px]:hidden">&nbsp;Mae</span>
        </a>

        <nav ref={navRef} className="relative hidden items-center gap-1 lg:flex" aria-label="Primary">
          <span
            aria-hidden
            className="marker left-0 top-0 h-12"
            style={{
              width: mark.width,
              transform: `translateX(${mark.left}px)`,
              opacity: active ? 1 : 0,
            }}
          />
          {links.map((link) => {
            const isActive = active === link.href
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                className="nav-item relative flex h-12 items-center px-4 text-[0.9375rem]"
              >
                {link.label}
              </a>
            )
          })}
          <Link href="/resume" className="nav-item relative flex h-12 items-center px-4 text-[0.9375rem]">
            Resume
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/resume" aria-label="Resume" title="Resume" className="bar-icon lg:hidden">
            <FiFileText aria-hidden />
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to day mode' : 'Switch to night mode'}
            className="day-night"
          >
            <span
              aria-hidden
              className="marker left-1 top-1 h-10 w-10"
              style={{ transform: `translateX(${theme === 'dark' ? 2.5 : 0}rem)` }}
            />
            <span aria-hidden className={theme === 'dark' ? '' : 'is-on'}>
              <FiSun />
            </span>
            <span aria-hidden className={theme === 'dark' ? 'is-on' : ''}>
              <FiMoon />
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
