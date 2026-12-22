import assert from 'node:assert/strict';
import test from 'node:test';
import { formatDate, postDescription } from '../src/lib/post-summary.ts';
import { postMeta, postTypeLabel } from '../src/lib/post-meta.ts';

const date = new Date('2025-12-31T17:00:00-08:00');

test('post metadata uses the UTC day and rounds up every 225 words', () => {
    const data = { date, type: 'post' } as const;
    assert.equal(formatDate(date), 'January 1, 2026');
    assert.equal(postTypeLabel({ data }), 'Post');
    assert.equal(postMeta({ data }), '1 min read');
    const body = 'word  \n'.repeat(225);
    assert.equal(postMeta({ data, body }), '1 min read');
    assert.equal(postMeta({ data, body: body + 'extra' }), '2 min read');
});

test('talks show the type instead of a reading time', () => {
    const data = { date, type: 'talk' } as const;
    assert.equal(postMeta({ data }), 'Talk');
});

test('explicit descriptions take precedence over generated excerpts', () => {
    const data = { description: 'Hand edited' };
    assert.equal(postDescription({ data, body: 'Ignored' }), 'Hand edited');
});

test('fallback excerpts omit fenced code and cap text at 160 characters', () => {
    const body = '# Intro\n```ts\nconst hidden = 1;\n```\n **More**';
    assert.equal(postDescription({ data: {}, body }), 'Intro More');
    const text = 'a'.repeat(160);
    assert.equal(postDescription({ data: {}, body: text + 'b' }), text);
    assert.equal(postDescription({ data: {} }), '');
    const data = { title: 'A new draft' };
    assert.equal(postDescription({ data }), data.title);
});
