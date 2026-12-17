import { expect, test } from '@playwright/test';

// With motion reduced, only the selected subject should change any pixels.
async function sceneWith(page, changes) {
    return page.evaluate(async (patch) => {
        window.passage.set(patch);
        await new Promise(requestAnimationFrame);
        const canvas = document.querySelector('#journey canvas');
        const sample = document.createElement('canvas');
        sample.width = 240;
        sample.height = 160;
        sample.getContext('2d').drawImage(canvas, 0, 0, 240, 160);
        return sample.toDataURL();
    }, changes);
}

test('changing the ferry affects Home alone, including after scrolling back', async ({
    page,
}, info) => {
    await page.goto(
        '/?time=sunset&ferry=tacoma&shore=fox&marine=orcas&bird=gulls&pier=heron&cameo=false'
    );
    await page.waitForFunction(() => window.passage?.time() === 'sunset');
    await page.evaluate(() => document.fonts.ready);
    // Keep the last ferry for the next stop's first sample. Each switch rebuilds the scene.
    let ferry = 'tacoma';
    for (const stop of ['home', 'writing', 'talks', 'sites', 'home']) {
        await page.evaluate((name) => window.passage.section(name), stop);
        await expect(page.locator('nav [aria-current]')).toHaveAttribute(
            'href',
            '#' + stop
        );
        const before = await sceneWith(page, { ferry });
        ferry = ferry === 'tacoma' ? 'salish' : 'tacoma';
        const after = await sceneWith(page, { ferry });
        expect(before !== after, stop).toBe(stop === 'home');
        if (stop === 'sites')
            await page.screenshot({ path: info.outputPath('pier.png') });
    }
    expect(await page.pageErrors()).toEqual([]);
});

test('the pier bird changes only Sites and skips the previous sighting', async ({
    page,
}) => {
    await page.goto('/?time=day&shore=fox&pier=heron&cameo=false');
    await page.waitForFunction(() => window.passage?.pier() === 'heron');
    await page.evaluate(() => document.fonts.ready);
    for (const section of ['home', 'writing', 'talks', 'sites']) {
        await page.evaluate((stop) => window.passage.section(stop), section);
        const heron = await sceneWith(page, { pier: 'heron' });
        const owl = await sceneWith(page, { pier: 'owl' });
        expect(heron !== owl, section).toBe(section === 'sites');
    }
    expect(await page.evaluate(() => window.passage.shore())).toBe('fox');
    const next = await page.evaluate(() => window.passage.randomize().pier);
    expect(next).not.toBe('owl');
    await page.reload();
    await page.waitForFunction(() => window.passage?.pier());
    expect(await page.evaluate(() => window.passage.pier())).not.toBe(next);
    expect(await page.pageErrors()).toEqual([]);
});

test('the shared pier selection appears in the log, guide and combined odds', async ({
    page,
}) => {
    await page.goto(
        '/?controls=1&ferry=salish&bird=eagle&marine=orcas&shore=fox&cameo=false'
    );
    await page.locator('[data-option="pier"]').selectOption('puffin');
    const link = await page.evaluate(() => window.passage.link());
    expect(new URL(link).searchParams.get('pier')).toBe('puffin');
    await page.goto(link);
    await page.locator('#log').click();
    await expect(page.locator('#pierName')).toHaveText('Tufted puffin');
    await expect(page.locator('#pierChance')).toHaveText('18%');
    await expect(page.locator('#wildlifeRatio')).toHaveText('1 in 502');
    await expect(page.locator('#crossingOdds')).toHaveText('1 in 7,930');
    await page.locator('[aria-controls="wildlifeGuide"]').click();
    const selected = page.locator('#wildlifeGuide [aria-current="true"]');
    await expect(selected).toHaveCount(4);
    await expect(selected.filter({ hasText: 'On the pier' })).toContainText(
        'Tufted puffin'
    );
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
