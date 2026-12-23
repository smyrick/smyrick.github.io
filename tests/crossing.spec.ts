import { expect, test, type Page } from '@playwright/test';
import type { ScenePatch } from '../src/passage/scene-options.ts';

// With motion reduced, only the selected subject should change any pixels.
async function sceneWith(page: Page, changes: ScenePatch) {
    return page.evaluate(async (patch) => {
        window.passage.set(patch);
        await new Promise(requestAnimationFrame);
        const canvas =
            document.querySelector<HTMLCanvasElement>('#journey canvas')!;
        const sample = document.createElement('canvas');
        sample.width = 240;
        sample.height = 160;
        sample.getContext('2d')!.drawImage(canvas, 0, 0, 240, 160);
        return sample.toDataURL();
    }, changes);
}

test('changing the ferry affects Home alone, including after scrolling back', async ({
    page,
}, info) => {
    await page.goto(
        '/?time=sunset&ferry=tacoma&shore=fox&marine=orcas&bird=gulls&cameo=false'
    );
    await page.waitForFunction(() => window.passage?.time() === 'sunset');
    await page.evaluate(() => document.fonts.ready);
    // Keep the last ferry for the next stop's first sample.
    let ferry: ScenePatch['ferry'] = 'tacoma';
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

test('changing ferries updates the open log and restores the same artwork on return', async ({
    page,
}) => {
    await page.goto('/?time=day&ferry=tacoma&cameo=false');
    await page.locator('#log').click();
    await expect(page.locator('#ferryName')).toHaveText('M/V Tacoma');
    const vessel = page.locator('#vesselArt');
    const portrait = (canvas: HTMLCanvasElement) => canvas.toDataURL();
    const before = await vessel.evaluate(portrait);
    await page.evaluate(() => window.passage.ferry('salish'));
    await expect(page.locator('#ferryName')).toHaveText('M/V Salish');
    expect(await vessel.evaluate(portrait)).not.toBe(before);
    await page.evaluate(() => window.passage.ferry('tacoma'));
    await expect(page.locator('#ferryName')).toHaveText('M/V Tacoma');
    expect(await vessel.evaluate(portrait)).toBe(before);
});

test('shore and marine animals appear one stop before their close-up', async ({
    page,
}) => {
    await page.goto(
        '/?time=day&ferry=salish&bird=eagle&shore=fox&marine=orcas&cameo=false'
    );
    await page.waitForFunction(() => window.passage?.time() === 'day');
    await page.evaluate(() => document.fonts.ready);
    for (const stop of ['home', 'writing', 'talks', 'sites']) {
        await page.evaluate((name) => window.passage.section(name), stop);
        const first = await sceneWith(page, { shore: 'fox', marine: 'orcas' });
        const shore = await sceneWith(page, { shore: 'owl' });
        const marine = await sceneWith(page, { marine: 'humpback' });
        expect(first !== shore, stop).toBe(
            stop === 'home' || stop === 'writing'
        );
        expect(shore !== marine, stop).toBe(
            stop === 'writing' || stop === 'talks'
        );
    }
    expect(await page.pageErrors()).toEqual([]);
});

test('one bird flies at Home, perches at Talks and Sites and skips a repeat', async ({
    page,
}) => {
    await page.goto('/?time=day&shore=fox&bird=gulls&pier=heron&cameo=false');
    await page.waitForFunction(() => window.passage?.bird() === 'gulls');
    await page.evaluate(() => document.fonts.ready);
    const options = await page.evaluate(() => window.passage.options());
    expect(options.bird).toEqual(['gulls', 'eagle', 'geese', 'heron']);
    expect(options).not.toHaveProperty('pier');
    for (const section of ['home', 'writing', 'talks', 'sites']) {
        await page.evaluate((stop) => window.passage.section(stop), section);
        const scenes = new Set<string>();
        for (const bird of options.bird) {
            scenes.add(await sceneWith(page, { bird }));
        }
        expect(scenes.size, section).toBe(section === 'writing' ? 1 : 4);
    }
    expect(await page.evaluate(() => window.passage.shore())).toBe('fox');
    const next = await page.evaluate(() => window.passage.randomize());
    expect(next).not.toHaveProperty('pier');
    expect(next.bird).not.toBe('heron');
    expect(new URL(page.url()).searchParams.has('pier')).toBe(false);
    await page.reload();
    await page.waitForFunction(() => window.passage?.bird());
    const reloaded = await page.evaluate(() => window.passage.state());
    for (const slot of ['ferry', 'bird', 'marine', 'shore'] as const)
        expect(reloaded[slot]).not.toBe(next[slot]);
    expect(await page.pageErrors()).toEqual([]);
});

test('the shared bird appears once in the log, guide, odds and scene link', async ({
    page,
}) => {
    await page.goto(
        '/?controls=1&ferry=salish&bird=geese&pier=puffin&marine=orcas&shore=fox&cameo=false'
    );
    await expect(page.locator('[data-option="pier"]')).toHaveCount(0);
    await page.locator('[data-option="bird"]').selectOption('eagle');
    const link = await page.evaluate(() => window.passage.link());
    const params = new URL(link).searchParams;
    expect(params.getAll('bird')).toEqual(['eagle']);
    expect(params.has('pier')).toBe(false);
    await page.goto(link);
    await page.locator('#log').click();
    await expect(page.locator('.manifest .sighting')).toHaveCount(4);
    await expect(page.locator('#pierEntry')).toHaveCount(0);
    await expect(page.locator('#birdLabel')).toHaveText('Sky & pier');
    await expect(page.locator('#birdName')).toHaveText('Bald eagle');
    await expect(page.locator('#fullPercent')).toHaveText('0.062%');
    await expect(page.locator('#crossingOdds')).toHaveText('1 in 1,611');
    await page.locator('[aria-controls="wildlifeGuide"]').click();
    const selected = page.locator('#wildlifeGuide [aria-current="true"]');
    await expect(selected).toHaveCount(3);
    const bird = selected.filter({ hasText: 'Sky & pier' });
    await expect(bird).toContainText('Bald eagle');
    await expect(bird.locator('small')).toHaveText('Sky & pier · 17%');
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
