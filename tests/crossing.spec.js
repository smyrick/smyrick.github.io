import { expect, test } from '@playwright/test';

// With motion reduced, only the selected ship should change any pixels.
async function sceneWithFerry(page, ferry) {
    return page.evaluate(async (name) => {
        window.passage.ferry(name);
        await new Promise(requestAnimationFrame);
        const canvas = document.querySelector('#journey canvas');
        const sample = document.createElement('canvas');
        sample.width = 240;
        sample.height = 160;
        sample.getContext('2d').drawImage(canvas, 0, 0, 240, 160);
        return sample.toDataURL();
    }, ferry);
}

test('changing the ferry affects Home alone, including after scrolling back', async ({
    page,
}, info) => {
    await page.goto(
        '/?time=sunset&shore=fox&marine=orcas&bird=gulls&cameo=false'
    );
    await page.waitForFunction(() => window.passage?.time() === 'sunset');
    await page.evaluate(() => document.fonts.ready);
    for (const stop of ['home', 'writing', 'talks', 'sites', 'home']) {
        await page.evaluate((name) => window.passage.section(name), stop);
        await expect(page.locator('nav [aria-current]')).toHaveAttribute(
            'href',
            '#' + stop
        );
        const tacoma = await sceneWithFerry(page, 'tacoma');
        const salish = await sceneWithFerry(page, 'salish');
        expect(tacoma !== salish, stop).toBe(stop === 'home');
        if (stop === 'sites')
            await page.screenshot({ path: info.outputPath('pier.png') });
    }
    expect(await page.pageErrors()).toEqual([]);
});

test('the last talk is reachable above the mobile artwork', async ({
    page,
}) => {
    await page.setViewportSize({ width: 390, height: 750 });
    await page.goto('/?time=day#talks');
    await page.waitForFunction(() => window.passage?.section() === 'talks');
    const lastTalk = page.locator('#talks a.row').last();
    await lastTalk.evaluate((link) => link.scrollIntoView({ block: 'center' }));
    await expect(page.locator('nav [aria-current]')).toHaveAttribute(
        'href',
        '#talks'
    );
    await lastTalk.click();
    await expect(page.locator('article h1')).toBeVisible();
});
