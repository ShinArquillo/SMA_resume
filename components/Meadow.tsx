'use client'

import { useEffect, useRef, type MutableRefObject } from 'react'
import { useTheme } from '@/contexts/ThemeContext'

/**
 * The land behind the Experience story: rendered pictures of real plants, hills and
 * a straw hat (public/meadow), laid over each other and moved by wind. The meadow is
 * young at the title (progress 0) and in full bloom at the last chapter (progress 5).
 * The sun climbs with every chapter, and the hat from the hero photo tumbles across on
 * the wind and lands on the avatar beside the email button. A swipe or scroll raises a gust
 * that crosses the field from the right, and a hand in the grass brushes it aside.
 */

const DAY = {
  /** Under the grass, from the top of the field to the edge of the next section. */
  field: ['#a9ad55', '#8f983f'],
  soil: '#cbc97f',
  /** Light in the air, laid between near and far. */
  haze: '255, 244, 206',
  glow: 'rgba(255, 238, 178, 0.75)',
  shade: 'rgba(58, 62, 14, 0.3)',
  /** What moonlight leaves of the colours: far land, near land, and the tree, which stands out. */
  dye: null as null | [string, string, string],
  // White-hot in the middle and no hard edge, as a low sun looks through haze
  sun: 'radial-gradient(closest-side, #fff 0, #fffdf0 7.5%, #fff2bd 9.5%, rgba(255, 226, 130, 0.62) 13%, rgba(255, 219, 115, 0.34) 22%, rgba(255, 222, 130, 0.17) 40%, rgba(255, 229, 155, 0.06) 68%, rgba(255, 232, 160, 0) 100%)',
}
const NIGHT: typeof DAY = {
  field: ['#24414a', '#1d3743'],
  soil: '#23404f',
  haze: '40, 62, 96',
  glow: 'rgba(150, 178, 220, 0.2)',
  shade: 'rgba(6, 12, 24, 0.4)',
  dye: ['#27405f', '#46708c', '#8fb9cc'],
  sun: 'url(/meadow/moon.webp) center / 13% no-repeat, radial-gradient(closest-side, rgba(255, 244, 214, 0.34) 0, rgba(255, 244, 214, 0.3) 12.5%, rgba(226, 228, 226, 0.13) 22%, rgba(200, 212, 235, 0.05) 48%, rgba(200, 212, 235, 0) 100%)',
}

type Picture = ImageBitmap | HTMLCanvasElement
type Box = readonly [x: number, y: number, w: number, h: number]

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

/** Tufts stacked in one picture. */
const TUFTS = 5
/** In flowers.webp: four daisies, then two dandelions. */
const FLOWERS: Box[] = [
  [0, 22, 107, 395], [111, 68, 118, 349], [233, 0, 113, 417], [350, 98, 106, 319],
  [460, 197, 370, 220], [834, 119, 379, 298],
]
const DAISIES = 4

/** tree-grow.webp: one tree at 24 ages, six to a row, all at the same scale. Young ones need
    less room, so the upper rows have smaller tiles: how much of a full tile each row takes. */
const GROWN: [number, number] = [576, 473]
const ROOMS = [0.37, 0.62, 0.81, 1].map((s) => GROWN.map((n) => Math.round(n * s)))
const ROW = 6
/** Where the trunk stands in a tile, and how tall the tree is at each age. */
const ROOT = 0.525
const TALL = [
  0.102, 0.157, 0.222, 0.263, 0.299, 0.335, 0.383, 0.431, 0.485, 0.521, 0.55, 0.581,
  0.612, 0.64, 0.674, 0.707, 0.741, 0.775, 0.81, 0.844, 0.88, 0.916, 0.955, 0.992,
]

/** Rows of grass, far to near: height and foot (share of the stage), how much of its own
    width each tuft keeps before the next one starts, and how fast its blades swing
    (radians a second): long ones are slower. */
const ROWS = [
  { tall: 0.1, foot: 0.078, step: 0.38, swing: 8 },
  { tall: 0.145, foot: 0.038, step: 0.38, swing: 6.9 },
  { tall: 0.205, foot: -0.014, step: 0.42, swing: 5.8 },
]
/** Every so many pixels one blade is followed on its own; the grass in between goes along. */
const BLADES = 36
/** How far a plant leans in a full breeze, as a share of its height. */
const LEAN = 0.1
/** How far a hand can bend a plant, and where a daisy's stem ends and its head begins. */
const BEND = 0.52
const NECK = 0.72
/** The tree is moved in pieces, so its branches stir while the trunk stands. */
const ACROSS = 6
const UP = 8

/** The hat: pictures in one full turn (sheets of 6 by 6), their size, and how much of the
    picture's width it fills. */
const TURN = 72
const SHEET = 6
const POSE = 448
const FILL = 0.807
/** What the wind does with it on each flight: a full turn over, or a swing and back. */
const FLIGHTS = [TURN, -13, -TURN, 12, 7]

/** Where the hat is at each chapter: share of the box, tilt, size. */
const PINNED_STOPS = [
  [0.845, 0.39, -14, 1.35],
  [0.82, 0.62, 9, 1.1],
  [0.86, 0.205, -10, 0.92],
  [0.85, 0.2, 11, 0.92],
  [0.86, 0.205, -9, 0.92],
]
/** Upright phones and tablets: high above the title, then in the sky over the words
    (height and size follow the room there is). */
const TALL_STOPS = [
  [0.56, 0.29, -12, 1],
  [0.31, 0, -5, 1],
  [0.4, 0, 6, 1],
  [0.3, 0, -6, 1],
  [0.4, 0, 6, 1],
]
const STRIP_STOPS = [
  [0.16, 0.36, -12, 1],
  [0.2, 0.34, -10, 1],
  [0.34, 0.26, 10, 1],
  [0.5, 0.34, -8, 1],
  [0.52, 0.22, 12, 1],
]
/** Where people swipe sideways it flies up to the avatar and fades: the avatar wears its own. */
const STRIP_END = [0.24, -0.5, -5, 1.2]

/** The sun at the title and at each chapter: share of the box. */
const PINNED_SUN = [[0.7, 0.9], [0.71, 0.7], [0.74, 0.58], [0.76, 0.46], [0.76, 0.34], [0.73, 0.24]]
/** Upright phones: it rises under the words, then stands above them. It only passes behind
    them while one slide hands over to the next. */
