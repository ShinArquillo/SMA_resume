'use client'

import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { IconType } from 'react-icons'
import { FiArrowUpRight } from 'react-icons/fi'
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
import { overview, uses } from '@/lib/skills'
import { openProject, projectTitle } from './Projects'
import Reveal from './Reveal'
import SectionShell from './SectionShell'

const tools: { name: string; icon: IconType }[] = [
  { name: 'React', icon: SiReact },
  { name: 'JavaScript', icon: SiJavascript },
  { name: 'HTML', icon: SiHtml5 },
  { name: 'CSS', icon: SiCss3 },
  { name: 'Figma', icon: SiFigma },
  { name: 'Google Ads', icon: SiGoogleads },
  { name: 'Python', icon: SiPython },
  { name: 'Flask', icon: SiFlask },
  { name: 'PHP', icon: SiPhp },
  { name: 'C#', icon: TbBrandCSharp },
  { name: 'PostgreSQL', icon: SiPostgresql },
  { name: 'Supabase', icon: SiSupabase },
]

/** The tools as one row of icons (a small grid on phones). Below it an overview of them, or,
    once a tool is selected, its projects, each with one sentence on how it is used there.
    Selecting the same tool again brings the overview back. */
export default function TechnicalSkills() {
  const [skill, setSkill] = useState<string | null>(null)
  const toolsRef = useRef<HTMLUListElement>(null)
  const usesRef = useRef<HTMLDivElement>(null)
  const pressed = useRef(false)
  const found = skill ? uses[skill] : []

  // The page stays still, unless the first projects would be out of sight below; then they
  // come up, but never so far that the icons leave the screen
  useLayoutEffect(() => {
    const icons = toolsRef.current?.getBoundingClientRect()
    const list = usesRef.current?.getBoundingClientRect()
    if (!pressed.current || !icons || !list) return
    pressed.current = false
    const bottom = window.innerHeight - 72
    if (list.top + Math.min(list.height, 260) <= bottom) return
    const by = Math.min(list.bottom - bottom, icons.top - (window.innerWidth < 1024 ? 20 : 104))
    if (by < 24) return
    const y = window.scrollY + by
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) window.scrollTo(0, y)
    else window.dispatchEvent(new CustomEvent('site:scroll-to', { detail: y }))
  }, [skill])

  return (
    <SectionShell id="skills" title="Technical skills" caption="Select a skill to see how it is used in each project.">
      <ul ref={toolsRef} className="tools">
        {tools.map(({ name, icon: Icon }, i) => (
          <li key={name}>
            <Reveal delay={(i % 6) * 60}>
              <button
                type="button"
                className="tool"
                aria-pressed={skill === name}
                aria-controls="skill-uses"
                onClick={() => {
                  pressed.current = true
                  setSkill(skill === name ? null : name)
                }}
              >
                <span className="tool-icon">
                  <Icon aria-hidden />
                </span>
                {name}
              </button>
            </Reveal>
          </li>
        ))}
      </ul>

      <div ref={usesRef} id="skill-uses">
        {/* The gold icon already shows this to the eye */}
        <p aria-live="polite" className="sr-only">
          {skill ? `${skill}, ${found.length} ${found.length === 1 ? 'project' : 'projects'}` : 'Overview'}
        </p>
        <ul key={skill} className="uses">
          {!skill &&
            overview.map(({ name, what }, i) => (
              <li key={name} style={{ '--i': i } as CSSProperties}>
                <div className="use">
                  <span className="use-name">{name}</span>
                  <span className="use-what">{what}</span>
                </div>
              </li>
            ))}
          {found.map(({ project, what }, i) => (
            <li key={project} style={{ '--i': i } as CSSProperties}>
              <button type="button" className="use" onClick={() => openProject(project)}>
                <span className="use-name">{projectTitle(project)}</span>
                <span className="use-what">{what}</span>
                <FiArrowUpRight aria-hidden className="use-arrow" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </SectionShell>
  )
}
