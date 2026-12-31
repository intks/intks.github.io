import { pages, type PageId } from '../data/pages'
import { useActivePageId } from '../hooks/usePageNavigation'

type PageIndicatorProps = {
  onSelect: (id: PageId) => void
}

export const PageIndicator = ({ onSelect }: PageIndicatorProps) => {
  const activeId = useActivePageId(true)

  return (
    <nav className="page-indicator" aria-label="Pages">
      {pages.map((page) => {
        const isActive = page.id === activeId

        return (
          <button
            key={page.id}
            type="button"
            className={`page-indicator-btn${isActive ? ' is-active' : ''}`}
            aria-label={`${page.index} ${page.label}`}
            aria-current={isActive ? 'true' : undefined}
            onClick={() => onSelect(page.id)}
          >
            <span className="page-indicator-index">{page.index}</span>
            <span className="page-indicator-dot" />
          </button>
        )
      })}
    </nav>
  )
}
