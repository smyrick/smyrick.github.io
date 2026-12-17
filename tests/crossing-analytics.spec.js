import { expect, test } from '@playwright/test';
import { localSite, tracker } from './helpers/posthog.js';

// Older links can pin a different pier bird. Both sightings follow the sky bird.
const shared =
    '/?ferry=salish&bird=eagle&shore=fox&marine=orcas&pier=puffin&cameo=false';

function checkShared(events) {
    expect(events[0]).toEqual({
        name: 'crossing',
        data: {
            source: 'shared',
            ferry: 'salish',
            bird: 'eagle',
            shore: 'fox',
            marine: 'orcas',
            cameo: false,
            one_in: 1943,
            rarity: 'rare',
        },
    });
    expect(events[1].name).toBe('wildlife_seen');
    expect(events[1].data).toEqual({
        habitat: 'pier',
        animal: 'eagle',
        source: 'shared',
        rarity: 'rare',
    });
}

test('a shared crossing reports final selections and only habitats reached', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    await page.goto(origin + shared + '&private=secret#sites');
    await page.waitForFunction(() => window.events?.length >= 2);
    checkShared(await page.evaluate(() => window.events));

    await page.evaluate(() => window.passage.section('home'));
    await page.locator('#log').click();
    await expect(page.locator('#rarity')).toHaveText('A rare crossing!');
    await page.locator('#dismiss').click();
    await page.evaluate(() => window.passage.section('sites'));
    await page.evaluate(() => new Promise(requestAnimationFrame));
    const events = await page.evaluate(() => window.events);
    expect(
        events.slice(1).map(({ data }) => [data.habitat, data.animal])
    ).toEqual([
        ['pier', 'eagle'],
        ['bird', 'eagle'],
    ]);
});

test('manual edits do not create draws and rerolls start fresh sightings', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    await page.goto(origin + '/?shore=friends');
    await page.waitForFunction(() => window.events?.length >= 2);
    const first = await page.evaluate(() => window.events[0].data);
    expect(first).toMatchObject({
        rarity: 'cameo',
        cameo: true,
        source: 'shared',
    });
    await page.evaluate(() =>
        window.passage.set({ cameo: false, section: 'writing' })
    );
    await page.evaluate(() => new Promise(requestAnimationFrame));
    expect(await page.evaluate(() => window.events.length)).toBe(2);
    await page.evaluate(() => window.passage.randomize());
    await page.waitForFunction(() => window.events.length >= 4);
    const reroll = await page.evaluate(() => window.events.slice(2));
    expect(reroll.map((event) => event.name)).toEqual([
        'crossing',
        'wildlife_seen',
    ]);
    expect(reroll[0].data.source).toBe('reroll');
    expect(reroll[1].data.habitat).toBe('shore');
});

test('blocked analytics leave ordinary crossings and the log usable', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    await page.route(tracker, (route) => route.abort());
    const request = page.waitForRequest(tracker);
    await page.goto(origin);
    await request;
    await page.locator('#log').click();
    await expect(page.locator('#guide')).toBeVisible();
    expect(await page.pageErrors()).toEqual([]);
});

test('random crossings use the same odds as the log', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    await page.goto(origin);
    await page.waitForFunction(() => window.events?.length >= 2);
    const { data } = await page.evaluate(() => window.events[0]);
    expect(data.source).toBe('random');
    await page.locator('#log').click();
    await expect(page.locator('#crossingOdds')).toHaveText(
        '1 in ' + data.one_in.toLocaleString('en-US')
    );
});
