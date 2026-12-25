---
title: "Example Post: Writing with Markdown"
date: 2026-12-25
summary: "A template post that shows headings, lists, code, quotes, and links. Replace this file with your own writing."
tags:
  - Example
  - Template
draft: false
---

This is an **example template**, not a personal essay. Use it as a starting point, then replace the file or add more posts in `src/content/posts/`.

## How to add a post

1. Create a new `.md` file in `src/content/posts/`.
2. Add frontmatter at the top: `title`, `date`, `summary`, `tags`, and optional `draft`.
3. Write the article in Markdown below the frontmatter.
4. Save the file. The Blog list picks it up automatically.

Set `draft: true` to keep a post out of the public list.

## Typography

A post can use headings, paragraphs, and emphasis such as *italic* or **bold**. Keep the writing short and specific.

### Lists

- Headings and paragraphs
- Ordered or unordered lists
- Inline `code` and fenced blocks

1. Add the file
2. Fill in the frontmatter
3. Write the body

## Code

Inline code looks like `const posts = loadPosts()`.

```ts
type PostFrontmatter = {
  title: string
  date: string
  summary: string
  tags: string[]
  draft?: boolean
}
```

## Quote

> This example exists only to demonstrate Markdown layout. It is not a published article about real work.

## Links

Read the authoring notes in the project README, or return to the [Blog](/blog).
