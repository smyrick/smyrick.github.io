# Contributing

Follow the [quick start](README.md#quick-start) to install dependencies and start Astro. See the [command reference](README.md#commands) for individual checks.

## JavaScript

Use `.js` files with `import` and `export`. Include the file extension on relative imports, for example `import { site } from '../site.js'`. Keep templates in `.astro` files and shared browser behavior in `src/scripts/`. Passage modules live in `public/passage/`.

## Write a post or talk

Keep early notes in [research/](research/README.md). Create a Markdown file in `src/content/blog/`, for example `my-first-post.md`.

```yaml
---
title: My first post
date: 2026-07-06
path: /blog/my-first-post
draft: true
---
```

- Choose a unique `/blog/<slug>` using lowercase letters, digits, and hyphens. The frontmatter path determines the public URL. Keep it stable when renaming a file.
- Add a `description` for the archive and social previews. If omitted, the site derives an excerpt from the body.
- Store images in `src/assets/blog/` and reference them relative to the post, for example `featuredImage: ../../assets/blog/github-actions.png`.
- For a talk, set `type: talk` and supply both `videoUrl` (watch link) and `embedUrl` (iframe URL). See [the schema](src/content.config.js) for optional fields.

Run `npm run validate:content` for quick feedback. Check the archive at <http://localhost:4321/blog> and follow the link to your draft.

## Publish

Set `draft: false` when ready. Omitting `draft` also marks a post ready. Drafts are visible in development even with a future date. A future non-draft is hidden everywhere until its UTC calendar date.

The live site needs a **new build** on or after that date. Push to `master` or manually run the **Publish Latest Code** workflow on `master`. There is no scheduled rebuild.

## Before submitting

1. Follow the [Playwright setup](README.md#browser-setup-and-focused-tests), then run `npm run verify`.
2. For visible changes, run `npm run preview` and inspect the affected pages at narrow and wide widths. Rebuild after edits.
3. Review the diff. Leave generated `dist/` and `.astro/` out of commits.

Add a focused test in `tests/` for changes to publication behavior. Use fixed dates so the result is independent of the machine’s clock. For copy and new posts, rely on the existing site checks. Extend the Playwright suite for changes to interactions or responsive layout.
