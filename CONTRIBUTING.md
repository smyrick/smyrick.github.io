# Contributing

Follow the [quick start](README.md#quick-start) to install dependencies and start Astro. See the [command reference](README.md#commands) for individual checks.

SVGO 4.1.0 requests older selector packages. The scoped npm overrides select patched versions of `css-what` and `css-select` so npm can also install a patched `domutils`. When updating SVGO, remove the overrides once its own dependency ranges pass `npm audit`.

## TypeScript

Write source modules, configuration scripts and tests as TypeScript ES modules (`.ts`). Include the file extension on relative imports, for example `import { site } from '../site.ts'`. Use `import type` for types. Node 26 runs `.test.ts` files directly. Playwright discovers `.spec.ts` files. The [file policy](scripts/file-policy.ts) rejects JavaScript and CommonJS modules before linting.

Keep markup and typed props in `.astro` files, shared browser behavior in `src/scripts/` and Passage modules and assets in `src/passage/`. Keep publication decisions in [the list builder](src/lib/publication.ts) so the homepage, archive and article routes agree. Comment on constraints a future edit could break, such as reserving paths before filtering drafts.

## Reviewable changes

Follow [human-reviewable-code](https://github.com/smyrick/skills/tree/main/skills/human-reviewable-code). Give each module one purpose and keep helpers private. The site uses these ESLint limits.

- Expose at most two values per module, including named re-exports. List them explicitly.
- Keep functions within 40 code lines, three parameters, three levels of nesting and a cyclomatic complexity of eight.
- Keep script files within 150 code lines and Astro templates within 300. Standalone comments and blank lines are excluded.

The same limits apply to Passage, tooling and tests. Inline ESLint directives are disabled. When a function grows, extract the part with its own responsibility and cover its behavior before moving it. For example, [the sky cycle](src/passage/sky-cycle.ts) handles time transitions independently of the menu and the canvas.

Use PascalCase for components and layouts, lowercase kebab-case for helpers, routes, assets and posts. Use `tests/<purpose>.test.ts` for Node tests and `tests/<purpose>.spec.ts` for Playwright. The Node runner discovers unit tests separately from the site and image suites. Empty suites, skipped tests and TODO tests fail.

**Ask a human before introducing a new file type.** [The file policy](scripts/file-policy.ts) checks tracked and non-ignored untracked paths. Add a narrow rule and test after approval. Never suppress lint rules, expand exclusions or change expected results just to make a check pass.

## Enforce review on GitHub

[CODEOWNERS](.github/CODEOWNERS) requests review from `@smyrick` for tests, scripts, configuration, dependencies, workflows and these instructions. On `main`, require pull requests, all five verification jobs, code owner approval and dismissal of stale approvals. Keep agent accounts off bypass lists and deny them administrative access.

Use a separate identity for agent PRs. GitHub prevents authors from approving their own changes. Owner-authored PRs touching protected files need another eligible human owner.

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

- Choose a unique `/blog/<slug>` using lowercase letters, digits, and hyphens. The frontmatter path determines the public URL. Keep it stable when renaming a file. Drafts and scheduled posts also reserve their paths.
- Add a `description` for the archive and social previews. If omitted, the site uses up to 160 characters from the body, falling back to the title for an empty excerpt.
- Store images in `src/assets/blog/` and reference them relative to the post, for example `featuredImage: ../../assets/blog/github-actions.png`.
- For a talk, set `type: talk` and supply both `videoUrl` (watch link) and `embedUrl` (iframe URL). See [the schema](src/lib/blog-schema.ts) for optional fields.

Run `npm run validate:content` for quick feedback. Check the archive at <http://localhost:4321/blog> and follow the link to your draft.

## Publish

Set `draft: false` when ready. Omitting `draft` also marks a post ready. Drafts are visible in development even with a future date. A future non-draft is hidden everywhere until its UTC calendar date.

The live site needs a **new build** on or after that date. Push to `main` or manually run the **Publish Latest Code** workflow on `main`. There is no scheduled rebuild.

## Before submitting

Use `npm run fix` to apply ESLint fixes and format scripts and Astro templates in one pass. It leaves posts, research and generated files alone. Review the diff, especially whitespace around inline links. `npm run check` reports remaining issues without rewriting source files.

1. Follow the [Playwright setup](README.md#browser-setup-and-focused-tests), then run `npm run verify`.
2. For visible changes, run `npm run preview` and inspect the affected pages at narrow and wide widths. Rebuild after edits.
3. Review the diff. Leave generated `dist/` and `.astro/` out of commits.

Add a focused test in `tests/` for changes to publication behavior. Use fixed dates so the result is independent of the machine’s clock. For copy and new posts, rely on the existing site checks. Extend the Playwright suite for changes to interactions or responsive layout.