const TALL_SUN = [[0.76, 0.9], [0.8, 0.735], [0.86, 0.215], [0.86, 0.2], [0.86, 0.185], [0.84, 0.17]]
/** Upright tablets: lower on the way, under the words instead of behind them. */
const UPRIGHT_SUN = [[0.75, 0.95], [0.76, 0.74], [0.8, 0.66], [0.82, 0.59], [0.82, 0.52], [0.79, 0.25]]
const STRIP_SUN = [[0.8, 0.9], [0.8, 0.6], [0.8, 0.5], [0.8, 0.42], [0.8, 0.34], [0.8, 0.28]]

interface Tuft { x: number; kind: number; size: number; flip: number; drop: number; phase: number }
interface Flower { x: number; kind: number; h: number; at: number; flip: number; row: number; stem: Stem }

/** A stem: how far it leans, how fast it is moving, and its tip, which comes after it. */
interface Stem { lean: number; speed: number; tip: number }
const stem = (): Stem => ({ lean: 0, speed: 0, tip: 0 })

/** One moment in the life of a stem: drawn to where the wind wants it, it swings past, comes
    back and settles. `rest` is how soon. Without `dt` it is there already. */
function sway(s: Stem, to: number, swing: number, rest: number, dt: number) {
  if (!dt) {
    s.lean = s.tip = to
    s.speed = 0
    return
  }
  s.speed += ((to - s.lean) * swing * swing - s.speed * 2 * rest * swing) * dt
  s.lean += s.speed * dt
  s.tip += (s.lean - s.tip) * Math.min(1, swing * 1.3 * dt)
}

/** Plants for a stage W wide and U high; `big` makes them larger on upright phones. */
function plant(W: number, U: number, big: number, aspect: number) {
  const rnd = seeded(77)
  const rows = ROWS.map((row) => {
    const gap = row.tall * big * U * aspect * row.step
    const count = Math.ceil((W + 4 * gap) / gap)
    return Array.from({ length: count }, (_, i): Tuft => ({
      x: (i + (rnd() - 0.5) * 0.7) * gap,
      kind: Math.floor(rnd() * TUFTS),
      size: 0.78 + 0.34 * rnd(),
      flip: rnd() < 0.5 ? -1 : 1,
      drop: rnd() * 0.012 * U,
      phase: rnd() * 6,
    }))
  })
  // Flowers grow in loose groups, as they do in a field
  const spots = Math.max(2, Math.round(W / 300))
  const groups = Array.from({ length: spots }, (_, i) => ((i + 0.25 + 0.5 * rnd()) / spots) * W)
  const flowers = Array.from({ length: Math.max(9, Math.round(W / 62)) }, (_, i): Flower => {
    const low = rnd() < 0.24
    return {
      x: groups[i % spots] + (rnd() - 0.5) * Math.min(0.62 * W, 330),
      kind: low ? DAISIES + Math.floor(rnd() * 2) : Math.floor(rnd() * DAISIES),
      h: (low ? 0.062 + 0.018 * rnd() : 0.1 + 0.055 * rnd()) * U * big,
      at: -1 + rnd() * 4.4, // a few are open from the start
      flip: rnd() < 0.5 ? -1 : 1,
      row: rnd() < 0.5 ? 1 : 2,
      stem: stem(),
    }
  })
  return { rows, flowers }
}

type Album = Map<string, Promise<ImageBitmap>>

/** Fetched and unpacked off the main thread, so nothing stutters; once per visit. */
function picture(album: Album, name: string) {
  let img = album.get(name)
  if (!img) {
    img = fetch(`/meadow/${name}.webp`).then(async (res) => {
      if (!res.ok) throw new Error(`${name}: ${res.status}`)
      return createImageBitmap(await res.blob())
    })
    album.set(name, img)
    img.catch(() => album.delete(name)) // so the next try starts afresh
  }
  return img
}

/** The same picture in moonlight. */
function dyed(img: ImageBitmap, colour: string): Picture {
  const c = document.createElement('canvas')
  c.width = img.width
  c.height = img.height
  const g = c.getContext('2d')
  if (!g) return img
  g.drawImage(img, 0, 0)
  g.globalCompositeOperation = 'multiply'
  g.fillStyle = colour
  g.fillRect(0, 0, c.width, c.height)
  // The eye sees hardly any colour at night
  g.globalCompositeOperation = 'source-over'
  g.fillStyle = 'rgba(38, 60, 88, 0.36)'
  g.fillRect(0, 0, c.width, c.height)
  g.globalCompositeOperation = 'destination-in'
  g.drawImage(img, 0, 0)
  return c
}

