import type { CSSProperties } from 'react'
import type { IconType } from 'react-icons'
import {
  SiCss3,
  SiFigma,
  SiFlask,
  SiGoogleads,
  SiHtml5,
  SiJavascript,
  SiPhp,
  SiPostgresql,
  SiPython,
  SiReact,
  SiSupabase,
} from 'react-icons/si'
import { TbBrandCSharp } from 'react-icons/tb'
import Reveal from './Reveal'
import SectionShell from './SectionShell'

const tools: { name: string; icon: IconType; colour: string }[] = [
  { name: 'React', icon: SiReact, colour: '#149eca' },
  { name: 'JavaScript', icon: SiJavascript, colour: '#e0b400' },
  { name: 'HTML', icon: SiHtml5, colour: '#e34f26' },
  { name: 'CSS', icon: SiCss3, colour: '#2f7fd6' },
  { name: 'Figma', icon: SiFigma, colour: '#f24e1e' },
  { name: 'Google Ads', icon: SiGoogleads, colour: '#4285f4' },
  { name: 'Python', icon: SiPython, colour: '#4584b6' },
  { name: 'Flask', icon: SiFlask, colour: '#3babc3' },
  { name: 'PHP', icon: SiPhp, colour: '#777bb4' },
  { name: 'C#', icon: TbBrandCSharp, colour: '#9b4f96' },
  { name: 'PostgreSQL', icon: SiPostgresql, colour: '#4a7fb5' },
  { name: 'Supabase', icon: SiSupabase, colour: '#2fae76' },
]

const practice = [
  {
    name: 'Web and desktop',
    what: 'Progressive web apps, Chrome extensions, REST APIs, WinForms, and UI/UX design',
  },
  {
    name: 'Data and AI',
    what: 'Dashboards, SQL reporting, forecasting, visual search, LLM fine-tuning, and building with Claude Code and Cursor',
  },
  {
    name: 'Growth and ads',
    what: 'Conversion tracking, technical SEO, Microsoft Clarity, and campaign reporting',
  },
  {
    name: 'Delivery',
    what: 'Project leadership, process mapping, UAT, Automation Anywhere, documentation, and hosting (Vercel, Render, Railway)',
  },
]

/** The tools as soft keys that press in under the pointer, then what they are used for. */
export default function TechnicalSkills() {
  return (
    <SectionShell id="skills" title="Technical skills">
      <ul className="-mr-3 grid grid-cols-3 gap-x-1 gap-y-5 min-[360px]:grid-cols-4 min-[540px]:grid-cols-6 md:gap-y-6 lg:gap-x-4">
        {tools.map(({ name, icon: Icon, colour }, i) => (
          <li key={name}>
            <Reveal delay={(i % 6) * 60}>
              <div className="tool" style={{ '--brand': colour } as CSSProperties}>
                <span className="tool-key">
                  <Icon aria-hidden />
                </span>
                {name}
              </div>
            </Reveal>
          </li>
        ))}
      </ul>

      <dl className="mt-10 grid gap-x-10 gap-y-7 sm:grid-cols-2 md:gap-y-8 lg:mt-14 lg:grid-cols-4">
        {practice.map(({ name, what }) => (
          <div key={name}>
            <dt className="font-display text-xl font-bold tracking-tight">{name}</dt>
            <dd className="mt-2 text-muted">{what}</dd>
          </div>
        ))}
      </dl>
    </SectionShell>
  )
}
