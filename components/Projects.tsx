'use client'

import { useEffect, useRef, useState } from 'react'
import { FiArrowUpRight, FiX } from 'react-icons/fi'
import Reveal from './Reveal'
import Shot, { fetchShot } from './Shot'
import SectionShell from './SectionShell'

/** Every project on the page. */
export type ProjectId =
  | 'tvp-site'
  | 'tvp-school'
  | 'tvp-hq'
  | 'tvp-portal'
  | 'tvp-ops'
  | 'tvp-logger'
  | 'doctors-dose'
  | 'furfriends'
  | 'hrms'
  | 'save-me'
  | 'dfb'
  | 'bookside'
  | 'thesis-sales'
  | 'rgo-lipa'
  | 'pharma'

type ProjectLink = {
  label: string
  href: string
  primary?: boolean
}

type Project = {
  id: ProjectId
  title: string
  tag: string
  summary: string
  description: string[]
  stack: string[]
  links?: ProjectLink[]
  /** Originals in public/images/projects. After adding or changing one: npm run shots */
  images: { src: string; alt: string }[]
}

const projects: Project[] = [
  {
    id: 'tvp-site',
    title: 'Tee Vision Printing Website',
    tag: 'Production · TVP',
    summary:
      'Live customer storefront: cleanup, UX, SEO, and Ads-informed improvements as part of the TVP team.',
    description: [
      'Custom apparel storefront with quotes and ecommerce, maintained as part of the TVP team.',
      'Cleanup, UX and performance fixes, technical SEO, and Ads / Clarity-driven changes.',
    ],
    stack: ['Full-Stack', 'SEO', 'Google Ads', 'Microsoft Clarity'],
    images: [
      {
        src: '/images/projects/tvp-site-home.png',
        alt: 'Tee Vision Printing live storefront homepage',
      },
    ],
    links: [{ label: 'Live site', href: 'https://www.teevisionprinting.com/', primary: true }],
  },
  {
    id: 'tvp-school',
    title: 'School Vision',
    tag: 'Production · TVP',
    summary:
      'Live platform where schools design merch, collect sizes, approve artwork, and run their own store.',
    description: [
      'One place for requests and quotes, size collection, artwork approvals, and order tracking, built for Tee Vision Printing.',
      'An AI design studio with previews on real products, and a branded storefront for each school.',
    ],
    stack: ['Next.js', 'Full-Stack', 'Ecommerce', 'Applied AI'],
    images: [
      {
        src: '/images/projects/school-vision-home.png',
        alt: 'School Vision homepage with the school dashboard',
      },
      {
        src: '/images/projects/school-vision-features.png',
        alt: 'School Vision tools: design studio, quotes, sizes, approvals, storefronts, and orders',
      },
      {
        src: '/images/projects/school-vision-studio.png',
        alt: 'School Vision AI design studio',
      },
      {
        src: '/images/projects/school-vision-store.png',
        alt: 'School Vision demo storefront for a school',
      },
    ],
    links: [
      { label: 'Live site', href: 'https://school.teevisionprinting.com/', primary: true },
      { label: 'Demo store', href: 'https://school.teevisionprinting.com/stjohns' },
    ],
  },
  {
    id: 'tvp-portal',
    title: 'TVP Employee Portal',
    tag: 'Production · TVP · PWA',
    summary:
      'Replaced a slow, disconnected clock-in tool for 15 staff: time tracking, availability, notes, and projects in one PWA.',
    description: [
      'One app for 15 staff: clock in/out, payslips by pay period, team availability, and shared notes.',
      'Owner, Admin, and Employee roles with approvals, on Supabase auth.',
    ],
    stack: ['React', 'PWA', 'Supabase', 'Role-Based Auth', 'Time Tracking'],
    images: [
      {
        src: '/images/projects/tvp-portal-clockin.png',
        alt: 'TVP Employee Portal: mobile clock in screen',
      },
      {
        src: '/images/projects/tvp-portal-calendar.png',
        alt: 'TVP Employee Portal: team calendar with notes',
      },
      {
        src: '/images/projects/tvp-portal-payslip.png',
        alt: 'TVP Employee Portal: payslip and hours by pay period',
      },
    ],
    links: [
      {
        label: 'Live demo',
        href: 'https://ositc2n8d74ljv.vercel.app/app/login',
        primary: true,
      },
    ],
  },
  {
    id: 'tvp-ops',
    title: 'TVP Ads & Ops Portal',
    tag: 'Production · TVP · Internal',
    summary:
      'Internal leads, Ads, and diagnostics portal: spend, funnel, traffic, and follow-up in one place.',
    description: [
      'Lead review, campaign performance, and paid-funnel and traffic diagnostics tied to Google Ads.',
      'Filters, exports, call import, and an error monitor. Live figures are blurred for privacy.',
    ],
    stack: ['Internal Tools', 'Google Ads', 'Analytics', 'Dashboards', 'Full-Stack'],
    images: [
      {
        src: '/images/projects/tvp-ops-overview.png',
        alt: 'TVP Ads & Ops Portal: performance overview (numbers blurred)',
      },
      {
        src: '/images/projects/tvp-ops-leads.png',
        alt: 'TVP Ads & Ops Portal: leads to review (numbers blurred)',
      },
      {
        src: '/images/projects/tvp-ops-diagnostics-ads.png',
        alt: 'TVP Ads & Ops Portal: paid funnel diagnostics (numbers blurred)',
      },
      {
        src: '/images/projects/tvp-ops-diagnostics-traffic.png',
        alt: 'TVP Ads & Ops Portal: traffic diagnostics (numbers blurred)',
      },
    ],
  },
  {
    id: 'tvp-hq',
    title: 'TVP HQ',
    tag: 'Production · TVP · Collaboration',
    summary:
      'Internal workspace where the sales team handles quotes, proofs, and orders in one place.',
    description: [
      'Sales pipeline, quote calculator, proofs, and finances in one workspace.',
      'Client emails, quotes, and proofs share one message thread per order.',
      'Built in collaboration with the Tee Vision Printing team.',
    ],
    stack: ['Full-Stack', 'CRM', 'Internal Tools', 'Sales Pipeline'],
    images: [
      {
        src: '/images/projects/tvp-hq-quote.png',
        alt: 'TVP HQ quote calculator: garment, print method, and total',
      },
      {
        src: '/images/projects/tvp-hq-messages.png',
        alt: 'TVP HQ messages: client emails, quotes, and proofs in one thread (test data)',
      },
    ],
  },
  {
    id: 'tvp-logger',
    title: 'TVP Business Logger',
    tag: 'Production · TVP · Chrome Extension',
    summary:
      'Expense tracker in the browser: take a screenshot, and a Discord bot adds up the costs.',
    description: [
      'Logs sales, expenses, and calls from any web page, and ties each one to an order in TVP HQ.',
      'Staff paste or capture a screenshot, and a Discord bot computes the expense automatically.',
      'Published on the Chrome Web Store. For now it is limited to Tee Vision Printing staff.',
    ],
    stack: ['Chrome Extension', 'Discord Bot', 'Automation', 'JavaScript'],
    images: [
      {
        src: '/images/projects/tvp-logger-cover.png',
        alt: 'TVP Business Logger, the expense form in the browser side panel',
      },
      {
        src: '/images/projects/tvp-logger-store.png',
        alt: 'TVP Business Logger on the Chrome Web Store, limited to staff for now',
      },
      {
        src: '/images/projects/tvp-logger-panel.png',
        alt: 'TVP Business Logger: expense form with screenshot capture',
      },
    ],
  },
  {
    id: 'bookside',
    title: 'Bookside',
    tag: 'Internship · TechEx',
    summary:
      'Marketplace UX for buyers and sellers: category shelves, seller analytics, and business insights.',
    description: [
      'Led information architecture and publishing workflows during the Tech Executive Labs internship.',
      'Designed the bookshelf category browser and Seller Center sales and product insights.',
    ],
    stack: ['UI/UX', 'Figma', 'Information Architecture', 'Dashboards'],
    images: [
      {
        src: '/images/projects/bookside-categories.png',
        alt: 'Bookside browse book categories: interactive shelf UI',
      },
      {
        src: '/images/projects/bookside-insights-sales.png',
        alt: 'Bookside Seller Center: Business Insights Sales view',
      },
      {
        src: '/images/projects/bookside-insights-products.png',
        alt: 'Bookside Seller Center: Business Insights Products view',
      },
    ],
    links: [
      {
        label: 'Live demo',
        href: 'https://drafts-fawn.vercel.app/bookside-category-responsive.html',
        primary: true,
      },
      {
        label: 'Figma prototype',
        href: 'https://www.figma.com/design/ApCErXp27wkEYFxLEeoMUe/Bookside-PROJECT?node-id=568-241&t=xyA3RZGKG74jNnMl-1',
      },
    ],
  },
  {
    id: 'hrms',
    title: 'PeopleConnect HRMS',
    tag: 'Personal Project · PHP',
    summary:
      'Full HR portal: attendance, leave, performance, activity reports, and admin analytics.',
    description: [
      'Employee self-service plus admin tools for attendance, leave, performance, and reports.',
      'Clock-in history, department attendance analytics, and filtered report views.',
    ],
    stack: ['PHP', 'HRMS', 'Attendance', 'Reports', 'Web Portal'],
    images: [
      {
        src: '/images/projects/hrms-landing.png',
        alt: 'PeopleConnect HRMS landing page',
      },
      {
        src: '/images/projects/hrms-dashboard.png',
        alt: 'PeopleConnect HRMS employee dashboard',
      },
      {
        src: '/images/projects/hrms-attendance.png',
        alt: 'PeopleConnect HRMS attendance records',
      },
      {
        src: '/images/projects/hrms-attendance-admin.png',
        alt: 'PeopleConnect HRMS attendance monitor for admins',
      },
      {
        src: '/images/projects/hrms-reports.png',
        alt: 'PeopleConnect HRMS reports and analytics',
      },
    ],
    links: [
      {
        label: 'Live demo',
        href: 'https://sma-projects.freedev.app/hrms/login.php',
        primary: true,
      },
    ],
  },
  {
    id: 'furfriends',
    title: 'FurFriends',
    tag: 'Client Commission · Applied AI',
    summary:
      'Pet health app for cat and dog owners: records, care reminders, vet finder, and an AI assistant.',
    description: [
      'Keeps each pet\'s profile, medical history, vaccinations, and vet documents in one app that installs on a phone and works offline.',
      'Care reminders, first-aid guides, and a map of nearby vet clinics.',
      'A small AI model trained for the app answers care questions from checked sources, in English or Tagalog. It is a pilot and does not replace a vet.',
    ],
    stack: ['React', 'PWA', 'Supabase', 'Applied AI', 'Maps'],
    images: [
      {
        src: '/images/projects/furfriends-home.png',
        alt: 'FurFriends home: four pets, their records, and the care due today (sample data)',
      },
      {
        src: '/images/projects/furfriends-chat.png',
        alt: 'FurFriends chat: an emergency alert and checked advice after a dog ate chocolate',
      },
      {
        src: '/images/projects/furfriends-profile.png',
        alt: 'FurFriends pet profile with a health check (sample data)',
      },
      {
        src: '/images/projects/furfriends-first-aid.png',
        alt: 'FurFriends first-aid guide for heatstroke',
      },
    ],
    links: [{ label: 'Live demo', href: 'https://furfriends-black.vercel.app/', primary: true }],
  },
  {
    id: 'dfb',
    title: 'DFB Smart Shop',
    tag: 'Client Commission · Project Lead',
    summary:
      'Glass & aluminum ecommerce: visual search, quotes, inventory, and rider tracking.',
    description: [
      'Catalog, custom-size quotes, inventory, orders, and live rider tracking for DFB Glass & Aluminum.',
      'Photo search (MobileNet + KNN) that lets customers find parts from a picture.',
    ],
    stack: ['Project Lead', 'Full-Stack', 'Applied AI', 'Visual Search', 'Maps'],
    images: [
      {
        src: '/images/projects/dfb-home.png',
        alt: 'DFB Smart Shop homepage: glass and aluminum ecommerce',
      },
      {
        src: '/images/projects/dfb-visual-search.png',
        alt: 'DFB Smart Shop visual search: find parts with a photo',
      },
      {
        src: '/images/projects/dfb-rider-tracking.png',
        alt: 'DFB Smart Shop rider tracking map for deliveries',
      },
    ],
    links: [{ label: 'Live demo', href: 'https://dfbsupply.store/', primary: true }],
  },
  {
    id: 'thesis-sales',
    title: 'Automated Sales & Inventory',
    tag: 'University Capstone · Project Lead',
    summary:
      'Pharmacy POS and inventory across 690+ medicines: sales, expiry tracking, Prophet sales forecasting, and an AI assistant. Live demo online.',
    description: [
      'POS, inventory, and expiry tracking across 690+ medicines with manager and staff portals.',
      'Per-product Prophet forecasting, waste analytics, and an AI pharmacy assistant.',
    ],
    stack: [
      'Project Lead',
      'Flask',
      'PostgreSQL',
      'Supabase',
      'Prophet Forecasting',
      'Applied AI',
      'POS',
    ],
    images: [
      {
        src: '/images/projects/phoebe-landing.jpg',
        alt: 'Automated Sales & Inventory (Phoebe) live demo',
      },
      {
        src: '/images/projects/phoebe-pos.png',
        alt: 'Phoebe Drugstore POS: product catalog with pricing and live stock levels',
      },
      {
        src: '/images/projects/phoebe-forecasting.png',
        alt: 'Phoebe Drugstore sales forecasting: Prophet model accuracy, MAPE, and predicted versus actual units',
      },
      {
        src: '/images/projects/phoebe-sustainability.png',
        alt: 'Phoebe Drugstore sustainability analytics: score breakdown for expiry risk, waste, and turnover',
      },
      {
        src: '/images/projects/phoebe-ai-assistant.png',
        alt: 'Phoebe Drugstore AI pharmacy assistant with smart search and inventory lookups',
      },
      {
        src: '/images/projects/phoebe-support.png',
        alt: 'Phoebe Drugstore support ticket with threaded manager and staff conversation',
      },
    ],
    links: [
      {
        label: 'Live demo',
        href: 'https://phoebefrontend.vercel.app/',
        primary: true,
      },
    ],
  },
  {
    id: 'save-me',
    title: 'SaveME',
    tag: 'School · Project Lead',
    summary:
      'Personal finance goal setter: track money flow, savings, and reports. Led the school team from design through build.',
    description: [
      'Led the team from Figma design to a live PHP portal for savings goals and money in/out.',
      'Dashboard charts, activity distribution, and downloadable reports.',
    ],
    stack: ['Project Lead', 'PHP', 'UI/UX', 'Figma', 'Dashboards'],
    images: [
      {
        src: '/images/projects/saveme-home.png',
        alt: 'SaveME landing page: personal finance goal setter',
      },
      {
        src: '/images/projects/saveme-dashboard.png',
        alt: 'SaveME dashboard with activity distribution chart',
      },
      {
        src: '/images/projects/saveme-reports.png',
        alt: 'SaveME reports and analytics with money in vs money out',
      },
    ],
    links: [
      {
        label: 'Live demo',
        href: 'https://sma-projects.freedev.app/SAVE_ME/pages/home.php',
        primary: true,
      },
      {
        label: 'Figma prototype',
        href: 'https://www.figma.com/design/YpFcZkrzabw3phCDMu83QF/SAVE_ME-PROJECT?node-id=677-21330&t=xyA3RZGKG74jNnMl-1',
      },
    ],
  },
  {
    id: 'doctors-dose',
    title: 'Doctors Dose',
    tag: 'Collab · Dubai',
    summary: 'Doctor-formulated skincare product: admin interface and API support.',
    description: [
      'Side project with other developers for a doctor-formulated skincare brand.',
      'Contributed to the admin interface and API.',
    ],
    stack: ['Admin Interface', 'API', 'Full-Stack'],
    images: [
      {
        src: '/images/projects/doctorsdose-home.png',
        alt: 'Doctors Dose skincare storefront homepage',
      },
    ],
    links: [{ label: 'Live site', href: 'https://www.doctorsdose.co.uk/', primary: true }],
  },
  {
    id: 'pharma',
    title: 'Pharma Dashboard',
    tag: 'School Project',
    summary: 'Flask pharmaceutical sales dashboard with CSV upload and demo authentication.',
    description: [
      'Upload a sales CSV and explore revenue over time and current inventory levels.',
      'Date, category, and product filters with export. Demo login provided.',
    ],
    stack: ['Flask', 'Python', 'Dashboards', 'CSV'],
    images: [
      {
        src: '/images/projects/pharma-dashboard.png',
        alt: 'Pharma Dashboard: filters, daily revenue line chart, and inventory levels by product',
      },
    ],
    links: [
      {
        label: 'Live demo',
        href: 'https://flask-3zr9.onrender.com/',
        primary: true,
      },
    ],
  },
  {
    id: 'rgo-lipa',
    title: 'RGO Lipa Desktop App',
    tag: 'Software Application · C#',
    summary:
      'Windows desktop application for RGO Lipa operations: admin accounts, orders, announcements, and feedback.',
    description: [
      'C# WinForms app for campus organization workflows: accounts, orders, announcements, FAQ, feedback.',
      'Source available on GitHub.',
    ],
    stack: ['C#', 'WinForms', 'Desktop App', '.NET'],
    images: [
      {
        src: '/images/projects/rgo-admin-login.png',
        alt: 'RGO Lipa Desktop App: admin login',
      },
    ],
    links: [
      {
        label: 'GitHub repo',
        href: 'https://github.com/ShinArquillo/RGO_LIPA_FINALPROJECT',
        primary: true,
      },
    ],
  },
]

