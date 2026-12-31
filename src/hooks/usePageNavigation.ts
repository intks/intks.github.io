import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { pages, type PageId } from '../data/pages'

const PAGE_IDS = pages.map((page) => page.id)

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const getPageIndex = (id: PageId) => PAGE_IDS.indexOf(id)

type ActivePageListener = () => void

let activePageId: PageId = 'top'
let observerCount = 0
let intersectionObserver: IntersectionObserver | null = null
const activePageListeners = new Set<ActivePageListener>()
const intersectingIds = new Set<PageId>()

const emitActivePage = () => {
  activePageListeners.forEach((listener) => {
    listener()
  })
}

const setActivePageId = (id: PageId) => {
  if (id === activePageId) {
    return
  }
  activePageId = id
  emitActivePage()
}

export const readActivePage = (): PageId => {
  const midpoint = window.innerHeight * 0.45
  let nextId: PageId = 'top'

  for (const id of PAGE_IDS) {
    const node = document.getElementById(id)
    if (!node) {
      continue
    }
    const rect = node.getBoundingClientRect()
    if (rect.top <= midpoint && rect.bottom > midpoint) {
      nextId = id
    }
  }

  return nextId
}

const syncActivePageFromLayout = () => {
  setActivePageId(readActivePage())
}

const pickActiveFromIntersections = () => {
  if (intersectingIds.size === 0) {
    syncActivePageFromLayout()
    return
  }

  let nextId: PageId = activePageId
  let found = false
  for (const id of PAGE_IDS) {
    if (!intersectingIds.has(id)) {
      continue
    }
    nextId = id
    found = true
  }

  if (found) {
    setActivePageId(nextId)
  }
}

const startActivePageObserver = () => {
  observerCount += 1
  if (observerCount > 1) {
    return
  }

  intersectingIds.clear()
  syncActivePageFromLayout()

  intersectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const id = entry.target.id
        if (!PAGE_IDS.includes(id as PageId)) {
          return
        }
        if (entry.isIntersecting) {
          intersectingIds.add(id as PageId)
          return
        }
        intersectingIds.delete(id as PageId)
      })
      pickActiveFromIntersections()
    },
    {
      // A thin band at 45% of the viewport matches the previous midpoint test
      // without reading layout on every scroll event.
      root: null,
      rootMargin: '-45% 0px -54% 0px',
      threshold: 0,
    },
  )

  PAGE_IDS.forEach((id) => {
    const node = document.getElementById(id)
    if (node) {
      intersectionObserver?.observe(node)
    }
  })

  window.addEventListener('resize', syncActivePageFromLayout)
}

const stopActivePageObserver = () => {
  observerCount = Math.max(0, observerCount - 1)
  if (observerCount > 0) {
    return
  }

  intersectionObserver?.disconnect()
  intersectionObserver = null
  intersectingIds.clear()
  window.removeEventListener('resize', syncActivePageFromLayout)
}

const subscribeActivePage = (listener: ActivePageListener) => {
  activePageListeners.add(listener)
  startActivePageObserver()
  return () => {
    activePageListeners.delete(listener)
    stopActivePageObserver()
  }
}

const getActivePageSnapshot = () => activePageId

export const useActivePageId = (enabled: boolean) => {
  return useSyncExternalStore(
    enabled ? subscribeActivePage : () => () => {},
    enabled ? getActivePageSnapshot : () => 'top',
    () => 'top',
  )
}

export const usePageScroll = () => {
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

    setActivePageId(id)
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

  return { scrollToPage }
}
