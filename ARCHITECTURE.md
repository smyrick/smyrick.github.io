# Architecture

Last updated: 2026-12-12

This document describes the structure of `smyrick.github.io` for humans and AI agents working in the repository.

## Overview

This repository contains Shane Myrick's personal website and blog, published at <https://shanemyrick.com/>. It is an Astro static site that builds a warm personal landing page, Markdown blog posts, metadata, a sitemap, and static assets into a deployable `dist/` directory.

The site is intentionally small. Most changes should touch a page, a shared component, site metadata, global CSS, or Markdown content.

## Project Type

- Type: Static personal website and blog.
- Framework: Astro.
- The archive and error page use Tailwind and `src/styles/global.css`. Passage uses `public/passage/style.css` and local fonts.
- Content: Markdown posts in `src/content/blog/`.
- Node version: 26 from `.nvmrc`.
- Package manager: npm 11.19.1 with `package-lock.json`.
- Deployment: GitHub Actions to GitHub Pages.

## Entry Points

### Build and Runtime Configuration

- `astro.config.mjs` configures the site URL, sitemap integration, and Tailwind Vite plugin.
- `src/content.config.ts` validates blog frontmatter.
- `src/site.ts` contains site identity, metadata, contact, and social links.

### User-Facing Pages

- `src/pages/index.astro` renders the home page.
- `src/pages/blog.astro` renders the blog index.
- `src/pages/blog/[...slug].astro` renders generated blog post pages from content collection entries.
- `src/pages/404.astro` renders the not-found page.
- The homepage lists public projects after Talks at `/#sites`. Add each project to `site.projects` in `src/site.ts`. The old `/sites/` route redirects to this section.
- `public/sites/upstairs-closet/index.html` redirects old bookmarks to the standalone ChatGPT Site. Existing downloads and preview images keep their original paths.

### Commands

```bash
nvm use 26
npm install -g npm@11.19.1
npm ci
npm start
npm run build
npm run serve
```

- `npm start` runs Astro's development server.
- `npm run build` creates the production build in `dist/`.
- `npm run serve` serves the production build locally.

## Source Layout

| Path                 | Responsibility                                                                     |
| -------------------- | ---------------------------------------------------------------------------------- |
| `src/pages/`         | File-based Astro routes.                                                           |
| `src/components/`    | Shared header, footer, and SEO components.                                         |
| `src/layouts/`       | Shared page layout and document shell.                                             |
| `src/content/blog/`  | Markdown blog posts with validated frontmatter.                                    |
| `src/lib/`           | Content helpers for published posts, slugs, descriptions, dates, and reading time. |
| `src/styles/`        | Tailwind import and global site styles.                                            |
| `public/`            | Static files copied directly into the build output.                                |
| `.github/workflows/` | PR build checks and GitHub Pages publishing.                                       |

## Content Pipeline

Blog posts live in `src/content/blog/` as Markdown. Astro content collections validate frontmatter through `src/content.config.ts`. `src/lib/posts.ts` filters out drafts and future-dated posts, sorts published posts, derives descriptions, and calculates reading time.

Expected frontmatter fields include:

- `path` - Public URL for the post.
- `title` - Post title.
- `description` - Optional SEO/listing description.
- `date` - Post date, used for sorting and display.
- `draft` - Draft posts are excluded from generated pages.
- `featuredImage` - Optional public image path used by the post page and social metadata.

## Component Model

- `Passage` wraps the home and article pages with the portrait, navigation, and light and sound controls. Only the home page loads the scrolling canvas and wildlife.
- `PassageEntries` renders links to the published pages. On the home page, JavaScript opens the matching `PassagePost` template in place so the scene and music survive a visit to the reader. Each article URL also serves the full post as static HTML.
- `BaseLayout` wraps the archive and error pages with `Header` and `Footer`.
- `Footer` owns copyright and social links.
- `Seo` builds document metadata from page props and `src/site.ts`.

## Architecture Diagrams

### Build Flow

```mermaid
flowchart TD
    Config["astro.config.mjs"] --> Build["astro build"]
    Site["src/site.ts"] --> Pages["src/pages"]
    ContentConfig["src/content.config.ts"] --> Markdown["src/content/blog Markdown"]
    Markdown --> Helpers["src/lib/posts.ts"]
    Helpers --> Home["src/pages/index.astro"]
    Helpers --> BlogIndex["src/pages/blog.astro"]
    Helpers --> BlogPost["src/pages/blog/[...slug].astro"]
    Pages --> Build
    Static["public/"] --> Build
    Build --> Dist["dist/"]
```

### Page and Component Relationships

