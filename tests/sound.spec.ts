import { expect, test } from '@playwright/test';

test('scores and surf can change independently while the volume stays muted', async ({
    page,
}) => {
    await page.goto('/?time=day');
    await page.waitForFunction(() => window.passage?.time() === 'day');
    await page.evaluate(() => window.passage.volume(0));
    await page.locator('#tune').click();
    await page.locator('[data-score="tide"]').click();
    await expect(page.locator('[data-score="tide"]')).toHaveAttribute(
        'aria-pressed',
        'true'
    );
    await page.locator('#waves').click();
    await expect(page.locator('#waves')).toHaveAttribute(
        'aria-checked',
        'true'
    );
    await page.evaluate(() => window.passage.music('pines'));
    expect(await page.evaluate(() => window.passage.state())).toMatchObject({
        music: 'pines',
        waves: true,
        volume: 0,
    });
    await page.evaluate(() => window.passage.music('off'));
    await expect(page.locator('#waves')).toHaveAttribute(
        'aria-checked',
        'true'
    );
    await page.evaluate(() => window.passage.waves(false));
    await expect(page.locator('#tune')).not.toHaveClass(/playing/);
    expect(await page.pageErrors()).toEqual([]);
});

test('a blocked audio context and storage leave the scene controls usable', async ({
    page,
}) => {
    await page.addInitScript(() => {
        Object.defineProperty(window, 'localStorage', {
            get() {
                throw new Error('Storage denied');
            },
        });
        Object.defineProperty(window, 'AudioContext', {
            value: class {
                constructor() {
                    throw new Error('Audio denied');
                }
            },
        });
    });
    await page.goto('/?time=day');
    await page.locator('#tune').click();
    await page.locator('[data-score="pines"]').click();
    await expect(page.locator('#audioError')).toHaveText(
        'Audio is unavailable in this browser.'
    );
    await page.locator('[data-scene="sunset"]').click();
    expect(await page.evaluate(() => window.passage.state())).toMatchObject({
        music: 'off',
        waves: false,
        time: 'sunset',
    });
    expect(await page.pageErrors()).toEqual([]);
});
