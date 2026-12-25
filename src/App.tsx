import { useEffect } from 'react'
import { Header } from './components/Header'
import { PreferencesProvider } from './context/PreferencesContext'
import { uiCopy } from './data/copy'
import { profile } from './data/profile'
import { getBlogSlug, isHomePath, usePathname } from './lib/router'
import { getPostBySlug } from './lib/posts'
import { BlogIndexPage } from './pages/BlogIndexPage'
import { BlogPostPage } from './pages/BlogPostPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

const Portfolio = () => {
  const pathname = usePathname()
  const blogSlug = getBlogSlug(pathname)
  const isHome = isHomePath(pathname)
  const isBlogIndex = pathname === '/blog'

  useEffect(() => {
    document.documentElement.dataset.scroll = isHome ? 'snap' : 'page'
    document.body.style.overflow = ''

    if (isHome) {
      document.title = `${profile.name} — ${profile.role}`
      return
    }

    window.scrollTo(0, 0)

    if (isBlogIndex) {
      document.title = `${uiCopy.blogTitle} — ${profile.name}`
      return
    }

    if (blogSlug) {
      const post = getPostBySlug(blogSlug)
      document.title = post ? `${post.title} — ${profile.name}` : `${uiCopy.postMissing} — ${profile.name}`
      return
    }

    document.title = `${uiCopy.notFound} — ${profile.name}`
  }, [blogSlug, isBlogIndex, isHome, pathname])

  return (
    <div className="page-layer">
      <a className="skip-link" href="#main">
        {uiCopy.skipToContent}
      </a>
      <Header pathname={pathname} />
      {isHome ? <HomePage /> : null}
      {isBlogIndex ? <BlogIndexPage /> : null}
      {blogSlug ? <BlogPostPage slug={blogSlug} /> : null}
      {!isHome && !isBlogIndex && !blogSlug ? <NotFoundPage /> : null}
    </div>
  )
}

const App = () => {
  return (
    <PreferencesProvider>
      <Portfolio />
    </PreferencesProvider>
  )
}

export default App
