# smyrick.github.io

Personal website and blog for Shane Myrick.

Live site: <https://shanemyrick.com/>

## Tech Stack

- Astro
- Tailwind CSS
- Markdown content collections
- Node 26 from `.nvmrc`
- npm 11.19.1 with `package-lock.json`
- GitHub Pages deployment

## Repository Guide

- `AGENTS.md` - Instructions for AI agents working in this repo.
- `ARCHITECTURE.md` - Architecture overview, content pipeline, and deployment flow.
- `src/pages/` - Astro file-based routes.
- `src/components/` - Shared Astro components.
- `src/layouts/` - Page layouts.
- `src/content/blog/` - Markdown blog posts.
- `src/lib/` - Small content helpers.
- `public/` - Static files copied directly into the built site.

## Local Setup

Use the Node version from `.nvmrc`.

```bash
nvm use 26
npm install -g npm@11.19.1
npm ci
```

Start the local development server:

```bash
npm start
```

Build the production site:

```bash
npm run build
```

Serve the production build locally:

```bash
npm run serve
```

## Content Editing

Blog posts live in `src/content/blog/` as Markdown files with frontmatter validated by `src/content.config.ts`.

Common frontmatter fields:

- `path` - Public URL for the post.
- `title` - Display title.
- `description` - Optional SEO/listing description.
- `date` - Publish date used for sorting and display.
- `draft` - Draft posts are excluded from pages.
- `featuredImage` - Optional public image path.

Site-wide identity, social links, and default metadata are in `src/site.ts`.

## Testing and Deployment

After `npm ci`, install the Playwright browsers once and test the production output.

```bash
npx playwright install --only-shell chromium webkit
npm run build
npm test
```

On Linux, add `--with-deps` to the browser install command if system libraries are missing.
Playwright starts and stops its own Astro preview on `127.0.0.1:4328`.

Pull requests and Pages builds run these checks in parallel against one copy of `dist/`.

| Command | Coverage |
| --- | --- |
| `npm run test:site` | Routes, local links, anchors, social images, sitemap and domain verification files |
| `npm run test:images` | Image decoding, cameo transparency, icon sizes and the closet model |
| `npm run test:browser -- --project=chromium` | Desktop navigation, layout, reader and canvas rendering |
| `npm run test:browser -- --project=webkit` | The same browser checks with an emulated iPhone viewport and touch input |

The Actions run keeps browser screenshots and failure traces for seven days. Pushes to `master` publish the tested artifact to GitHub Pages only after all checks pass. `public/CNAME` preserves the custom domain.

## Maintenance Notes

- The site intentionally has no client framework runtime.
- The live site updates only after GitHub Actions rebuilds and publishes from `master`.
