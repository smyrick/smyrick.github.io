import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import sharp from 'sharp';

const images = globSync('dist/**/*.{png,webp,jpg,jpeg,avif,gif,svg}');
for (const file of images) {
    test('Decode ' + file, async () => {
        // stats reads pixels, so corrupt image data fails even with a valid header.
        const { channels } = await sharp(file, { failOn: 'warning' }).stats();
        assert.ok(
            channels.some(({ min, max }) => min !== max),
            'Blank image'
        );
        if ([2, 4].includes(channels.length)) {
            assert.ok(
                channels[channels.length - 1].max > 0,
                'Fully transparent image'
            );
        }
    });
}

test('The ledge cutout preserves its transparent background and the coordinates used by shore.ts', async () => {
    const [ledge] = globSync('dist/_astro/ledge.*.webp');
    assert.ok(ledge, 'Missing ledge artwork');
    const painting = sharp(ledge);
    const { width, height, hasAlpha } = await painting.metadata();
    assert.equal(width / height, 3 / 2);
    assert.ok(hasAlpha);
    const alpha = (await painting.stats()).channels.at(-1);
    assert.ok(alpha, 'Missing alpha channel');
    assert.equal(alpha.min, 0);
    assert.ok(alpha.max > 240);
});

test('App icons have the expected sizes', async () => {
    const { width, height } = await sharp(
        'dist/apple-touch-icon.png'
    ).metadata();
    assert.deepEqual([width, height], [180, 180]);
    const ico = readFileSync('dist/favicon.ico');
    assert.equal(ico.readUInt16LE(2), 1);
    const sizes: number[] = [];
    for (let i = 0; i < ico.readUInt16LE(4); i++) {
        const entry = 6 + 16 * i;
        assert.equal(ico[entry], ico[entry + 1]);
        assert.ok(
            ico.readUInt32LE(entry + 8) + ico.readUInt32LE(entry + 12) <=
                ico.length
        );
        sizes.push(ico[entry] || 256);
    }
    for (const size of [16, 32, 48])
        assert.ok(sizes.includes(size), 'Missing favicon size ' + size);
});

test('The closet download contains a complete GLB with geometry', () => {
    const model = readFileSync(
        'dist/sites/upstairs-closet/assets/upstairs-closets.glb'
    );
    assert.equal(model.toString('ascii', 0, 4), 'glTF');
    assert.equal(model.readUInt32LE(4), 2);
    assert.equal(model.readUInt32LE(8), model.length);
    assert.equal(model.toString('ascii', 16, 20), 'JSON');
    const json: unknown = JSON.parse(
        model.toString('utf8', 20, 20 + model.readUInt32LE(12))
    );
    assert.ok(json && typeof json === 'object');
    assert.ok(
        'meshes' in json && Array.isArray(json.meshes) && json.meshes.length
    );
    assert.ok(
        'scenes' in json && Array.isArray(json.scenes) && json.scenes.length
    );
});
