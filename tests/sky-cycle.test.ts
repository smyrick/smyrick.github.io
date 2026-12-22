import assert from 'node:assert/strict';
import test from 'node:test';
import { SkyCycle } from '../src/passage/sky-cycle.ts';

test('sky transitions cross midday in the requested direction', () => {
    const cycle = new SkyCycle(1.64);
    cycle.move(0.36, 0, { forward: true, instant: false });
    assert.ok(cycle.tick(500, false).phase > 1.64);
    assert.ok(cycle.at(0.36));
    const end = cycle.tick(5000, false);
    assert.equal(end.moving, false);
    assert.ok(Math.abs(end.phase - 0.36) < 1e-10);
    cycle.move(0, 5000, { forward: false, instant: false });
    assert.ok(cycle.tick(5500, false).phase < 0.36);
    assert.equal(cycle.tick(5500, true).phase, 0);
});

test('an instant selection cancels the pending sky transition', () => {
    const cycle = new SkyCycle(0);
    cycle.move(1, 100, { forward: false, instant: false });
    assert.equal(cycle.tick(200, false).moving, true);
    cycle.move(1.5, 200, { forward: true, instant: true });
    assert.deepEqual(cycle.tick(201, false), {
        phase: 1.5,
        dusk: 0.5,
        moving: false,
    });
});
