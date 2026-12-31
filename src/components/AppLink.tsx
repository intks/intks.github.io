import type { MouseEvent, ReactNode } from 'react'
import { navigate } from '../lib/router'

type AppLinkProps = {
  href: string
  className?: string
  children: ReactNode
  onClick?: () => void
  ariaLabel?: string
  ariaCurrent?: 'page'
  dataNavId?: string
  title?: string
}

export const AppLink = ({
  href,
  className,
  children,
  onClick,
  ariaLabel,
  ariaCurrent,
  dataNavId,
  title,
}: AppLinkProps) => {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }

    if (/^https?:\/\//.test(href)) {
      return
    }

    event.preventDefault()
    onClick?.()
    navigate(href)
  }

  return (
    <a
      href={href}
      className={className}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      data-nav-id={dataNavId}
      title={title}
      onClick={handleClick}
    >
      {children}
    </a>
  )
}
