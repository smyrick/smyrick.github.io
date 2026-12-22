import assert from 'node:assert/strict';
import test from 'node:test';
import type { CollectionEntry } from 'astro:content';
import { blogSchema } from '../src/lib/blog-schema.ts';
import { buildPostList } from '../src/lib/publication.ts';

const production = {
    now: new Date('2026-01-01T00:00:00Z'),
    dev: false,
};

function entry(
    id: string,
    fields: Record<string, unknown> = {}
): CollectionEntry<'blog'> {
    return {
        id,
        collection: 'blog',
        data: blogSchema.parse({
            title: id,
            path: `/blog/${id}`,
            date: '2026-01-01',
            ...fields,
        }),
    };
}

test('a blank YAML date cannot become a published post from 1970', () => {
    assert.throws(() => entry('undated', { date: null }), /date/);
});

test('talks need both the watch link and the player URL', () => {
    const talk = { type: 'talk', videoUrl: 'https://example.org/watch' };
    assert.throws(() => entry('talk', talk), /embedUrl/);
    assert.throws(
        () =>
            entry('talk', {
                type: 'talk',
                embedUrl: 'https://example.org/player',
            }),
        /videoUrl/
    );
});

test('production includes the entire UTC day, newest first, without drafts', () => {
    const posts = [
        entry('yesterday', { date: '2025-12-31' }),
        entry('draft', { draft: true }),
        entry('today', { date: new Date('2026-01-01T23:59:59Z') }),
        entry('tomorrow', { date: '2026-01-02' }),
    ];
    assert.deepEqual(
        buildPostList(posts, production).map(({ id }) => id),
        ['today', 'yesterday']
    );
});

test('development previews future drafts but keeps scheduled posts out', () => {
    const posts = [
        entry('draft', { draft: true, date: '2026-01-02' }),
        entry('scheduled', { date: '2026-01-02' }),
    ];
    const preview = buildPostList(posts, {
        ...production,
        dev: true,
    });
    assert.deepEqual(
        preview.map(({ id }) => id),
        ['draft']
    );
});

test('two entries cannot claim the same URL even before publication', () => {
    const posts = [
        entry('original'),
        entry('revision', { path: '/blog/original', draft: true }),
    ];
    assert.throws(
        () => buildPostList(posts, production),
        /\/blog\/original.*"original".*"revision"/
    );
});
