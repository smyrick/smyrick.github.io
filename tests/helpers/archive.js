import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { parseFrontmatter } from 'astro/markdown';

function postDates(pages) {
    const directory = 'src/content/blog';
    const dates = new Map();
    for (const file of readdirSync(directory)) {
        const text = readFileSync(directory + '/' + file, 'utf8');
        const { frontmatter: post } = parseFrontmatter(text);
        assert.ok(!dates.has(post.path), 'Duplicate path: ' + post.path);
        dates.set(post.path, new Date(post.date).getTime());
        if (post.draft) assert.ok(!pages.has(post.path + '/index.html'), file);
    }
    return dates;
}

export function checkArchive(pages) {
    const dates = postDates(pages);
    const links = pages
        .get('/blog/index.html')
        .html.filter(
            ([tag, attrs]) => tag === 'a' && attrs.href?.startsWith('/blog/')
        )
        .map(([, attrs]) => attrs.href);
    const routes = [...pages.keys()]
        .filter(
            (file) => file.startsWith('/blog/') && file !== '/blog/index.html'
        )
        .map((file) => file.replace(/\/index\.html$/, ''));

    assert.deepEqual(links.toSorted(), routes.sort());
    const times = links.map((path) => dates.get(path));
    assert.ok(times.every(Number.isFinite));
    assert.deepEqual(
        times,
        times.toSorted((a, b) => b - a)
    );
}
