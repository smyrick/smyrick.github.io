import assert from 'node:assert/strict';
import test from 'node:test';
import { calculate } from '../src/passage/sky-events.ts';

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
