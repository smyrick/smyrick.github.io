# Architecture

Astro renders the site to static HTML at build time. Tailwind runs through Vite. [global.css](src/styles/global.css) limits class detection to Astro templates so text in posts and scripts cannot add unused utilities. The deployed site needs no application server or client framework.

## Modules

Site code, configuration scripts and tests use TypeScript ES modules. Astro checks the templates and TypeScript sources together. Node runs the unit and built-site tests directly, and Playwright runs the browser suites. Keep shared logic in `src/lib/`, shared browser scripts in `src/scripts/`, and the crossing in `src/passage/`.

Astro and Vite bundle the scripts, stylesheet, fonts and artwork into `dist/_astro/`. Each filename includes a content hash. When an asset changes, the build updates its URL and the files that reference it. Browsers can reuse unchanged files. GitHub Pages controls how long browsers may reuse the HTML that points to each build.

## Routes and layout

| Route          | Source                           | Responsibility                                   |
| -------------- | -------------------------------- | ------------------------------------------------ |
| `/`            | `src/pages/index.astro`          | Passage crossing, writing, talks, and sites      |
| `/blog`        | `src/pages/blog.astro`           | Archive of visible posts and talks, newest first |
| `/blog/<slug>` | `src/pages/blog/[...slug].astro` | One static page per visible entry                |
| `/404.html`    | `src/pages/404.astro`            | GitHub Pages error page                          |