/** The owner's own order for the gallery. */
const ORDER: ProjectId[] = [
  'tvp-site',
  'tvp-school',
  'tvp-hq',
  'tvp-portal',
  'tvp-ops',
  'tvp-logger',
  'doctors-dose',
  'furfriends',
  'hrms',
  'save-me',
  'dfb',
  'bookside',
  'thesis-sales',
  'rgo-lipa',
  'pharma',
]

/** Screenshot used on the card when the first one is not landscape. */
const COVER: Record<string, number> = { 'tvp-portal': 1 }

/** Card-shaped versions, for pages a plain crop would cut or push off centre. */
const CARD: Record<string, string> = {
  'doctors-dose': '/images/projects/doctorsdose-card.png',
  'save-me': '/images/projects/saveme-card.png',
  'rgo-lipa': '/images/projects/rgo-card.png',
}

/** Centred pages are cropped evenly; the rest keep their left edge and menu. */
const CENTRED = [
  'thesis-sales',
  'tvp-site',
  'tvp-school',
  'tvp-logger',
  'doctors-dose',
  'hrms',
  'save-me',
  'rgo-lipa',
]

const ordered = ORDER.map((id) => projects.find((p) => p.id === id)!)

const cover = (project: Project) => CARD[project.id] ?? project.images[COVER[project.id] ?? 0].src

