import type { MouseEvent } from 'react'
import { AppLink } from '../components/AppLink'
import { uiCopy } from '../data/copy'
import { renderMarkdown } from '../lib/markdown'
import { formatPostDate, getPostBySlug } from '../lib/posts'
import { navigate } from '../lib/router'

type BlogPostPageProps = {
  slug: string
}

export const BlogPostPage = ({ slug }: BlogPostPageProps) => {
  const post = getPostBySlug(slug)

  if (!post) {
    return (
      <main id="main" className="blog-page">
        <div className="site-shell">
          <div className="prose-shell">
            <AppLink href="/blog" className="blog-back">
              {uiCopy.backToBlog}
            </AppLink>
            <h1 className="blog-title">{uiCopy.postMissing}</h1>
          </div>
        </div>
      </main>
    )
  }

  const html = renderMarkdown(post.content)
  const isExample = post.tags.includes('Example')

  const handleProseClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target
    if (!(target instanceof HTMLElement)) {
      return
    }

    const anchor = target.closest('a')
    const href = anchor?.getAttribute('href')
    if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('#')) {
      return
    }

    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }

    event.preventDefault()
    navigate(href)
  }

  return (
    <main id="main" className="blog-page">
      <div className="site-shell">
        <article className="prose-shell">
          <AppLink href="/blog" className="blog-back">
            {uiCopy.backToBlog}
          </AppLink>
          {isExample ? <p className="example-flag">{uiCopy.exampleFlag}</p> : null}
          <h1 className="post-title">{post.title}</h1>
          <p className="post-meta">
            {formatPostDate(post.date)} · {post.readingMinutes} min read
          </p>
          <div className="prose" onClick={handleProseClick} dangerouslySetInnerHTML={{ __html: html }} />
        </article>
      </div>
    </main>
  )
}
