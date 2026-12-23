import assert from 'node:assert/strict';
import type { Pages } from './archive.ts';

export function checkRedirects(pages: Pages) {
    const routes = {
        '/sites/index.html': '/#sites',
        '/sites/upstairs-closet/index.html':
            'https://sites.shanemyrick.com/upstairs-closet',
    };
    for (const [path, target] of Object.entries(routes)) {
        const page = pages.get(path);
        assert.ok(page, 'Missing ' + path);
        const refresh = page.html.find(
            ([tag, attrs]) =>
                tag === 'meta' && attrs['http-equiv'] === 'refresh'
        );
        assert.equal(refresh?.[1].content, '0; url=' + target, path);
        assert.ok(
            page.html.some(
                ([tag, attrs]) => tag === 'a' && attrs.href === target
            ),
            path
        );
    }
}
