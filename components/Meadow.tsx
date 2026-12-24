'use client'

import { useEffect, useRef, type MutableRefObject } from 'react'
import { useTheme } from '@/contexts/ThemeContext'

/**
 * The land behind the Experience story. It is bare at the title (progress 0)
 * and in full bloom at the last chapter (progress 5). The sun climbs a little
 * with every chapter, while the straw hat from the hero photo drifts across and
 * lands on the avatar beside the email button.
 */

const DAY = {
  /** Far to near, each from its ridge down into the haze. */
  hills: [
    ['#f1e9c4', '#fbf6e2'],
    ['#e4e2b0', '#f3efcd'],
    ['#d0d694', '#e2e2ae'],
  ],
  /** Far to near: tips, then roots. */
  grass: [
    ['#d9da98', '#c2ca80'],
    ['#ccd284', '#aebc69'],
    ['#bfca72', '#97ab54'],
    ['#b3c364', '#87a049'],
  ],
  soil: '#cbc97f',
  bark: '#8d7452',
  leaf: ['#849b4c', '#a3b661', '#c6d081'],
  petal: ['#fffef8', '#ffd84f'],
  shade: ['#e6e1c8', '#eeb92c'],
  heart: ['#e5a219', '#ffd154'],
  sun: 'radial-gradient(closest-side, #ffeda6 0, #ffe58a 15%, #ffe07a 20%, rgba(255, 222, 118, 0.4) 23%, rgba(255, 224, 130, 0.17) 45%, rgba(255, 232, 160, 0) 100%)',
}
const NIGHT: typeof DAY = {
  hills: [
    ['#1a2a43', '#16233a'],
    ['#1d3049', '#192943'],
    ['#21384f', '#1d3049'],
  ],
  grass: [
    ['#2b465a', '#233b50'],
    ['#2f4f5c', '#254154'],
    ['#375c5e', '#284854'],
    ['#416a63', '#2b4f56'],
  ],
  soil: '#23404f',
  bark: '#4d4a4c',
  leaf: ['#2b4c4d', '#3a6359', '#527c69'],
  petal: ['#dfe8f5', '#ffd76a'],
  shade: ['#a9b8cd', '#cf9f2e'],
  heart: ['#b98517', '#ffc814'],
  sun: 'radial-gradient(closest-side, #fffdf2 0, #fdf3d2 14%, #f6e7b6 20%, rgba(255, 236, 180, 0.2) 22.5%, rgba(255, 236, 180, 0.07) 45%, rgba(255, 236, 180, 0) 100%)',
}

interface Blade { x: number; h: number; drop: number; lean: number; phase: number; w: number }
interface Flower { x: number; h: number; r: number; at: number; phase: number; kind: number; tilt: number }
interface Leaf { on: number; x: number; y: number; r: number; a: number; tone: number }
interface Branch { x: number; y: number; a: number; len: number; depth: number; from: number }

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const smooth = (n: number) => { const c = clamp(n); return c * c * (3 - 2 * c) }
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Same land on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

const DEPTH = 6

/** Rows of grass, far to near: blade height and foot (share of the stage), blade
    width, and pixels of land per blade. */
const ROWS = [
  { tall: 0.026, foot: 0.062, wide: 0.7, gap: 2.4 },
  { tall: 0.045, foot: 0.042, wide: 0.9, gap: 3 },
  { tall: 0.07, foot: 0.02, wide: 1.2, gap: 4 },
  { tall: 0.1, foot: -0.004, wide: 1.6, gap: 6.5 },
]
/** Hills, far to near: height, swell, length (share of the stage), and drift. */
const RIDGES = [
  { top: 0.21, swell: 0.035, long: 0.62, drift: 0.12, phase: 0.4 },
  { top: 0.15, swell: 0.03, long: 0.45, drift: 0.24, phase: 2.7 },
  { top: 0.1, swell: 0.018, long: 0.36, drift: 0.4, phase: 4.6 },
]