/** Width of a screenshot in the project window. */
const SHEET_SIZES = '(max-width: 1023px) calc(100vw - 4.5rem), 700px'

/** Everything one project's window shows, ready before it opens. */
function fetchProject(project: Project) {
  project.images.forEach(({ src }, i) => {
    const img = fetchShot(src, 'high')
    // The ones in view first are unpacked too
    if (i < 2) img.decode().catch(() => {})
  })
}

/** The whole gallery, under 1 MB, a few files at a time: the cards, each project's first
    screenshot, each one's second, and so on. */
async function fetchGallery(stopped: () => boolean) {
  const queue = ordered.map(cover)
  const most = Math.max(...ordered.map((project) => project.images.length))
  for (let i = 0; i < most; i++) {
    for (const { images } of ordered) if (images[i]) queue.push(images[i].src)
  }
  const worker = async () => {
    for (let next = queue.shift(); next && !stopped(); next = queue.shift()) {
      const img = fetchShot(next, 'low')
      if (img.complete) continue
      await new Promise((done) => {
        img.addEventListener('load', done, { once: true })
        img.addEventListener('error', done, { once: true })
      })
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker))
}

type NetInfo = { saveData?: boolean; effectiveType?: string }

/** Data saver or a very slow line: only fetch what the visitor goes for. */
function sparing() {
  const net = (navigator as Navigator & { connection?: NetInfo }).connection
  return !!net?.saveData || /2g/.test(net?.effectiveType ?? '')
}

