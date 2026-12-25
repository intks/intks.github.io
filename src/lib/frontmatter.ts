export type PostFrontmatter = {
  title: string
  date: string
  summary: string
  tags: string[]
  draft: boolean
}

const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/

const stripQuotes = (value: string) => value.trim().replace(/^['"]|['"]$/g, '').trim()

const parseTags = (value: string, blockLines: string[]) => {
  if (blockLines.length > 0) {
    return blockLines
      .map((line) => stripQuotes(line.replace(/^\s*-\s*/, '')))
      .filter(Boolean)
  }

  const trimmed = value.trim()
  if (!trimmed) {
    return []
  }

  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    return trimmed
      .slice(1, -1)
      .split(',')
      .map((item) => stripQuotes(item))
      .filter(Boolean)
  }

  return trimmed
    .split(',')
    .map((item) => stripQuotes(item))
    .filter(Boolean)
}

export const parseFrontmatter = (raw: string): { data: PostFrontmatter; content: string } => {
  const match = raw.match(FRONTMATTER_PATTERN)
  const source = match?.[1] ?? ''
  const content = (match?.[2] ?? raw).trim()
  const lines = source.split(/\r?\n/)

  let title = ''
  let date = ''
  let summary = ''
  let tags: string[] = []
  let draft = false

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const separator = line.indexOf(':')
    if (separator === -1) {
      continue
    }

    const key = line.slice(0, separator).trim()
    const value = line.slice(separator + 1).trim()

    if (key === 'title') {
      title = stripQuotes(value)
    }

    if (key === 'date') {
      date = stripQuotes(value)
    }

    if (key === 'summary') {
      summary = stripQuotes(value)
    }

    if (key === 'draft') {
      draft = value === 'true'
    }

    if (key === 'tags') {
      const blockLines: string[] = []
      if (!value) {
        while (index + 1 < lines.length && /^\s*-\s+/.test(lines[index + 1])) {
          index += 1
          blockLines.push(lines[index])
        }
      }
      tags = parseTags(value, blockLines)
    }
  }

  return {
    data: { title, date, summary, tags, draft },
    content,
  }
}