export default function Meadow({ progress }: { progress: MutableRefObject<number> }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hatRef = useRef<HTMLCanvasElement>(null)
  const sunRef = useRef<HTMLDivElement>(null)
  /** Follows the sun or moon, over the words, which would otherwise catch the tap. */
  const switchRef = useRef<HTMLButtonElement>(null)
  /** Kept while the page is open, so switching day and night does not load anything. */
  const albumRef = useRef<Album>(new Map())
  /** How far the tree has grown, 0 to 1. It follows the story at its own pace. */
  const grownRef = useRef(0)
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    const album = albumRef.current
    return () => {
      album.forEach((img) => img.then((i) => i.close(), () => {}))
      album.clear()
    }
  }, [])

  useEffect(() => {
    const album = albumRef.current
    const box = boxRef.current
    const canvas = canvasRef.current
    const hat = hatRef.current
    const sun = sunRef.current
    const button = switchRef.current
    const ctx = canvas?.getContext('2d')
    const hatCtx = hat?.getContext('2d')
    if (!box || !canvas || !hat || !sun || !button || !ctx || !hatCtx) return
    const C = theme === 'dark' ? NIGHT : DAY
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let W = 0, H = 0, U = 0, dpr = 1, room = 0
    /** The hat's size when it passes closest: nearly as wide as a phone. */
    let closest = 1
    /** Upright phone or tablet, with the story pinned. */
    let tall = false
    let big = 1
    let land = plant(1, 1, 1, 2)
    let stops: number[][] = PINNED_STOPS
    let path = PINNED_SUN
    sun.style.background = C.sun
    /** Finds the head the hat lands on; null where the hat just rests. */
    let aim: (() => void) | null = null
    let aimed = 0
    /** The lowest edge of the last slide, which the tree must not reach on a phone. */
    let floor = 0
    /** A finger or cursor in the grass. `pull` is how far it has dragged the blades along
        (they slip away from it little by little), `hold` how firmly it touches them. */
    const hand = { x: -999, y: -999, pull: 0, drift: 0, hold: 0, down: false, near: false, from: [0, 0], hover: false, seen: 0 }
    /** Where the tree stands, for a hand that reaches for it. */
    const crown = { x: 0, y: 0, w: 0, h: 0 }
    /** The gust a swipe makes. `past` keeps its strength over the last seconds, 60 to each,
        because it reaches the plants on the left later than those on the right. */
    const gust = { p: progress.current, at: 0, power: 0, past: new Float32Array(256), slot: 0 }
    /** The blades that are followed, row by row. */
    let blades: Stem[][] = []
    const trunk = stem()
    /** Branches under a hand, and where it touched them. */
    const bough = { ...stem(), x: -999, y: -999 }
    /** Corners of the piece being drawn: lower left, lower right, upper left, upper right. */
    const corner = [0, 0, 0, 0, 0, 0, 0, 0]
    const mesh = new Float64Array((ACROSS + 1) * (UP + 1) * 2)

    // ── Pictures ──
    const art: Partial<Record<'far' | 'near' | 'grass' | 'flowers' | 'tree', Picture>> = {}
    const sheets: ImageBitmap[] = []
    /** The ages of the tree: still on their way, here, or not coming (then it just gets bigger). */
    let ages: Picture | 'coming' | 'none' = 'coming'
    const young = document.createElement('canvas')
    ;[young.width, young.height] = GROWN
    const youngCtx = young.getContext('2d')
    let painting = -1
    let rest: ImageBitmap | null = null
    /** The hat picture on show, so it is only redrawn when it changes. */
    let posed = -1
    let gone = false
    let redraw = () => {}
    const fetchArt = async () => {
      const small = Math.min(window.innerWidth, window.innerHeight) < 700 ? '-sm' : ''
      const get = async (key: keyof typeof art, file: string) => {
        const img = await picture(album, file)
        if (gone) return
        art[key] = C.dye ? dyed(img, C.dye[key === 'far' ? 0 : key === 'tree' ? 2 : 1]) : img
      }
      await Promise.all([
        get('far', `far${small}`),
        get('near', `near${small}`),
        get('grass', 'grass'),
        get('flowers', 'flowers'),
        get('tree', 'tree'),
        picture(album, 'hat').then((img) => { rest = img }),
      ])
      if (gone) return
      // On a metered connection the hat glides without turning over
      const saving = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
      if (still || saving) ages = 'none'
      measure()
      redraw()
      if (still || saving) return
      picture(album, 'tree-grow').then(
        (img) => { if (!gone) ages = C.dye ? dyed(img, C.dye[2]) : img },
        () => { ages = 'none' }
      )
      sheets.push(...(await Promise.all([picture(album, 'hat-1'), picture(album, 'hat-2')])))
    }

    function measure() {
      if (!box || !canvas || !hat || !sun || !button) return
      W = canvas.clientWidth
      H = canvas.clientHeight
      U = H / 0.55 // the whole stage where the story is pinned
      const pinned = getComputedStyle(box).position === 'absolute'
      const stage = box.clientHeight
      tall = pinned && W < 1024 && W < stage
      big = tall ? (W < 600 ? 1.32 : 1.1) : 1
      dpr = Math.min(tall ? 2 : 1.5, window.devicePixelRatio || 1)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      const before = land.flowers
      land = plant(W, U, big, art.grass ? art.grass.width / (art.grass.height / TUFTS) : 2)
      // What was swaying goes on swaying when the browser's bars come and go
      land.flowers.forEach((f, i) => { if (before[i]) f.stem = before[i].stem })
      const count = Math.ceil(W / BLADES) + 9
      if (blades[0]?.length !== count) {
        blades = ROWS.map(() => Array.from({ length: count }, stem))
        gust.at = 0
      }
      const head = box.parentElement?.querySelector<HTMLElement>('[data-land]')
      const words = box.parentElement?.querySelector<HTMLElement>('.chapter')
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
      room = (W - Math.min(W, rem * 75)) / 2 + rem * 2

      // The hat, as wide as it is seen
      const bar = rem * 5.25
      const sky = tall && words ? parseFloat(getComputedStyle(words).paddingTop) - bar : 0
      const size = tall ? Math.min(W * 0.66, 440) : pinned ? Math.min(rem * 17, Math.max(130, W * 0.15)) : 104
      const small = Math.min(0.88, (sky * 1.5) / size)
      hat.style.width = hat.style.height = `${size / FILL}px`
      const dots = Math.min(900, Math.round((size / FILL) * (tall ? 1 : 1.5) * Math.min(2.5, window.devicePixelRatio || 1)))
      if (hat.width !== dots) hat.width = hat.height = dots
      posed = -1
      closest = Math.min(0.9 * W, 0.5 * stage) / size
      const above = (bar + 4 + sky / 2) / stage
      stops = pinned
        ? [...(tall ? TALL_STOPS.map(([x, y, tilt, k], i) => (i ? [Math.max(x, (size * small * 0.52 + 10) / W), above, tilt, small] : [x, U < 620 ? 0.27 : y, tilt, U < 620 ? 0.8 : k])) : PINNED_STOPS), PINNED_STOPS[4]]
        : [...STRIP_STOPS, STRIP_END]

      path = !pinned ? STRIP_SUN : tall ? TALL_SUN : W < U ? UPRIGHT_SUN : PINNED_SUN
      const glow = tall ? Math.min(1.35 * W, 0.95 * U) : pinned ? 0.86 * Math.min(U, W * 0.7) : 0.95 * U
      sun.style.width = sun.style.height = `${glow}px`
      // The disc is an eighth of its glow; a little more than that is easy to hit
      button.style.width = button.style.height = `${Math.max(48, glow * 0.15)}px`

      aim = pinned && head ? () => {
        // Layout position, so the moving parts do not disturb it
        let x = 0, y = 0
        for (let el: HTMLElement | null = head; el && el !== box.parentElement; el = el.offsetParent as HTMLElement | null) {
          x += el.offsetLeft
          y += el.offsetTop
        }
        floor = y + head.offsetHeight
        stops[5] = [(x + head.offsetWidth * 0.5) / W, (y + head.offsetWidth * 0.235) / box.clientHeight, -4, (head.offsetWidth * 1.04) / size]
      } : null
      aim?.()
    }

    /** Draws one piece of a picture so that it fits its four corners (device pixels). Pieces
        overlap by a hair (`ox`, `oy`), so no gap opens between two that move apart. */
    const patch = (img: Picture, sx: number, sy: number, sw: number, sh: number, w: number, h: number, flip: number, ox: number, oy: number) => {
      const [ax, ay, bx, by, cx, cy, dx, dy] = corner
      ctx.setTransform(
        (flip * (bx - ax + dx - cx)) / 2 / w, (flip * (by - ay + dy - cy)) / 2 / w,
        (ax - cx + bx - dx) / 2 / h, (ay - cy + by - dy) / 2 / h,
        (ax + bx + cx + dx) / 4, (ay + by + cy + dy) / 4
      )
      const [kx, ky] = [(ox * sw) / w, (oy * sh) / h]
      ctx.drawImage(img, sx - kx, sy - ky, sw + 2 * kx, sh + 2 * ky, -w / 2 - ox, -h / 2 - oy, w + 2 * ox, h + 2 * oy)
    }

    /** How a stem curves: hardly at its foot, most at its tip. A hand takes hold lower down
        than the wind, so a stem that is pushed far gives way from nearer the ground. */
    const curve = (up: number, lean = 0) => {
      const wind = Math.pow(up, 1.7)
      const low = 0.75 * smooth((Math.abs(lean) - 0.12) / 0.25)
      return low ? mix(wind, Math.pow(up, 1.12), low) : wind
    }

    /** What a stem that leans this far loses in height: it bends over, it does not stretch. */
    const bow = (lean: number) => 0.6 * Math.max(0, Math.abs(lean) - 0.08) ** 2

    /** Draws a plant rooted at (x, y), cut into columns and level bands. `stand` says how far
        the stem and its tip lean at any place across it. */
    const grow = (img: Picture, [sx, sy, sw, sh]: Box, x: number, y: number, w: number, h: number, flip: number, cols: number, bands: number, stand: (x: number) => readonly [number, number]) => {
      const top = Math.round(h * dpr)
      if (top < 2) return
      const foot = Math.round(y * dpr)
      const wide = w / cols
      for (let c = 0; c < cols; c++) {
        const left = x - w / 2 + c * wide
        if (left > W + 0.3 * h || left + wide < -0.3 * h) continue
        const [l, lt] = stand(left)
        const [r, rt] = cols > 1 ? stand(left + wide) : [l, lt]
        const from = sx + ((flip > 0 ? c : cols - 1 - c) * sw) / cols
        const [dl, dr] = [bow(l) * top, bow(r) * top]
        let low = 0
        for (let k = 1; k <= bands; k++) {
          // Bands meet on whole pixels, so no seam shows
          const high = Math.round((top * k) / bands)
          const [a, b] = [low / top, high / top]
          corner[0] = left * dpr + mix(l, lt, a) * curve(a, l) * top
          corner[2] = (left + wide) * dpr + mix(r, rt, a) * curve(a, r) * top
          corner[4] = left * dpr + mix(l, lt, b) * curve(b, l) * top
          corner[6] = (left + wide) * dpr + mix(r, rt, b) * curve(b, r) * top
          corner[1] = foot - low + dl * Math.pow(a, 2.4)
          corner[3] = foot - low + dr * Math.pow(a, 2.4)
          corner[5] = foot - high + dl * Math.pow(b, 2.4)
          corner[7] = foot - high + dr * Math.pow(b, 2.4)
          patch(img, from, sy + sh * (1 - b), sw / cols, sh * (b - a), wide * dpr, high - low, flip, cols > 1 ? 0.6 : 0, dl || dr ? 0.5 : 0)
          low = high
        }
      }
    }

    /** Draws a daisy: the stem bows, and the head turns with it and keeps its shape. */
    const nod = (img: Picture, [sx, sy, sw, sh]: Box, x: number, y: number, w: number, h: number, flip: number, s: Stem) => {
      const side = (w * dpr) / 2
      const top = h * dpr
      /** Both edges of the picture at this height, as corners `n` and `n + 2`. */
      const edge = (up: number, n: number) => {
        const on = Math.min(NECK, up)
        const lean = mix(s.lean, s.tip, on)
        const turn = Math.atan(1.7 * lean * Math.pow(on, 0.7))
        const cx = x * dpr + (lean * curve(on) + (up - on) * Math.sin(turn)) * top
        const cy = y * dpr - (on - bow(lean) * Math.pow(on, 2.4) + (up - on) * Math.cos(turn)) * top
        corner[n] = cx - side * Math.cos(turn)
        corner[n + 1] = cy - side * Math.sin(turn)
        corner[n + 2] = cx + side * Math.cos(turn)
        corner[n + 3] = cy + side * Math.sin(turn)
      }
      for (let k = 0; k < 5; k++) {
        const [a, b] = [(k * NECK) / 4, k < 4 ? ((k + 1) * NECK) / 4 : 1]
        edge(a, 0)
        edge(b, 4)
        patch(img, sx, sy + sh * (1 - b), sw, sh * (b - a), w * dpr, (b - a) * top, flip, 0, 0.5)
      }
    }

    /** The tree at any age: the two nearest pictures, each sized to the height in between, one
        melting into the other. Twigs and leaves come and go as they do in a time-lapse. */
    const treeAt = (age: number, img: Picture) => {
      const f = age * (TALL.length - 1)
      if (!youngCtx || Math.abs(f - painting) < 0.01) return
      painting = f
      const i = Math.min(TALL.length - 2, Math.floor(f))
      const k = smooth(f - i)
      const height = mix(TALL[i], TALL[i + 1], f - i)
      const [w, h] = GROWN
      youngCtx.globalCompositeOperation = 'source-over'
      youngCtx.clearRect(0, 0, w, h)
      for (const [n, part] of [[i, 1 - k], [i + 1, k]]) {
        const row = Math.floor(n / ROW)
        const [tw, th] = ROOMS[row]
        const top = ROOMS.slice(0, row).reduce((sum, room) => sum + room[1], 0)
        const s = height / TALL[n]
        youngCtx.globalAlpha = part
        youngCtx.drawImage(img, (n % ROW) * tw, top, tw, th, ROOT * (w - tw * s), h - th * s, tw * s, th * s)
        youngCtx.globalCompositeOperation = 'lighter' // the two parts add up to one solid tree
      }
    }

    /** A strip of land as wide as the screen needs, mirrored where it repeats. */
    const strip = (img: Picture, x: number, y: number, h: number) => {
      const w = (h * img.width) / img.height
      for (let k = Math.floor(-x / w); x + k * w < W; k++) {
        const odd = ((k % 2) + 2) % 2
        ctx.setTransform(odd ? -dpr : dpr, 0, 0, dpr, (x + (k + odd) * w) * dpr, 0)
        ctx.drawImage(img, 0, y, w + 0.5, h)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    /** Air: tints only what is already drawn, and fades out both ways. */
    const air = (from: number, to: number, strength: number) => {
      const fog = ctx.createLinearGradient(0, H - from * U, 0, H - to * U)
      fog.addColorStop(0, `rgba(${C.haze}, 0)`)
      fog.addColorStop(0.45, `rgba(${C.haze}, ${strength})`)
      fog.addColorStop(1, `rgba(${C.haze}, 0)`)
      ctx.globalCompositeOperation = 'source-atop'
      ctx.fillStyle = fog
      ctx.fillRect(0, H - from * U, W, (from - to) * U)
      ctx.globalCompositeOperation = 'source-over'
    }

    /** Hills, tree, grass and flowers: the costly part. */
    const drawLand = (time: number, p = progress.current) => {
      if (!W || !(p >= 0)) return // the page is being left
      const t = still ? 0 : time / 1000
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const { far, near, grass, flowers, tree } = art
      if (!far || !near || !grass || !flowers || !tree) return

      // The story says how old the tree is. It grows there in its own time, a few seconds from
      // seed to crown however fast the page is scrolled, and goes back quicker.
      const old = smooth(tall ? (p - 4.1) / 0.8 : (p - 1.7) / 2.3)
      // Time 0 is a picture drawn ahead or without motion: there it is simply that old
      const living = time > 0 && !still && ages !== 'none'
      if (living && ages !== 'coming') {
        const step = Math.min(0.05, Math.max(0, time - gust.at) / 1000)
        const way = old - grownRef.current
        grownRef.current += Math.max(-1.4 * step, Math.min(0.34 * step, way * Math.min(1, 5 * step)))
        if (Math.abs(way) < 0.002) grownRef.current = old
      }

      // A swipe raises the wind, whichever way it goes: quick to come, slow to die down
      const gap = (time - gust.at) / 1000
      /** Nothing was swaying yet: everything starts at rest in the breeze. */
      const fresh = still || !time || !gust.at || gap > 1 || gap <= 0
      const dt = fresh ? 0 : Math.min(0.05, gap)
      if (fresh) {
        gust.power = hand.hold = hand.pull = 0
        gust.past.fill(0)
      } else {
        const push = Math.min(1, (Math.abs(p - gust.p) / gap) * 0.5)
        gust.power += (push - gust.power) * (1 - Math.exp(-dt * (push > gust.power ? 5 : 1.4)))
      }
      const slot = Math.floor(t * 60)
      for (let k = Math.max(gust.slot + 1, slot - 255); k <= slot; k++) gust.past[k % 256] = gust.power
      gust.slot = slot
      gust.p = p
      gust.at = time

      // The land passes by as the story moves on, near rows faster than far ones
      const pan = p * 0.07 * W
      const full = smooth((p + 0.8) / 3.6)

      // Far hills, and the light of the sun over them
      const crest = mix(tall ? 0.305 : 0.25, tall ? 0.335 : 0.3, full) * U
      const farH = (tall ? 0.27 : 0.25) * U
      strip(far, (tall ? -0.12 : -0.02) * U - pan * 0.14, H - crest, farH)
      const [sunX, sunY] = sunAt(p)
      const low = ctx.createRadialGradient(sunX, sunY - (box.clientHeight - H), 0, sunX, sunY - (box.clientHeight - H), 0.5 * U)
      low.addColorStop(0, C.glow)
      low.addColorStop(1, `rgba(${C.haze}, 0)`)
      ctx.globalCompositeOperation = 'source-atop'
      ctx.globalAlpha = smooth(p / 0.8) * (1 - 0.6 * smooth((p - 1) / 2.5))
      ctx.fillStyle = low
      ctx.fillRect(0, 0, W, H)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      air(0.3, 0.1, 0.5)

      // The field: a grassy rise, then plain ground under the rows
      const rise = mix(tall ? 0.19 : 0.16, tall ? 0.205 : 0.18, full) * U
      const field = ctx.createLinearGradient(0, H - 0.1 * U, 0, H)
      field.addColorStop(0, C.field[0])
      field.addColorStop(1, C.field[1])
      ctx.fillStyle = field
      ctx.fillRect(0, H - 0.075 * U, W, 0.075 * U)
      strip(near, -0.3 * U - pan * 0.45, H - rise, (tall ? 0.21 : 0.17) * U)

      /** The gust as it is felt here: it comes in from the right and takes its time. */
      const front = Math.max(W / 1.15, 0.62 * U)
      const felt = (x: number) => {
        if (!dt) return 0
        const at = Math.max(slot - 254, t * 60 - 1 - (60 * Math.max(0, W + 40 - x)) / front)
        const i = Math.floor(at)
        return mix(gust.past[i % 256], gust.past[Math.min(slot, i + 1) % 256], at - i)
      }
      /** Wind at a place, mostly 0.2 to 1: broad waves crossing the field, eddies in them,
          a ripple in those, and the gust. */
      const wind = (x: number, r: number) => {
        const far = x / U
        const wave = 0.5 + 0.5 * Math.sin(far * 4.4 + t * 1.05 + Math.sin(t * 0.31) * 1.6 + r * 0.4)
        const eddy = Math.sin(far * 13 + t * 2.2 + r * 1.9 + 1.3 * Math.sin(t * 0.43 + far * 3))
        const ripple = Math.sin(far * 34 + t * 3.7 + r * 4.1)
        return 0.26 + 0.5 * wave * wave + (0.14 * eddy + 0.07 * ripple) * (0.4 + wave) + felt(x) * (0.9 + 0.3 * eddy)
      }

      // The hand: blades it touches go along with it and part around it. They slip away
      // from it slowly, and the ones it has passed are free again.
      const firm = hand.down ? 1 : hand.hover && time - hand.seen < 140 ? 0.55 : 0
      hand.hold += (firm - hand.hold) * (1 - Math.exp(-dt * 16))
      hand.pull *= Math.exp(-dt * (firm ? 1.6 : 7))
      const rect = hand.hold > 0.01 ? canvas.getBoundingClientRect() : null
      const [hx, hy] = rect ? [hand.x - rect.left, hand.y - rect.top] : [0, 0]
      const reach = 0.1 * U * big
      const drag = Math.max(-1, Math.min(1, hand.pull / (0.75 * reach)))
      /** How firmly the last plant asked about is held, 0 to 1. */
      let grip = 0
      const touch = (x: number, foot: number, h: number) => {
        const d = (x - hx) / reach
        grip = 0
        if (!rect || Math.abs(d) > 2.6) return 0
        const up = (foot - hy) / h // 0 at the root, 1 at the tip
        const high = up < 0 ? 0.6 * clamp(1 + 2 * up) : (0.6 + 0.4 * Math.min(1, up / 0.4)) * clamp((1.45 - up) / 0.4)
        grip = Math.exp(-d * d) * high * hand.hold
        return grip * (drag * BEND + d * 0.4)
      }

      // Every blade answers for itself, held a little by the ones beside it
      blades.forEach((line, r) => {
        const row = ROWS[r]
        line.forEach((s, k) => {
          const x = (k - 4) * BLADES
          const beside = dt && k && k < line.length - 1 ? (line[k - 1].lean + line[k + 1].lean) / 2 - s.lean : 0
          const to = touch(x, H - row.foot * U, row.tall * big * U) - LEAN * wind(x, r)
          // Under the finger a blade has to follow; let go, it whips back and quivers
          sway(s, to + 0.5 * beside, row.swing * (1 + 0.1 * Math.sin(k * 2.4) + 1.5 * grip), 0.27 + 0.45 * grip, dt)
        })
      })
      /** The lean of a row at any place, stem and tip. */
      const lean = (r: number, x: number, give: number, own: number) => {
        const k = Math.max(0, Math.min(blades[r].length - 1.01, x / BLADES + 4))
        const [a, b] = [blades[r][Math.floor(k)], blades[r][Math.floor(k) + 1]]
        const m = k % 1
        return [mix(a.lean, b.lean, m) * give + own, mix(a.tip, b.tip, m) * give + own] as const
      }

      // The tree: a sapling at chapter three, full size at the end. On a phone the words
      // need that room, so it grows on the last slide only, up to just under them.
      const drawTree = () => {
        const age = living ? grownRef.current : old
        crown.w = 0 // no tree, nothing to reach for
        if (age < 0.001 || ages === 'coming') return
        const y = H - (tall ? 0.1 * U : rise - 0.06 * U)
        const most = tall
          ? Math.min(0.34 * U, y + box.clientHeight - H - floor - 0.012 * U)
          : Math.max(0.26 * U, Math.min(0.42 * U, room * 1.5))
        // Without the pictures of its ages it only gets bigger
        const real = typeof ages !== 'string'
        if (most <= 0) return
        const h = most * (real ? 1 : mix(0.18, 1, age))
        const w = (h * tree.width) / tree.height
        const size = real ? mix(TALL[0], 1, age) : 1
        const x = W - (tall ? 0.3 * W : Math.max(0.5 * w, Math.min(room * 0.6, 0.17 * W))) + (tall ? 0 : (3.5 - p) * 0.03 * W)
        // Its shadow, darkest at the trunk and gone at the rim
        ctx.setTransform(0.46 * w * size * dpr, 0, 0, 0.04 * h * size * dpr, (x + (0.02 - 0.1 * size) * w) * dpr, y * dpr)
        const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
        shade.addColorStop(0, C.shade)
        shade.addColorStop(0.45, C.shade)
        shade.addColorStop(1, C.shade.replace(/[\d.]+\)$/, '0)'))
        ctx.fillStyle = shade
        ctx.fillRect(-1, -1, 2, 2)
        ctx.globalAlpha = smooth(age / (real ? 0.03 : 0.12))
        // A young stem gives way to the wind; an old trunk hardly does, and takes its time
        const air = wind(x, 1)
        sway(trunk, 0.025 * bough.lean - LEAN * air * mix(0.5, 0.11, age), mix(4.6, 1.9, age), 0.17, dt)
        Object.assign(crown, { x, y, w: w * size, h: h * size })
        // A branch under the finger goes along with it, and swings when it is let go
        const inTree = rect && inCrown(hx, hy)
        if (inTree) {
          const near = Math.abs(bough.lean) < 0.05 ? 1 : 1 - Math.exp(-dt * 12)
          bough.x = mix(bough.x, hx, near)
          bough.y = mix(bough.y, hy, near)
        }
        sway(bough, inTree ? hand.hold * drag : 0, inTree ? 10 : 6, inTree ? 0.6 : 0.13, dt)
        let shown = tree
        if (typeof ages !== 'string' && age < 1) {
          treeAt(age, ages)
          shown = young
        }
        // Where each corner of the pieces has gone: with the trunk, with its own branch, which
        // stirs more the farther out it is, and with the hand
        const tip = h * size
        for (let j = 0, n = 0; j <= UP; j++) {
          for (let i = 0; i <= ACROSS; i++, n += 2) {
            const [px, py] = [x + (i / ACROSS - 0.5) * w, y - (j / UP) * h]
            const up = Math.min(1.1, (y - py) / tip)
            const out = Math.max(-0.7, Math.min(0.7, (px - x) / (w * size)))
            const leafy = smooth((up - 0.28) / 0.34) * tip
            const stir = leafy * (0.3 + air) * (0.35 + 1.3 * Math.abs(out))
            const held = Math.exp(-((px - bough.x) ** 2 + (py - bough.y) ** 2) / (0.32 * h) ** 2) * bough.lean * leafy
            mesh[n] = px + mix(trunk.lean, trunk.tip, up) * curve(up) * tip + held * 0.18
              + stir * (0.0052 * Math.sin(t * 1.9 + out * 4 + up * 3) + 0.003 * Math.sin(t * 3.3 - out * 9 + up * 7))
            mesh[n + 1] = py + Math.abs(held) * 0.045 + stir * 0.006 * Math.sin(t * 1.55 + out * 7 + up * 2)
          }
        }
        const [sw, sh] = [shown.width / ACROSS, shown.height / UP]
        for (let j = 0; j < UP; j++) {
          for (let i = 0; i < ACROSS; i++) {
            const n = (j * (ACROSS + 1) + i) * 2
            for (let c = 0; c < 4; c++) {
              const from = n + (c % 2) * 2 + (c > 1 ? (ACROSS + 1) * 2 : 0)
              corner[c * 2] = mesh[from] * dpr
              corner[c * 2 + 1] = mesh[from + 1] * dpr
            }
            patch(shown, i * sw, (UP - 1 - j) * sh, sw, sh, (w * dpr) / ACROSS, (h * dpr) / UP, 1, 0.5, 0.5)
          }
        }
        ctx.globalAlpha = 1
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      }

      if (!tall) drawTree()

      const high = mix(tall ? 0.74 : 0.7, 1, smooth((p + 0.3) / 4))
      const tuftH = grass.height / TUFTS
      land.rows.forEach((tufts, r) => {
        const row = ROWS[r]
        const speed = 0.62 + 0.22 * r
        const h0 = row.tall * big * U
        const gap = (h0 * grass.width * row.step) / tuftH
        const span = tufts.length * gap
        for (const s of tufts) {
          const x = ((((s.x - pan * speed) % span) + span) % span) - 1.5 * gap
          const h = h0 * s.size * high
          const w = (h0 * s.size * mix(0.9, 1, high) * grass.width) / tuftH
          const own = Math.sin(t * (1.2 + s.size) + s.phase) * 0.009
          grow(grass, [0, s.kind * tuftH, grass.width, tuftH], x, H - row.foot * U + s.drop + 0.02 * U, w, h, s.flip, Math.max(1, Math.round(w / 46)), r + 2, (at) => lean(r, at, 0.5 + 0.55 * s.size, own))
        }
        for (const f of land.flowers) {
          if (f.row !== r) continue
          const open = smooth((p - f.at) / 0.9)
          if (!open) continue
          const around = W + 160
          const x = ((((f.x + 80 - pan * speed) % around) + around) % around) - 80
          const cut = FLOWERS[f.kind]
          const h = f.h * mix(0.3, 1, open)
          const foot = H - row.foot * U + 0.012 * U
          // A daisy nods on its long stem for a while; a dandelion is short and stiff
          const daisy = f.kind < DAISIES
          const swing = Math.max(3.8, Math.min(8, (daisy ? 4.9 : 7) * Math.sqrt((0.12 * U * big) / h)))
          const to = touch(x, foot, h) - LEAN * wind(x, r)
          sway(f.stem, (daisy ? 1.15 : 0.5) * to, swing * (1 + 1.3 * grip), (daisy ? 0.16 : 0.28) + 0.45 * grip, dt)
          const w = (h * cut[2]) / cut[3]
          if (daisy) nod(flowers, cut, x, foot, w, h, f.flip, f.stem)
          else grow(flowers, cut, x, foot, w, h, f.flip, 1, 3, () => [f.stem.lean, f.stem.tip])
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        // Each row stands a little farther away than the next
        if (r < 2) air(row.foot + row.tall * big * 0.9, row.foot - 0.03, r ? 0.18 : 0.34)
        if (tall && !r) drawTree()
      })

      // The ground carries on into the next section
      const end = ctx.createLinearGradient(0, H - 0.05 * U, 0, H - 2)
      end.addColorStop(0, `${C.soil}00`)
      end.addColorStop(1, C.soil)
      ctx.fillStyle = end
      ctx.fillRect(0, H - 0.05 * U, W, 0.05 * U)
    }

    /** The sun climbs one step per chapter, from behind the hills to high up. */
    const sunAt = (p: number) => {
      const i = Math.min(path.length - 2, Math.floor(p))
      const e = smooth(p - i)
      return [mix(path[i][0], path[i + 1][0], e) * W, mix(path[i][1], path[i + 1][1], e) * box.clientHeight]
    }

    /** Shows the hat at this point of its turn. Upright and at rest it has a sharper picture. */
    const pose = (turn: number) => {
      const at = sheets.length ? ((Math.round(turn) % TURN) + TURN) % TURN : 0
      if (!rest || at === posed) return
      posed = at
      const n = hat.width
      hatCtx.clearRect(0, 0, n, n)
      if (!at) return hatCtx.drawImage(rest, 0, 0, n, n)
      const k = at % (SHEET * SHEET)
      const sheet = sheets[Math.floor(at / (SHEET * SHEET))]
      hatCtx.drawImage(sheet, (k % SHEET) * POSE, Math.floor(k / SHEET) * POSE, POSE, POSE, 0, 0, n, n)
    }

    /** The sun and the hat only move, so they keep up with the fastest screens. */
    const drawSky = (time: number, p = progress.current) => {
      if (!W || !(p >= 0)) return
      const t = still ? 0 : time / 1000
      // Looked up again on arrival, in case fonts or layout moved the head
      if (aim && p > 3.9 && time - aimed > 400) {
        aimed = time
        aim()
      }
      const [sunX, sunY] = sunAt(p)
      sun.style.transform = `translate3d(${sunX}px, ${sunY}px, 0) translate(-50%, -50%)`
      sun.style.opacity = String(smooth(p / 0.8))
      button.style.transform = `translate3d(${box.offsetLeft + sunX}px, ${box.offsetTop + sunY}px, 0) translate(-50%, -50%)`
      button.style.visibility = p > 0.6 ? 'visible' : 'hidden'

      // The hat leaves on an arc, turns over, comes nearer on the way and settles
      const i = Math.min(stops.length - 2, Math.floor(p))
      const f = p - i
      const e = smooth(f)
      const [a, b] = [stops[i], stops[i + 1]]
      const arc = Math.sin(Math.PI * f)
      const flight = FLIGHTS[i]
      pose(Math.abs(flight) === TURN ? flight * e : flight * arc)
      // Carried by the air: it drifts, rises and leans, never in step
      const loose = 1 - smooth(p - 4)
      const drift = Math.sin(t * 0.7) * 0.6 + Math.sin(t * 1.13 + 1) * 0.4
      // On a phone it swoops down through the middle of the screen, where the words have
      // just faded, and close to the reader; on a wide screen there is room beside them.
      const swoop = tall && i < 4 ? arc ** 5 : 0
      const x = mix(mix(a[0], b[0], e), 0.49, swoop * 0.8) * W + drift * 0.012 * Math.min(W, U) * loose
      const y = (mix(a[1], b[1], e) + (tall ? swoop * (i ? 0.25 : 0.13) : -arc * 0.07)) * box.clientHeight + (Math.sin(t * 1.3) + 0.4 * Math.sin(t * 2.1 + 2)) * 0.008 * U * loose
      const tilt = mix(a[2], b[2], e) + arc * (i % 2 ? -14 : 14) + (Math.sin(t * 0.9) * 3 + Math.sin(t * 1.7 + 1) * 1.4) * loose
      const near = 1 + (tall && i < 4 ? 0 : arc * arc * (i < 4 ? 0.42 : 0.3) * loose)
      const scale = mix(mix(a[3], b[3], e) * near, closest, swoop)
      hat.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -55%) rotate(${tilt}deg) scale(${scale})`
      hat.style.opacity = !rest ? '0' : String(stops[5] === STRIP_END ? 1 - smooth((p - 4.3) / 0.6) : 1)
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
    // Once the pictures are in, draw the later chapters once out of sight. The
    // graphics card then has everything ready and never stalls during a fade.
    const ahead = [0, 2.6, 3.6, 5]
    let warm = 0
    const prepare = () => {
      if (!ahead.length || (seen && !covered())) return
      const p = ahead.shift()
      drawLand(0, p)
      drawSky(0, p)
      // Taking a copy makes the browser really paint a canvas nobody sees yet
      createImageBitmap(canvas).then((copy) => copy.close(), () => {})
      warm = window.setTimeout(prepare, 60)
    }
    redraw = () => {
      if (still || !seen) {
        drawLand(0)
        drawSky(0)
      }
      if (!still) warm = window.setTimeout(prepare, 60)
    }
    // The hero's own pictures go first
    const start = window.setTimeout(() => {
      fetchArt().catch(() => {}) // offline: the sky stays empty
    }, album.size ? 0 : 500)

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
    const inCrown = (x: number, y: number) => Math.abs(x - crown.x) < 0.55 * crown.w && y < crown.y - 0.2 * crown.h && y > crown.y - 1.05 * crown.h
    const press = (x: number, y: number, on: EventTarget | null) => {
      const land = canvas.getBoundingClientRect()
      const [px, py] = [x - land.left, y - land.top]
      const here = !still && seen && !covered() && !!box.parentElement?.contains(on as Node)
      const plants = here && py < H && (py > H - 0.2 * big * U || inCrown(px, py))
      // Pressing a button in the grass is not touching the grass, until the finger moves on
      hand.down = plants && !(on as Element).closest('a, button')
      hand.near = plants && !hand.down
      hand.from = [x, y]
      hand.x = x
      hand.y = y
      hand.pull = hand.drift = 0
      hold(hand.down)
    }
    /** While plants are held, no text gets selected and no slide is turned (Experience.tsx). */
    const hold = (on: boolean) => {
      box.toggleAttribute('data-held', on)
      box.parentElement?.classList.toggle('holding', on)
    }
    const drag = (x: number, y: number) => {
      const now = performance.now()
      if (hand.near && Math.hypot(x - hand.from[0], y - hand.from[1]) > 12) {
        hand.near = false
        hand.down = true
        hold(true)
      }
      // Grass follows the finger, up to a point. A stroke up or down lays it to the side the
      // finger drifts to, or with the breeze if it goes dead straight.
      if (hand.down || now - hand.seen < 140) {
        hand.drift = mix(hand.drift, x - hand.x, 0.25)
        const way = Math.abs(hand.drift) > 0.15 ? Math.sign(hand.drift) : Math.sign(hand.pull) || -1
        hand.pull = Math.max(-150, Math.min(150, hand.pull + x - hand.x + way * 0.7 * Math.abs(y - hand.y)))
      }
      hand.x = x
      hand.y = y
      hand.seen = now
    }
    const release = () => {
      hand.down = hand.near = hand.hover = false
      box.parentElement?.classList.remove('holding')
    }
    // Fingers through touch events: pointer events end as soon as the page scrolls
    const onTouch = (e: TouchEvent) => {
      const at = e.touches[0]
      if (!at) return release()
      if (e.type === 'touchstart') press(at.clientX, at.clientY, e.target)
      else if (e.type === 'touchmove') drag(at.clientX, at.clientY)
    }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      if (e.type === 'pointerdown') press(e.clientX, e.clientY, e.target)
      else if (e.type === 'pointermove') {
        hand.hover = true
        drag(e.clientX, e.clientY)
      } else release()
    }
    const touches = ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const
    const pointers = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const
    touches.forEach((name) => window.addEventListener(name, onTouch, { passive: true }))
    pointers.forEach((name) => window.addEventListener(name, onPointer, { passive: true }))
    return () => {
      gone = true
      cancelAnimationFrame(raf)
      window.clearTimeout(start)
      window.clearTimeout(warm)
      io.disconnect()
      ro.disconnect()
      release()
      touches.forEach((name) => window.removeEventListener(name, onTouch))
      pointers.forEach((name) => window.removeEventListener(name, onPointer))
    }
  }, [progress, theme])

  return (
    <>
      <div ref={boxRef} className="meadow" aria-hidden>
        <div ref={sunRef} className="meadow-sun" />
        <canvas ref={canvasRef} className="meadow-land" />
        {/* The straw hat from the hero photo */}
        <canvas ref={hatRef} className="meadow-hat" />
      </div>
      {/* A tap on the sun brings the night, a tap on the moon the day */}
      <button
        ref={switchRef}
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to day mode' : 'Switch to night mode'}
        title={theme === 'dark' ? 'Switch to day' : 'Switch to night'}
        className="sun-switch"
      />
    </>
  )
}
