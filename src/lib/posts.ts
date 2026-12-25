import { parseFrontmatter, type PostFrontmatter } from './frontmatter'

export type Post = PostFrontmatter & {
  slug: string
  content: string
  readingMinutes: number
}

const postModules = import.meta.glob('../content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const getSlug = (path: string) => {
  const fileName = path.split('/').pop() ?? ''
  return fileName.replace(/\.md$/, '')
}

const estimateReadingMinutes = (content: string) => {
  const words = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`[\]()!-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length

  return Math.max(1, Math.round(words / 200))
}

const loadPosts = (): Post[] => {
  return Object.entries(postModules)
    .map(([path, raw]) => {
      const { data, content } = parseFrontmatter(raw)
      return {
        ...data,
        slug: getSlug(path),
        content,
        readingMinutes: estimateReadingMinutes(content),
      }
    })
    .filter((post) => post.title && post.date && !post.draft)
    .sort((left, right) => right.date.localeCompare(left.date))
}

export const posts = loadPosts()

export const getPostBySlug = (slug: string) => posts.find((post) => post.slug === slug)

export const getPostTags = () => {
  const tags = new Set<string>()
  posts.forEach((post) => {
    post.tags.forEach((tag) => tags.add(tag))
  })
  return ['All', ...Array.from(tags)]
}

export const formatPostDate = (value: string) => {
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('en', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}
