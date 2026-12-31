import type { ReactNode } from 'react'

type SnapPageProps = {
  id: string
  children: ReactNode
  className?: string
}

export const SnapPage = ({ id, children, className = '' }: SnapPageProps) => {
  const pageClassName = ['snap-page', className].filter(Boolean).join(' ')

  return (
    <section id={id} className={pageClassName}>
      <div className="site-shell snap-page-inner">{children}</div>
    </section>
  )
}
