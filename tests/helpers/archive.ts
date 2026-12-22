import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { parseFrontmatter } from 'astro/markdown';
import { blogSchema } from '../../src/lib/blog-schema.ts';

export type Pages = Map<
    string,
    {
        html: [tag: string, attributes: Record<string, string>][];
        ids: Set<string>;
    }
>;

function postDates(pages: Pages) {
    const directory = 'src/content/blog';
    const dates = new Map<string, number>();
    for (const file of readdirSync(directory)) {
        const text = readFileSync(directory + '/' + file, 'utf8');
        const post = blogSchema.parse(parseFrontmatter(text).frontmatter);
        assert.ok(!dates.has(post.path), 'Duplicate path: ' + post.path);
        dates.set(post.path, post.date.getTime());
        if (post.draft) assert.ok(!pages.has(post.path + '/index.html'), file);
    }
    return dates;
}

export function checkArchive(pages: Pages) {
    const dates = postDates(pages);
    const archive = pages.get('/blog/index.html');
    assert.ok(archive, 'Missing blog archive');
    const links = archive.html
        .filter(
            ([tag, attrs]) => tag === 'a' && attrs.href?.startsWith('/blog/')
        )
        .map(([, attrs]) => attrs.href);
    const routes = [...pages.keys()]
        .filter(
            (file) => file.startsWith('/blog/') && file !== '/blog/index.html'
        )
        .map((file) => file.replace(/\/index\.html$/, ''));

    assert.deepEqual(links.toSorted(), routes.sort());
    const times = links.map((path) => dates.get(path) ?? NaN);
    assert.ok(times.every(Number.isFinite));
    assert.deepEqual(
        times,
        times.toSorted((a, b) => b - a)
    );
}
