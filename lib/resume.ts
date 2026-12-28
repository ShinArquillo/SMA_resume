/**
 * Single source for every resume. Each version is a tab on /resume, a PDF in
 * public/ (`npm run resume:pdf`) and a Word file (`python scripts/tailored-resumes.py`),
 * so the page and the files cannot drift apart.
 *
 * Written for applicant tracking systems: plain words, plain punctuation, tool
 * names spelled the way job posts spell them. Only claims that are true, and only
 * skills Sheena can explain in an interview. Every version is one page, and everything
 * except the summary has to fit on one printed line; the PDF script checks.
 */
export type ResumeEntry = {
  title: string
  /** Employer, client or school, then place and dates. Printed on one plain line. */
  facts: string[]
  link?: { label: string; href: string }
  bullets: string[]
}

export type ResumeVersion = {
  /** Last part of the address: /resume/data-analyst. Empty for /resume itself. */
  slug: string
  tab: string
  title: string
  /** File name of the PDF and the Word copy, without the extension. */
  file: string
  /** Many projects, one line each, instead of a few with a bullet. */
  brief?: boolean
  summary: string
  skills: { label: string; items: string }[]
  experience: ResumeEntry[]
  projects: ResumeEntry[]
}

// ── Facts shared by every version ───────────────────────────────────────────
const teeVision = {
  title: 'Full-Stack Developer',
  facts: ['Tee Vision Printing', 'Philadelphia, PA, USA (Remote)', 'April 2026 - Present'],
}
const freelance = {
  title: 'Freelance Full-Stack Developer',
  facts: ['Self-Employed', 'Philippines (Remote)', 'January 2025 - Present'],
}
const intern = {
  title: 'Product and Innovation Intern',
  facts: ['Tech Executive Labs I.T. Solutions', 'Batangas, Philippines (Hybrid)', 'February 2026 - May 2026'],
}
const support: ResumeEntry = {
  title: 'Customer Service Representative',
  facts: ['Alorica (Amazon Account)', 'Lipa City, Philippines', 'June 2025 - August 2025'],
  bullets: ['Resolved many customer issues within SLA targets and earned team commendations and incentives.'],
}

const dashboard = 'Built an internal dashboard that shows leads, ad spend, and Google Ads results in one place.'
const expenses = 'Created a Chrome extension and a Discord bot that compute and log expenses from a screenshot.'
const crm = 'Worked with the team on an internal CRM system where sales staff handle quotes, proofs, and orders.'
const costs = 'Reduced operating costs by consolidating hosting and cleaning up a fragmented codebase.'

const databases = 'MySQL (XAMPP), PostgreSQL, Supabase'
const hosting = 'Vercel, Render, Railway, Hostinger, Hawk Host, AWS (Basic)'

const links = {
  dfb: { label: 'dfbsupply.store', href: 'https://dfbsupply.store' },
  phoebe: { label: 'phoebefrontend.vercel.app', href: 'https://phoebefrontend.vercel.app' },
  doctors: { label: 'doctorsdose.co.uk', href: 'https://www.doctorsdose.co.uk' },
  hrms: { label: 'sma-projects.freedev.app/hrms', href: 'https://sma-projects.freedev.app/hrms/login.php' },
  saveme: { label: 'sma-projects.freedev.app/SAVE_ME', href: 'https://sma-projects.freedev.app/SAVE_ME/pages/home.php' },
  pharma: { label: 'flask-3zr9.onrender.com', href: 'https://flask-3zr9.onrender.com' },
  // FurFriends gets its link (furfriends-black.vercel.app) once that site is back on
}

export const education: ResumeEntry = {
  title: 'Bachelor of Science in Information Technology, Major in Business Analytics',
  facts: ['Batangas State University', 'Lipa City, Philippines', 'Graduated 2026'],
  bullets: ["Dean's List Scholar and Capstone Project Lead."],
}

