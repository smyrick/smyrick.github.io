import { expect, test } from '@playwright/test';

const crossing =
    '/?time=day&ferry=salish&bird=eagle&shore=fox&marine=orcas&cameo=false';

test.beforeEach(async ({ page }) => {
    page.on('response', (response) => {
        expect.soft(response.status(), response.url()).toBeLessThan(400);
    });
    await page.goto(crossing);
    await page.waitForFunction(() => window.passage?.time() === 'day');
    await page.evaluate(() => document.fonts.ready);
});

test.afterEach(async ({ page }) => {
    expect(await page.pageErrors()).toEqual([]);
});

async function navigate(page, section) {
    const link = page.locator('nav a[href="#' + section + '"]');
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'location');
    await expect(page.locator('#' + section + ' h2')).toBeInViewport();
}

test('header, portrait and navigation stay usable', async ({ page }, info) => {
    await page.locator('.portrait img').evaluate((image) => image.decode());
    await page.evaluate(async () => {
        const icon = new Image();
        icon.src = '/favicon.ico';
        await icon.decode();
    });
    await page.screenshot({ path: info.outputPath('home-day.png') });
    // Include the short viewport where navigation used to overlap the bio.
    for (const viewport of [page.viewportSize(), { width: 879, height: 662 }]) {
        await page.setViewportSize(viewport);
        const nav = await page.locator('nav').boundingBox();
        const heading = await page.locator('.bio h1').boundingBox();
        expect(nav.y + nav.height).toBeLessThanOrEqual(heading.y);
        expect(nav.x + nav.width).toBeLessThanOrEqual(viewport.width);
        expect(
            await page.evaluate(() => document.documentElement.scrollWidth)
        ).toBeLessThanOrEqual(viewport.width);
    }
});

test('the scene stays the same size when the mobile toolbar moves', async ({
    page,
}) => {
    // Playwright resizes all viewport units together. A toolbar changes only dvh.
    await page.route('**/*.css', async (route) => {
        const response = await route.fetch();
        const body = (await response.text())
            .replaceAll('100lvh', '830px')
            .replace(/([\d.]+)svh/g, (_, n) => Number(n) * 7.5 + 'px');
        await route.fulfill({ response, body });
    });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 390, height: 750 });
    await page.reload();
    await page.waitForFunction(() => window.passage?.time() === 'day');
    await page.evaluate(() =>
        window.scrollTo({ top: 100, behavior: 'instant' })
    );

    const canvas = page.locator('#journey canvas');
    const pixels = await canvas.evaluate((element) => element.height);
    for (const height of [750, 830, 750]) {
        await page.setViewportSize({ width: 390, height });
        await expect(canvas).toHaveCSS('height', '830px');
        await expect(canvas).toHaveJSProperty('height', pixels);
    }
});

test('writing and talk readers return to the correct section and Sites retains the project link', async ({
    page,
}) => {
    for (const section of ['writing', 'talks']) {
        await navigate(page, section);
        const entry = page.locator('#' + section + ' a[data-slug]').first();
        const title = await entry.locator('h3').innerText();
        await entry.click();
        await expect(page.locator('article h1')).toHaveText(title);
        await page
            .locator('article a[href="#' + section + '"]')
            .first()
            .click();
        await expect(page.locator('#' + section + ' h2')).toBeInViewport();
    }
    await navigate(page, 'sites');
    await expect(
        page.locator('#sites a.row').filter({ hasText: 'Upstairs Closet' })
    ).toHaveAttribute('href', 'https://sites.shanemyrick.com/upstairs-closet');
});

test('the log paints the cameo only when drawn', async ({ page }, info) => {
    expect(
        await page.evaluate(() => [passage.music(), passage.waves()])
    ).toEqual(['off', false]);
    await page.locator('#log').click();
    await expect(page.locator('#ferryName')).toHaveText('M/V Salish');
    await expect(page.locator('#shoreName')).toHaveText('Red fox');
    await expect(page.locator('#cameoEntry')).toHaveCount(0);
    await page.evaluate(() => passage.cameo(true));
    await expect(page.locator('#cameoName')).toHaveText(
        'Shane, Breann and Diva'
    );
    await expect(page.locator('#fullPercent')).toHaveText('0.00051%');
    await expect(page.locator('#crossingOdds')).toHaveText('1 in 194,293');
    // A successful image fetch alone does not guarantee it reached the canvas.
    await expect
        .poll(() =>
            page.locator('#guide canvas').evaluateAll((canvases) =>
                canvases.every((canvas) =>
                    canvas
                        .getContext('2d')
                        .getImageData(0, 0, canvas.width, canvas.height)
                        .data.some((v, i) => i % 4 === 3 && v > 0)
                )
            )
        )
        .toBe(true);
    await page.screenshot({ path: info.outputPath('crossing-log.png') });
    await page.evaluate(() => passage.cameo(false));
    await expect(page.locator('#cameoEntry')).toHaveCount(0);
    await page.locator('#dismiss').click();
    await expect(page.locator('#guide')).toBeHidden();
});

// Compare a small sample of the actual canvas within this run, independent of fonts and screen density.
async function sampleScene(page, ledge = false) {
    return page.locator('#journey canvas').evaluate((canvas, crop) => {
        const sample = document.createElement('canvas');
        sample.width = 100;
        sample.height = 80;
        const { width, height } = canvas;
        const x = crop ? width * 0.77 : 0;
        const y = crop ? height * 0.55 : 0;
        sample
            .getContext('2d')
            .drawImage(canvas, x, y, width - x, height - y, 0, 0, 100, 80);
        return sample.toDataURL();
    }, ledge);
}

test('the sky changes and the same lighthouse ledge gains and loses the cameo', async ({
    page,
}, info) => {
    const day = await sampleScene(page);
    await page.locator('#light').click();
    await expect(page.locator('#light')).toHaveAttribute(
        'aria-label',
        'Switch to day'
    );
    await expect.poll(async () => (await sampleScene(page)) !== day).toBe(true);
    await navigate(page, 'writing');
    await page.screenshot({ path: info.outputPath('ledge-empty.png') });
    const empty = await sampleScene(page, true);
    await page.evaluate(() => passage.cameo(true));
    await expect
        .poll(async () => (await sampleScene(page, true)) !== empty)
        .toBe(true);
    await page.screenshot({ path: info.outputPath('ledge-occupied.png') });
    await page.evaluate(() => passage.cameo(false));
    await expect
        .poll(async () => (await sampleScene(page, true)) === empty)
        .toBe(true);
});
