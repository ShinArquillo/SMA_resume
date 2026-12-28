'use client'

import {
  motion,
  useScroll,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import {
  FiArrowDown,
  FiBriefcase,
  FiGithub,
  FiLinkedin,
  FiMail,
} from 'react-icons/fi'
import { useTheme } from '@/contexts/ThemeContext'
import Counter from './Counter'
import HeroFrames from './HeroFrames'
import Magnetic from './Magnetic'
import { useStill } from '@/lib/useStill'

const stats = [
  { value: 15, suffix: '', label: 'Projects built' },
  { value: 10, suffix: '', label: 'Live to try now' },
  { value: 4, suffix: '', label: 'Work roles' },
]

const iconLinks = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/sheena-mae-arquillo-05b169399',
    icon: FiLinkedin,
  },
  { label: 'GitHub', href: 'https://github.com/22-36829', icon: FiGithub },
  {
    label: 'OnlineJobs.ph',
    href: 'https://v2.onlinejobs.ph/jobseekers/info/4694400',
    icon: FiBriefcase,
  },
] as const

const ease = [0.22, 1, 0.36, 1] as const

/**
 * Tall screens (phones, upright tablets): the copy sits at the bottom, under the
 * portrait. Wide screens: it is centred beside the portrait. The side padding is the
 * same as every section below.
 */
const stageShell =
  'hero-stage absolute inset-0 flex items-end px-5 pb-8 pt-[5.5rem] side:items-center side:py-28 short:!pb-4 short:!pt-[4.5rem] md:px-8'

function Intro() {
  return (
    <div className="hero-words relative z-10 w-full max-w-[40rem]">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease }}
        className="hero-badge mb-5 inline-flex max-w-full items-center gap-2.5 rounded-full border border-line bg-paper-raised/70 px-3.5 py-1.5 backdrop-blur-sm side:mb-7"
      >
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-accent" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          Open to full-time<span className="hidden lg:inline"> · Onsite, hybrid, or remote</span>
        </span>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.05, ease }}
        className="hero-title t-hero pb-3 short:pb-1"
      >
        <span className="block whitespace-nowrap">Sheena Mae</span>
        <span className="block whitespace-nowrap">Arquillo</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.16, ease }}
        className="hero-copy t-lede mt-4 max-w-[27ch] text-ink side:mt-6 short:!mt-3"
      >
        I build websites, online stores, and business systems.
      </motion.p>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.24, ease }}
        className="hero-copy hero-more mt-3 max-w-[42ch] leading-relaxed text-muted side:mt-4 md:text-lg short:!mt-2 short:!text-[0.9375rem] short:!leading-normal"
      >
        Full-stack developer and data analyst{' '}
        {/* Phones: the next screen opens with this number */}
        <span className="max-md:hidden">with 15 projects so far, </span>for clients in the
        Philippines, the US, and Dubai.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.34, ease }}
        className="hero-actions relative z-20 mt-6 flex flex-wrap items-center gap-3 side:mt-9 short:!mt-4 short:w-max"
      >
        <Magnetic strength={8}>
          <a href="#projects" className="btn-primary group">
            See my projects
            <FiArrowDown
              className="text-sm transition-transform duration-300 group-hover:translate-y-0.5"
              aria-hidden
            />
          </a>
        </Magnetic>
        <Magnetic strength={8}>
          <a href="mailto:arquillosheenamae@gmail.com" className="btn-ghost">
            <FiMail className="text-sm" aria-hidden />
            Email me
          </a>
        </Magnetic>
      </motion.div>

      <motion.nav
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.42 }}
        aria-label="Profiles"
        className="hero-links relative z-20 mt-5 side:mt-7"
      >
        <ul className="flex items-center gap-2.5">
          {iconLinks.map(({ label, href, icon: Icon }) => (
            <li key={label}>
              <Magnetic strength={6}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="icon-btn"
                >
                  <Icon className="text-[1.1rem]" />
                </a>
              </Magnetic>
            </li>
          ))}
        </ul>
      </motion.nav>
    </div>
  )
}

const work = [
  {
    k: 'Tee Vision Printing',
    v: 'Main website, School Vision, sales HQ, staff and ads portals, and an expense logger.',
  },
  { k: 'Clients', v: 'DFB Smart Shop, FurFriends, and Doctors Dose.' },
  { k: 'School and internship', v: 'Phoebe pharmacy system, Bookside, SaveME, and more.' },
]

