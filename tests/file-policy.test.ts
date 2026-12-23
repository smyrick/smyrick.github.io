import assert from 'node:assert/strict';
import test from 'node:test';
import { isAllowedPath } from '../scripts/file-policy.ts';

test('names match the purpose of each directory', () => {
    for (const path of [
        'src/components/PostCard.astro',
        'src/pages/blog/[...slug].astro',
        'src/lib/post-meta.ts',
        'src/content.config.ts',
        'scripts/check-files.ts',
        'tests/blog.test.ts',
        'tests/contact.spec.ts',
        'src/passage/reader.ts',
        'src/passage/style.css',
        'src/passage/fraunces.woff2',
        'src/passage/ledge.webp',
        'tests/helpers/archive.ts',
        'src/scripts/analytics.ts',
        'public/CNAME',
        'public/audio/low-tide.mp3',
        'public/sites/index.html',
        'public/sites/upstairs-closet/index.html',
    ]) {
        assert.equal(isAllowedPath(path), true, path);
    }
});

test('only TypeScript modules are allowed for code and tests', () => {
    for (const path of [
        'src/site.js',
        'src/lib/post-meta.js',
        'src/scripts/analytics.js',
        'src/passage/reader.js',
        'scripts/check-files.js',
        'tests/blog-links.test.js',
        'tests/contact.spec.js',
        'tests/helpers/archive.js',
        'eslint.config.js',
        'playwright.config.cjs',
    ]) {
        assert.equal(isAllowedPath(path), false, path);
    }
});

test('unknown types, hidden files and inconsistent names fail closed', () => {
    for (const path of [
        'eslint-suppressions.json',
        'public/photo.avif',
        'public/pines.mp3',
        'public/audio/Pines.mp3',
        'public/audio/masters/pines.mp3',
        'public/audio/pines.wav',
        'public/passage/reader.ts',
        'public/passage/reader.js',
        'public/.env',
        'public/images/.svg',
        'public/README',
        'public/sites/upstairs-closet/assets/upstairs-closets.glb',
        'public/sites/upstairs-closet/upstairs-closets-offline.html',
        'src/lib/foo.mjs',
        'src/lib/foo.cjs',
        'src/lib/foo.cts',
        'src/lib/BadName.ts',
        'tests/uncollected.ts',
        'src/lib/Foo.ts',
        'src/lib/post--meta.ts',
        'src/lib/bad_name.ts',
        'src/lib/Foo.js',
        'src/lib/post--meta.js',
        'src/lib/bad_name.js',
        'src/components/post-card.astro',
        'src/content/blog/abc.test.md',
        'tests/uncollected.js',
        'dist/index.html',
    ]) {
        assert.equal(isAllowedPath(path), false, path);
    }
});
