# smyrick.github.io

[Shane Myrick’s website and blog](https://shanemyrick.com/) is a static Astro site built with TypeScript. The Passage homepage pairs a scrolling Puget Sound ferry crossing with writing, talks, and projects.

## Quick start

From the repository root, select Node 26 from `.nvmrc` and install the npm version pinned in [package.json](package.json).

```sh
nvm install
npm pkg get packageManager | xargs npm install --global
npm ci --ignore-scripts
npm run dev
```

Open <http://localhost:4321/>. To use a different port, run `npm run dev -- --port 4322`.

## Commands

Run `npm run` to list scripts. For a quick check during development, use `npm run check`. **Run `npm run verify` before opening a pull request.**

| Command                    | Purpose                                                                                             |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| `npm run dev`              | Start Astro with live reload and drafts. Alias `npm start`.                                         |
| `npm run validate:content` | Sync collections and validate frontmatter.                                                          |
| `npm run lint`             | Check filenames, file types, module boundaries and ESLint rules.                                   |
| `npm run typecheck`        | Check Astro templates, site modules, scripts and tests.                                           |
| `npm run format:check`     | Check formatting in scripts, tests and Astro templates.                                            |
| `npm run fix`              | Apply ESLint fixes and format code and templates in place. Review the diff afterward.                |
| `npm run check`            | Run lint, formatting checks, type checks and unit tests without a production build.                 |
| `npm run build`            | Validate content, render static routes, and write `dist/`.                                          |
| `npm run preview`          | Serve the last build locally. Alias `npm run serve`.                                                |
| `npm test`                 | Run all checks against an **existing** build.                                                       |
| `npm run verify`           | Build once, then run `npm test`.                                                                    |
| `npm run format`           | Format supported files with Prettier. See [.prettierignore](.prettierignore) for exclusions.        |

## Browser setup and focused tests

After `npm ci`, install Playwright browsers before the first full verification. Repeat the install after a Playwright upgrade. On Linux, add `--with-deps` if browser system libraries are missing.

```sh
npx playwright install --only-shell chromium webkit
npm run verify
```

Playwright starts and stops Astro preview on `127.0.0.1:4328`. Run any of these commands after `npm run build` to check a specific part of the site.

| Command                                      | Coverage                                                               |
| -------------------------------------------- | ---------------------------------------------------------------------- |
| `npm run test:site`                          | Routes, links, anchors, social images, sitemap, and verification files |
| `npm run test:images`                        | Image decoding, cameo transparency, and icon sizes                     |
| `npm run test:browser -- --project=chromium` | Desktop navigation, layout, reader, and canvas rendering               |
| `npm run test:browser -- --project=webkit`   | The same browser checks with iPhone viewport and touch input           |

Pull requests and Pages releases run the four suites in parallel against one build. GitHub Actions keeps browser screenshots and failure traces for seven days. Pushes to `main` publish the tested artifact only after all checks pass.

## Crossing analytics

The [PostHog browser snippet](src/components/PostHog.astro) sends events directly to PostHog Cloud from `https://shanemyrick.com`. GitHub Pages only serves the built files. Local previews and development sessions do not send events.

Set two [Actions repository variables](https://github.com/smyrick/smyrick.github.io/settings/variables/actions) for the shared PR and Pages build. Use the public `phc_` token from [PostHog project settings](https://us.posthog.com/project/824091/settings/project) and the US Cloud host shown below. The host accepts a trailing slash.

**Both values are public in build logs and the published HTML.** Never use a personal API key. For a local production build, use an ignored `.env.production` file.

```dotenv
PUBLIC_POSTHOG_PROJECT_TOKEN=
PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

After a token change, run [Publish Latest Code](https://github.com/smyrick/smyrick.github.io/actions/workflows/publish.yml) on `main`. To disable tracking, remove the token variable and rebuild.

Enable cookieless tracking in PostHog’s Web analytics settings so the project accepts events. The [Passage crossings and cameos dashboard](https://us.posthog.com/project/824091/dashboard/2541721) compares selections with canvas renders and shows exact odds alongside relative rarity. Filter by `source = random` to exclude shared links and rerolls. See [event fields and counting rules](ARCHITECTURE.md#crossing-analytics).

## Repository guide

- [Contributing](CONTRIBUTING.md) covers TypeScript conventions, writing, and testing.
- [Architecture](ARCHITECTURE.md) maps routes, publishing rules, Passage controls, and deployment.
- [Research](research/README.md) explains where to keep notes outside the site.
- [Agent instructions](AGENTS.md) describe the workflow for coding agents.
