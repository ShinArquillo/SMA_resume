'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { FiArrowDown, FiMail } from 'react-icons/fi'
import { person } from '@/lib/site'
import { glideTime } from '@/lib/glide'
import AnimatedHeading from './AnimatedHeading'
import Avatar from './Avatar'
import Meadow from './Meadow'

interface Chapter {
  /** The story, told big. */
  line: string
  /** Letters differ in side space; this lines the first one up with the text below. */
  edge?: string
  role: string
  company: string
  /** The rest of a long company name; phones leave it out. */
  more?: string
  period: string
  /** One sentence for the story, one for the proof. The full list is on /resume. */
  lede: string
  detail: string
  stats?: { value: string; label: string }[]
}

/** Oldest first: the section is read as a story. Every chapter has the same shape. */
const chapters: Chapter[] = [
  {
    line: 'I started with customers.',
    role: 'Customer Service Representative',
    company: 'Amazon / Alorica',
    period: 'Jun to Aug 2025',
    lede: 'Understanding them, and how they feel, became my strongest foundation.',
    detail:
      'Resolved high-volume customer issues within SLA and earned team commendations and performance incentives.',
  },
  {
    line: 'I also build for clients.',
    edge: '-0.005em',
    role: 'Freelance Systems Developer',
    company: 'Self-Employed',
    period: 'Jan 2025 to Present',
    lede: 'I build for clients here in the Philippines, from scope to testing and launch.',
    detail:
      'DFB Smart Shop, a live store with AI visual search, and FurFriends, a pet health app with an AI assistant.',
  },
  {
    line: 'I learned to shape the product.',
    role: 'Product & Innovation Intern',
    company: 'Tech Executive Labs',
    more: 'I.T. Solutions',
    period: 'Feb to May 2026',
    lede: 'I led information architecture and publishing workflows for the Bookside marketplace.',
    detail: 'Prototyped buyer browsing and seller analytics in Figma.',
  },
  {
    line: 'Now I ship to production.',
    role: 'Full-Stack Developer',
    company: 'Tee Vision Printing',
    period: 'Apr 2026 to Present',
    lede: 'I build internal tools and Chrome extensions, and maintain the live storefront.',
    detail:
      'Cut operating costs by consolidating hosting, and run Google Ads, conversion tracking, and technical SEO.',
    stats: [
      { value: '3', label: 'internal systems built from scratch' },
      { value: '15', label: 'staff using the employee portal' },
    ],
  },
]

/** Must match the pinned media query in globals.css. */
const PINNED =
  '(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference), ' +
  '(max-width: 1023px) and (max-aspect-ratio: 999/1000) and (min-height: 540px) and (prefers-reduced-motion: no-preference)'

/** In screen heights: fade in over the hero, rest on the title, rest at the end. */
const FADE = 0.24
const START = 0.3
const END = 0.12
/** The fade between slides: how firmly it settles, its steady pace in slides per
    second, and how quickly it gathers that pace. The pace is what makes the fade
    easy to see; the gathering is what makes it smooth. */
const PULL = 7
const PACE = 1
const GATHER = 5
/** After a step, scrolling rests this long (ms), so each slide can be read. */
const HOLD = 1150

/** What the pill at the bottom promises on the title and on each slide. */
const NEXT = [
  'Amazon / Alorica',
  'Freelance work',
  'Tech Executive Labs',
  'Tee Vision Printing',
  'Get in touch',
  'Projects',
]

type Way = [x: number, y: number]
interface Entrance {
  /** Where the big words, the left facts and the right facts come from. */
  words: Way
  left: Way
  right: Way
  zoom?: boolean
}

/** One entrance per chapter. The chapter before leaves the opposite way, so it
    reads as the camera moving on. */
const ENTRANCES: Entrance[] = [
  { words: [1, 0], left: [0, 1], right: [1, 0] },
  { words: [0, 1], left: [-1, 0], right: [1, 0] },
  { words: [-1, 0], left: [-1, 0], right: [0, 1] },
  { words: [0, -1], left: [-1, 0], right: [0, 1] },
  { words: [0, 0], left: [0, 1], right: [0, 1], zoom: true },
]

