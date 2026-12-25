import { useMemo, useState } from 'react'
import { AppLink } from '../components/AppLink'
import { uiCopy } from '../data/copy'
import { formatPostDate, getPostTags, posts } from '../lib/posts'

export const BlogIndexPage = () => {
  const tags = getPostTags()
  const [filter, setFilter] = useState('All')

  const visiblePosts = useMemo(() => {
    if (filter === 'All') {
      return posts
    }
    return posts.filter((post) => post.tags.includes(filter))
  }, [filter])

  const handleFilter = (nextFilter: string) => {
    setFilter(nextFilter)
  }

  return (
    <main id="main" className="blog-page">
      <div className="site-shell">
        <h1 className="blog-title">{uiCopy.blogTitle}</h1>
        <p className="blog-lead">{uiCopy.blogLead}</p>

        {tags.length > 1 ? (
          <div className="blog-filters" role="toolbar" aria-label="Blog filters">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                className="filter-btn"
                aria-pressed={filter === tag}
                onClick={() => handleFilter(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        ) : null}

        {visiblePosts.length > 0 ? (
          <div>
            {visiblePosts.map((post) => (
              <article key={post.slug} className="entry-row">
                <AppLink href={`/blog/${post.slug}`} className="blog-row">
                  <span className="list-heading">
                    <span className="list-title">{post.title}</span>
                    <span className="meta">{formatPostDate(post.date)}</span>
                  </span>
                  <span className="list-summary">{post.summary}</span>
                  <span className="blog-row-meta">
                    {post.tags.join(' · ')} · {post.readingMinutes} min read
                  </span>
                </AppLink>
              </article>
            ))}
          </div>
        ) : (
          <p className="blog-empty">{posts.length === 0 ? uiCopy.blogEmpty : uiCopy.blogFilterEmpty}</p>
        )}
      </div>
    </main>
  )
}