function Proof() {
  return (
    <div className="hero-proof relative z-10 w-full max-w-[36rem]">
      <h2 className="t-lede text-ink">What I have built so far</h2>

      <div className="mt-6 grid grid-cols-3 gap-4 md:gap-8 side:mt-8 short:!mt-4">
        {stats.map((s) => (
          <div key={s.label} className="min-w-0">
            <div className="t-display text-[2.75rem] font-bold lining-nums leading-none text-ink md:text-7xl short:!text-4xl">
              <Counter value={s.value} suffix={s.suffix} />
            </div>
            <div className="mt-2 text-sm leading-snug text-muted md:text-base short:!mt-1 short:!text-sm">{s.label}</div>
          </div>
        ))}
      </div>

      <dl className="hero-work mt-8 space-y-4 md:mt-10 md:space-y-5 short:!mt-4 short:!space-y-2">
        {work.map((row) => (
          <div key={row.k}>
            <dt className="font-bold text-ink">{row.k}</dt>
            <dd className="mt-0.5 leading-relaxed text-muted">{row.v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Sun() {
  const { theme, toggleTheme } = useTheme()
  const isLight = theme === 'light'
  // Rounded: raw trig output differs in the last float digit between Node and
  // the browser, which trips React's hydration diff on the SVG attributes.
  const rays = Array.from({ length: 10 }, (_, i) => {
    const a = (i * 36 * Math.PI) / 180
    const at = (r: number) => (50 + Math.cos(a) * r).toFixed(3)
    const bt = (r: number) => (50 + Math.sin(a) * r).toFixed(3)
    return { x1: at(28), y1: bt(28), x2: at(42), y2: bt(42) }
  })

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isLight ? 'night' : 'day'} mode`}
      title="Toggle day / night"
      className="group absolute right-[6%] top-[14%] z-30 hidden h-20 w-20 transition-transform duration-300 hover:scale-105 active:scale-95 side:block short:hidden lg:h-24 lg:w-24"
    >
      <div className="absolute inset-[-30%] rounded-full bg-[radial-gradient(circle,rgba(255,205,110,0.45),transparent_70%)] blur-xl dark:bg-[radial-gradient(circle,rgba(200,220,255,0.28),transparent_70%)]" />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 text-amber-400/80 dark:text-slate-200/80"
      >
        <svg viewBox="0 0 100 100" className="h-full w-full">
          {rays.map((r, i) => (
            <line
              key={i}
              x1={r.x1}
              y1={r.y1}
              x2={r.x2}
              y2={r.y2}
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              opacity="0.65"
            />
          ))}
        </svg>
      </motion.div>
      <div className="absolute inset-[32%] rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff7db,#ffd166_55%,#f2a52b)] dark:bg-[radial-gradient(circle_at_35%_30%,#eef3ff,#c9d6ef_55%,#93a6c9)]" />
    </button>
  )
}

function Backdrop({ progress }: { progress?: MotionValue<number> }) {
  return (
    <div className="hero-dissolve absolute inset-0 overflow-hidden bg-paper">
      <div className="absolute inset-0">
        <HeroFrames progress={progress} />
      </div>
      <div className="hero-veil" />
    </div>
  )
}

function Stage({
  opacity,
  pointerEvents,
  y,
  children,
}: {
  opacity: MotionValue<number>
  pointerEvents: MotionValue<'auto' | 'none'>
  y?: MotionValue<number>
  children: ReactNode
}) {
  return (
    <motion.div
      style={{ opacity, pointerEvents, y }}
      className={`${stageShell} will-change-[opacity,transform]`}
    >
      <div className="w-full">{children}</div>
    </motion.div>
  )
}

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useStill()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  })

  // Never quite zero: the browser then paints both texts ahead, not in mid-scroll
  const introOpacity = useTransform(scrollYProgress, [0, 0.4, 0.55], [1, 1, 0.001])
  const proofOpacity = useTransform(scrollYProgress, [0.45, 0.62], [0.001, 1])
  const introY = useTransform(scrollYProgress, [0, 0.55], [0, -40])
  const proofY = useTransform(scrollYProgress, [0.45, 1], [32, -14])
  const cueOpacity = useTransform(scrollYProgress, [0, 0.18, 0.3], [1, 1, 0])
  const railFill = useTransform(scrollYProgress, [0, 1], [0, 1])
  // Used only where Experience fades in on the same spot (see .hero-leave)
  const leave = useTransform(scrollYProgress, [0.8, 1], [0, 1])

  const introPE = useTransform(introOpacity, (v) => (v > 0.45 ? 'auto' : 'none'))
  const proofPE = useTransform(proofOpacity, (v) => (v > 0.45 ? 'auto' : 'none'))

  if (reduce) {
    return (
      <section id="home" className="relative">
        <div className="hero-still relative flex min-h-svh items-end overflow-hidden pb-8 pt-24 side:min-h-[88svh] side:items-center side:pb-28 side:pt-28 short:!pt-20">
          <Backdrop />
          <div className="relative mx-auto w-full max-w-container px-5 md:px-8">
            <Intro />
          </div>
          <Sun />
        </div>
        <div className="mx-auto max-w-container px-5 py-16 md:px-8 md:py-20">
          <Proof />
        </div>
      </section>
    )
  }

  return (
    <section id="home" ref={ref} className="relative h-[180svh]">
      <span aria-hidden className="journey-stop" />
      <motion.div
        className="hero-leave sticky top-0 h-svh overflow-hidden"
        style={{ '--leave': leave } as MotionStyle}
      >
        <Backdrop progress={scrollYProgress} />

        <div className="relative z-20 mx-auto h-full max-w-container">
          <Stage opacity={introOpacity} pointerEvents={introPE} y={introY}>
            <Intro />
          </Stage>
          <Stage opacity={proofOpacity} pointerEvents={proofPE} y={proofY}>
            <Proof />
          </Stage>
        </div>

        <Sun />

        {/* Vertical scroll rail */}
        <div className="pointer-events-none absolute bottom-10 left-6 z-20 hidden items-end gap-3 xl:flex">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted [writing-mode:vertical-rl]">
            Scroll
          </span>
          <span className="relative block h-24 w-px bg-line">
            <motion.span
              style={{ scaleY: railFill }}
              className="absolute inset-0 origin-top bg-accent"
            />
          </span>
        </div>

        <motion.div
          style={{ opacity: cueOpacity }}
          className="absolute bottom-8 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 side:flex short:hidden xl:hidden"
        >
          <span className="font-mono text-[11px] tracking-[0.18em] text-muted">SCROLL</span>
          <motion.span
            className="h-8 w-px origin-top bg-accent"
            animate={{ scaleY: [0.35, 1, 0.35], opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>
      </motion.div>
    </section>
  )
}