[Passage](src/layouts/Passage.astro) wraps the home page and individual articles. `reader.ts` loads videos on demand and initializes light and sound controls on direct article visits. Only the homepage loads `script.ts` for the canvas and inline reader. The modules import their dependencies explicitly. The [Seattle clock](src/passage/sky.ts) gets its daily event cache from [sky-events.ts](src/passage/sky-events.ts), which uses the pinned [SunCalc](https://github.com/mourner/suncalc) package for Seattle sunrise, sunset and moon events. Its [license](public/passage/LICENSE-SunCalc.txt) ships with the site.

`PassageEntries` links to standalone article pages. The homepage also embeds `PassagePost` templates so readers can open a post without losing the current scene or music.

[BaseLayout](src/layouts/BaseLayout.astro) wraps the archive and 404 page with a header and footer. Both layouts use `Seo` for metadata and `src/scripts/legacy-cache.ts` to remove old Gatsby service workers. The homepage and footer share [SocialLinks](src/components/SocialLinks.astro). Each layout positions its own status region. The [copy handler](src/scripts/copy-email.ts) uses the button’s `aria-controls` target to show confirmation or the email address if clipboard access fails.

- [src/site.ts](src/site.ts) owns identity, contact details, social links, projects, and default copy. `site.projects` populates `/#sites`. The redirects in `public/sites/` send `/sites/` to `/#sites` and `/sites/upstairs-closet/` to the [Upstairs Closet site](https://sites.shanemyrick.com/upstairs-closet).
- [astro.config.ts](astro.config.ts) sets the public origin used by canonical links, social images, and the sitemap. It also configures Tailwind and fails builds on conflicting generated URLs.
- [Seo](src/components/Seo.astro) combines each page’s public path with `Astro.site` and crops its featured image or the profile photo to 1200 × 630 for social cards. Astro processes images from `src/assets/`. Files in `public/` are copied directly to `dist/`.

## Content pipeline

```mermaid
flowchart TD
    Markdown["src/content/blog/**/*.md"] --> Schema["src/content.config.ts"]
    Schema --> Collection["Astro blog collection"]
    Collection --> Posts["src/lib/posts.ts · getVisiblePosts()"]
    Rules["src/lib/publication.ts"] --> Posts
    Posts --> Home["Passage entries and inline articles"]
    Posts --> Archive["Archive links"]
    Posts --> Routes["getStaticPaths()"]
    Routes --> Page["Rendered Markdown and optional video"]
```

The [schema](src/lib/blog-schema.ts) validates every entry, including drafts. A blank date fails validation. The list builder rejects duplicate paths before filtering and reports both entry IDs. The homepage, archive, and generated pages use the same query to keep links and routes in sync. All derive URLs from the frontmatter `path`. The filename supplies the collection ID.

[src/lib/publication.ts](src/lib/publication.ts) takes the current time and development flag as inputs. The build shares one UTC clock across routes so a midnight rollover cannot change the list halfway through. Development reads the clock on each request.

| Entry                                  | Development                | Production build |
| -------------------------------------- | -------------------------- | ---------------- |
| Draft, any date                        | Visible with a draft label | Hidden           |
| Non-draft dated today or earlier (UTC) | Visible                    | Visible          |
| Non-draft with a future UTC date       | Hidden                     | Hidden           |

The public archive changes only after deployment. See [Contributing](CONTRIBUTING.md#publish) for the publishing workflow.

## Passage controls

Open `/?controls=1` or press Ctrl+Shift+Period on the home page. The picker is hidden by default. These console calls exercise the same controls.

```ts
passage.options();
passage.state();
passage.set({
    boat: 'tacoma',
    animal: 'fox',
    cameo: true,
    section: 'writing',
    time: 'sunset',
});
passage.set({ marine: 'orcas', section: 'talks' });
passage.set({ bird: 'heron', section: 'sites' });
passage.link();
passage.randomize();
passage.reset();
```

Section links accept parameters on either side of the fragment. For example, `/#writing?cameo=true` becomes `/?cameo=true#writing` in the same history entry. When a key appears in both places, the query before `#` wins.

Within an open page, section links apply only changed visual options. Opening the controls keeps the current crossing. Back and Forward restore visual choices by crossing ID, including randomly drawn subjects. Section-only navigation preserves the ID. Reset and reroll also keep it, so removing pins can’t confuse two crossings with the same URL.

[Scene options](src/passage/scene-options.ts) supply the [picker](src/components/SceneControls.astro) at build time and the console and URL parser in the browser. `passage.set()` validates the entire command before changing the crossing or starting sound. Shared links pin valid visual options and ignore unknown choices and audio settings. On restoration from the browser’s back/forward cache, the picker and the crossing use the current URL so Reset and reroll stay in effect. [Browser tests](tests/scene-options.spec.ts) exercise both paths.

[The crossing](src/passage/crossing-view.ts) approaches Seattle as you scroll. The skyline grows behind the ferry at Home, the lighthouse island and shore wildlife at Writing, the marine life at Talks and [the pier](src/passage/pier.ts) at Sites. Each layer takes its position and scale from the same scroll progress. The view holds while you read a long list and retraces the route on the way back. Reduced motion goes directly to each section's view.

[The entry point](src/passage/script.ts) connects the [picker](src/passage/scene-panel.ts) and [console](src/passage/scene-console.ts) to the same commands. [Navigation](src/passage/navigation.ts) switches between the crossing and the inline reader. It caches section offsets until the layout or motion preference changes. Animation frames reuse the last [scroll position](src/passage/scroll-position.ts) until the visitor scrolls, jumps or the layout changes. While an article is open, the sky clock can still tint the sound without repainting the hidden canvas.

[Scene setup](src/passage/scene.ts) builds the layers once per canvas width and mobile breakpoint. Changing ferries redraws just the day and night hulls from their original seed. A height change only updates [the canvas and camera](src/passage/scene-canvas.ts). Layer order matters because the [drawing tools](src/passage/drawing.ts) share a seeded random sequence. Day and night replay the same sequence so windows stay in place as the light changes. [Log portraits](src/passage/portraits.ts) borrow the drawing tools and restore the active canvas and wake seed afterward.

For each frame, [the background](src/passage/background.ts) paints the sky, coast and water using the same sun and moon positions for the sky and its reflection. The section renderers run from back to front so overlapping subjects keep their depth during a scroll. Each receives its [cached artwork](src/passage/art-tools.ts), the current [frame and optional observer](src/passage/frame.ts).

| Section renderer | Subjects it reports |
| --- | --- |
| [`renderSites`](src/passage/pier.ts) | The bird on the pier |
| [`renderTalks`](src/passage/marine-life.ts) | Orcas, seals or a humpback |
| [`renderWriting`](src/passage/lighthouse.ts) | The shore animal and any loaded lighthouse cameo |
| [`renderHome`](src/passage/departure.ts) | The departing ferry and flying bird |

Each stop gives a faint glimpse of the next animal in the distance. The renderer calls `observe?.rendered(slot)` when it paints that subject. The observer counts the first appearance per slot, even when two sections draw the same bird. The frame loop reports the reached stop separately. Portraits and galleries reuse the artwork without an observer.

The [Seattle skyline](src/passage/seattle-landmarks.ts) compresses the distance from Seattle Center to Pioneer Square so the landmarks fit beside the bird. The day and night layers share the same outlines. Visual references include a [view from the Bainbridge ferry](https://github.com/AtomicMaya/atomicmaya.github.io/blob/main/src/assets/images/post/2024/2024-08-15_pnw-adventures/seattle-skyline.jpg) and building measurements for the [Pacific Science Center arches](https://github.com/alexwohlbruck/landmarks/blob/main/generators/sea-pacific-science-center.ts), [Columbia Center](https://github.com/alexwohlbruck/landmarks/blob/main/generators/sea-columbia-center.ts) and [Smith Tower](https://github.com/alexwohlbruck/landmarks/blob/main/generators/sea-smith-tower.ts).

One of the birds [flying over Home](src/passage/bird-flight.ts) perches on the pier at Sites. The pier and Crossing log share [close-ups](src/passage/birds.ts) of a glaucous-winged gull, bald eagle, Canada goose or great blue heron.

Edit the [draw configuration](src/passage/draw-config.ts) to adjust each subject's relative weight or the lighthouse cameo probability. The [draw registry](src/passage/crossing-subjects.ts) supplies the choices, labels and weighted selection for the ferry, bird, marine and shore slots. Each subject belongs to one slot.

The last crossing is saved in `passage.trip` as JSON with the ferry, bird, marine and shore IDs and a boolean cameo flag. [ID lookup](src/passage/trip-ids.ts) uses the current draw order and ignores removed IDs individually. Keep IDs stable when reordering or adding subjects. The legacy reader uses the original positions only for older numeric saves. The next draw replaces them with IDs.

[Ordinary visits](src/passage/crossing.ts) draw a ferry, birds, marine life and shore wildlife independently. Each draw uses relative weights and skips the previous choice. A separate draw gives Shane, Breann and Diva a 1% chance on the lighthouse ledge unless they appeared last time. `boat` and `animal` are aliases for `ferry` and `shore`. The old `?shore=friends` link still enables the cameo. Older links keep their `bird` choice and ignore `pier`. Invalid shore choices such as `shore=heron` and `animal=heron` are ignored. Use `bird=heron` to select the heron. Use `passage.link()` to share exact visual choices.

The ticket on Home shows the exact-match chance for ordinary crossings and a short label for rare, exceptional and cameo crossings. It opens the [Crossing log](src/components/CrossingLog.astro), which compares the ferry and three animal picks with other crossings and shows a separate one-in-N estimate for an exact match. Expanding the odds shows the full match percentage and each animal's chance by location. Astro renders the breakdown and both [galleries](src/components/CrossingCatalog.astro) as inert templates. The [browser](src/passage/crossing-catalog.ts) paints each gallery on first open and updates selection markers when the crossing changes. Each gallery opens in its own dialog. Browsing alone leaves the draw unchanged.

In the log, open **All wildlife** to choose one portrait per group. The key button beside **Your crossing** reveals a secret code field. Enter `diva` to add the cameo. These [manual choices](src/passage/log-choices.ts) use the same scene commands as the picker and preserve the saved random draw. The code is a client-side Easter egg.

**Visit the lighthouse** scrolls to Writing in the current tab. Copying the link or opening it in a new tab carries the current ferry, wildlife, cameo and lighting to Writing.

The odds use long-run frequencies, including on shared or manually selected scenes. For a weight `w` and pool total `T`, normalize `w × (T − w)` across the pool to account for skipped repeats. The first visit uses these frequencies. For each combination, multiply the four unnormalized rates. The same product determines its rarity rank and, divided by the sum of all products, its probability. Multiply that probability by the chance of a cameo (1/101) or its absence (100/101) for the exact match. Light and sound are independent of these odds.

Round only for display. Each draw uses largest-remainder rounding to total 100%. The gallery headings group portraits for browsing, so the three ferry classes share one draw. The log shows the combined percentage to two significant digits. Only a crossing with the trio on the ledge adds a fifth row. The row sparkles on opening and uses static stars with reduced motion.

`src/passage/ferries.ts` draws the same vessel in the scene, Crossing log and ferry gallery. The [ten names and three-letter codes](src/passage/fleet.ts) follow [WSDOT’s VesselWatch app](https://github.com/WSDOT/wsdot-ios-app/blob/042fe63b2488130d3d51c054cc4145f3706468e5/wsdot/VesselWatchViewController.swift). The [archived VesselWatch manifest](https://github.com/anstosa/ferry.fyi/blob/d28cd84399c7442a7123e82dedbc647e4da50953/client/lib/generated/vessel-assets.json) links each vessel to its WSDOT profile. The [side elevations](https://github.com/anstosa/ferry.fyi/tree/d28cd84399c7442a7123e82dedbc647e4da50953/client/static/images/vessels) share an outline within each class. Our illustrations use those class silhouettes with enlarged names and compressed size differences for readability. Cabin lights, gallery backdrops and selection weights are artistic choices independent of service assignments.

The [Passage header](src/layouts/Passage.astro) uses a native popover for scene and sound settings on the crossing and article pages. [The menu](src/passage/settings-menu.ts) falls back to a toggle button with explicit dismissal when the Popover API is unavailable. Escape dismisses settings before minimizing the scene controls. Music defaults to off. The sound menu remembers the visitor's track choice, and volume starts at 18%. Verify all four views with reduced motion enabled as well.

[Passage audio](src/passage/sound.ts) fetches only the enabled music track and, independently, Shore Sounds. Switching a selection cancels its pending download. The [player](src/passage/audio-loop.ts) uses the original loop lengths to skip MP3 padding on decoders that retain it. When replacing an MP3 in [public/audio](public/audio/), update its duration in [recordings.ts](src/passage/recordings.ts), check the encoder delay and run [the loop tests](tests/audio-loops.spec.ts) in Chromium and WebKit.

## Crossing analytics

[PostHog](README.md#crossing-analytics) runs only on the production origin. The [Astro component](src/components/PostHog.astro) holds the upstream browser snippet. The [TypeScript loader](src/scripts/start-posthog.ts) checks the origin, Do Not Track and Global Privacy Control before installing the queue. The [analytics module](src/scripts/analytics.ts) runs the loader once before the first crossing, so a slow SDK download can still receive queued events. Cookieless mode is enabled. Person profiles, session replay and automatic click tracking are disabled. PostHog timestamps events. Content blockers can cause undercounts.

Both layouts track page views, outbound clicks by host (`outbound_link_clicked`) and successful email copies (`email_copied`). The homepage also records inline reader opens (`blog_post_opened`), successful scene link copies (`scene_link_copied`) and [crossing events](src/passage/crossing-analytics.ts). Copy events omit the copied text.

The SDK adds an in-memory `pageview_id` to the automatic `$pageview` and every event in that document. Each draw gets a fresh `crossing_id`. Join by these IDs even if the browser queues the draw before the pageview. A direct blog visit has no crossing. One homepage visit can have several draws.

All three crossing events share `pageview_id`, `crossing_id`, `crossing_key`, `source`, `rarity` and `rarity_percentile`. The key joins the stable ferry, bird, marine and shore names and the cameo flag in that order, e.g. `salish|eagle|orcas|fox|false`. Count distinct keys for combinations, or group by those five properties to include earlier draws. The 10 ferries, 4 birds, 3 marine options and 9 shore options give 1,080 combinations, or 2,160 including the cameo flag.

| Event | When it counts | Additional data |
| --- | --- | --- |
| `crossing` | Once on the first visible frame of a draw | `ferry`, `bird`, `marine`, `shore`, `cameo`, `probability`, `one_in` |
| `subject_rendered` | Once per slot per draw when the main canvas paints it, including distant appearances | `slot` (ferry, bird, marine, shore or cameo), `subject` (the selected name, or `lighthouse` for the cameo) |
| `crossing_stop_reached` | Once per stop per draw when the view comes within 10% of that stop | `stop` (home, writing, talks or sites) and all five selections |

For the animal ranking, group renders in the bird, marine and shore slots by `subject` and count distinct `crossing_id` values. The sky and pier share one bird. The cameo render requires a loaded image. The log and galleries do not add renders. A canvas draw cannot establish that someone noticed the subject.

Historical `wildlife_seen` events counted stops. For equivalent data on new crossings, use `crossing_stop_reached` and read `bird` at Home and Sites, `shore` at Writing and `marine` at Talks. Historical data cannot reconstruct every painted subject.

Ordinary visits use `source = random`. A link that pins any valid subject uses `shared`. Randomize and reset use `reroll`. Changing a subject manually ends observation for that draw. Reopening the log, resizing, changing light and scrolling back do not create new draws.

`probability` is the unrounded chance of an exact match including the cameo flag, from 0 to 1. Its reciprocal rounds to `one_in`. Even the most common match is about 1 in 236.

The [log and events](src/passage/crossing-odds.ts) use the same weighted percentile. `rarity_percentile` is the percentage of random crossings whose four picks form a strictly more likely combination. Equally likely combinations share a rank. A cameo keeps that rank and takes the `cameo` label. Otherwise the unrounded rank sets the label to `exceptional` at 98 or above, `rare` at 90 or above, and `ordinary` below 90.

To check the distribution, filter `crossing` to `source = random` with `rarity_percentile` set and group by `rarity`. Older events used fixed odds thresholds. The current weights give about 89.1% ordinary, 7.9% rare, 2.0% exceptional and 1.0% cameo over many trips.

## Verification and deployment

The [verification workflow](.github/workflows/pr-check.yml) installs dependencies from the lockfile, runs `npm run check`, and builds `dist/` once. The site, image, desktop Chromium, and mobile WebKit jobs download the same `site-dist` artifact. For local verification see [the command reference](README.md#commands).

The [publish workflow](.github/workflows/publish.yml) reuses verification on pushes to `main` and manual runs. Only the deploy job can write to Pages. It publishes the tested artifact, including `public/CNAME`, `public/keybase.txt`, and `public/.well-known/atproto-did`.
