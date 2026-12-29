'use client'

import { useEffect, useRef } from 'react'
import { useMotionValue } from 'framer-motion'
import type { MotionValue } from 'framer-motion'

const FRAME_COUNT = 120
/** How quickly (ms) the shown frame catches up with the scroll. */
const SETTLE = 95
/** Frames kept unpacked around the one on screen, more of them the way it is moving. */
const AHEAD = 9
const BEHIND = 4

/** Where the face sits across a frame, and how far across the screen to put it: near the
    middle when the picture is on top of the words, to the right when it is beside them. */
const FACE = 0.76
const PLACE = {
  stacked: { x: 0.65, y: 0.3 },
  side: { x: 0.78, y: 0.5 },
} as const
/** On top of the words, the picture starts this far down (rem), so the hat clears the menu
    bar. The strip above it, behind the bar, is the picture's own top edge mirrored: this
    share of its height, which is only sky in every frame. */
const DROP = 1.75
const SKY = 0.035
/** From the chin down the portrait thins out like mist (share of its height, strength), and
    the sea of clouds from the same frame carries on behind the words to the foot of the
    screen, as it does on wide screens. SEA is where those clouds are in a frame. */
const MIST = [[0.55, 1], [0.62, 0.55], [0.69, 0.24], [0.78, 0.07], [0.88, 0]]
const SEA = { x: 0.09, y: 0.57 }

/** Cut from the first 8 seconds of public/videos/hero.mp4 (1080p), played forwards: she holds
    the brim, lets it go about 40% down the scroll, then looks up. Each frame was sharpened
    with Real-ESRGAN mixed with the original. lg is 1920px, all frames. sm is 1440px, odd
    frames only. */
const framePath = (i: number, dir: 'lg' | 'sm') =>
  `/frames/${dir}/frame-${String(i + 1).padStart(4, '0')}.webp`

function isMobileViewport() {
  return window.matchMedia('(max-width: 767px), (max-height: 500px)').matches
}

type NetInfo = { saveData?: boolean; effectiveType?: string }

/**
 * Phones get every second frame (half the bytes, still 60 steps across the
 * scroll). Data-saver / slow connections get a single still: the hero stays a
 * portrait, it just does not scrub.
 */
function pickStep() {
  const net = (navigator as Navigator & { connection?: NetInfo }).connection
  if (net?.saveData || net?.effectiveType === '2g' || net?.effectiveType === 'slow-2g') {
    return FRAME_COUNT
  }
  return isMobileViewport() ? 2 : 1
}

/**
 * Scroll-scrubbed image sequence. The first frame paints as soon as it arrives;
 * the rest download when the page is idle. Files are unpacked off the main
 * thread, a few frames ahead of the scroll, so drawing one never holds the page
 * up. The canvas is never scaled by CSS: each frame is drawn at screen
 * resolution, which keeps it crisp while it moves.
 */
