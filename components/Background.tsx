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
      <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div ref={portraitRef} className="portrait">
          {photos.map((src, i) => (
            <div key={src} className={`portrait-frame ${i <= turn ? 'is-active' : ''}`}>
              <SmartImage
                src={src}
                alt={i ? '' : 'Sheena Mae Arquillo in a wide straw hat and black coat'}
                fill
                className="object-cover"
                sizes="(max-width: 1023px) 100vw, 460px"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-8 lg:justify-between">
          <ReadAlong
            text="I deliver complete web projects, from planning and design to launch."
            className="font-display text-[2rem] font-bold leading-[1.15] tracking-tight md:text-5xl md:leading-[1.12]"
          />
          <p className="text-lg text-muted lg:text-xl lg:leading-relaxed">
            I design interfaces, develop the systems behind them, and prepare the reports that measure
            their results. My background in customer service taught me to begin every project with its users.
          </p>
          <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
            <Education />
            <div>
              <dt className="t-small">Based in</dt>
              <dd className="mt-1 font-semibold">Batangas, Philippines</dd>
            </div>
            <div>
              <dt className="t-small">Looking for</dt>
              <dd className="mt-1 font-semibold">
                Full-stack or data analyst roles, onsite, hybrid, or remote
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </SectionShell>
  )
}