// ── Versions, in tab order ──────────────────────────────────────────────────
export const versions: ResumeVersion[] = [
  {
    slug: '',
    tab: 'General',
    title: 'Full-Stack Developer and Data Analyst',
    file: 'Resume_Sheena_Mae_Arquillo',
    brief: true,
    summary:
      'Full-stack developer and data analyst who builds business systems, online stores, and dashboards for clients in the Philippines, the United States, and Dubai. BSIT graduate, Major in Business Analytics.',
    skills: [
      { label: 'Languages', items: 'JavaScript, Python, SQL, PHP, C#, HTML, CSS' },
      { label: 'Web Development', items: 'React, Next.js, Flask, REST APIs, Progressive Web Apps, Chrome Extensions' },
      { label: 'Databases', items: databases },
      { label: 'Hosting', items: hosting },
      { label: 'Data Analysis', items: 'Microsoft Excel, Power BI (Basic), SQL Reporting, Data Cleaning, Sales Forecasting' },
      { label: 'AI Tools', items: 'Claude Code, Cursor, Copilot, MCP, Prompt Engineering, API Integration' },
      { label: 'Marketing', items: 'Google Ads, Conversion Tracking, Technical SEO, Microsoft Clarity' },
      { label: 'Tools and Methods', items: 'Git, GitHub, Figma, QA Testing, User Acceptance Testing (UAT)' },
    ],
    experience: [
      {
        ...teeVision,
        bullets: [
          'Built the employee portal (React, Supabase) that 15 staff use, with login and role-based access.',
          'Built School Vision (school.teevisionprinting.com), a Next.js platform where schools order apparel.',
          dashboard,
          expenses,
          'Maintain teevisionprinting.com (bug fixes, page speed, technical SEO) and manage Google Ads.',
        ],
      },
      {
        ...freelance,
        bullets: ['Lead client projects from requirements to testing and launch.'],
      },
      {
        ...intern,
        bullets: ['Designed the category browser and seller analytics screens for Bookside, an online book marketplace.'],
      },
      support,
    ],
    projects: [
      {
        title: 'DFB Smart Shop',
        facts: ['React, TypeScript, Supabase'],
        link: links.dfb,
        bullets: ['Client store with photo search and inventory'],
      },
      {
        title: 'FurFriends',
        facts: ['React, Supabase'],
        bullets: ['Client pet health app with records, reminders, and an AI assistant'],
      },
      {
        title: 'Automated Sales and Inventory',
        facts: ['Python, Flask'],
        link: links.phoebe,
        bullets: ['Pharmacy POS with forecasts'],
      },
      {
        title: 'Doctors Dose',
        facts: ['REST API'],
        link: links.doctors,
        bullets: ['Admin interface of a Dubai skincare store, built with a team'],
      },
      {
        title: 'PeopleConnect HRMS',
        facts: ['PHP'],
        link: links.hrms,
        bullets: ['Attendance, leave, and performance system'],
      },
      {
        title: 'SaveME',
        facts: ['PHP, MySQL'],
        link: links.saveme,
        bullets: ['Personal finance site with savings goals'],
      },
      {
        title: 'Pharma Dashboard',
        facts: ['Python, Flask'],
        link: links.pharma,
        bullets: ['Sales and inventory dashboard from CSV files'],
      },
    ],
  },
  {
    slug: 'full-stack-developer',
    tab: 'Developer',
    title: 'Full-Stack Developer',
    file: 'Sheena_Mae_Arquillo_Full_Stack_Developer',
    summary:
      'Full-stack developer who builds business systems and ecommerce stores for clients in the Philippines, the United States, and Dubai. Built the React portal that 15 staff at Tee Vision Printing use for time tracking and payslips, and a live Next.js platform where schools order custom apparel.',
    skills: [
      { label: 'Languages', items: 'JavaScript, Python, PHP, C#, SQL, HTML, CSS' },
      { label: 'Web Development', items: 'React, Next.js, Flask, REST APIs, Progressive Web Apps, Chrome Extensions' },
      { label: 'Databases', items: databases },
      { label: 'Hosting', items: hosting },
      { label: 'AI Tools', items: 'Claude Code, Cursor, Copilot, MCP, Prompt Engineering' },
      { label: 'Tools and Methods', items: 'Git, GitHub, Figma, QA Testing, User Acceptance Testing (UAT)' },
    ],
    experience: [
      {
        ...teeVision,
        bullets: [
          'Built the employee portal (React, Supabase) that 15 staff use, with login and role-based access.',
          'Built School Vision (school.teevisionprinting.com) with Next.js, for quotes, artwork, and school stores.',
          expenses,
          crm,
        ],
      },
      { ...freelance, bullets: ['Lead client projects from requirements to testing and launch.'] },
      {
        ...intern,
        bullets: ['Designed the category browser and seller analytics screens for Bookside, an online book marketplace.'],
      },
      support,
    ],
    projects: [
      {
        title: 'DFB Smart Shop',
        facts: ['React, TypeScript, Supabase'],
        link: links.dfb,
        bullets: ['Led a live client store with photo search, custom quotes, inventory, and delivery tracking.'],
      },
      {
        title: 'FurFriends',
        facts: ['React, Supabase'],
        bullets: ['Built a client pet health app with medical records, care reminders, and an AI assistant (pilot).'],
      },
      {
        title: 'Automated Sales and Inventory System',
        facts: ['Python, Flask, Supabase'],
        link: links.phoebe,
        bullets: ['Built a pharmacy point of sale (POS) with stock and expiry tracking for more than 690 medicines.'],
      },
      {
        title: 'Doctors Dose',
        facts: ['REST API'],
        link: links.doctors,
        bullets: ['Worked with other developers on the admin interface and API of a live Dubai skincare store.'],
      },
    ],
  },
  {
    slug: 'data-analyst',
    tab: 'Data Analyst',
    title: 'Data Analyst',
    file: 'Sheena_Mae_Arquillo_Data_Analyst',
    summary:
      'Business Analytics graduate who works with Excel, SQL, and Python. Built the internal dashboard that shows leads, ad spend, and Google Ads results at Tee Vision Printing, and a capstone system that forecasts sales for a pharmacy with more than 690 medicines.',
    skills: [
      { label: 'Data Analysis', items: 'Microsoft Excel, SQL, Python, Power BI (Basic), Data Cleaning' },
      { label: 'Reporting', items: 'Dashboards, SQL Reporting, Sales Forecasting (Prophet)' },
      { label: 'Databases', items: databases },
      { label: 'Marketing Analytics', items: 'Google Ads, Conversion Tracking, Microsoft Clarity' },
      { label: 'AI Tools', items: 'Claude Code, Cursor, Copilot, Prompt Engineering' },
      { label: 'Tools and Methods', items: 'Git, GitHub, Requirements Gathering, Process Mapping' },
    ],
    experience: [
      {
        ...teeVision,
        bullets: [
          dashboard,
          'Track campaign results and conversions in Google Ads, and visitor behavior in Microsoft Clarity.',
          expenses,
          'Built the employee portal that 15 staff use for time tracking and payslips.',
          costs,
        ],
      },
      {
        ...freelance,
        bullets: ['Lead client projects from requirements to testing and launch, including inventory and order systems.'],
      },
      {
        ...intern,
        bullets: ['Designed seller analytics screens for an online book marketplace, including the sales funnel.'],
      },
      support,
    ],
    projects: [
      {
        title: 'Automated Sales and Inventory System',
        facts: ['Python, PostgreSQL, Prophet'],
        link: links.phoebe,
        bullets: ['Led a capstone that forecasts sales per product and reports waste, expiry, and stock to reorder.'],
      },
      {
        title: 'Pharma Dashboard',
        facts: ['Python, Flask'],
        link: links.pharma,
        bullets: ['Built a dashboard that turns CSV sales files into revenue and inventory by date and product.'],
      },
      {
        title: 'PeopleConnect HRMS',
        facts: ['PHP'],
        link: links.hrms,
        bullets: ['Built reports for attendance, leave, and performance, with department analytics and filters.'],
      },
    ],
  },
  {
    slug: 'qa-tester',
    tab: 'QA Tester',
    title: 'QA Tester',
    file: 'Sheena_Mae_Arquillo_QA_Tester',
    summary:
      'Web developer moving into quality assurance (QA). Builds, tests, and fixes live business systems, including the portal that 15 staff at Tee Vision Printing use for time tracking and payslips. BSIT graduate with customer service experience on the Amazon account.',
    skills: [
      { label: 'Quality Assurance', items: 'Manual Testing, User Acceptance Testing (UAT), Bug Fixing, Requirements Gathering' },
      { label: 'Web', items: 'HTML, CSS, JavaScript, React, REST APIs' },
      { label: 'Databases', items: `SQL, ${databases}` },
      { label: 'Tools', items: 'Git, GitHub, Figma, Microsoft Clarity, Microsoft Excel, Automation Anywhere' },
      { label: 'AI Tools', items: 'Claude Code, Cursor, Copilot, Prompt Engineering' },
    ],
    experience: [
      {
        ...teeVision,
        bullets: [
          'Find and fix bugs, slow pages, and technical SEO problems on the live website, teevisionprinting.com.',
          'Built and tested the employee portal that 15 staff use, with login and access by role.',
          'Built and tested School Vision (school.teevisionprinting.com), where schools order custom apparel.',
          'Use Microsoft Clarity to see where website visitors have problems and decide what to fix.',
          crm,
        ],
      },
      { ...freelance, bullets: ['Lead client projects from requirements to user acceptance testing and launch.'] },
      {
        ...intern,
        bullets: ['Led information architecture and publishing workflows for Bookside, an online book marketplace.'],
      },
      support,
    ],
    projects: [
      {
        title: 'DFB Smart Shop',
        facts: ['React, TypeScript, Supabase'],
        link: links.dfb,
        bullets: ['Led a live client store with quotes and inventory, and added an accuracy test for its photo search.'],
      },
      {
        title: 'Automated Sales and Inventory System',
        facts: ['Python, Flask, Supabase'],
        link: links.phoebe,
        bullets: ['Led a capstone pharmacy point of sale (POS) with separate manager and staff access.'],
      },
      {
        title: 'FurFriends',
        facts: ['React, Supabase'],
        bullets: ['Built a client pet health app that installs on a phone and works offline.'],
      },
    ],
  },
]
