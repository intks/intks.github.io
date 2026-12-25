import type { ReactNode } from 'react'
import { useReveal } from '../hooks/useReveal'

type SnapPageProps = {
  id: string
  children: ReactNode
  className?: string
}

export const SnapPage = ({ id, children, className = '' }: SnapPageProps) => {
  const revealRef = useReveal<HTMLElement>()
  const pageClassName = ['snap-page', 'reveal', className].filter(Boolean).join(' ')

  return (
    <section id={id} ref={revealRef} className={pageClassName}>
      <div className="site-shell snap-page-inner">{children}</div>
    </section>
  )
}