function plant(W: number, U: number) {
  const rnd = seeded(77)
  const rows = ROWS.map((row) =>
    Array.from({ length: Math.round(Math.min(W, 2000) / row.gap) }, (): Blade => ({
      x: rnd() * (W + 40) - 20,
      h: (0.45 + 0.55 * rnd()) * row.tall * U,
      // Rooted at different depths, so no row shows a straight edge
      drop: rnd() * 0.02 * U,
      lean: (rnd() - 0.5) * 0.7,
      phase: rnd() * 6,
      w: row.wide * (0.7 + 0.6 * rnd()),
    }))
  )
  // Flowers grow in loose groups, as they do in a field
  const spots = Math.max(3, Math.round(W / 260))
  const groups = Array.from({ length: spots }, (_, i) => ((i + 0.2 + 0.6 * rnd()) / spots) * W)
  const flowers = Array.from({ length: Math.round(W / 85) }, (_, i): Flower => ({
    x: groups[i % groups.length] + (rnd() - 0.5) * 0.09 * W,
    h: (0.055 + 0.05 * rnd()) * U,
    r: (0.009 + 0.005 * rnd()) * U,
    at: 0.7 + rnd() * 3.4,
    phase: rnd() * 6,
    kind: rnd() < 0.7 ? 0 : 1,
    tilt: 0.55 + rnd() * 0.35,
  }))
  // Unit-size tree, parents always before children
  const tree: Branch[] = []
  const grow = (from: number, a: number, len: number, depth: number) => {
    const me = tree.push({ x: 0, y: 0, a, len, depth, from }) - 1
    if (depth === DEPTH) return
    grow(me, a - 0.3 - rnd() * 0.25, len * (0.72 + rnd() * 0.1), depth + 1)
    grow(me, a + 0.3 + rnd() * 0.25, len * (0.72 + rnd() * 0.1), depth + 1)
  }
  grow(-1, -Math.PI / 2 - 0.05, 0.26, 0)
  // Small leaves around every twig; those facing the sun are lighter
  const leaves: Leaf[] = tree.flatMap((b, on) =>
    b.depth < 4 ? [] : Array.from({ length: 8 }, () => {
      const x = (rnd() - 0.5) * 0.13, y = (rnd() - 0.6) * 0.11
      const light = -y * 9 - x * 5 + rnd() * 0.9
      return { on, x, y, r: 0.011 + rnd() * 0.01, a: rnd() * 3, tone: light > 0.95 ? 2 : light > 0.35 ? 1 : 0 }
    })
  )
  return { rows, flowers, tree, leaves }
}

/** Where the hat is at each chapter: share of the box, tilt, size. */
const PINNED_STOPS = [
  [0.845, 0.36, -16, 1.35],
  [0.86, 0.72, 9, 1],
  [0.9, 0.2, -12, 0.8],
  [0.9, 0.2, 12, 0.8],
  [0.9, 0.2, -10, 0.8],
]
const STRIP_STOPS = [
  [0.1, 0.4, -12, 1],
  [0.16, 0.38, -10, 1],
  [0.34, 0.26, 10, 1],
  [0.5, 0.36, -8, 1],
  [0.64, 0.24, 12, 1],
]

/** The sun at the title and at each chapter: share of the box. */
const PINNED_SUN = [[0.75, 1], [0.76, 0.79], [0.8, 0.62], [0.82, 0.5], [0.82, 0.36], [0.79, 0.25]]
/** Upright tablets: lower on the way, under the words instead of behind them. */
const UPRIGHT_SUN = [[0.75, 1], [0.76, 0.79], [0.8, 0.68], [0.82, 0.59], [0.82, 0.52], [0.79, 0.25]]
const STRIP_SUN = [[0.8, 1], [0.8, 0.72], [0.8, 0.56], [0.8, 0.46], [0.8, 0.36], [0.8, 0.28]]

const DOME = 'M68 86C64 34 84 10 119 10s55 24 51 76c-18 15-84 15-102 0Z'

