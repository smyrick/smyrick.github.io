# Sites directory

These pages, styles and the single-view ferry scene run on
[sites.shanemyrick.com](https://sites.shanemyrick.com/). ChatGPT Sites serves
the directory independently. GitHub Pages only deploys the main Astro build.

## Assemble the theme

Run the following in Bash from the repository root after `npm run build`.
It stages the directory files in a temporary folder using the same portrait,
fonts, licenses, lighting, sound and wildlife as the main site.

```bash
theme=$(mktemp -d)
mkdir -p "$theme/passage"
cp sites/*.html sites/*.css "$theme/"
cp sites/passage/scenery.js public/favicon.svg "$theme/passage/"
cp public/passage/{LICENSE-*.txt,*.woff2,reader.js,shore.js,sky.js,sound.js,style.css,suncalc.js} "$theme/passage/"
portrait=$(grep -oE 'src="/_astro/shane-profile[^"]+\.webp"' dist/index.html | head -1 | cut -d'"' -f2)
cp "dist$portrait" "$theme/passage/portrait.webp"
echo "$theme"
```

Copy the contents into the Sites project's `dist/` before publishing through
Sites. Preserve the existing `dist/upstairs-closet/` folder with the viewer,
renderings and downloads, and the project's hosting configuration.

The directory supports `passage.options()`, `passage.state()`,
`passage.set({ boat: 'tacoma', animal: 'heron', cameo: true, time: 'sunset' })`
and `passage.randomize()` in the browser console.
