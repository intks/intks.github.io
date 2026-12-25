# Alex Chen — Web engineer

Personal portfolio for Alex Chen, built with Vite, React, TypeScript, and Tailwind CSS. The handle `intks` appears on the favicon and as a quiet mark on the site.

The site is English-only, with a light / dark theme toggle.

## Content

Copy lives in `src/data/`:

- `profile.ts` — name, role, focus areas, and contact links
- `experience.ts` — KKCompany, VoiceTube, Jackercleaning
- `highlights.ts` — selected engineering work
- `stack.ts` — tech stack
- `copy.ts` — UI labels

Facts come from the work-notes dossier. Official titles, employment months, and metrics are not invented.

## Blog

Posts live in `src/content/posts/` as Markdown files. The Blog list is at `/blog`, and each file becomes `/blog/<filename>`.

Add a post:

1. Create `src/content/posts/my-post.md`.
2. Start the file with frontmatter:

```md
---
title: "My post"
date: 2026-12-25
summary: "One sentence about the post."
tags:
  - Notes
draft: false
---

Write the article here.
```

3. Save the file. Vite loads every `*.md` file in that folder.

Supported frontmatter: `title`, `date`, `summary`, `tags`, and optional `draft`. Set `draft: true` to hide a post from the public list.

The included `example-writing-with-markdown.md` is a labeled template, not a personal article. Replace it or leave it until the first real post is ready.

Markdown supports headings, paragraphs, lists, inline code, fenced code blocks, blockquotes, and links. Reading time is estimated from the post body.

## Contact links

Fill these fields in `src/data/profile.ts` when they are ready to publish:

```ts
links: {
  github: '',
  linkedin: '',
  email: '',
  cake: '',
}
```

Empty fields are not rendered. Do not add a private email unless it should be public.

## Scripts

```bash
npm install
npm run dev
npm run build
npm run preview
```