```mermaid
graph TD
    Index["src/pages/index.astro"] --> Passage["Passage"]
    Blog["src/pages/blog.astro"] --> Layout["BaseLayout"]
    NotFound["src/pages/404.astro"] --> Layout
    PostPage["src/pages/blog/[...slug].astro"] --> Passage
    Passage --> SEO["Seo"]
    Passage --> Scene["public/passage/"]
    Layout --> Header["Header"]
    Layout --> Footer["Footer"]
    Layout --> SEO
    Layout --> GlobalCSS["global.css"]
```

### Deployment Flow

```mermaid
flowchart LR
    PR["Pull request"] --> Verify["pr-check.yml"]
    Master["Push to master"] --> Publish["publish.yml"]
    Publish --> Verify
    Verify --> Dist["Build site-dist once"]
    Dist --> Links & Images & Chromium & WebKit
    Links & Images & Chromium & WebKit --> Passed["All checks pass"]
    Passed -->|Publish workflow only| GHPages["GitHub Pages"]
    GHPages --> Domain["shanemyrick.com"]
```

## External Interfaces

- Public website: <https://shanemyrick.com/>.
- GitHub Pages deployment target: generated `dist/` output.
- Custom domain: `public/CNAME`.
- Site identity and links: `src/site.ts`.
- Keybase verification: `public/keybase.txt`.

## Testing and Verification

The Node and Playwright tests read the production build. Install the browsers as described in the README, then run both suites.

```bash
npm run build
npm test
```

For visual changes, run:

```bash
npm start
```

or build and serve production output:

```bash
npm run build
npm run serve
```

### Passage controls

Open `/?controls=1` or press Ctrl+Shift+Period on the home page. The picker is hidden by default. These console calls exercise the same controls.

```js
passage.options()
passage.state()
passage.set({ boat: 'tacoma', animal: 'heron', cameo: true, section: 'writing', time: 'sunset' })
passage.set({ marine: 'orcas', section: 'talks' })
passage.set({ section: 'sites' })
passage.link()
passage.randomize()
passage.reset()
```

Ordinary visits draw a ferry, birds, marine life and shore wildlife independently. Each draw uses relative weights and skips the previous choice. A separate draw gives Shane, Breann and Diva a 1% chance on the lighthouse ledge unless they appeared last time. `boat` and `animal` are aliases for `ferry` and `shore`. The old `?shore=friends` link still enables the cameo. Use `passage.link()` to share exact visual choices.

The Crossing log opens on demand. Its percentages are long-run frequencies, including on shared or manually selected scenes. For a weight `w` and pool total `T`, normalize `w × (T − w)` across the pool to account for skipped repeats. The first visit uses these frequencies. Multiply the three wildlife frequencies for the trio, then include the ferry and the presence (1/101) or absence (100/101) of the cameo for the full crossing. Round only for display. Light and sound are independent of these odds.

Whole percentages in each group use largest-remainder rounding to total 100%. Combinations below 1% show `<1%` alongside their one-in-N odds. Only a crossing with the trio on the ledge adds a fifth row. The row sparkles on opening and uses static stars with reduced motion.

`public/passage/ferries.js` draws the same vessel in the scene, Crossing log and ferry gallery. The ten names and three-letter codes follow [WSDOT’s VesselWatch app](https://github.com/WSDOT/wsdot-ios-app/blob/042fe63b2488130d3d51c054cc4145f3706468e5/wsdot/VesselWatchViewController.swift). The [archived VesselWatch manifest](https://github.com/anstosa/ferry.fyi/blob/d28cd84399c7442a7123e82dedbc647e4da50953/client/lib/generated/vessel-assets.json) links each vessel to its WSDOT profile. The [side elevations](https://github.com/anstosa/ferry.fyi/tree/d28cd84399c7442a7123e82dedbc647e4da50953/client/static/images/vessels) share an outline within each class. Our illustrations use those class silhouettes with enlarged names and compressed size differences for readability. Cabin lights, gallery backdrops and selection weights are artistic choices independent of service assignments.

Music defaults to off. The sound menu remembers the visitor's track choice, and volume starts at 18%. Verify all four views with reduced motion enabled as well.

## Deployment

GitHub Actions owns deployment:

- `.github/workflows/pr-check.yml` builds the site and distributes the same artifact to the four parallel test jobs. Pull requests invoke it directly.
- `.github/workflows/publish.yml` calls that workflow for pushes to `master` and manual releases. Only the deploy job has Pages write access. It downloads the tested artifact from the same run, including hidden verification files.

## Maintenance Notes

- The site intentionally avoids a client-side framework.
- Both layouts use `LegacyCacheCleanup` to unregister old Gatsby service workers.
- Because this is a static site, source changes do not affect the live site until GitHub Actions rebuilds and publishes it.
- `dist/` is generated and should not be committed.
