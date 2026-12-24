'use client'

import { useEffect, useRef, useState } from 'react'
import Education from './Education'
import ReadAlong from './ReadAlong'
import SectionShell from './SectionShell'
import SmartImage from './SmartImage'

/** In order: looking away, turning, facing you. */
const photos = [
  '/images/22ccee28-34a1-45a6-828a-0a4fdd00255b.jpg',
  '/images/37121718-8e92-44c1-876b-cc52e0d7cfff.jpg',
  '/images/725ec9cb-976f-43cc-9284-982c3b5a25c6.jpg',
]

/** One screen: a portrait that turns to face the reader as it scrolls up, beside
    a column of text of the same height. */
export default function Background() {
  const [turn, setTurn] = useState(0)
  const portraitRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = portraitRef.current
    if (!el) return
    const update = () => {
      const { top, height } = el.getBoundingClientRect()
      // Where the middle of the portrait is on the screen: 1 at the bottom, 0 at the top
      const at = (top + height / 2) / window.innerHeight
      setTurn(at > 0.82 ? 0 : at > 0.64 ? 1 : 2)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <SectionShell id="about" title="About">
      {/* Phones: one column. Tablets: photo beside the words, facts below. Desktop: photo
          beside all of it. */}
      <div className="grid gap-8 min-[540px]:grid-cols-[5fr_7fr] min-[540px]:grid-rows-[auto_1fr] lg:grid-rows-none lg:gap-16">
        <div ref={portraitRef} className="portrait min-[540px]:row-span-2 lg:row-span-1">
          {photos.map((src, i) => (
            <div key={src} className={`portrait-frame ${i <= turn ? 'is-active' : ''}`}>
              <SmartImage
                src={src}
                alt={i ? '' : 'Sheena Mae Arquillo in a wide straw hat and black coat'}
                fill
                className="object-cover"
                sizes="(max-width: 539px) 100vw, (max-width: 1100px) 42vw, max(460px, 24vw)"
              />
            </div>
          ))}
        </div>

        <div className="contents lg:flex lg:flex-col lg:justify-between lg:gap-8">
          <ReadAlong
            text="I deliver complete web projects, from planning and design to launch."
            className="font-display text-[2rem] font-bold leading-[1.15] tracking-tight min-[540px]:text-[1.75rem] md:text-4xl lg:text-5xl lg:leading-[1.12]"
          />
          <p className="text-lg text-muted max-lg:text-balance lg:text-xl lg:leading-relaxed">
            I design interfaces, develop the systems behind them, and prepare the reports that measure
            their results. My background in customer service taught me to begin every project with its users.
          </p>
          <dl className="grid gap-x-10 gap-y-6 min-[540px]:col-span-2 min-[540px]:grid-cols-2 lg:gap-y-7">
            <Education />
            <div>
              <dt className="t-small">Based in</dt>
              <dd className="mt-1 font-semibold">Batangas, Philippines</dd>
            </div>
            <div>
              <dt className="t-small">Looking for</dt>
              <dd className="mt-1 font-semibold">
                <span className="whitespace-nowrap">Full-stack</span> or data analyst roles, onsite, hybrid, or remote
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </SectionShell>
  )
}
