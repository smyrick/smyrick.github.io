import assert from 'node:assert/strict';
import test from 'node:test';
import { isVisiblePost } from '../src/lib/publication.ts';

const now = new Date('2026-07-06T00:00:00Z');
const production = { dev: false, now };
const development = { dev: true, now };

test('publication starts at midnight UTC on the post date', () => {
    const post = { date: new Date('2026-07-06T18:00:00Z'), draft: false };
    const before = new Date('2026-07-05T23:59:59Z');

    assert.equal(isVisiblePost(post, { dev: false, now: before }), false);
    assert.equal(isVisiblePost(post, production), true);
});

test('past posts appear in production unless marked as drafts', () => {
    const date = new Date('2026-07-05');
    assert.equal(isVisiblePost({ date, draft: false }, production), true);
    assert.equal(isVisiblePost({ date, draft: true }, production), false);
});

test('development shows future drafts but hides scheduled posts', () => {
    const date = new Date('2026-07-07');
    assert.equal(isVisiblePost({ date, draft: true }, development), true);
    assert.equal(isVisiblePost({ date, draft: false }, development), false);
});
