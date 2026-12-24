import { education, type ResumeEntry, type ResumeVersion } from '@/lib/resume'
import { person, siteLabel, siteUrl } from '@/lib/site'

/** " | dfbsupply.store", or nothing. */
function SiteLink({ link }: Pick<ResumeEntry, 'link'>) {
  if (!link) return null
  return (
    <>
      {' | '}
      <a href={link.href}>{link.label}</a>
    </>
  )
}

/** Plain lines in reading order, nothing side by side, so parsers read them right. */
function Entry({ entry, compact }: { entry: ResumeEntry; compact?: boolean }) {
  const facts = (
    <>
      {entry.facts.join(' | ')}
      <SiteLink link={entry.link} />
    </>
  )
  return (
    <article className="resume-entry">
      <h3 className="resume-role">
        {entry.title}
        {compact && <span className="font-normal"> | {facts}</span>}
      </h3>
      {!compact && <p>{facts}</p>}
      <ul className="resume-bullets">
        {entry.bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
    </article>
  )
}

export default function ResumeSheet({ version }: { version: ResumeVersion }) {
  return (
    <main className="resume-doc" lang="en">
      <header>
        <h1 className="resume-name">{person.name}</h1>
        <p className="resume-title">{version.title}</p>
        <p className="resume-contact">
          <a href={`mailto:${person.email}`}>{person.email}</a>
          <i> | </i>
          <a href={`tel:${person.phone.replace(/\s/g, '')}`}>{person.phone}</a>
          <i> | </i>
          <span>{person.location}</span>
          <i> | </i>
          <span>{person.availability}</span>
        </p>
        <p className="resume-contact">
          <a href={siteUrl}>{siteLabel}</a>
          <i> | </i>
          <a href={person.linkedin}>{person.linkedin.replace('https://www.', '')}</a>
          <i> | </i>
          <a href={person.github}>{person.githubLabel}</a>
        </p>
      </header>

      <section>
        <h2 className="resume-h2">Professional Summary</h2>
        <p className="resume-summary">{version.summary}</p>
      </section>

      <section>
        <h2 className="resume-h2">Technical Skills</h2>
        <ul>
          {version.skills.map((group) => (
            <li key={group.label}>
              <strong>{group.label}:</strong> {group.items}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="resume-h2">Work Experience</h2>
        {version.experience.map((entry) => (
          <Entry key={entry.title} entry={entry} />
        ))}
      </section>

      <section>
        <h2 className="resume-h2">Projects</h2>
        {version.brief ? (
          <ul>
            {version.projects.map(({ title, facts, link, bullets }) => (
              <li key={title}>
                <strong>{title}:</strong> {bullets[0]} ({facts.join(', ')})
                <SiteLink link={link} />
              </li>
            ))}
          </ul>
        ) : (
          version.projects.map((entry) => <Entry key={entry.title} entry={entry} compact />)
        )}
      </section>

      <section>
        <h2 className="resume-h2">Education</h2>
        <Entry entry={education} />
      </section>
    </main>
  )
}
