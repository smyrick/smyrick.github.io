import assert from 'node:assert/strict';
import test from 'node:test';
import { calculate } from '../src/passage/sky-events.ts';

test('a late visit before spring forward still finds the next Seattle morning', () => {
    // March 7 at 11:30 pm PST. Adding 24 hours lands on March 9 locally.
    const { next } = calculate(new Date('2026-03-08T07:30Z'));
    assert.equal(next.sunrise?.toISOString().slice(0, 16), '2026-03-08T14:35');
    assert.equal(next.sunset?.toISOString().slice(0, 16), '2026-03-09T02:04');
    assert.equal(next.moonset?.toISOString().slice(0, 16), '2026-03-08T16:15');
});

test('the first 1:30 am on fall back day includes the late evening moonrise', () => {
    const { next } = calculate(new Date('2026-11-01T08:30Z'));
    assert.equal(next.moonrise?.toISOString().slice(0, 16), '2026-11-02T07:19');
});

test('Seattle sunrise and sunset stay on the same day through clock changes', () => {
    for (const [start, rise, set] of [
        ['2026-03-08T09:30Z', '2026-03-08T14:35', '2026-03-09T02:04'],
        ['2026-11-01T08:30Z', '2026-11-01T14:53', '2026-11-02T00:51'],
    ]) {
        for (const offset of [0, 3600000]) {
            const now = new Date(Date.parse(start) + offset);
            const { sunrise, sunset, next } = calculate(now);
            assert.equal(new Date(sunrise).toISOString().slice(0, 16), rise);
            assert.equal(new Date(sunset).toISOString().slice(0, 16), set);
            assert.ok(next.moonrise && next.moonrise > now);
            assert.ok(next.moonset && next.moonset > now);
        }
    }
});
