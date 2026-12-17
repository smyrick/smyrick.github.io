import assert from 'node:assert/strict';
import test from 'node:test';
import { posthogConfig } from '../src/lib/posthog.js';

test('only public PostHog tokens and the configured Cloud host reach the template', () => {
    const host = 'https://us.i.posthog.com';
    assert.deepEqual(posthogConfig(' phc_test ', host), {
        token: 'phc_test',
        host,
    });
    assert.equal(posthogConfig('phc_test', host + '/').host, host);
    assert.equal(posthogConfig('phc_test', undefined).host, undefined);
    for (const input of [
        undefined,
        '',
        'phx_personal',
        'phc_test\nOTHER_KEY=value',
    ]) {
        assert.equal(posthogConfig(input, host).token, undefined);
    }
    assert.equal(
        posthogConfig('phc_test', 'https://other.example').host,
        undefined
    );
});
