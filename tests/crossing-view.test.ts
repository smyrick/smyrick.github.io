import assert from 'node:assert/strict';
import test from 'node:test';
import { crossingView, departingFerry } from '../src/passage/crossing-view.ts';

const desktop = {
    width: 1600,
    height: 1000,
    small: false,
    unit: 1,
    depth: 280,
};
const phone = {
    width: 1000,
    height: 2164,
    small: true,
    unit: 1.18,
    depth: 545,
};

test('the Space Needle stays in view and gets closer throughout the crossing', () => {
    for (const screen of [desktop, phone]) {
        let previous = 0;
        for (let step = 0; step <= 60; step++) {
            const { city, horizon } = crossingView(step / 20, screen);
            assert.ok(city.x > 0 && city.x < screen.width);
            assert.ok(horizon - 429 * city.scale > 0);
            assert.ok(city.opacity > 0);
            assert.ok(city.scale > previous);
            previous = city.scale;
        }
    }
});

test('the ferry frames Home and clears the shore wildlife before Writing', () => {
    const home = crossingView(0, desktop);
    const writing = crossingView(1, desktop);
    const ship = { vesselScale: 1.29, wakeLength: 450 };
    const ferry = departingFerry(home, ship, 0);
    assert.ok(ferry);
    assert.ok(ferry.y > home.horizon && ferry.y < home.height);
    assert.ok(ferry.x - 160 * ferry.size > 0);
    assert.ok(ferry.x + 160 * ferry.size < home.width);
    assert.equal(departingFerry(writing, ship, 0), null);
    assert.ok(writing.island.scale > home.island.scale);
});

test('only the next stop appears faintly in the distance', () => {
    for (const screen of [desktop, phone]) {
        const [home, writing, talks, sites] = [0, 1, 2, 3].map((stop) =>
            crossingView(stop, screen)
        );
        assert.equal(home.marine.opacity, 0);
        assert.equal(home.pier.opacity, 0);
        assert.equal(writing.pier.opacity, 0);
        for (const alpha of [
            home.island.wildlife,
            writing.marine.opacity,
            talks.pier.opacity,
        ]) {
            assert.ok(alpha > 0 && alpha < 1);
        }
        assert.equal(writing.island.wildlife, 1);
        assert.equal(talks.marine.opacity, 1);
        assert.equal(sites.pier.opacity, 1);
    }
});

test('marine life approaches from the waterline, then passes below the pier', () => {
    for (const screen of [desktop, phone]) {
        const writing = crossingView(1, screen);
        const { marine } = crossingView(1.5, screen);
        const talks = crossingView(2, screen);
        const approach = crossingView(2.5, screen);
        const sites = crossingView(3, screen);
        assert.ok(
            writing.marine.scale > 0 && writing.marine.scale < marine.scale
        );
        assert.ok(marine.scale < talks.marine.scale);
        assert.ok(marine.surface < talks.marine.surface);
        assert.ok(talks.marine.surface < screen.height);
        assert.ok(sites.marine.far > screen.height);
        assert.ok(
            talks.pier.scale > 0 && talks.pier.scale < approach.pier.scale
        );
        assert.ok(approach.pier.scale < sites.pier.scale);
        assert.ok(approach.pier.depth < sites.pier.depth);
    }
});
