'use client'

import { useState } from 'react'
import Image, { type ImageProps } from 'next/image'

/**
 * next/image with a skeleton underneath. A quick image just appears; one that
 * took a while to arrive is uncovered with the same mask as the rest of the site.
 */
export default function SmartImage({ className = '', alt, ...props }: ImageProps) {
  const [state, setState] = useState<'wait' | 'quick' | 'slow'>('wait')

  return (
    <>
      {state !== 'quick' && <span aria-hidden className="skeleton" />}
      <Image
        {...props}
        alt={alt}
        className={`smart-image is-${state} ${className}`}
        onLoad={(e) => {
          const timing = performance.getEntriesByName(e.currentTarget.currentSrc).pop()
          setState(timing && timing.duration > 250 ? 'slow' : 'quick')
        }}
        onError={() => setState('quick')}
      />
    </>
  )
}
