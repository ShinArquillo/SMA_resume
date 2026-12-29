'use client'

import { useRef, useState } from 'react'
import { FiMail } from 'react-icons/fi'
import { person } from '@/lib/site'
import Avatar, { type AvatarHandle } from './Avatar'

const HELLO = 'Hi, I’m Sheena!'

/** The end of the story: an avatar that answers, and the way to write to me. */
export default function SayHi({ onFocus }: { onFocus: () => void }) {
  const avatar = useRef<AvatarHandle>(null)
  const mail = useRef<HTMLAnchorElement>(null)
  const taps = useRef(0)
  const [line, setLine] = useState(HELLO)

  /** Each tap gets the next answer. */
  const answer = () => {
    const turn = taps.current++ % 3
    if (turn === 0) {
      setLine('Nice to meet you!')
      avatar.current?.react('happy', { greet: true })
    } else if (turn === 1) {
      setLine('Let’s talk!')
      avatar.current?.react('wink', { lookAt: mail.current })
    } else {
      setLine(HELLO)
      avatar.current?.react('laugh', { greet: true, hop: true })
    }
  }

  return (
    <div className="say-hi" onFocus={(e) => (e.target as Element).matches(':focus-visible') && onFocus()}>
      {/* The hat that crossed the whole story lands on this head */}
      <button type="button" className="say-hi-me" data-land aria-label="Say hi to Sheena" onClick={answer}>
        <Avatar ref={avatar} host className="h-full w-full" />
      </button>
      <div className="flex flex-col items-start gap-2.5">
        <p className="say-hi-line" aria-live="polite">
          <span key={line}>{line}</span>
        </p>
        <a ref={mail} href={`mailto:${person.email}`} className="btn btn-primary">
          <FiMail aria-hidden className="text-lg" />
          Email me
        </a>
      </div>
    </div>
  )
}