export const projectTitle = (id: ProjectId) => projects.find((p) => p.id === id)!.title

/** Opens a project's window from another section. */
export const openProject = (id: ProjectId) =>
  window.dispatchEvent(new CustomEvent('site:open-project', { detail: id }))

/** Tall screenshots sit side by side in the project window. */
const PORTRAIT = /tvp-portal-(clockin|payslip)|tvp-logger-panel|bookside-/

/** One gallery tile: a clean screenshot with its name below. All of it is clickable. */
function ProjectTile({
  project,
  onOpen,
}: {
  project: Project
  onOpen: () => void
}) {
  // Small cards only have room for the first part of the tag
  const kind = project.tag.split(' · ')[0]
  const ready = () => fetchProject(project)

  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={ready}
      onFocus={ready}
      aria-label={`View project: ${project.title}`}
      className="card"
    >
      <span
        className="panel relative block aspect-[7/5] overflow-hidden !p-0 max-sm:rounded-[1.25rem]"
      >
        <Shot
          src={cover(project)}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover ${CENTRED.includes(project.id) ? 'object-top' : 'object-left-top'}`}
        />
      </span>
      <span className="mt-3 flex items-start gap-3 px-1 sm:mt-4">
        <span className="min-w-0 grow text-balance">
          <span className="block text-[0.9375rem] font-bold leading-snug lg:text-base">{project.title}</span>
          <span className="t-small mt-0.5 block max-lg:!text-[0.8125rem]">
            {kind}
            <span className="max-lg:hidden">{project.tag.slice(kind.length)}</span>
          </span>
        </span>
        <FiArrowUpRight aria-hidden className="card-arrow" />
      </span>
    </button>
  )
}

function ProjectSheet({
  project,
  onClose,
  onStep,
}: {
  project: Project
  onClose: () => void
  onStep: (by: 1 | -1) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const images = project.images ?? []
  const wide = images.filter((img) => !PORTRAIT.test(img.src))
  const tall = images.filter((img) => PORTRAIT.test(img.src))

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    closeRef.current?.focus({ preventScroll: true })
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  const shot = (img: { src: string; alt: string }) => (
    <figure key={img.src}>
      <div className="media">
        <Shot src={img.src} alt={img.alt} sizes={SHEET_SIZES} className="h-auto w-full" />
      </div>
      <figcaption className="t-small mt-2">{img.alt}</figcaption>
    </figure>
  )

  return (
    <dialog
      ref={ref}
      data-lenis-prevent
      aria-labelledby="project-sheet-title"
      onClose={onClose}
      // A click on the dialog element itself is a click on the backdrop.
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      className="sheet"
    >
      {/* Phones scroll everything together. From lg the text stays put and only
          the screenshots scroll. */}
      <div
        key={project.id}
        className="thin-scroll flex h-full flex-col overflow-y-auto overscroll-contain lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:overflow-hidden"
      >
        <div className="thin-scroll p-5 md:p-8 lg:overflow-y-auto">
          <p className="t-small pr-16 lg:pr-0">{project.tag}</p>
          <h3 id="project-sheet-title" className="t-section mt-2 pr-14 !text-[clamp(1.375rem,6.9vw,1.75rem)] lg:pr-0">
            {project.title}
          </h3>
          <p className="mt-4 text-muted">{project.summary}</p>
          <ul className="bullets mt-6">
            {project.description.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mt-6 font-semibold">Built with</p>
          <p className="mt-1 text-muted">{project.stack.join(', ')}</p>
          {project.links && (
            <div className="mt-8 flex flex-wrap gap-3">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`btn ${link.primary ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
          <div className="mt-8 flex gap-3 border-t border-line pt-6">
            <button type="button" onClick={() => onStep(-1)} className="btn btn-secondary">
              Previous
            </button>
            <button type="button" onClick={() => onStep(1)} className="btn btn-secondary">
              Next
            </button>
          </div>
        </div>

        <div
          tabIndex={0}
          role="group"
          aria-label="Screenshots"
          className="thin-scroll space-y-8 p-5 pt-0 md:p-8 md:pt-0 lg:overflow-y-auto lg:pl-0 lg:pr-24 lg:pt-8"
        >
          {images.length === 0 && (
            <p className="text-muted">No screenshots for this one. The source is on GitHub.</p>
          )}
          {wide.map(shot)}
          {tall.length > 0 && <div className="grid items-start gap-6 sm:grid-cols-2">{tall.map(shot)}</div>}
        </div>
      </div>

      <button
        type="button"
        ref={closeRef}
        aria-label="Close project"
        onClick={() => ref.current?.close()}
        className="btn btn-secondary btn-icon absolute right-4 top-4 !bg-paper-raised md:right-6 md:top-6"
      >
        <FiX aria-hidden />
      </button>
    </dialog>
  )
}

