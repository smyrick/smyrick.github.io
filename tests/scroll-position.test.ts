import assert from 'node:assert/strict';
import test from 'node:test';
import { scrollPosition } from '../src/passage/scroll-position.ts';

const tops = [0, 1200, 3500, 4200];
const at = (offset: number) => scrollPosition(tops, offset, 1000);

test('the full departure controls the home fades and the active stop', () => {
    assert.equal(at(-10).progress, 0);
    assert.equal(at(0).bio, '1');
    assert.equal(at(0).prompt, '1');
    assert.equal(at(300).progress, 0.25);
    assert.equal(at(300).inert, true);
    assert.equal(at(300).atSea, false);
    assert.equal(at(300).prompt, '0');
    assert.equal(at(300).bio, '0');
    assert.equal(at(599).index, 0);
    assert.equal(at(600).index, 1);
    assert.equal(at(600).atSea, true);
});

test('progress holds for long lists and spans the full distance between close stops', () => {
    assert.equal(at(1200).progress, 1);
    assert.equal(at(2500).progress, 1);
    assert.equal(at(3000).progress, 1.5);
    assert.equal(scrollPosition(tops, 3000, 500).progress, 1);
    assert.equal(at(3500).progress, 2);
    assert.equal(at(3850).progress, 2.5);
    assert.equal(at(4250).progress, 3);
});
