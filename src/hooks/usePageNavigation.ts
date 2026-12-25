import { useCallback, useEffect, useState } from 'react'
import { pages, type PageId } from '../data/pages'

const PAGE_IDS = pages.map((page) => page.id)

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const getPageIndex = (id: PageId) => PAGE_IDS.indexOf(id)

export const readActivePage = (): PageId => {
  const midpoint = window.innerHeight * 0.45
  let activeId: PageId = 'top'

  for (const id of PAGE_IDS) {
    const node = document.getElementById(id)
    if (!node) {
      continue
    }
    const rect = node.getBoundingClientRect()
    if (rect.top <= midpoint && rect.bottom > midpoint) {
      activeId = id
    }
  }

  return activeId
}

export const usePageNavigation = () => {
  const [activeId, setActiveId] = useState<PageId>('top')

  const scrollToPage = useCallback((id: PageId) => {
    const node = document.getElementById(id)
    if (!node) {
      return
    }

    node.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    })

    const nextHash = id === 'top' ? '#top' : `#${id}`
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash)
    }

    setActiveId(id)
  }, [])

  useEffect(() => {
    const syncActivePage = () => {
      setActiveId(readActivePage())
    }

    syncActivePage()
    window.addEventListener('scroll', syncActivePage, { passive: true })
    window.addEventListener('resize', syncActivePage)
    return () => {
      window.removeEventListener('scroll', syncActivePage)
      window.removeEventListener('resize', syncActivePage)
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      const target = event.target
      if (target instanceof HTMLElement) {
        const tagName = target.tagName
        if (tagName === 'INPUT' || tagName === 'TEXTAREA' || target.isContentEditable) {
          return
        }
      }

      if (document.getElementById('mobile-nav')) {
        return
      }

      const isNext = event.key === 'ArrowDown' || event.key === 'PageDown'
      const isPrev = event.key === 'ArrowUp' || event.key === 'PageUp'
      if (!isNext && !isPrev) {
        return
      }

      const currentId = readActivePage()
      const currentNode = document.getElementById(currentId)
      if (!currentNode) {
        return
      }

      const rect = currentNode.getBoundingClientRect()
      const pageOverflows = currentNode.offsetHeight > window.innerHeight + 8

      if (pageOverflows && isNext && rect.bottom > window.innerHeight + 8) {
        return
      }

      if (pageOverflows && isPrev && rect.top < -8) {
        return
      }

      const currentIndex = getPageIndex(currentId)
      const nextIndex = isNext ? currentIndex + 1 : currentIndex - 1
      const nextId = PAGE_IDS[nextIndex]
      if (!nextId) {
        return
      }

      event.preventDefault()
      scrollToPage(nextId)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [scrollToPage])

  return { activeId, scrollToPage }
}

export const useActivePageId = (enabled: boolean) => {
  const [activeId, setActiveId] = useState<PageId>('top')

  useEffect(() => {
    if (!enabled) {
      return
    }

    const syncActivePage = () => {
      setActiveId(readActivePage())
    }

    syncActivePage()
    window.addEventListener('scroll', syncActivePage, { passive: true })
    window.addEventListener('resize', syncActivePage)
    return () => {
      window.removeEventListener('scroll', syncActivePage)
      window.removeEventListener('resize', syncActivePage)
    }
  }, [enabled])

  return activeId
}