export default function Projects() {
  const [open, setOpen] = useState<number | null>(null)

  // Fetch every screenshot before anyone asks, as soon as the opening scene has all its
  // frames or has left the screen (HeroFrames.tsx)
  useEffect(() => {
    if (sparing()) return
    let gone = false
    const start = () => void fetchGallery(() => gone)
    window.addEventListener('site:hero-idle', start, { once: true })
    return () => {
      gone = true
      window.removeEventListener('site:hero-idle', start)
    }
  }, [])

  // With a window open, Previous and Next are ready as well
  useEffect(() => {
    if (open === null) return
    for (const by of [0, 1, -1]) fetchProject(ordered[(open + by + ordered.length) % ordered.length])
  }, [open])

  useEffect(() => {
    const onOpen = (e: Event) => {
      const i = ORDER.indexOf((e as CustomEvent<ProjectId>).detail)
      if (i >= 0) setOpen(i)
    }
    window.addEventListener('site:open-project', onOpen)
    return () => window.removeEventListener('site:open-project', onOpen)
  }, [])

  return (
    <SectionShell
      id="projects"
      title="Projects"
      caption="Production systems, client commissions, and academic builds. Select one to see its screenshots."
    >
      {/* 15 tiles: 5 rows of 3, the first 2 all from the current job. On phones the
          first is full width, then 7 rows of 2. */}
      <ul className="projects grid grid-cols-2 gap-x-3 gap-y-6 min-[540px]:grid-cols-3 sm:gap-x-4 sm:gap-y-8 lg:gap-x-6 lg:gap-y-10">
        {ordered.map((project, i) => (
          <li
            key={project.id}
            className={i === 0 ? 'max-[539px]:col-span-2' : ''}
          >
            <Reveal delay={(i % 3) * 90}>
              <ProjectTile project={project} onOpen={() => setOpen(i)} />
            </Reveal>
          </li>
        ))}
      </ul>

      {open !== null && (
        <ProjectSheet
          project={ordered[open]}
          onClose={() => setOpen(null)}
          onStep={(by) =>
            setOpen((i) => ((i ?? 0) + by + ordered.length) % ordered.length)
          }
        />
      )}
    </SectionShell>
  )
}
