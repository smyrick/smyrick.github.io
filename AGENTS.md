# AGENTS.md

Instructions for AI agents working in this repository.

## Communication

- Keep responses short, dense, and technical.
- Be direct about risks, tradeoffs, and unknowns.
- Do not add broad praise or filler.

## Repo Scope

This is Shane Myrick's personal website and blog at <https://shanemyrick.com/>.
It is an Astro static site with Tailwind CSS and Markdown content collections.

Primary source areas:

- `src/pages/` - Astro file-based routes.
- `src/components/` - Shared Astro components.
- `src/layouts/` - Shared page layouts.
- `src/content/blog/` - Markdown blog posts.
- `src/lib/` - Small helpers for posts and formatting.
- `src/scripts/` - Browser behavior loaded by Astro templates.
- `src/styles/` - Global CSS and Tailwind import.
- `src/passage/` - Passage browser modules, art, fonts, and styles bundled by Astro.
- `public/` - Files copied directly to the published site.
- `research/` - Pre-draft research and notes (not built or validated; see `research/README.md`).

## Start Locally

When the user asks to **start locally**, **run the dev server**, or **preview the site**, start Astro dev on Node 26.

1. Check whether a server is already running on port `4321` (for example `lsof -i :4321`). If yes, report the URL and do not start a second instance.
2. From the repo root, run:

```bash
nvm i
npm start
```

3. Wait for either `Local http://localhost:4321/` or `Dev server running at http://localhost:4321` in the output, then tell the user the site is ready at **http://localhost:4321/**.

In Codex, this may need escalation outside the filesystem sandbox because Astro writes preference/cache files under `~/Library/Preferences/astro` even when telemetry is disabled. If sandboxed startup fails with `EPERM: operation not permitted, mkdir '/Users/.../Library/Preferences/astro'` or `Dev server process exited before becoming ready`, rerun `npm start` with escalation. A successful daemonized start prints:

```text
Dev server running at http://localhost:4321 (pid <pid>)
  Stop:   astro dev stop
  Status: astro dev status
  Logs:   astro dev logs
```

`npm start` is an alias for `npm run dev`. See [Commands](#commands) for build, validation, and preview.

## Research

Use `research/<post-slug>/` for AI-assisted research, outlines, and source notes. This folder is excluded from the Astro build and content validation.

Workflow:

1. Draft research in `research/<post-slug>/` (e.g. `notes.md`, `sources.md`).
2. Promote into `src/content/blog/<post-slug>.md` with valid frontmatter (`title`, `date`, `path: /blog/<post-slug>`, `draft: true`).
3. Set `draft: false` to publish.

Do not put free-form research notes in `src/content/blog/`; every `.md` there must pass `src/content.config.ts`.

## Worktree Rules

- At the start of every task, fetch the latest `main` with `git fetch origin refs/heads/main:refs/remotes/origin/main`. Base new work on `origin/main` unless the user specifies another revision. Preserve existing branches and local work.
- Check `git status --short` before editing.
- Do not revert, overwrite, or reformat unrelated user changes.
- Keep changes scoped to the user request.
- Prefer small, reviewable edits over broad rewrites.
- For manual file edits, use patch-style edits and preserve existing conventions.

## Commands

Use Node 26 from `.nvmrc` and the npm version pinned in `package.json`. Follow the [quick start](README.md#quick-start) for installation and [Start Locally](#start-locally) for local dev.

- Run `npm run verify` for the CI checks (build, lint, formatting, type checks, Node tests, and Playwright).
- Use `npm run check` for file policy, lint, formatting, type checks and unit tests or `npm run validate:content` for a quick content sync.
- Use `npm run build` and `npm run preview` to inspect production output. See the [command reference](README.md#commands).

## Review and verification

- Follow [human-reviewable-code](https://github.com/smyrick/skills/tree/main/skills/human-reviewable-code). Keep one purpose per module with one or two public values. Split by responsibility and keep private helpers local.
- Follow [the naming rules](CONTRIBUTING.md#reviewable-changes). Ask a human before adding a new file type, including an extensionless file.
- Keep regression tests focused. Never weaken assertions, suppress diagnostics, skip tests, raise limits or add lint exceptions to pass a check. Surface genuine conflicts for human review.
- Check `git diff --check`, the full diff and `git status --short` before handoff. Report verification failures and anything left untested.

## Search and Inspection

- Prefer `rg` and `rg --files` for searching.
- Inspect the relevant component, page, config, and workflow files before editing.
- Confirm commands against `package.json`, not memory.
- Confirm deployment behavior against `.github/workflows/`.

## Site Architecture Notes

- Use `.ts` ES modules for all code, configuration scripts and tests. Include extensions on relative imports and use `import type` for types. Keep Astro templates in `.astro` files.
- Keep the archive, inline reader and static routes on `getVisiblePosts()`. Cover publication changes with fixed UTC dates.
- Use `npm run fix` for batch cleanup and review the diff for unrelated edits.
- Site metadata and social links live in `src/site.ts`.
- Astro config, sitemap, and Tailwind Vite plugin setup live in `astro.config.ts`.
- Markdown blog posts are sourced from `src/content/blog/` and validated by `src/content.config.ts`.
- Dynamic blog routes are generated by `src/pages/blog/[...slug].astro`.
- PRs and releases run `npm run check` and build once, then run site, image, Chromium and WebKit checks in parallel against the same artifact. See [browser setup](README.md#browser-setup-and-focused-tests) for local verification.
- Pushes to `main` build and publish `dist/` to GitHub Pages. `public/CNAME` preserves `shanemyrick.com`.

## Frontend Change Rules

- Preserve the current Astro/Tailwind stack unless the user explicitly asks to modernize it.
- Do not introduce React, a UI framework, or a component kit without approval.
- Keep responsive behavior in mind for desktop and mobile.
- Verify visual changes locally when possible with `npm start` or `npm run build` plus `npm run serve`.
- Prefer real site content and assets over placeholder copy.

## Out of Scope Unless Asked

- Adding a client-side framework.
- Dependency upgrades unrelated to the requested change.
- Large visual redesigns.
- Replacing the blog/content pipeline.
- Changing deployment targets.
