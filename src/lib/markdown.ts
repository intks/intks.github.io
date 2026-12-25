import { marked } from 'marked'

marked.setOptions({
  gfm: true,
  breaks: false,
})

marked.use({
  renderer: {
    link({ href, title, text }) {
      const safeHref = href ?? ''
      const titleAttr = title ? ` title="${title}"` : ''
      const external = /^https?:\/\//.test(safeHref)
      const extra = external ? ' target="_blank" rel="noreferrer noopener"' : ''
      return `<a href="${safeHref}"${titleAttr}${extra}>${text}</a>`
    },
  },
})

export const renderMarkdown = (content: string) => marked.parse(content, { async: false }) as string
