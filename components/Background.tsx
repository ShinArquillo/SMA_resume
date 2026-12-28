'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import AnimatedHeading from './AnimatedHeading'

/** In order: looking away, turning, facing you. Cut out from the studio wall, with the
    eyes at the same spot in all three. */
const photos = ['/images/about-away.webp', '/images/about-turning.webp', '/images/about-facing.webp']

/** Looking away, turning to you, and after a while turning away again: photo, time (ms). */
const TURNS = [
  [0, 2600],
  [1, 1500],
  [2, 3600],
  [1, 1500],
] as const

const facts = [
  { label: 'Education', value: 'BSIT, Major in Business Analytics', detail: 'Batangas State University, 2026' },
  { label: 'Recognition', value: 'Dean’s List Scholar', detail: 'Capstone Project Lead' },
  { label: 'Based in', value: 'Batangas, Philippines' },
]

/** About: a portrait with no frame that keeps turning, slowly, while it is on screen.
    Upright screens: it fades out below into the words. Wide screens: it stands at the left
    edge and the words are beside it. */
export default function Background() {
  const [photo, setPhoto] = useState(2)
  const [live, setLive] = useState(false)
  const portraitRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = portraitRef.current
    // Facing you, and still, for people who asked for less motion
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer = 0
    const show = (i: number) => {
      const [next, ms] = TURNS[i]
      setPhoto(next)
      timer = window.setTimeout(() => show((i + 1) % TURNS.length), ms)
    }
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries[entries.length - 1].isIntersecting
        setLive(seen)
        window.clearTimeout(timer)
        if (seen) show(0)
      },
      { threshold: 0.35 }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <section id="about" className="about">
      <div className="about-side">
        <div ref={portraitRef} className={`about-portrait ${live ? 'is-live' : ''}`}>
          <div className="about-drift">
            {photos.map((src, i) => (
              <Image
                key={src}
                src={src}
                alt={i === 2 ? 'Sheena Mae Arquillo in a wide straw hat and black coat' : ''}
                fill
                sizes="(min-aspect-ratio: 1/1) min(55vw, 98vh), 107vw"
                className={`about-photo ${i === photo ? 'is-on' : ''}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="container-page">
        <div className="about-words">
          <AnimatedHeading text="About" className="t-big" />
          <p className="about-line">I deliver complete web projects, from planning and design to launch.</p>
          <p className="about-text">
            I design interfaces, develop the systems behind them, and prepare the reports that measure
            their results. My background in customer service taught me to begin every project with its users.
          </p>
          <dl className="about-facts">
            {facts.map(({ label, value, detail }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <span className="font-semibold">{value}</span>
                  {detail && <span className="block text-muted">{detail}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
