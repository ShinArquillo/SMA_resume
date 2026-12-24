'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FiArrowLeft, FiFileText } from 'react-icons/fi'
import { useMarker } from '@/lib/useMarker'
import { versions } from '@/lib/resume'

const path = (slug: string) => (slug ? `/resume/${slug}` : '/resume')

/** Back, one tab per resume version, and that version's PDF. Hidden in print. */
export default function ResumeToolbar() {
  const pathname = usePathname()
  const current = versions.find((v) => path(v.slug) === pathname) ?? versions[0]
  const [tabsRef, mark] = useMarker(current.slug)

  return (
    <header className="resume-bar no-print">
      <a href="/" className="btn btn-secondary">
        <FiArrowLeft aria-hidden />
        Portfolio
      </a>

      <nav ref={tabsRef} aria-label="Resume versions" className="resume-tabs">
        <span
          aria-hidden
          className="marker left-0 top-1 h-10"
          style={{ width: mark.width, transform: `translateX(${mark.left}px)` }}
        />
        {versions.map((v) => (
          <Link
            key={v.slug}
            href={path(v.slug)}
            scroll={false}
            aria-current={v === current ? 'page' : undefined}
            className="nav-item"
          >
            {v.tab}
          </Link>
        ))}
      </nav>

      <a href={`/${current.file}.pdf`} target="_blank" rel="noopener" className="btn btn-primary">
        <FiFileText aria-hidden />
        View PDF
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </header>
  )
}
