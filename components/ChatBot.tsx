'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiArrowUp, FiX } from 'react-icons/fi'
import Avatar from './Avatar'
import { findTopic, followUps, topics, welcome } from '@/lib/chat'
import { useStill } from '@/lib/useStill'

/** One question and its answer. The answer is missing while the dots show. */
type Exchange = { question: string; topic: string; ready: boolean }

function Answer({ id, onLeave }: { id: string; onLeave: () => void }) {
  const { lead, points, links } = topics[id]
  return (
    <div>
      <p>{lead}</p>
      {points && (
        <ul className="chat-points">
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
      {links && (
        <p className="mt-1 flex flex-wrap gap-x-4">
          {links.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              className="link"
              onClick={href.startsWith('#') ? onLeave : undefined}
              {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
            >
              {label}
            </a>
          ))}
        </p>
      )}
    </div>
  )
}

function Questions({ ids, onAsk }: { ids: string[]; onAsk: (id: string) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {ids.map((id) => (
        <button key={id} type="button" onClick={() => onAsk(id)} className="chat-ask">
          {topics[id].ask}
        </button>
      ))}
    </div>
  )
}

export default function ChatBot() {
  const [open, setOpen] = useState(false)
  const reduce = useStill()
  const [exchanges, setExchanges] = useState<Exchange[]>([])
  const [input, setInput] = useState('')
  const logRef = useRef<HTMLDivElement>(null)
  const lastRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const keyRef = useRef<HTMLButtonElement>(null)
  const last = exchanges[exchanges.length - 1]
  const typing = last ? !last.ready : false
  /** Just after an answer came in: the avatar is still saying it. */
  const [talking, setTalking] = useState(false)
  const [hovered, setHovered] = useState(false)

  // Each new question goes to the top, so its answer is read from the first line
  useEffect(() => {
    if (!open || !exchanges.length || !logRef.current || !lastRef.current) return
    logRef.current.scrollTo({ top: lastRef.current.offsetTop, behavior: reduce ? 'auto' : 'smooth' })
  }, [open, exchanges.length, reduce])

  useEffect(() => {
    if (!typing) return
    const timer = window.setTimeout(
      () => {
        setExchanges((all) => all.map((e) => (e.ready ? e : { ...e, ready: true })))
        setTalking(true)
      },
      400
    )
    return () => window.clearTimeout(timer)
  }, [typing])

  useEffect(() => {
    if (!talking) return
    const timer = window.setTimeout(() => setTalking(false), 1800)
    return () => window.clearTimeout(timer)
  }, [talking])

  const close = () => {
    // The panel goes away, so focus inside it returns to the avatar
    if (panelRef.current?.contains(document.activeElement)) keyRef.current?.focus()
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const ask = (question: string, topic: string) => {
    if (typing) return
    setExchanges((all) => [...all, { question, topic, ready: false }])
  }

  const askTopic = (id: string) => {
    ask(topics[id].ask, id)
    // The button just pressed goes away; keep the keyboard inside the chat
    logRef.current?.focus({ preventScroll: true })
  }

  return (
    <>
      {/* The avatar speaks: closed it holds a small bubble, open the bubble is the chat */}
      <button
        ref={keyRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label={open ? 'Close chat' : 'Chat with me'}
        aria-expanded={open}
        onPointerEnter={(e) => setHovered(e.pointerType === 'mouse')}
        onPointerLeave={() => setHovered(false)}
        className="chat-key"
      >
        <Avatar
          className="h-full w-full"
          mood={open && typing ? 'think' : open && talking ? 'talk' : open || hovered ? 'happy' : 'rest'}
        />
        <span aria-hidden className={`chat-hint ${open ? 'is-gone' : ''}`}>
          <i />
          <i />
          <i />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            data-lenis-prevent
            initial={{ opacity: 0, scale: reduce ? 1 : 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.92, transition: { duration: 0.15 } }}
            transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="chat-box"
          >
            <div className="flex shrink-0 items-center justify-between py-2 pl-5 pr-2">
              <p className="font-bold">Ask about Sheena</p>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="flex h-11 w-11 items-center justify-center rounded-full text-xl text-muted transition-colors hover:text-ink"
              >
                <FiX aria-hidden />
              </button>
            </div>

            <div
              ref={logRef}
              role="log"
              aria-label="Conversation"
              tabIndex={0}
              className="chat-log thin-scroll"
            >
              <div className="pb-4">
                <p>{welcome.lead}</p>
                {!last && <Questions ids={welcome.next} onAsk={askTopic} />}
              </div>

              {exchanges.map((e, i) => {
                const isLast = i === exchanges.length - 1
                return (
                  <div key={i} ref={isLast ? lastRef : undefined} className={isLast ? 'min-h-full pb-4' : 'pb-5'}>
                    <p className="chat-question">{e.question}</p>
                    {e.ready ? (
                      <Answer id={e.topic} onLeave={close} />
                    ) : (
                      <div className="flex gap-1 py-2" aria-hidden>
                        {[0, 1, 2].map((d) => (
                          <span
                            key={d}
                            className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted"
                            style={{ animationDelay: `${d * 0.15}s` }}
                          />
                        ))}
                      </div>
                    )}
                    {isLast && e.ready && (
                      <Questions ids={followUps(e.topic, exchanges.map((x) => x.topic))} onAsk={askTopic} />
                    )}
                  </div>
                )
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                const question = input.trim()
                if (!question || typing) return
                ask(question, findTopic(question))
                setInput('')
              }}
              className="chat-field m-3 mt-2 flex shrink-0 items-center gap-2 rounded-full p-1"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question"
                aria-label="Message"
                maxLength={200}
                className="h-11 min-w-0 flex-1 bg-transparent pl-4 pr-2 text-base outline-none text-ink placeholder:text-muted"
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={!input.trim()}
                className="btn btn-primary btn-icon !h-11 !w-11"
              >
                <FiArrowUp />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