export default function HeroFrames({ progress }: { progress?: MotionValue<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  /** As tall as the portrait where it is on top of the words (.hero-photo in globals.css). */
  const photoRef = useRef<HTMLSpanElement>(null)
  const fallback = useMotionValue(0)
  const src = progress ?? fallback

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const step = pickStep()
    const count = Math.ceil(FRAME_COUNT / step)
    const last = count - 1
    const dir = isMobileViewport() ? 'sm' : 'lg'

    let first: HTMLImageElement | null = null
    const files: (Blob | undefined)[] = new Array(count)
    const ready = new Map<number, ImageBitmap>()
    const busy = new Set<number>()
    let cancelled = false
    let raf = 0
    let before = 0
    let target = 0
    let display = 0
    let way = 1
    let drawn = -1

    const draw = (index: number) => {
      const img = ready.get(index) ?? (index === 0 ? first : null)
      if (!img) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const W = Math.round(canvas.clientWidth * dpr)
      const H = Math.round(canvas.clientHeight * dpr)
      if (!W || !H) return
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
      }
      ctx.imageSmoothingQuality = 'high'
      const [iw, ih] = img instanceof ImageBitmap ? [img.width, img.height] : [img.naturalWidth, img.naturalHeight]
      const side = window.matchMedia('(min-aspect-ratio: 1/1)').matches
      const { x, y } = side ? PLACE.side : PLACE.stacked
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
      const drop = side ? 0 : Math.round(DROP * rem * dpr)
      const tall = side ? H : Math.round((photoRef.current?.offsetHeight || canvas.clientHeight) * dpr)
      const scale = Math.max(W / iw, (tall - drop) / ih)
      // Whole pixels: half a pixel off would soften the picture
      const left = Math.round(Math.min(0, Math.max(W - iw * scale, W * x - iw * scale * FACE)))
      const top = drop + Math.round((tall - drop - ih * scale) * y)
      const width = Math.round(iw * scale)
      ctx.clearRect(0, 0, W, H)
      if (top > 0) {
        ctx.save()
        ctx.scale(1, -1)
        ctx.drawImage(img, 0, 0, iw, ih * SKY, left, -top - 1, width, top + 1)
        ctx.restore()
      }
      ctx.drawImage(img, left, top, width, Math.round(ih * scale))
      if (!side) {
        const mist = ctx.createLinearGradient(0, 0, 0, tall)
        for (const [at, strength] of MIST) mist.addColorStop(at, `rgba(0, 0, 0, ${strength})`)
        ctx.globalCompositeOperation = 'destination-in'
        ctx.fillStyle = mist
        ctx.fillRect(0, 0, W, H)
        ctx.globalCompositeOperation = 'destination-over'
        const from = Math.round(tall * MIST[0][0])
        const deep = ih * (1 - SEA.y)
        const wide = Math.min(iw * (1 - SEA.x), (deep * W) / (H - from))
        ctx.drawImage(img, iw * SEA.x, ih * SEA.y, wide, deep, 0, from, W, H - from)
        ctx.globalCompositeOperation = 'source-over'
      }
      drawn = index
    }

    /** Unpacks the frames around the scroll position and lets go of the others. */
    const unpack = () => {
      const from = Math.round(display) - (way > 0 ? BEHIND : AHEAD)
      const to = from + AHEAD + BEHIND
      ready.forEach((bitmap, i) => {
        if (i >= from && i <= to) return
        bitmap.close()
        ready.delete(i)
      })
      for (let k = 0; k <= AHEAD; k++) {
        const i = Math.round(display) + k * way
        const file = files[i]
        if (!file || ready.has(i) || busy.has(i)) continue
        busy.add(i)
        createImageBitmap(file).then(
          (bitmap) => {
            busy.delete(i)
            if (cancelled) return bitmap.close()
            ready.set(i, bitmap)
            wake()
          },
          () => busy.delete(i)
        )
      }
    }

    /** The unpacked frame closest to the wanted one, so a fast scroll never blanks. */
    const nearest = (index: number) => {
      let best = index === 0 && first ? 0 : -1
      ready.forEach((_, i) => {
        if (best < 0 || Math.abs(i - index) < Math.abs(best - index)) best = i
      })
      return best
    }

    const tick = (now: number) => {
      raf = 0
      const dt = Math.min(50, now - before)
      before = now
      const gap = target - display
      // The same pace on every screen, whatever its refresh rate
      display = Math.abs(gap) < 0.05 ? target : display + gap * (1 - Math.exp(-dt / SETTLE))
      unpack()
      const wanted = Math.round(display)
      const index = nearest(wanted)
      if (index >= 0 && index !== drawn) draw(index)
      if (display !== target) raf = requestAnimationFrame(tick)
    }
    const wake = () => {
      if (raf || cancelled) return
      before = performance.now()
      raf = requestAnimationFrame(tick)
    }

    const follow = (p: number) => {
      const next = Math.min(last, Math.max(0, p * last))
      if (next !== target) way = next > target ? 1 : -1
      target = next
      wake()
    }

    // The rest of the page may have the line: the project screenshots start (Projects.tsx)
    const giveWay = () => window.dispatchEvent(new Event('site:hero-idle'))

    // Frames are only fetched while the hero is on screen
    let away = false
    let paused: (() => void)[] = []
    const seen = new IntersectionObserver((entries) => {
      away = !entries[entries.length - 1].isIntersecting
      if (away) return giveWay()
      paused.forEach((carryOn) => carryOn())
      paused = []
    })
    seen.observe(canvas)

    // Everything but the first frame, a few files at a time, nearest first
    const loadRest = async () => {
      let next = 0
      const worker = async () => {
        while (next < count && !cancelled) {
          if (away) {
            await new Promise<void>((carryOn) => paused.push(carryOn))
            continue
          }
          const i = next++
          try {
            const res = await fetch(framePath(i * step, dir), { priority: 'low' })
            if (!res.ok) continue
            files[i] = await res.blob()
            if (Math.abs(i - display) <= AHEAD) wake()
          } catch {
            // Offline or cancelled: the frames that did arrive still play
          }
        }
      }
      await Promise.all(Array.from({ length: 6 }, worker))
      if (!cancelled) giveWay()
    }

    let idleId = 0
    const idle = typeof window.requestIdleCallback === 'function'
    const image = new window.Image()
    image.src = framePath(0, dir)
    image.decode().then(
      () => {
        if (cancelled) return
        first = image
        if (drawn < 0) draw(0)
        if (count < 2) return
        idleId = idle ? window.requestIdleCallback(() => void loadRest()) : window.setTimeout(loadRest, 600)
      },
      () => {}
    )

    display = target = Math.min(last, Math.max(0, src.get() * last))
    const stop = src.on('change', follow)
    const size = new ResizeObserver(() => draw(Math.max(0, drawn)))
    size.observe(canvas)
    return () => {
      cancelled = true
      stop()
      size.disconnect()
      seen.disconnect()
      paused.forEach((carryOn) => carryOn())
      cancelAnimationFrame(raf)
      if (idle) window.cancelIdleCallback(idleId)
      else window.clearTimeout(idleId)
      ready.forEach((bitmap) => bitmap.close())
      ready.clear()
    }
  }, [src])

  return (
    <>
      <canvas ref={canvasRef} className="h-full w-full" aria-hidden />
      <span ref={photoRef} className="hero-photo" aria-hidden />
    </>
  )
}
