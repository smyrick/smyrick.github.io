import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { sep } from 'node:path';
import { test } from 'node:test';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import { checkArchive, type Pages } from './helpers/archive.ts';
import { checkRedirects } from './helpers/redirects.ts';

const origin = 'https://shanemyrick.com';
const read = (file: string) => readFileSync('dist/' + file, 'utf8');
const files = new Set(
    readdirSync('dist', { recursive: true, encoding: 'utf8' })
        .filter((file) => statSync('dist/' + file).isFile())
        .map((file) => '/' + file.replaceAll(sep, '/'))
);
const pages: Pages = new Map();

function* elements(
    node: DefaultTreeAdapterMap['node']
): Generator<[string, Record<string, string>]> {
    if ('tagName' in node)
        yield [
            node.tagName,
            Object.fromEntries(
                node.attrs.map(({ name, value }) => [name, value])
            ),
        ];
    // Passage keeps inline articles in inert templates until a reader opens one.
    const parent = 'content' in node ? node.content : node;
    if ('childNodes' in parent)
        for (const child of parent.childNodes) yield* elements(child);
}

for (const file of files) {
    if (!file.endsWith('.html')) continue;
    const html = [...elements(parse(read(file)))];
    pages.set(file, {
        html,
        ids: new Set(html.map(([, attrs]) => attrs.id).filter(Boolean)),
    });
}

function checkReference(source: string, ref: string) {
    const url = new URL(ref, origin + source);
    if (url.origin !== origin) return;
    const path = decodeURIComponent(url.pathname);
    const target = [
        path,
        path.replace(/\/$/, '') + '/index.html',
        path + '.html',
    ].find((key) => files.has(key));
    assert.ok(target, `${source} links to missing ${ref}`);
    if (/\.(js|css)$/.test(path)) {
        assert.match(
            path,
            /^\/_astro\/.+\.[\w-]+\.(js|css)$/,
            `${source} should use a hashed build URL for ${ref}`
        );
    }
    const page = pages.get(target);
    if (url.hash && page) {
        const id = decodeURIComponent(url.hash.slice(1));
        assert.ok(page.ids.has(id), `${source} links to missing anchor ${ref}`);
    }
}

test('Pages output includes the domain, verification files and required routes', () => {
    assert.equal(read('CNAME').trim(), 'shanemyrick.com');
    assert.ok(read('.well-known/atproto-did').trim().startsWith('did:'));
    assert.ok(read('keybase.txt').trim());
    for (const file of ['/index.html', '/404.html', '/blog/index.html']) {
        assert.ok(pages.has(file), 'Missing ' + file);
    }
});

test('Legacy Sites bookmarks redirect and include a fallback link', () => {
    checkRedirects(pages);
});

for (const [file, { html }] of pages) {
    test('Local links and assets in ' + file, () => {
        for (const [tag, attrs] of html) {
            for (const key of ['href', 'src', 'poster']) {
                if (attrs[key]) checkReference(file, attrs[key]);
            }
            checkMedia(file, tag, attrs);
        }
    });
}

function checkMedia(file: string, tag: string, attrs: Record<string, string>) {
    if (tag === 'img')
        assert.ok('alt' in attrs, 'Missing alt for ' + attrs.src);
    if (attrs.srcset && !attrs.srcset.startsWith('data:')) {
        for (const candidate of attrs.srcset.split(',')) {
            checkReference(file, candidate.trim().split(/\s+/)[0]);
        }
    }
    if (['og:image', 'twitter:image'].includes(attrs.property ?? attrs.name)) {
        assert.ok(
            attrs.content?.startsWith(origin + '/'),
            'Expected a local social image URL'
        );
        checkReference(file, attrs.content);
    }
}

function checkCanonicalPages(listed: Set<string>) {
    for (const [file, { html }] of pages) {
        if (file !== '/index.html' && !file.startsWith('/blog/')) continue;
        const path = file.replace(/\/index\.html$/, '') || '/';
        const canonical = html.find(
            ([tag, attrs]) => tag === 'link' && attrs.rel === 'canonical'
        );
        assert.equal(canonical?.[1].href, origin + path, file);
        for (const key of ['description', 'og:image', 'twitter:image']) {
            assert.ok(
                html.some(
                    ([tag, attrs]) =>
                        tag === 'meta' &&
                        (attrs.property ?? attrs.name) === key &&
                        attrs.content?.trim()
                ),
                file + ' is missing ' + key
            );
        }
        assert.ok(listed.has(path), 'Missing from sitemap: ' + path);
    }
}

test('The archive lists published routes once, newest first', () => {
    checkArchive(pages);
});

test('The sitemap covers the homepage, archive and published posts at their canonical URLs', () => {
    const locations = (file: string) =>
        [...read(file).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
            (match) => new URL(match[1])
        );
    const listed = new Set<string>();
    for (const index of locations('sitemap-index.xml')) {
        assert.equal(index.origin, origin);
        for (const url of locations(index.pathname)) {
            assert.equal(url.origin, origin);
            checkReference(index.pathname, url.href);
            listed.add(url.pathname.replace(/\/$/, '') || '/');
        }
    }
    checkCanonicalPages(listed);
});
