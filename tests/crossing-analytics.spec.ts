import { expect, test } from '@playwright/test';
import { eventsAt, shared } from './helpers/crossing.ts';
import { localSite, tracker } from './helpers/posthog.ts';

type Events = Window['events'];

function renderings(events: Events) {
    return events
        .filter((e) => e.name === 'subject_rendered')
        .map(({ data }) => [data.slot, data.subject])
        .sort();
}

function checkShared(first: Events, origin: string) {
    expect(first[0]).toEqual({
        name: 'crossing',
        data: {
            source: 'shared',
            ferry: 'salish',
            bird: 'eagle',
            shore: 'fox',
            marine: 'orcas',
            cameo: false,
            one_in: 1611,
            probability: expect.closeTo(0.0006208973780950202, 12),
            rarity: 'ordinary',
            rarity_percentile: expect.closeTo(82.57786825778962, 8),
            crossing_key: 'salish|eagle|orcas|fox|false',
            crossing_id: expect.any(String),
            pageview_id: expect.any(String),
            $current_url: origin + '/',
        },
    });
}

function checkSharedContext(events: Events, draw: Events[number]['data']) {
    const { crossing_id, pageview_id, crossing_key, rarity_percentile } = draw;
    for (const e of events)
        expect(e.data).toMatchObject({
            pageview_id,
            crossing_id,
            crossing_key,
            source: 'shared',
            rarity: 'ordinary',
            rarity_percentile,
        });
}

test('the same bird counts once across the pier and sky, even after opening the log', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    await page.goto(origin + shared + '&private=secret#sites');
    const first = await eventsAt(page, 'sites');
    checkShared(first, origin);
    expect(renderings(first)).toEqual([['bird', 'eagle']]);
    await page.evaluate(() => window.passage.section('home'));
    await eventsAt(page, 'home');
    await page.locator('#log').click();
    await expect(page.locator('#rarity')).toHaveText('Nice catch!');
    await expect(page.locator('#rarityComparison')).toHaveText(
        'Rarer than 82.6% of crossings.'
    );
    await page.locator('#dismiss').click();
    await page.evaluate(() => window.passage.section('sites'));
    await page.evaluate(() => new Promise(requestAnimationFrame));
    const events = await page.evaluate(() => window.events);
    expect(renderings(events)).toEqual([
        ['bird', 'eagle'],
        ['ferry', 'salish'],
        ['shore', 'fox'],
    ]);
    expect(
        events
            .filter((e) => e.name === 'crossing_stop_reached')
            .map((e) => e.data.stop)
    ).toEqual(['sites', 'home']);
    checkSharedContext(events, first[0].data);
});

test('manual edits do not create draws and rerolls start fresh sightings', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    await page.goto(origin + '/?shore=friends');
    await page.waitForFunction(() =>
        window.events?.some((e) => e.data.slot === 'cameo')
    );
    const first = await eventsAt(page, 'home');
    expect(first[0].data).toMatchObject({
        rarity: 'cameo',
        cameo: true,
        source: 'shared',
    });
    expect(first[0].data.crossing_key).toMatch(/\|true$/);
    expect(renderings(first).filter(([slot]) => slot === 'cameo')).toEqual([
        ['cameo', 'lighthouse'],
    ]);
    await page.evaluate(() =>
        window.passage.set({ cameo: false, section: 'writing' })
    );
    await page.evaluate(() => new Promise(requestAnimationFrame));
    expect(await page.evaluate(() => window.events)).toEqual(first);
    await page.evaluate(() => window.passage.randomize());
    const events = await eventsAt(page, 'writing');
    const reroll = events.slice(first.length);
    expect(reroll[0].name).toBe('crossing');
    expect(reroll[0].data.source).toBe('reroll');
    expect(reroll.filter((e) => e.data.stop).map((e) => e.data.stop)).toEqual([
        'writing',
    ]);
    const slots = reroll[0].data.cameo
        ? ['cameo', 'marine', 'shore']
        : ['marine', 'shore'];
    expect(renderings(reroll).map(([slot]) => slot)).toEqual(slots);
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
    if (typeof data.one_in !== 'number')
        throw new Error('Missing numeric odds');
    await page.locator('#log').click();
    await expect(page.locator('#crossingOdds')).toHaveText(
        '1 in ' + data.one_in.toLocaleString('en-US')
    );
});
