'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { useActiveSection } from '@/lib/useActiveSection'
import { useMarker } from '@/lib/useMarker'
import { useTheme } from '@/contexts/ThemeContext'
import { FiSun, FiMoon } from 'react-icons/fi'
import Link from 'next/link'

const links = [
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
]

const ids = ['home', ...links.map((l) => l.href.slice(1))]

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const section = useActiveSection(ids)
  // In the hero no menu item is current
  const active = section === 'home' ? '' : `#${section}`
  const { theme, toggleTheme } = useTheme()

  const [navRef, mark] = useMarker(active)

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  // Close the sheet on Escape and whenever the viewport grows past the breakpoint.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = () => mq.matches && setMenuOpen(false)
    document.addEventListener('keydown', onKey)
    mq.addEventListener('change', onChange)
    return () => {
      document.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onChange)
    }
  }, [menuOpen])

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 short:pt-1.5">
      <div className="glass header-glass mx-auto max-w-container rounded-[2.25rem]">
      <div className="flex h-[4.25rem] items-center justify-between gap-2 pl-5 pr-2.5 min-[360px]:gap-4 min-[360px]:pl-6 short:h-14 short:pr-1">
        <a
          href="#home"
          className="flex h-12 items-center whitespace-nowrap font-display text-lg font-bold"
          onClick={() => setMenuOpen(false)}
        >
          Sheena<span className="max-[319px]:hidden">&nbsp;Mae</span>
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

        <div className="flex items-center gap-2 min-[360px]:gap-3">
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
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="btn btn-secondary btn-icon lg:hidden"
          >
            <span aria-hidden className="burger">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Primary"
        className={`menu-morph lg:hidden ${menuOpen ? 'is-open' : ''}`}
      >
        <ul className="mx-6 short:grid short:grid-cols-2 short:gap-x-8">
          {[...links, { href: '/resume', label: 'Resume' }].map((link, i) => (
            <li
              key={link.href}
              className="border-t border-line"
              style={{ '--i': i } as CSSProperties}
            >
              <a
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex h-12 items-center font-semibold"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      </div>
    </header>
  )
}