/** Invisible, but not zero: the browser then paints every slide ahead of time
    and not in the middle of its fade. */
const HIDDEN = 0.001

const clamp = (n: number) => Math.min(1, Math.max(0, n))
/** Eases in and out, so nothing starts or stops abruptly. */
const smooth = (n: number) => {
  const c = clamp(n)
  return c * c * (3 - 2 * c)
}

/** Moves at once, then settles gently: a scroll is answered right away. */
const leave = (n: number) => {
  const c = clamp(n)
  return smooth(c) + 0.6 * c * (1 - c) * (1 - c)
}

export default function Experience() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLOListElement>(null)
  /** 0 at the title, 5 at the last chapter; the meadow grows with it. */
  const progress = useRef(0)
  const cueRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLSpanElement>(null)
  /** Set by the effect: moves one slide on, or false at the end. */
  const advance = useRef<() => boolean>(() => false)

  // The section holds still and fades in where the hero faded out. Page scroll
  // then plays the story: each chapter rests, its words leave one by one, and the
  // next ones arrive from a new direction. A wheel moves it one slide at a time; a
  // finger moves it directly, and the page settles on a slide (.journey-stop).
  // Phones on their side and people who asked for less motion swipe sideways.
  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const title = titleRef.current
    const track = trackRef.current
    const scroller = track?.parentElement
    if (!section || !stage || !title || !track || !scroller) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pinned = window.matchMedia(PINNED)
    const panels = [title, ...(Array.from(track.children) as HTMLElement[])].map((el) => ({
      el,
      parts: Array.from(el.querySelectorAll<HTMLElement>('[data-part]')),
    }))
    const last = panels.length - 1

    /** One screen of the story. Not innerHeight: that changes when a phone hides its
        address bar, and the slides would move. */
    const screen = () => stage.offsetHeight

    let place = 0
    const update = () => {
      if (!pinned.matches) {
        for (const el of [stage, ...panels.flatMap((p) => [p.el, ...p.parts])]) {
          el.style.opacity = el.style.transform = el.style.pointerEvents = ''
        }
        return
      }
      const vh = screen()
      const gone = -section.getBoundingClientRect().top
      const shown = clamp(gone / (FADE * vh))
      stage.style.opacity = String(Math.max(HIDDEN, shown))
      stage.style.pointerEvents = shown === 0 ? 'none' : ''

      const p = clamp((gone - START * vh) / (section.offsetHeight - vh - (START + END) * vh))
      place = p * last
    }

    /** The pill dips out between slides and comes back naming the next stop. */
    const point = (at: number) => {
      const slide = Math.round(at)
      const rest = Math.abs(at - slide)
      if (cueRef.current) {
        cueRef.current.style.opacity = String(1 - smooth((rest - 0.18) / 0.24))
        cueRef.current.toggleAttribute('data-end', slide === last)
      }
      const next = NEXT[slide]
      if (nextRef.current && nextRef.current.textContent !== next) nextRef.current.textContent = next
    }

    /** Puts every part where it belongs at this point of the story. */
    const play = (at: number) => {
      const vh = screen()
      // Far enough to be seen on a narrow screen too
      const reach = Math.max(44, 0.045 * window.innerWidth)
      progress.current = at
      point(at)

      panels.forEach(({ el, parts }, i) => {
        const d = at - i // -1 not here yet, 0 on stage, 1 gone
        const off = Math.abs(d) >= 1
        el.style.opacity = String(off ? HIDDEN : 1)
        el.style.pointerEvents = Math.abs(d) < 0.3 ? '' : 'none'
        if (off) return
        const entering = d < 0
        const plan = ENTRANCES[entering ? i - 1 : i]
        const words = parts.filter((part) => part.dataset.part === 'words').length
        // The word in front moves first, so the ones behind never run into it
        const back = plan ? plan.words[0] + plan.words[1] < 0 : false
        parts.forEach((part, k) => {
          let turn = k
          if (back && !entering) turn = parts.length - 1 - k
          else if (back && k < words) turn = words - 1 - k
          // Facts wait until the big line has nearly landed
          const fact = entering && k >= words
          const lag = fact ? 0.16 + 0.015 * (k - words) : (0.1 * turn) / Math.max(1, parts.length - 1)
          // 0 in place, 1 fully away. One headline hands over to the next: the new
          // one starts as the old one is all but gone, so they never overlap.
          const away = entering
            ? 1 - smooth((1 + d - 0.42 - lag) / (fact ? 0.4 : 0.56))
            : leave(d / 0.56)
          const kind = part.dataset.part as 'words' | 'left' | 'right'
          let [x, y] = entering || !plan ? (plan?.[kind] ?? [0, 0]) : plan.words
          if (!entering) [x, y] = plan?.zoom ? [0, -1] : [-x, -y]
          const scale = entering && plan?.zoom && kind === 'words' ? 1 - 0.06 * away : 1
          part.style.transform = `translate3d(${x * away * reach}px, ${y * away * 0.06 * vh}px, 0) scale(${scale})`
          part.style.opacity = String(1 - away)
        })
      })
    }
    // Every slide owns one stretch of the page, the same going down and up. When
    // the scroll crosses into the next stretch, the story glides there on a
    // spring, so its pace never depends on how hard someone scrolls.
    let raf = 0
    let before = 0
    let shown = -1
    let speed = 0
    let stop = 0
    let lastY = window.scrollY
    let scrolledAt = 0
    /** A push waiting for the slide to settle: 1 down, -1 up. */
    let queued = 0
    /** This push is leaving the story, so all of it may scroll the page. */
    let leaving = false
    /** A clicked link is gliding the page until then: the story holds still. */
    let linked = 0
    let toTitle = false
    /** The last scroll came from a finger: the story follows it directly. */
    let touched = false
    let finger = [0, 0]
    /** Where this swipe began, in slides (below 0 the hero, above 5 Projects), and whether
        the finger is still down. */
    let began = 0
    let down = false
    /** The touch was a tap on a link: the page may go any distance, however long it takes. */
    let tapped = false
    /** The slide a hard flick was caught on, and until when the scene ignores the last of
        its momentum. */
    let caught = 0
    let calm = 0

    /** Shows a slide at once, without playing the ones between. */
    const snap = (i: number) => {
      stop = shown = i
      speed = 0
      play(i)
    }

    // Wheel and trackpad: one scroll, one slide. The rest of a long flick is
    // absorbed, so nobody flies past a slide. Before the first and after the
    // last slide the page scrolls freely again.
    let stepping = 0
    let hold = 0
    let wheelAt = 0
    let wheelSize = 0
    const map = () => {
      const vh = screen()
      const top = section.getBoundingClientRect().top + window.scrollY
      const end = top + section.offsetHeight - vh
      const first = top + START * vh
      return { enter: top - 0.16 * vh, first, final: end - END * vh, end }
    }
    const goTo = (i: number) => {
      const { first, final } = map()
      const now = performance.now()
      stop = i
      leaving = false
      stepping = now + 1700
      hold = now + HOLD
      const y = Math.round(first + ((final - first) * i) / last)
      window.dispatchEvent(new CustomEvent('site:scroll-to', { detail: y }))
    }
    /** Moves one slide if the story has one that way; false lets the page scroll. */
    const step = (down: boolean) => {
      const { first, final } = map()
      const y = window.scrollY
      let next = stop + (down ? 1 : -1)
      if (down && y < first - 8) next = 0
      if (!down && y > final + 8) next = last
      if (next < 0 || next > last) return false
      goTo(next)
      return true
    }
    /** Where people swipe: how far along the row is, 1 at the first slide, 5 at the last. */
    const swiped = () => 1 + (last - 1) * clamp(scroller.scrollLeft / Math.max(1, scroller.scrollWidth - scroller.clientWidth))
    advance.current = () => {
      if (pinned.matches) return step(true)
      const next = Math.round(swiped()) + 1
      if (next > last) return false
      const left = panels[next].el.offsetLeft - panels[1].el.offsetLeft
      scroller.scrollTo({ left, behavior: still.matches ? 'instant' : 'smooth' })
      return true
    }
    const inStory = () => {
      const { enter, end } = map()
      return pinned.matches && window.scrollY > enter && window.scrollY <= end
    }
    const onWheel = (e: WheelEvent) => {
      const size = Math.abs(e.deltaY)
      touched = false
      if (e.ctrlKey || size < 1 || size < Math.abs(e.deltaX)) return
      if ((e.target as Element).closest?.('[data-lenis-prevent], dialog')) return
      const now = performance.now()
      // A new push, or a wheel that keeps turning. Trackpad momentum only ever
      // shrinks, so a shrinking scroll is neither, even when it stutters.
      const gap = now - wheelAt
      const fresh =
        gap > 450 ||
        size > wheelSize * 1.4 + 4 ||
        (size >= wheelSize && (gap > 140 || (now > hold + 350 && size >= 40)))
      wheelAt = now
      wheelSize = size
      if (!inStory()) return
      // A push that comes while a slide settles is kept, not lost
      if (now < hold && now > hold - 500 && fresh && size >= 40) queued = Math.sign(e.deltaY)
      if (now >= hold && fresh) leaving = !step(e.deltaY > 0)
      if (!leaving) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    const onKey = (e: KeyboardEvent) => {
      const down = e.key === 'ArrowDown' || e.key === 'PageDown'
      if (!down && e.key !== 'ArrowUp' && e.key !== 'PageUp') return
      touched = false
      if (e.ctrlKey || e.altKey || e.metaKey || !inStory()) return
      if ((e.target as Element).closest?.('input, textarea, select, dialog, [role="menu"]')) return
      if (performance.now() < hold || step(down)) e.preventDefault()
    }
    /** The scroll position in slides, not held between the first and the last. */
    const along = () => {
      const { first, final } = map()
      return ((window.scrollY - first) / (final - first)) * last
    }
    /** A very hard flick can break through the stops: end it on the next slide. */
    const catchFlick = () => {
      if (!touched || down || tapped || stepping || !pinned.matches || performance.now() < linked) return
      const at = along()
      const from = Math.round(began)
      // Only slides stop it: leaving the first upwards or the last downwards is free
      const most = began < -0.4 ? 0 : from >= last ? Infinity : from + 1
      const least = began > last + 0.4 ? last : from <= 0 ? -Infinity : from - 1
      const goal = at > most + 0.12 ? most : at < least - 0.12 ? least : null
      if (goal === null) return
      caught = goal
      calm = performance.now() + 180
      const { first, final } = map()
      window.scrollTo({ top: Math.round(first + ((final - first) * goal) / last), behavior: 'instant' })
    }
    const onTouch = (e: TouchEvent) => {
      const { clientX, clientY } = e.changedTouches[0]
      down = e.touches.length > 0
      if (e.type === 'touchstart') {
        touched = true
        tapped = false
        finger = [clientX, clientY]
        if (pinned.matches) began = along()
        return
      }
      if (e.type === 'touchcancel') return
      // A sideways swipe turns the page too, unless it went through the grass
      if (stage.querySelector('.meadow[data-held]')) return
      const [dx, dy] = [clientX - finger[0], clientY - finger[1]]
      if (Math.abs(dx) > 48 && Math.abs(dx) > 2 * Math.abs(dy) && inStory()) step(dx < 0)
    }
    const onClick = (e: MouseEvent) => {
      queued = 0
      wheelAt = 0 // a link is taking over: do not catch it on the way
      const href = (e.target as Element).closest?.('a[href^="#"]')?.getAttribute('href')
      if (!href || !pinned.matches) return
      stepping = 0
      tapped = true
      const goal = document.querySelector(href)
      linked = performance.now() + (goal ? glideTime(goal) : 900) + 100
      toTitle = href === '#experience'
      if (!toTitle) return
      // The story opens on its title, behind a short fade if it is on screen
      const { top, bottom } = section.getBoundingClientRect()
      if (shown <= 0 || top > 0 || bottom <= 0) return snap(0)
      const now = getComputedStyle(stage).opacity
      stage.animate([{ opacity: now }, { opacity: 0, offset: 0.4 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], 520)
      window.setTimeout(() => snap(0), 230)
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.033, (now - before) / 1000)
      before = now
      if (!pinned.matches) return
      if (touched && now > linked) {
        // Under a finger: text, hat and sun move with it
        const to = now < calm ? caught : place
        stop = Math.round(to)
        stepping = speed = 0
        if (shown === to) return
        shown = shown < 0 ? to : shown + (to - shown) * (1 - Math.exp(-dt / 0.07))
        if (Math.abs(to - shown) < 0.001) shown = to
        return play(shown)
      }
      if (stepping && (Math.abs(place - stop) < 0.05 || now > stepping)) stepping = 0
      // Scrollbar, touch and keys: well past halfway, so small moves change nothing
      if (!stepping && now > linked && Math.abs(place - stop) > 0.64) stop = Math.round(place)
      if (queued && now >= hold) {
        step(queued > 0)
        queued = 0
      }
      // Dragging the scrollbar: the slide leans along with it, and settles back
      const drag = place - stop
      const lean = !stepping && now > linked && now - scrolledAt < 300 && Math.abs(drag) > 0.06 ? drag * 0.25 : 0
      const target = Math.min(last, Math.max(0, stop + lean))
      if (shown < 0) {
        shown = target
        speed = 0
      } else if (shown === target) return
      // Far behind (a dragged scrollbar) it may hurry
      const top = PACE * Math.max(1, Math.abs(target - shown) * 1.8 - 1)
      const push = (target - shown) * PULL * PULL - 2 * PULL * speed
      // Speeding up is gentle, slowing down follows the spring
      const most = GATHER * Math.max(1, top)
      speed += (push * speed < 0 ? push : Math.min(most, Math.max(-most, push))) * dt
      speed = Math.min(top, Math.max(-top, speed))
      shown += speed * dt
      if (Math.abs(target - shown) < 0.002 && Math.abs(speed) < 0.02) {
        shown = target
        speed = 0
      }
      play(Math.min(last, Math.max(0, shown)))
    }

    const onScroll = () => {
      const y = window.scrollY
      scrolledAt = performance.now()
      // A leap (a restored page, a jump link) lands at once
      if (Math.abs(y - lastY) > window.innerHeight) shown = -1
      else if (pinned.matches && !stepping && performance.now() - wheelAt < 1500) {
        // Gliding in from the hero or from Projects: catch the nearest slide
        const { enter, end } = map()
        if (lastY < enter && y >= enter) goTo(0)
        else if (lastY > end && y <= end) goTo(last)
      }
      lastY = y
      catchFlick()
      update()
      // Out of sight, wait on the slide people will meet first: the title from
      // above, the last slide from below
      if (pinned.matches) {
        const { enter, end } = map()
        const near = y < enter ? 0 : y >= end + window.innerHeight - 2 ? last : -1
        const opening = toTitle && performance.now() < linked
        if (near >= 0 && shown !== near && !opening) snap(near)
      }
    }
    const onSwipe = () => {
      if (pinned.matches) return
      const at = swiped()
      progress.current = still.matches ? last : at
      point(at)
    }
    const reset = () => {
      update()
      onSwipe()
      shown = -1
    }

    reset()
    // Only runs while the section is near the screen
    const io = new IntersectionObserver((entries) => {
      cancelAnimationFrame(raf)
      if (entries[entries.length - 1].isIntersecting) raf = requestAnimationFrame(frame)
    })
    io.observe(section)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: false, capture: true })
    window.addEventListener('keydown', onKey)
    window.addEventListener('touchstart', onTouch, { passive: true })
    window.addEventListener('touchend', onTouch, { passive: true })
    window.addEventListener('touchcancel', onTouch, { passive: true })
    window.addEventListener('click', onClick, true)
    window.addEventListener('resize', reset)
    scroller.addEventListener('scroll', onSwipe, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onWheel, { capture: true })
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('touchstart', onTouch)
      window.removeEventListener('touchend', onTouch)
      window.removeEventListener('touchcancel', onTouch)
      window.removeEventListener('click', onClick, true)
      window.removeEventListener('resize', reset)
      scroller.removeEventListener('scroll', onSwipe)
    }
  }, [])

  /** Tabbing to the last link has to bring the end of the story on screen. */
  const showEnd = () => {
    const section = sectionRef.current
    if (!section || !window.matchMedia(PINNED).matches) return
    const bottom = section.getBoundingClientRect().bottom + window.scrollY
    // Straight there: whoever tabs to the button should not wait for the story
    window.scrollTo({ top: bottom - window.innerHeight * (1 + END / 2), behavior: 'instant' })
  }

  return (
    <section id="experience" ref={sectionRef} className="journey">
      {NEXT.map((name, i) => (
        <span key={name} aria-hidden className="journey-stop" style={{ '--i': i } as CSSProperties} />
      ))}
      <div ref={stageRef} className="journey-stage">
        <Meadow progress={progress} />

        <header ref={titleRef} className="journey-title">
          <div data-part="words">
            <AnimatedHeading text="Experience" className="journey-word" />
          </div>
          <p data-part="left" className="mt-3 max-w-prose text-balance text-muted lg:max-w-none lg:text-xl">
            From answering customers to building systems for clients in the Philippines, the US, and Dubai.
          </p>
        </header>

        <div className="journey-scroller">
          <ol ref={trackRef} className="journey-track">
            {chapters.map((c) => (
              <li key={c.company} className="chapter">
                <div data-part="words">
                  <p className="chapter-meta">
                    <strong>{c.role}</strong>
                    <span>
                      {c.company}
                      {c.more && <span className="max-md:hidden"> {c.more}</span>}
                    </span>
                    <span>{c.period}</span>
                  </p>
                  <h3 className="chapter-line" style={{ marginLeft: c.edge }}>
                    {c.line}
                  </h3>
                </div>
                <div className="chapter-facts">
                  <div data-part="left">
                    <p className="chapter-lede">{c.lede}</p>
                    <p className="chapter-detail">{c.detail}</p>
                  </div>
                  {c.stats && (
                    <dl data-part="right" className="flex gap-4 md:gap-8">
                      {c.stats.map((s) => (
                        <div key={s.label} className="flex flex-row-reverse items-center justify-end gap-2 md:flex-1 md:flex-col-reverse md:items-stretch md:gap-0">
                          <dt className="t-small max-md:text-[0.8125rem] max-md:text-ink leading-snug md:mt-2 md:leading-normal">{s.label}</dt>
                          <dd className="chapter-stat">{s.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              </li>
            ))}

            <li className="chapter">
              <div data-part="words">
                <h3 className="chapter-line">Next, your team?</h3>
              </div>
              <div data-part="left">
                <p className="chapter-lede max-w-[34rem]">
                  Open to full-time <span className="whitespace-nowrap">full-stack</span> or data analyst roles,
                  onsite, hybrid, or remote.
                </p>
                {/* The hat that crossed the whole story lands on this head */}
                <a
                  href={`mailto:${person.email}`}
                  className="say-hi"
                  onFocus={(e) => e.currentTarget.matches(':focus-visible') && showEnd()}
                >
                  <span className="say-hi-me" data-land>
                    <Avatar wave className="h-full w-full" />
                  </span>
                  <span className="flex flex-col items-start gap-2.5">
                    <span aria-hidden className="say-hi-line">Hi, I&rsquo;m Sheena!</span>
                    <span className="btn btn-primary">
                      <FiMail aria-hidden className="text-lg" />
                      Email me
                    </span>
                  </span>
                </a>
              </div>
            </li>
          </ol>
        </div>

        {/* A shortcut for mouse and thumb; the keyboard has the arrow keys */}
        <button
          ref={cueRef}
          type="button"
          tabIndex={-1}
          aria-hidden
          className="journey-cue"
          onClick={() => {
            const projects = document.getElementById('projects')
            if (advance.current() || !projects) return
            const y = projects.getBoundingClientRect().top + window.scrollY
            // Nothing glides for people who asked for less motion
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return window.scrollTo(0, y)
            window.dispatchEvent(new CustomEvent('site:scroll-to', { detail: y }))
          }}
        >
          <span>
            Next: <span ref={nextRef}>{NEXT[0]}</span>
          </span>
          <span className="journey-cue-arrow">
            <FiArrowDown />
          </span>
        </button>
      </div>
    </section>
  )
}
