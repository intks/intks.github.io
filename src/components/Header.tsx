import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { uiCopy } from '../data/copy'
import { profile } from '../data/profile'
import { usePreferences } from '../context/preferences'
import { useActivePageId } from '../hooks/usePageNavigation'
import { isHomePath } from '../lib/router'
import { AppLink } from './AppLink'

type HeaderProps = {
  pathname: string
}

type NavItemId = 'experience' | 'work' | 'stack' | 'contact'

type PillState = {
  left: number
  width: number
  visible: boolean
}

const ThemeIcon = ({ theme }: { theme: 'light' | 'dark' }) => {
  if (theme === 'light') {
    return (
      <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
        <path
          d="M8 1.4v1.3M8 13.3v1.3M1.4 8h1.3M13.3 8h1.3M3.05 3.05l.92.92M12.03 12.03l.92.92M12.95 3.05l-.92.92M3.97 12.03l-.92.92"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="8" cy="8" r="2.55" fill="none" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
      <path
        d="M10.55 2.35A5.55 5.55 0 1 0 13.7 10.4 4.35 4.35 0 0 1 10.55 2.35Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const BlogIcon = () => (
  <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
    <path
      d="M4.15 2.35h5.05L12 5.15v8.5H4.15z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M9.15 2.35V5.2H12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M6.05 8.05h4.15M6.05 10.25h2.85"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
)

const getActiveNavId = (onHome: boolean, activePageId: string): NavItemId | null => {
  if (!onHome || activePageId === 'top') {
    return null
  }

  if (activePageId === 'highlights') {
    return 'work'
  }

  if (
    activePageId === 'experience' ||
    activePageId === 'stack' ||
    activePageId === 'contact'
  ) {
    return activePageId
  }

  return null
}

export const Header = ({ pathname }: HeaderProps) => {
  const { theme, toggleTheme } = usePreferences()
  const [menuOpen, setMenuOpen] = useState(false)
  const [pill, setPill] = useState<PillState>({ left: 0, width: 0, visible: false })
  const navRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const onHome = isHomePath(pathname)
  const activePageId = useActivePageId(onHome)
  const activeNavId = getActiveNavId(onHome, activePageId)

  const navItems = [
    { id: 'experience', href: onHome ? '#experience' : '/#experience', label: uiCopy.navExperience },
    { id: 'work', href: onHome ? '#highlights' : '/#highlights', label: uiCopy.navHighlights },
    { id: 'stack', href: onHome ? '#stack' : '/#stack', label: uiCopy.navStack },
    { id: 'contact', href: onHome ? '#contact' : '/#contact', label: uiCopy.navContact },
  ] as const
  const blogActive = pathname.startsWith('/blog')

  const updatePill = useCallback(() => {
    const nav = navRef.current
    if (!nav || !activeNavId) {
      setPill((current) => (current.visible ? { ...current, visible: false } : current))
      return
    }

    const link = nav.querySelector<HTMLElement>(`[data-nav-id="${activeNavId}"]`)
    if (!link) {
      setPill((current) => (current.visible ? { ...current, visible: false } : current))
      return
    }

    const nextPill = {
      left: link.offsetLeft,
      width: link.offsetWidth,
      visible: true,
    }

    setPill((current) => {
      if (current.visible && current.left === nextPill.left && current.width === nextPill.width) {
        return current
      }
      return nextPill
    })
  }, [activeNavId])

  useLayoutEffect(() => {
    updatePill()
  }, [pathname, updatePill])

  useEffect(() => {
    const handleResize = () => {
      updatePill()
      if (window.innerWidth >= 768) {
        setMenuOpen(false)
      }
    }

    window.addEventListener('resize', handleResize)
    void document.fonts?.ready.then(() => {
      updatePill()
    })

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [updatePill])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  useEffect(() => {
    const handleRouteChange = () => {
      setMenuOpen(false)
    }

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    window.addEventListener('popstate', handleRouteChange)
    window.addEventListener('hashchange', handleRouteChange)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('popstate', handleRouteChange)
      window.removeEventListener('hashchange', handleRouteChange)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) {
      return
    }

    const firstLink = document.querySelector<HTMLElement>('#mobile-nav a')
    firstLink?.focus()
  }, [menuOpen])

  const handleToggleMenu = () => {
    setMenuOpen((current) => !current)
  }

  const handleCloseMenu = () => {
    setMenuOpen(false)
    menuButtonRef.current?.focus()
  }

  const handleKeyDownMenu = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Escape') {
      setMenuOpen(false)
    }
  }

  return (
    <header className="site-header">
      {menuOpen ? (
        <button
          type="button"
          className="nav-backdrop"
          aria-label={uiCopy.closeMenu}
          onClick={handleCloseMenu}
        />
      ) : null}

      <div className="nav-dock">
        <AppLink href="/" className="nav-brand" ariaLabel={`${profile.name} home`}>
          {profile.name}
        </AppLink>

        <nav ref={navRef} className="nav-desktop" aria-label="Primary">
          <span
            className={`nav-pill${pill.visible ? ' is-visible' : ''}`}
            style={{ transform: `translateX(${pill.left}px)`, width: pill.width }}
            aria-hidden="true"
          />
          {navItems.map((item) => (
            <AppLink
              key={item.id}
              href={item.href}
              className="nav-link"
              dataNavId={item.id}
              ariaCurrent={activeNavId === item.id ? 'page' : undefined}
            >
              {item.label}
            </AppLink>
          ))}
        </nav>

        <div className="nav-actions">
          <span className="nav-divider" aria-hidden="true" />
          <AppLink
            href="/blog"
            className={`nav-icon-btn nav-blog-btn${blogActive ? ' is-active' : ''}`}
            ariaLabel="Blog"
            ariaCurrent={blogActive ? 'page' : undefined}
            title="Blog"
          >
            <BlogIcon />
          </AppLink>
          <button
            type="button"
            onClick={toggleTheme}
            className="nav-icon-btn"
            aria-label={theme === 'light' ? uiCopy.themeToDark : uiCopy.themeToLight}
          >
            <ThemeIcon theme={theme} />
          </button>
          <button
            ref={menuButtonRef}
            type="button"
            className="nav-icon-btn nav-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? uiCopy.closeMenu : uiCopy.openMenu}
            onClick={handleToggleMenu}
            onKeyDown={handleKeyDownMenu}
          >
            <span className="nav-menu-icon" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav id="mobile-nav" className="nav-sheet" aria-label="Mobile">
          {navItems.map((item) => (
            <AppLink
              key={item.id}
              href={item.href}
              className="nav-sheet-link"
              ariaCurrent={activeNavId === item.id ? 'page' : undefined}
              onClick={handleCloseMenu}
            >
              {item.label}
            </AppLink>
          ))}
        </nav>
      ) : null}
    </header>
  )
}
