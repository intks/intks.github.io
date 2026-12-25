import { useEffect, useState } from 'react'

export const normalizePath = (path: string) => {
  if (!path || path === '/') {
    return '/'
  }

  return path.replace(/\/+$/, '') || '/'
}

export const navigate = (to: string) => {
  const url = new URL(to, window.location.origin)
  const next = `${url.pathname}${url.search}${url.hash}`
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`

  if (next === current) {
    return
  }

  window.history.pushState(null, '', next)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export const usePathname = () => {
  const [pathname, setPathname] = useState(() => normalizePath(window.location.pathname))

  useEffect(() => {
    const syncPath = () => {
      setPathname(normalizePath(window.location.pathname))
    }

    window.addEventListener('popstate', syncPath)
    return () => {
      window.removeEventListener('popstate', syncPath)
    }
  }, [])

  return pathname
}

export const isHomePath = (pathname: string) => normalizePath(pathname) === '/'

export const getBlogSlug = (pathname: string) => {
  const match = normalizePath(pathname).match(/^\/blog\/([^/]+)$/)
  return match?.[1] ?? null
}
