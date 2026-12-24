'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import AnimatedHeading from './AnimatedHeading'

interface SectionShellProps {
  id: string
  title: string
  caption?: string
  children: ReactNode
}

/** Same frame for every section, open on the one sky, so the page flows without seams. */
export default function SectionShell({ id, title, caption, children }: SectionShellProps) {
  const ref = useRef<HTMLElement>(null)
  const [onStage, setOnStage] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver((entries) => setOnStage(entries[entries.length - 1].isIntersecting), {
      rootMargin: '-50% 0px -50% 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section id={id} ref={ref} className={`section stage ${onStage ? 'on-stage' : ''}`}>
      <div className="container-page">
        <header className="mb-10 md:mb-14">
          <AnimatedHeading text={title} className="t-big" />
          {caption && <p className="mt-4 max-w-prose text-muted lg:text-lg">{caption}</p>}
        </header>
        {children}
      </div>
    </section>
  )
}
