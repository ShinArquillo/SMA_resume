'use client'

import { useEffect, useState } from 'react'
import { shots } from '@/lib/shots'

const file = (src: string, width: number) =>
  `/shots/${src.slice(src.lastIndexOf('/') + 1, src.lastIndexOf('.'))}-${width}.${shots[src].id}.webp`

/** The smallest file: about 20 KB, and already sharp on most screens. */
const small = (src: string) => file(src, shots[src].widths[0])

/** Pictures already asked for. Holding on to them keeps them in memory. */
const asked = new Map<string, HTMLImageElement>()

/** Fetches a picture ahead of time, so <Shot> can show it at once. */
export function fetchShot(src: string, priority: 'high' | 'low') {
  const known = asked.get(src)
  if (known) return known
  const img = new window.Image()
  img.fetchPriority = priority
  // A picture that failed (offline, say) may be asked for again
  img.onerror = () => asked.delete(src)
  img.src = small(src)
  asked.set(src, img)
  return img
}

/**
 * A project screenshot, from the ready-made files in public/shots. The small file shows
 * first, the same one everywhere, so it is nearly always here already. Until it is, a blurred
 * preview that came with the page holds its place, at its true size.
 */
export default function Shot({
  src,
  alt,
  sizes,
  className = '',
}: {
  src: string
  alt: string
  /** Width on screen. When given, a screen that can show more detail gets the larger file
      as soon as that one is ready. Without it, the picture waits until it is near the screen. */
  sizes?: string
  className?: string
}) {
  const { width, height, widths, blur } = shots[src]
  const [sharp, setSharp] = useState<string>()

  useEffect(() => {
    if (!sizes) return
    let gone = false
    const sharpen = async () => {
      await fetchShot(src, 'high').decode()
      if (gone) return
      const img = new window.Image()
      img.sizes = sizes
      img.srcset = shots[src].widths.map((w) => `${file(src, w)} ${w}w`).join(', ')
      await img.decode()
      if (!gone) setSharp(img.currentSrc)
    }
    // Without the larger file, the small one simply stays
    sharpen().catch(() => {})
    return () => {
      gone = true
    }
  }, [src, sizes])

  return (
    // The files are ready in every size, so next/image would only add a wait
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={sharp ?? file(src, widths[0])}
      alt={alt}
      width={width}
      height={height}
      loading={sizes ? 'eager' : 'lazy'}
      decoding={sizes ? 'sync' : 'async'}
      style={{ aspectRatio: `${width} / ${height}`, background: blur ? `url(${blur}) 0 0 / cover` : undefined }}
      className={className}
    />
  )
}