export default function Meadow({ progress }: { progress: MutableRefObject<number> }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hatRef = useRef<SVGSVGElement>(null)
  const sunRef = useRef<HTMLDivElement>(null)
  const { theme } = useTheme()

  useEffect(() => {
    const box = boxRef.current
    const canvas = canvasRef.current
    const hat = hatRef.current
    const sun = sunRef.current
    const ctx = canvas?.getContext('2d')
    if (!box || !canvas || !hat || !sun || !ctx) return
    const C = theme === 'dark' ? NIGHT : DAY
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let W = 0, H = 0, U = 0, dpr = 1, room = 0
    let land = plant(1, 1)
    let stops: number[][] = PINNED_STOPS
    let path = PINNED_SUN
    sun.style.background = C.sun
    /** Finds the head the hat lands on; null where the hat just rests. */
    let aim: (() => void) | null = null
    let aimed = 0
    const mouse = { x: -999, y: -999, force: 0, moved: 0 }

    /** A daisy and a buttercup, drawn once and then stamped on every stem. */
    const heads = [0, 1].map((kind) => {
      const head = document.createElement('canvas')
      head.width = head.height = 96
      const g = head.getContext('2d')
      if (!g) return head
      g.scale(48 / 1.1, 48 / 1.1)
      g.translate(1.1, 1.1)
      const petals = (colour: string, turn: number, long: number) => {
        g.fillStyle = colour
        g.beginPath()
        for (let k = 0; k < 13; k++) {
          const a = (k * Math.PI * 2) / 13 + turn
          g.moveTo(0, 0)
          g.ellipse(Math.cos(a) * 0.6, Math.sin(a) * 0.6, long, 0.15, a, 0, 7)
        }
        g.fill()
      }
      petals(C.shade[kind], 0.24, 0.44)
      petals(C.petal[kind], 0, 0.42)
      g.fillStyle = C.heart[0]
      g.beginPath()
      g.arc(0, 0, 0.31, 0, 7)
      g.fill()
      g.fillStyle = C.heart[1]
      g.beginPath()
      g.arc(-0.05, -0.1, 0.2, 0, 7)
      g.fill()
      return head
    })

    const measure = () => {
      W = canvas.clientWidth
      H = canvas.clientHeight
      U = H / 0.55 // the whole stage where the story is pinned
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      land = plant(W, U)
      const pinned = getComputedStyle(box).position === 'absolute'
      const head = box.parentElement?.querySelector<HTMLElement>('[data-land]')
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
      const size = pinned ? Math.min(rem * 11.875, Math.max(104, W * 0.095)) : 84
      hat.style.width = `${size}px`
      path = !pinned ? STRIP_SUN : W < U ? UPRIGHT_SUN : PINNED_SUN
      // On upright screens it stays small enough to keep off the words
      sun.style.width = sun.style.height = `${0.44 * Math.min(U, W * 0.7)}px`
      room = (W - Math.min(W, rem * 75)) / 2 + rem * 2
      stops = pinned ? [...PINNED_STOPS, PINNED_STOPS[4]] : [...STRIP_STOPS, [0.36, 0.62, 6, 1]]
      aim = pinned && head ? () => {
        // Layout position, so the moving parts do not disturb it
        let x = 0, y = 0
        for (let el: HTMLElement | null = head; el && el !== box.parentElement; el = el.offsetParent as HTMLElement | null) {
          x += el.offsetLeft
          y += el.offsetTop
        }
        stops[5] = [(x + head.offsetWidth * 0.5) / W, (y + head.offsetWidth * 0.14) / box.clientHeight, -5, (head.offsetWidth * 0.98) / size]
      } : null
      aim?.()
    }

    const ground = (x: number) => H - 0.034 * U - Math.sin(x / (0.31 * U) + 1) * 0.01 * U

    /** Hills, tree, grass and flowers: the costly part. */
    const drawLand = (time: number, p = progress.current) => {
      // The land passes by as the story moves on, near rows faster than far ones
      const pan = p * 0.06 * W
      const wrap = (x: number, by: number, edge: number) => {
        const span = W + 2 * edge
        return ((((x + edge - by) % span) + span) % span) - edge
      }
      const t = still ? 0 : time / 1000
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)

      // Hills, paler with distance
      const swell = mix(0.6, 1, smooth((p + 0.6) / 3))
      RIDGES.forEach((r, i) => {
        const line = (x: number) => {
          const at = (x + pan * r.drift) / (r.long * U) + r.phase
          return H - (r.top * swell + r.swell * (0.62 * Math.sin(at) + 0.28 * Math.sin(at * 2.1 + 1) + 0.1 * Math.sin(at * 4.7))) * U
        }
        const fade = ctx.createLinearGradient(0, H - (r.top * swell + r.swell) * U, 0, H - 0.03 * U)
        fade.addColorStop(0, C.hills[i][0])
        fade.addColorStop(1, C.hills[i][1])
        ctx.fillStyle = fade
        ctx.beginPath()
        ctx.moveTo(0, H)
        for (let x = 0; x <= W + 16; x += 16) ctx.lineTo(x, line(x))
        ctx.lineTo(W + 16, H)
        ctx.fill()
      })

      // The tree: a sapling at chapter three, full size at four
      const age = smooth((p - 1.9) / 2.1)
      if (age > 0) {
        const size = Math.max(0.2 * U, Math.min(0.34 * U, room)) * mix(0.35, 1, age)
        const root = W - Math.max(0.42 * size, Math.min(room * 0.55, 0.16 * W)) + (3.5 - p) * 0.03 * W
        ctx.strokeStyle = C.bark
        ctx.lineCap = 'round'
        const tips: [number, number, number][] = []
        land.tree.forEach((b, i) => {
          const from = land.tree[b.from]
          const open = clamp(age * (DEPTH + 2) - b.depth)
          const x0 = from ? from.x : root
          const y0 = from ? from.y : ground(root) + 4
          const a = b.a + Math.sin(t * 0.9 + b.depth * 0.7) * 0.012 * b.depth
          b.x = x0 + Math.cos(a) * b.len * size * open
          b.y = y0 + Math.sin(a) * b.len * size * open
          if (!open) return
          ctx.lineWidth = Math.max(1, size * 0.045 * Math.pow(0.66, b.depth))
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
          if (b.depth >= 3) tips.push([b.x, b.y, i])
        })
        const leafy = smooth((age - 0.35) / 0.65)
        if (leafy > 0) {
          // Shaded mass first, then leaves, darkest to lightest
          ctx.fillStyle = C.leaf[0]
          ctx.beginPath()
          for (const [x, y, i] of tips) {
            if (land.tree[i].depth < 4) continue
            const r = size * (0.03 + (i % 5) * 0.004) * leafy
            ctx.moveTo(x + r, y)
            ctx.arc(x, y, r, 0, 7)
          }
          ctx.fill()
          for (let tone = 0; tone < 3; tone++) {
            ctx.fillStyle = C.leaf[tone]
            ctx.beginPath()
            for (const l of land.leaves) {
              if (l.tone !== tone) continue
              const b = land.tree[l.on]
              const x = b.x + l.x * size * leafy, y = b.y + l.y * size * leafy
              const a = l.a + Math.sin(t * 1.1 + l.on) * 0.12
              const r = l.r * size * leafy
              // Two curves from tip to tip: a leaf, and far quicker than an ellipse
              const dx = Math.cos(a) * r, dy = Math.sin(a) * r
              ctx.moveTo(x - dx, y - dy)
              ctx.quadraticCurveTo(x - dy * 1.1, y + dx * 1.1, x + dx, y + dy)
              ctx.quadraticCurveTo(x + dy * 1.1, y - dx * 1.1, x - dx, y - dy)
            }
            ctx.fill()
          }
        }
      }

      // Wind, plus the cursor pushing the grass aside
      mouse.force *= 0.96
      if (time - mouse.moved < 120) mouse.force = Math.min(1, mouse.force + 0.12)
      const rect = mouse.force > 0.01 ? canvas.getBoundingClientRect() : null
      const mx = rect ? mouse.x - rect.left : -999
      const near = rect ? clamp(1 - Math.abs(mouse.y - rect.top - (H - 0.09 * U)) / (0.2 * U)) * mouse.force : 0
      const bend = (x: number, phase: number) => {
        let b = Math.sin(t * 1.2 + x * 0.008 + phase * 0.35) * 0.13 + Math.sin(t * 0.5 + x * 0.003) * 0.1
        const d = x - mx
        if (near && Math.abs(d) < 130) b += (d < 0 ? -1 : 1) * (1 - Math.abs(d) / 130) * 0.95 * near
        return b
      }

      const tall = 0.35 + 0.65 * smooth((p + 0.3) / 4.3)
      land.rows.forEach((blades, row) => {
        const [tip, root] = C.grass[row]
        const by = pan * (0.55 + 0.15 * row)
        // Each row stands on its own strip of ground, so nothing shows between them
        const top = (x: number) => ground(x + by + row * 0.4 * U) + (0.034 - ROWS[row].foot) * U - 0.012 * U
        const base = H - (ROWS[row].foot + 0.012) * U
        const soil = ctx.createLinearGradient(0, base - 0.012 * U, 0, H)
        soil.addColorStop(0, root)
        soil.addColorStop(1, C.soil)
        ctx.fillStyle = soil
        ctx.beginPath()
        ctx.moveTo(0, H)
        for (let x = 0; x <= W + 24; x += 24) ctx.lineTo(x, top(x) + 2)
        ctx.lineTo(W + 24, H)
        ctx.fill()
        if (row === 3) drawFlowers()
        // Light on the tips, shade at the roots
        const lit = ctx.createLinearGradient(0, base - ROWS[row].tall * tall * U * 0.95, 0, base + 0.008 * U)
        lit.addColorStop(0, tip)
        lit.addColorStop(1, root)
        ctx.fillStyle = lit
        ctx.beginPath()
        for (const b of blades) {
          const bx = wrap(b.x, by, 20)
          const y = top(bx) + 4 + b.drop
          const h = b.h * tall + b.drop
          const tipX = bx + (b.lean + bend(bx, b.phase)) * h
          const mid = bx + b.lean * h * 0.2
          ctx.moveTo(bx - b.w, y)
          ctx.quadraticCurveTo(mid - b.w * 0.6, y - h * 0.6, tipX, y - h)
          ctx.quadraticCurveTo(mid + b.w * 0.8, y - h * 0.55, bx + b.w, y)
        }
        ctx.fill()
      })

      function drawFlowers() {
        for (const f of land.flowers) {
          const open = smooth((p - f.at) / 0.6)
          if (!open) continue
          const fx = wrap(f.x, pan, 60)
          const y = ground(fx + pan + 1.2 * U) + 0.03 * U
          const h = f.h * mix(0.4, 1, open) * mix(0.75, 1, tall) + 0.03 * U
          const sway = bend(fx, f.phase)
          const x = fx + sway * h * 0.7
          ctx!.strokeStyle = C.grass[3][1]
          ctx!.lineWidth = Math.max(1, 0.0014 * U)
          ctx!.beginPath()
          ctx!.moveTo(fx, y)
          ctx!.quadraticCurveTo(fx, y - h * 0.6, x, y - h)
          ctx!.stroke()
          // Seen from the side, so the head is flatter than it is wide
          const r = f.r * open * 1.1
          ctx!.save()
          ctx!.translate(x, y - h)
          ctx!.rotate(sway * 0.8 + (f.phase - 3) * 0.08)
          ctx!.scale(1, f.tilt)
          ctx!.drawImage(heads[f.kind], -r, -r, 2 * r, 2 * r)
          ctx!.restore()
        }
      }

      // Roots sink into the soil, which carries on into the next section
      const roots = ctx.createLinearGradient(0, H - 0.045 * U, 0, H - 2)
      roots.addColorStop(0, `${C.soil}00`)
      roots.addColorStop(1, C.soil)
      ctx.fillStyle = roots
      ctx.fillRect(0, H - 0.045 * U, W, 0.045 * U)

    }

    /** The sun and the hat only move, so they keep up with the fastest screens. */
    const drawSky = (time: number, p = progress.current) => {
      const t = still ? 0 : time / 1000
      // Looked up again on arrival, in case fonts or layout moved the head
      if (aim && p > 3.9 && time - aimed > 400) {
        aimed = time
        aim()
      }

      // The hat glides from stop to stop on an arc, then settles
      const i = Math.min(stops.length - 2, Math.floor(p))
      const f = p - i
      const e = smooth(f)
      const [a, b] = [stops[i], stops[i + 1]]
      // The sun climbs one step per chapter, from behind the hills to high up
      sun.style.transform = `translate3d(${mix(path[i][0], path[i + 1][0], e) * W}px, ${mix(path[i][1], path[i + 1][1], e) * box.clientHeight}px, 0) translate(-50%, -50%)`
      sun.style.opacity = String(smooth(p / 0.8))
      const arc = Math.sin(Math.PI * f)
      const loose = 1 - smooth(p - 4)
      const x = mix(a[0], b[0], e) * W
      const y = (mix(a[1], b[1], e) - arc * 0.07) * box.clientHeight + Math.sin(t * 1.3) * 7 * loose
      const tilt = mix(a[2], b[2], e) + arc * (i % 2 ? -22 : 22) + Math.sin(t * 0.9) * 3 * loose
      hat.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${tilt}deg) scale(${mix(a[3], b[3], e)})`
      hat.style.opacity = '1'
    }

    measure()
    let raf = 0
    let seen = false
    /** The hero still hides the stage (Experience.tsx sets this). */
    const covered = () => box.parentElement?.style.pointerEvents === 'none'
    // The land is repainted about 60 times a second, whatever the screen can do;
    // 30 on a computer that needs too long for one picture.
    let painted = 0
    let cost = 0
    const loop = (time: number) => {
      raf = requestAnimationFrame(loop)
      if (covered()) return
      drawSky(time)
      if (time - painted < (cost > 7 ? 30 : 14)) return
      painted = time
      const from = performance.now()
      drawLand(time)
      cost += (performance.now() - from - cost) * 0.1
    }
    // Soon after the page loads, draw the later chapters once out of sight. The
    // graphics card then has everything ready and never stalls during a fade.
    const ahead = [0, 2.6, 3.6, 5]
    const prepare = () => {
      if (!ahead.length || (seen && !covered())) return
      const p = ahead.shift()
      drawLand(0, p)
      drawSky(0, p)
      // Taking a copy makes the browser really paint a canvas nobody sees yet
      createImageBitmap(canvas).then((copy) => copy.close(), () => {})
      warm = window.setTimeout(prepare, 60)
    }
    let warm = still ? 0 : window.setTimeout(prepare, 900)
    const io = new IntersectionObserver((entries) => {
      seen = entries[entries.length - 1].isIntersecting
      cancelAnimationFrame(raf)
      if (seen && !still) raf = requestAnimationFrame(loop)
      else if (seen) {
        drawLand(0)
        drawSky(0)
      }
    })
    io.observe(box)
    const ro = new ResizeObserver(() => {
      measure()
      drawLand(performance.now())
      drawSky(performance.now())
    })
    ro.observe(box)
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.moved = performance.now()
    }
    if (!still) window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(warm)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [progress, theme])

  return (
    <div ref={boxRef} className="meadow" aria-hidden>
      <div ref={sunRef} className="meadow-sun" />
      <canvas ref={canvasRef} />
      {/* The woven sun hat from the hero photo */}
      <svg ref={hatRef} className="meadow-hat" viewBox="0 0 240 140">
        <defs>
          <linearGradient id="hat-brim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f4dcaa" />
            <stop offset="0.55" stopColor="#e4bf83" />
            <stop offset="1" stopColor="#c8995b" />
          </linearGradient>
          <linearGradient id="hat-crown" x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0" stopColor="#f9e6bd" />
            <stop offset="1" stopColor="#d6aa6b" />
          </linearGradient>
          <clipPath id="hat-dome">
            <path d={DOME} />
          </clipPath>
        </defs>
        <path
          d="M6 92C4 66 58 52 122 53s114 17 112 43-48 38-106 37S9 119 6 92Z"
          fill="url(#hat-brim)"
        />
        <g fill="none" stroke="#a87a42" strokeOpacity="0.38" strokeWidth="1.3">
          {[0.92, 0.83, 0.74, 0.65, 0.56].map((k) => (
            <ellipse key={k} cx={120 - (1 - k) * 4} cy={93 - (1 - k) * 12} rx={113 * k} ry={39 * k} />
          ))}
        </g>
        <ellipse cx="119" cy="89" rx="58" ry="17" fill="#8f6434" opacity="0.3" />
        <path d={DOME} fill="url(#hat-crown)" />
        <g clipPath="url(#hat-dome)" fill="none">
          <path d="M60 74c18 17 98 17 118 0v16c-20 16-100 16-118 0Z" fill="#ffc51f" />
          <g stroke="#a87a42" strokeOpacity="0.34" strokeWidth="1.3">
            <path d="M60 63c20 16 98 16 118 0M62 52c22 14 92 14 114 0M66 41c20 12 86 12 106 0M74 30c18 9 72 9 90 0M88 20c12 5 50 5 62 0" />
          </g>
        </g>
      </svg>
    </div>
  )
}
