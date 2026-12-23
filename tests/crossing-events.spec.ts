import { expect, test, type Page } from '@playwright/test';
import { eventsAt, shared } from './helpers/crossing.ts';
import { localSite } from './helpers/posthog.ts';

test('the pageview links to each draw, while a reload preserves only the combination', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    await page.goto(origin + shared);
    const [draw] = await eventsAt(page, 'home');
    const pageview = await page.evaluate(() =>
        window.config.before_send({ event: '$pageview', properties: {} })
    );
    expect(draw.data.pageview_id).toBe(pageview.properties.pageview_id);
    await page.evaluate(() => window.passage.randomize());
    await page.waitForFunction(() =>
        window.events.some((e) => e.data.source === 'reroll')
    );
    const reroll = await page.evaluate(() =>
        window.events.filter((e) => e.data.source === 'reroll')
    );
    expect(reroll[0].name).toBe('crossing');
    expect(reroll[0].data.crossing_id).not.toBe(draw.data.crossing_id);
    for (const e of reroll)
        expect(e.data).toMatchObject({
            pageview_id: draw.data.pageview_id,
            crossing_id: reroll[0].data.crossing_id,
        });
    await page.goto(origin + shared);
    const [next] = await eventsAt(page, 'home');
    expect(next.data.pageview_id).not.toBe(draw.data.pageview_id);
    expect(next.data.crossing_id).not.toBe(draw.data.crossing_id);
    expect(next.data.crossing_key).toBe(draw.data.crossing_key);
});

async function checkExactPercentage(page: Page) {
    const percent = page.locator('#fullPercent');
    await expect(percent).toBeHidden();
    await page.locator('#oddsGuide summary').click();
    await expect(percent).toBeVisible();
    await expect(percent).toHaveText('0.42%');
}

test('the log separates weighted rarity from exact odds when the scene changes', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    await page.goto(
        origin + '/?ferry=tacoma&bird=gulls&marine=seals&shore=deer&cameo=false'
    );
    const [draw] = await eventsAt(page, 'home');
    expect(draw.data).toMatchObject({
        rarity: 'ordinary',
        rarity_percentile: 0,
        one_in: 236,
    });
    await page.locator('#log').click();
    const title = page.locator('#rarity');
    const comparison = page.locator('#rarityComparison');
    const exact = page.locator('#crossingOdds');
    await expect(title).toHaveText('Nice catch!');
    await expect(comparison).toHaveText('One of our most common crossings.');
    await expect(exact).toHaveText('1 in 236');
    await checkExactPercentage(page);
    await page.evaluate(() =>
        window.passage.set({
            ferry: 'chimacum',
            bird: 'heron',
            marine: 'humpback',
            shore: 'owl',
        })
    );
    await expect(title).toHaveText('An exceptionally rare find!');
    await expect(comparison).toHaveText('Rarer than 99% of crossings.');
    await expect(exact).toHaveText('1 in 5,094');
    await page.evaluate(() => window.passage.set({ cameo: true }));
    await expect(title).toHaveText('You found us!');
    await expect(comparison).toHaveText('We appear on about 1% of crossings.');
    await expect(exact).toHaveText('1 in 509,410');
});

test('a missing cameo image counts as drawn but never rendered', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    await page.route('**/*ledge*.webp', (route) => route.abort());
    await page.goto(origin + '/?cameo=true');
    const first = await eventsAt(page, 'home');
    expect(first[0].data.cameo).toBe(true);
    await page.evaluate(() => window.passage.section('writing'));
    const next = await eventsAt(page, 'writing');
    expect(
        next
            .filter((e) => e.name === 'subject_rendered')
            .map((e) => e.data.slot)
            .sort()
    ).toEqual(['bird', 'ferry', 'marine', 'shore']);
});

test('a hidden tab waits for the scene and counts a legacy double heron once', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    await page.addInitScript(() =>
        Object.defineProperty(document, 'hidden', {
            configurable: true,
            value: true,
        })
    );
    await page.goto(origin + '/?bird=heron&shore=heron&cameo=false');
    await page.evaluate(() => new Promise(requestAnimationFrame));
    expect(await page.evaluate(() => window.events)).toEqual([]);
    await page.evaluate(() => {
        // Remove the test's override to expose the native read-only getter.
        Reflect.deleteProperty(document, 'hidden');
        window.passage.section('home');
    });
    await eventsAt(page, 'home');
    await page.evaluate(() => window.passage.section('talks'));
    await eventsAt(page, 'talks');
    await page.evaluate(() => window.passage.section('sites'));
    const events = await eventsAt(page, 'sites');
    const herons = events.filter((e) => e.data.subject === 'heron');
    expect(herons.map((e) => e.data.slot)).toEqual(['bird']);
    const shore = events.find((e) => e.data.slot === 'shore');
    expect(shore?.data.crossing_id).toBe(herons[0].data.crossing_id);
    expect(events.filter((e) => e.name === 'crossing')).toHaveLength(1);
});
