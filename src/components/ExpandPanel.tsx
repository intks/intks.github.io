import type { ReactNode } from 'react'

type ExpandPanelProps = {
  id: string
  open: boolean
  children: ReactNode
}

export const ExpandPanel = ({ id, open, children }: ExpandPanelProps) => {
  return (
    <div
      id={id}
      className={`expand-panel ${open ? 'is-open' : ''}`}
      aria-hidden={!open}
    >
      <div className="expand-panel-inner">{children}</div>
    </div>
  )
}
