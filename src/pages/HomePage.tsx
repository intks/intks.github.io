import { useEffect, useRef } from 'react'
import { Contact } from '../components/Contact'
import { Experience } from '../components/Experience'
import { Hero } from '../components/Hero'
import { Highlights } from '../components/Highlights'
import { PageIndicator } from '../components/PageIndicator'
import { Stack } from '../components/Stack'
import { pages, type PageId } from '../data/pages'
import { usePageInk } from '../hooks/usePageInk'
import { usePageNavigation } from '../hooks/usePageNavigation'

const isPageId = (value: string): value is PageId => pages.some((page) => page.id === value)

export const HomePage = () => {
  const { activeId, scrollToPage } = usePageNavigation()
  const inkHostRef = useRef<HTMLDivElement>(null)
  usePageInk(inkHostRef)

  useEffect(() => {
    document.documentElement.dataset.scroll = 'snap'
    document.body.style.overflow = ''

    const scrollFromHash = () => {
      const hash = window.location.hash.replace('#', '')
      if (hash && isPageId(hash)) {
        window.requestAnimationFrame(() => {
          scrollToPage(hash)
        })
        return
      }

      window.scrollTo(0, 0)
    }

    scrollFromHash()
    window.addEventListener('hashchange', scrollFromHash)
    window.addEventListener('popstate', scrollFromHash)
    return () => {
      window.removeEventListener('hashchange', scrollFromHash)
      window.removeEventListener('popstate', scrollFromHash)
    }
  }, [scrollToPage])

  const handleScrollNext = () => {
    scrollToPage('experience')
  }

  return (
    <>
      <div ref={inkHostRef} className="page-ink" aria-hidden="true" />
      <PageIndicator activeId={activeId} onSelect={scrollToPage} />
      <main id="main">
        <Hero onScrollNext={handleScrollNext} />
        <Experience />
        <Highlights />
        <Stack />
        <Contact />
      </main>
    </>
  )
}
