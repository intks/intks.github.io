import { useState } from 'react'
import { uiCopy } from '../data/copy'
import { experience } from '../data/experience'
import { ExpandPanel } from './ExpandPanel'
import { SectionHeading } from './SectionHeading'
import { SnapPage } from './SnapPage'

export const Experience = () => {
  const [openId, setOpenId] = useState<string | null>(null)

  const handleToggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id))
  }

  return (
    <SnapPage id="experience">
      <SectionHeading index="02" title={uiCopy.sectionExperience} />

      <ol>
        {experience.map((entry) => {
          const isOpen = openId === entry.id
          const panelId = `${entry.id}-panel`

          return (
            <li key={entry.id} className="entry-row">
              <button
                type="button"
                className="list-toggle"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => handleToggle(entry.id)}
              >
                <span className="list-heading">
                  <span className="list-title">{entry.company}</span>
                  <span className="list-aside">
                    <span className="meta">{entry.period}</span>
                    <span className="list-action">{isOpen ? uiCopy.collapse : uiCopy.expand}</span>
                  </span>
                </span>
                <span className="list-summary">{entry.summary}</span>
              </button>
              <ExpandPanel id={panelId} open={isOpen}>
                <div className="detail-copy space-y-3">
                  {entry.narrative.map((paragraph) => (
                    <p key={paragraph} className="detail-prose">
                      {paragraph}
                    </p>
                  ))}
                </div>
                <p className="detail-stack">{entry.stack.join(' · ')}</p>
              </ExpandPanel>
            </li>
          )
        })}
      </ol>
    </SnapPage>
  )
}
