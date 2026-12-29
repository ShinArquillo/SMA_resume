'use client'

import { forwardRef, useEffect, useId, useImperativeHandle, useRef } from 'react'
import { carried, HAT, meeting, MOODS, REST, shapes, type Mood, type Pose } from '@/lib/avatar'

export interface AvatarHandle {
  /** Plays a mood for a moment. */
  react: (mood: Mood, options?: { greet?: boolean; hop?: boolean; lookAt?: Element | null }) => void
}

interface Props {
  className?: string
  /** The mood it keeps, until something else happens. */
  mood?: Mood
  /** The one at the end of the story: the travelling hat lands on it. */
  host?: boolean
}

/** Stiffness of each part, and how fast it comes to rest (1 stops dead, less swings on). */
const SPRINGS: Record<keyof Pose, [pull: number, calm: number]> = {
  tx: [9, 0.85], ty: [9, 0.75], tilt: [8, 0.7],
  gx: [20, 1], gy: [20, 1],
  left: [26, 1], right: [26, 1], joy: [30, 1],
  smile: [18, 0.8], mouth: [26, 0.85], blush: [8, 1],
  squash: [19, 0.26], hop: [17, 0.32],
  hand: [30, 0.8], sway: [8, 0.24], shade: [14, 1],
}
const PARTS = Object.keys(SPRINGS) as (keyof Pose)[]
const FACE = shapes(REST)
const BLINK = 190

/** A small drawn portrait: big straw hat, dark waves, black coat. It blinks, looks at the
    cursor or finger, laughs, winks and waves. */
