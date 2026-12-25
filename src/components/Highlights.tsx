import { useMemo, useState } from 'react'
import { uiCopy } from '../data/copy'
import { highlightCategories, highlights } from '../data/highlights'
import type { HighlightCategory } from '../data/types'
import { ExpandPanel } from './ExpandPanel'
import { SectionHeading } from './SectionHeading'
import { SnapPage } from './SnapPage'

export const Highlights = () => {
  const [filter, setFilter] = useState<'all' | HighlightCategory>('all')
  const [openId, setOpenId] = useState<string | null>(null)

  const visibleHighlights = useMemo(() => {
    if (filter === 'all') {
      return highlights
    }
    return highlights.filter((item) => item.category === filter)
  }, [filter])

  const handleFilter = (nextFilter: 'all' | HighlightCategory) => {
    setFilter(nextFilter)
    setOpenId(null)
  }

  const handleToggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id))
  }

  return (
    <SnapPage id="highlights">
      <SectionHeading index="03" title={uiCopy.sectionHighlights} />

      <div className="mb-2 flex flex-wrap gap-x-3.5 gap-y-1.5" role="toolbar" aria-label="Work filters">
        {highlightCategories.map((category) => (
          <button
            key={category.id}
            type="button"
            className="filter-btn"
            aria-pressed={filter === category.id}
            onClick={() => handleFilter(category.id)}
          >
            {category.label}
          </button>
        ))}
      </div>

      <div>
        {visibleHighlights.map((item) => {
          const isOpen = openId === item.id
          const panelId = `${item.id}-details`

          return (
            <article key={item.id} className="entry-row">
              <button
                type="button"
                className="list-toggle"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => handleToggle(item.id)}
              >
                <span className="list-heading">
                  <span className="list-title">{item.title}</span>
                  <span className="list-action">{isOpen ? uiCopy.collapse : uiCopy.expand}</span>
                </span>
                <span className="list-summary">{item.summary}</span>
              </button>
              <ExpandPanel id={panelId} open={isOpen}>
                <div className="detail-copy space-y-3">
                  {item.narrative.map((paragraph) => (
                    <p key={paragraph} className="detail-prose">
                      {paragraph}
                    </p>
                  ))}
                </div>
                <p className="detail-stack">{item.stack.join(' · ')}</p>
              </ExpandPanel>
            </article>
          )
        })}
      </div>
    </SnapPage>
  )
}
