import Link from 'next/link'
import { FiArrowUpRight } from 'react-icons/fi'
import { person } from '@/lib/site'
import AnimatedHeading from './AnimatedHeading'

const profiles = [
  { label: 'LinkedIn', href: person.linkedin },
  { label: 'GitHub', href: person.github },
  { label: 'OnlineJobs.ph', href: person.onlineJobs },
]

/** The close, alone on its own screen: one line as wide as the page, a sentence
    and two buttons, in the warm light the page has been moving toward. */
export default function Footer() {
  return (
    <footer id="contact" className="close">
      <div className="container-page flex flex-1 flex-col">
        <div className="flex flex-1 flex-col justify-center md:items-center md:text-center">
          <div className="close-frame w-full">
            <AnimatedHeading text="Let’s work together" className="close-title" />
          </div>
          <p className="mt-6 text-balance text-lg text-muted md:mt-8">
            Open to full-time <span className="whitespace-nowrap">full-stack</span> or data analyst roles, onsite,
            hybrid, or remote.
          </p>
          <div className="mt-10 flex flex-wrap gap-2.5 short:!mt-6 min-[360px]:gap-3 sm:gap-4">
            <a href={`mailto:${person.email}`} className="btn btn-primary btn-close">
              Email me
              <FiArrowUpRight aria-hidden className="text-lg" />
            </a>
            <Link href="/resume" className="btn btn-secondary btn-close">
              View resume
            </Link>
          </div>
        </div>

        {/* Clear of the chat button: the links sit above it on phones, beside it from md */}
        <div className="flex flex-col-reverse gap-x-6 gap-y-2 pb-6 pt-10 md:flex-row md:items-center md:justify-between md:pb-8 md:pr-28 min-[1440px]:pr-0">
          <p className="t-small">
            © {new Date().getFullYear()} {person.name}
          </p>
          <ul className="flex flex-wrap gap-x-6 text-sm">
            {profiles.map((p) => (
              <li key={p.href}>
                <a href={p.href} target="_blank" rel="noopener noreferrer" className="link">
                  {p.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