const Avatar = forwardRef<AvatarHandle, Props>(function Avatar({ className = '', mood = 'rest', host = false }, ref) {
  const id = useId().replace(/:/g, '')
  const rootRef = useRef<SVGSVGElement>(null)
  const reactRef = useRef<AvatarHandle['react']>(() => {})
  const moodRef = useRef<{ now: Mood; change: () => void }>({ now: mood, change: () => {} })
  useImperativeHandle(ref, () => ({ react: (...how) => reactRef.current(...how) }), [])

  useEffect(() => {
    moodRef.current.now = mood
    moodRef.current.change()
  }, [mood])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const parts = Array.from(root.querySelectorAll<SVGElement>('[data-k]')).map((el) => ({
      el,
      key: el.dataset.k as string,
      attr: /^(open|shut|blush|shade)/.test(el.dataset.k as string) ? 'opacity' : /^(mouth|lid)/.test(el.dataset.k as string) ? 'd' : 'transform',
      now: '',
    }))
    const pose: Pose = { ...REST }
    const speed = Object.fromEntries(PARTS.map((k) => [k, 0])) as unknown as Pose
    const goal: Pose = { ...REST }

    /** What it is doing: a passing mood, a wave, a look at something. */
    let feeling: Mood | null = null
    let feelingEnds = 0
    let greetEnds = 0
    let blinkAt = -1000
    let look = [0, 0]
    let lookEnds = 0
    let glance = [0, 0]
    let raf = 0
    let timer = 0
    let before = 0
    let seen = false
    let landed = meeting.progress > 4.9

    /** On the stage, and not on a slide that is still hidden. */
    const here = () => seen && (!host || meeting.progress > 4.02)

    const draw = () => {
      const face = shapes(pose)
      for (const part of parts) {
        const value = face[part.key]
        if (value === part.now) continue
        part.now = value
        part.el.setAttribute(part.attr, value)
      }
      if (host) meeting.head = carried(pose)
    }

    /** Where every part wants to be now. */
    const aim = (now: number) => {
      const mood = feeling ?? moodRef.current.now
      Object.assign(goal, REST, MOODS[mood])
      const [x, y] = now < lookEnds ? look : glance
      goal.tx += x * 0.85
      goal.ty += y * 0.7
      goal.tilt += x * 3.5
      // Up in thought, the eyes stay there
      if (mood !== 'think') {
        goal.gx = x
        goal.gy = y
      }
      if (mood === 'talk') goal.mouth = 0.12 + 0.45 * Math.abs(Math.sin(now / 95)) * (0.6 + 0.4 * Math.sin(now / 260))
      goal.hand = now < greetEnds ? 13 * Math.sin((greetEnds - now) / 80) : 0
      goal.sway = pose.tilt
      if (host) goal.shade = Math.min(1, Math.max(0, (meeting.progress - 4.7) / 0.3))
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.034, (now - before) / 1000)
      before = now
      if (feeling && now > feelingEnds) feeling = null
      aim(now)
      let moving = 0
      for (const k of PARTS) {
        const [pull, calm] = SPRINGS[k]
        // In two steps, so a slow phone does not make it shake
        for (let i = 0; i < 2; i++) {
          speed[k] += ((goal[k] - pose[k]) * pull * pull - 2 * calm * pull * speed[k]) * (dt / 2)
          pose[k] += speed[k] * (dt / 2)
        }
        const size = k === 'tilt' || k === 'hop' || k === 'hand' || k === 'sway' ? 0.05 : k === 'squash' ? 0.001 : 0.004
        moving = Math.max(moving, Math.abs(goal[k] - pose[k]) / size, Math.abs(speed[k]) / (size * 8))
      }
      // A blink goes over whatever the lids are doing
      const b = (now - blinkAt) / BLINK
      const lids = [pose.left, pose.right]
      if (b < 1) {
        const open = b < 0.38 ? 1 - b / 0.38 : (b - 0.38) / 0.62
        pose.left *= open
        pose.right *= open
      }
      draw()
      ;[pose.left, pose.right] = lids
      const busy = b < 1 || feeling || now < greetEnds || now < lookEnds || moodRef.current.now === 'talk'
      if (!here() || (moving < 1 && !busy)) sleep()
    }
    const wake = () => {
      if (raf || !here() || still) return
      window.clearTimeout(timer)
      before = performance.now()
      raf = requestAnimationFrame(frame)
    }
    /** Nothing moves: no work, until the next blink or glance. */
    const sleep = () => {
      cancelAnimationFrame(raf)
      raf = 0
      window.clearTimeout(timer)
      if (!here() || still) return
      timer = window.setTimeout(() => {
        const now = performance.now()
        const chance = Math.random()
        blinkAt = now
        if (chance < 0.35) glance = [(Math.random() - 0.5) * 0.9, (Math.random() - 0.6) * 0.5]
        else if (chance < 0.75) glance = [0, 0]
        // Now and then a small wave
        if (host && Math.random() < 0.4) greetEnds = now + 1000
        wake()
      }, 1600 + Math.random() * 3000)
    }

    /** Turns to a point on the screen; far away counts nearly as much as near. */
    const lookTo = (x: number, y: number, time: number) => {
      const box = root.getBoundingClientRect()
      const dx = x - (box.left + box.width / 2)
      const dy = y - (box.top + box.height * 0.58)
      const reach = box.width * 1.3
      look = [Math.tanh(dx / reach), Math.tanh(dy / reach)]
      lookEnds = performance.now() + time
      wake()
    }

    reactRef.current = (mood, { greet, hop, lookAt } = {}) => {
      const now = performance.now()
      feeling = mood
      feelingEnds = now + (mood === 'laugh' ? 1500 : 1900)
      if (greet) greetEnds = now + 1500
      // Every answer comes with a little bounce
      speed.squash = hop ? 2.6 : 1.6
      if (hop) speed.hop = 95
      if (lookAt) {
        const { left, top, width, height } = lookAt.getBoundingClientRect()
        lookTo(left + width / 2, top + height / 2, 1900)
      }
      if (still) {
        // The face changes, nothing swings
        aim(now)
        Object.assign(pose, goal, { tilt: 0, tx: 0, ty: 0, squash: 0, hand: 0, sway: 0 })
        draw()
        window.clearTimeout(timer)
        timer = window.setTimeout(() => {
          Object.assign(pose, REST)
          draw()
        }, 1900)
      } else wake()
    }

    moodRef.current.change = () => {
      if (still) {
        Object.assign(pose, REST, MOODS[moodRef.current.now], { tilt: 0, tx: 0, ty: 0 })
        draw()
      } else wake()
    }

    // ── The hat on its last flight ──
    const watch = () => {
      const [x, y] = meeting.hat
      if (meeting.progress > 4.97) {
        if (!landed) {
          // Got it: the head gives way under the hat, springs back, and says hello
          landed = true
          lookEnds = 0
          glance = [0, 0]
          reactRef.current('happy', { greet: true })
        }
        return
      }
      if (meeting.progress < 4.6) landed = false
      // Here it comes!
      if (meeting.progress > 4.35) {
        feeling = 'wow'
        feelingEnds = performance.now() + 250
      }
      look = [Math.tanh(x / 1.1), Math.tanh(y / 1.1)]
      lookEnds = performance.now() + 250
      wake()
    }
    if (host) meeting.watch = watch

    // ── Fingers and cursors ──
    const area = root.parentElement as HTMLElement
    let last = [0, 0]
    let stroked = 0
    let strokedAt = 0
    const stroke = (x: number, y: number) => {
      const now = performance.now()
      const box = area.getBoundingClientRect()
      const over = Math.hypot(x - box.left - box.width / 2, y - box.top - box.height * 0.56) < box.width * 0.42
      if (now - strokedAt > 300) stroked = 0
      else if (over) stroked += Math.hypot(x - last[0], y - last[1]) / box.width
      last = [x, y]
      strokedAt = now
      if (!over || stroked < 1) return
      feeling = 'purr'
      feelingEnds = now + 700
      wake()
    }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !here()) return
      lookTo(e.clientX, e.clientY, 2500)
      if (host) stroke(e.clientX, e.clientY)
    }
    // Touch events, because pointer events end as soon as the page scrolls
    const onTouch = (e: TouchEvent) => {
      const at = e.touches[0]
      if (!at || !here()) return
      lookTo(at.clientX, at.clientY, 1100)
      if (e.type === 'touchstart') {
        last = [at.clientX, at.clientY]
        stroked = 0
        strokedAt = performance.now()
      } else if (area.contains(e.target as Node)) stroke(at.clientX, at.clientY)
    }

    const io = new IntersectionObserver((entries) => {
      seen = entries[entries.length - 1].isIntersecting
      if (seen) wake()
      else sleep()
    })
    io.observe(root)
    if (!still) {
      window.addEventListener('pointermove', onPointer, { passive: true })
      if (host) {
        window.addEventListener('touchstart', onTouch, { passive: true })
        window.addEventListener('touchmove', onTouch, { passive: true })
      }
    }
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
      io.disconnect()
      if (host) meeting.watch = null
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('touchstart', onTouch)
      window.removeEventListener('touchmove', onTouch)
    }
  }, [host])

  const url = (name: string) => `url(#${id}${name})`

  return (
    <svg ref={rootRef} viewBox="0 0 100 100" aria-hidden className={`avatar ${className}`}>
      <defs>
        <clipPath id={`${id}disc`}>
          <circle cx="50" cy="56" r="42" />
        </clipPath>
        <clipPath id={`${id}front`}>
          <path d="M28 55c0-14 9-22 22-22s22 8 22 22c0 13-9 22-22 22s-22-9-22-22Z" />
        </clipPath>
        <clipPath id={`${id}lips`}>
          <path data-k="mouth" d={FACE.mouth} />
        </clipPath>
      </defs>
      <circle cx="50" cy="56" r="42" fill="#ffd968" />
      <g clipPath={url('disc')}>
        {/* Hair behind */}
        <g data-k="head" transform={FACE.head}>
          <path
            data-k="waves"
            transform={FACE.waves}
            d="M50 27C28 27 21 42 21 56c0 8-6 11-5 20s9 9 9 16v10h50V92c0-7 8-7 9-16s-5-12-5-20c0-14-7-29-29-29Z"
            fill="#33231f"
          />
        </g>
        {/* Coat, neck and collar */}
        <path d="M18 104c0-14 11-20 25-21h14c14 1 25 7 25 21Z" fill="#33323e" />
        <path d="M44 74h12v9c0 4-3 6-6 8-3-2-6-4-6-8Z" fill="#eab089" />
        <path d="m43 81-9 4 10 12 6-7Zm14 0 9 4-10 12-6-7Z" fill="#4a4957" />
        <g data-k="head" transform={FACE.head}>
          {/* Face */}
          <path d="M28 55c0-14 9-22 22-22s22 8 22 22c0 13-9 22-22 22s-22-9-22-22Z" fill="#fbcfaa" />
          {/* What the brim keeps in the shade */}
          <g data-k="shade" opacity={FACE.shade} clipPath={url('front')}>
            <path d="M20 22h60v23c-12 5-46 6.5-60 3Z" fill="#c4713f" />
          </g>
          {/* Hair in front, parted to the side */}
          <path
            data-k="fringe"
            transform={FACE.fringe}
            d="M57 36c-4 9-13 15-29.5 19-3-18 6-29 22.5-29Zm-.5-.500c2 8 7.5 14 16.5 19 2-18-6-28.5-20-28.500Z"
            fill="#33231f"
          />
          <g data-k="face" transform={FACE.face}>
            <g data-k="blush" opacity={FACE.blush} fill="#ff9c8c">
              <ellipse cx="34.5" cy="65.5" rx="5" ry="3.4" />
              <ellipse cx="65.5" cy="65.5" rx="5" ry="3.4" />
            </g>
            {['L', 'R'].map((n) => (
              <g key={n}>
                <g data-k={`open${n}`} opacity={FACE[`open${n}`]}>
                  <g data-k={`eye${n}`} transform={FACE[`eye${n}`]}>
                    <ellipse rx="4" ry="5.2" fill="#33231f" />
                    <circle cx="1.5" cy="-2.1" r="1.7" fill="#fff" />
                    <circle cx="-1.4" cy="2.4" r="0.9" fill="#fff" />
                  </g>
                </g>
                <g data-k={`shut${n}`} opacity={FACE[`shut${n}`]}>
                  <path data-k={`lid${n}`} d={FACE[`lid${n}`]} fill="none" stroke="#33231f" strokeWidth="2" strokeLinecap="round" />
                </g>
              </g>
            ))}
            <path data-k="mouth" d={FACE.mouth} fill="#8f343b" stroke="#c4524f" strokeWidth="2" strokeLinejoin="round" />
            <g clipPath={url('lips')}>
              <ellipse data-k="tongue" transform={FACE.tongue} rx="3.4" ry="2.4" fill="#ff9c8c" />
            </g>
          </g>
          <circle data-k="ringL" transform={FACE.ringL} cx="27.5" cy="67" r="2.2" fill="#e0a22f" />
          <circle data-k="ringR" transform={FACE.ringR} cx="72.5" cy="67" r="2.2" fill="#e0a22f" />
        </g>
      </g>

      {host && (
        <g data-k="hand" transform={FACE.hand}>
          <path d="M76 91c5-1 9-4 11-10" fill="none" stroke="#33323e" strokeWidth="11" strokeLinecap="round" />
          <ellipse cx="82.5" cy="71" rx="2.6" ry="4.6" transform="rotate(-42 82.5 71)" fill="#fbcfaa" />
          <ellipse cx="89.5" cy="69" rx="6" ry="8" transform="rotate(12 89.5 69)" fill="#fbcfaa" />
          <path d="m89.5 62.5-.7 4M92.8 63.500l-1 3.8" stroke="#e5a47c" strokeWidth="1" strokeLinecap="round" />
        </g>
      )}

      {/* Wider than the disc on purpose. The one in the story is the hat that travels. */}
      <g data-k="hat" transform={FACE.hat} className="avatar-hat">
        <image
          href="/meadow/hat-sm.webp"
          x={HAT.x - HAT.width / 2}
          y={HAT.y - 0.55 * HAT.width}
          width={HAT.width}
          height={HAT.width}
          transform={`rotate(${HAT.tilt} ${HAT.x} ${HAT.y - 0.05 * HAT.width})`}
        />
      </g>
    </svg>
  )
})

export default Avatar
