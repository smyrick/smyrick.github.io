import { expect, test, type Route } from '@playwright/test';
import { eventsAt, shared } from './helpers/crossing.ts';
import { localSite } from './helpers/posthog.ts';

// A direct visit has no earlier renders to hide an extra or missing slot.
const visible = {
    home: ['bird', 'ferry', 'shore'],
    writing: ['marine', 'shore'],
    talks: ['bird', 'marine'],
    sites: ['bird'],
};

for (const [stop, slots] of Object.entries(visible)) {
    test(`entering ${stop} counts the visible subjects, including distant ones`, async ({
        page,
        baseURL,
    }) => {
        const origin = await localSite(page, baseURL);
        await page.goto(origin + shared + '#' + stop);
        const events = await eventsAt(page, stop);
        const draw = events[0].data;
        const renders = events.filter((e) => e.name === 'subject_rendered');
        expect(renders.map((e) => e.data.slot).sort()).toEqual(slots);
        for (const { data } of renders) {
            if (typeof data.slot !== 'string')
                throw new Error('Missing subject slot');
            expect(data.subject).toBe(draw[data.slot]);
            expect(data.crossing_id).toBe(draw.crossing_id);
        }
        expect(
            events.filter((e) => e.data.stop).map((e) => e.data.stop)
        ).toEqual([stop]);
    });
}

test('a delayed cameo cannot report a sighting for an earlier crossing', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    const ledge = Promise.withResolvers<Route>();
    await page.route('**/*ledge*.webp', (route) => ledge.resolve(route));
    await page.goto(origin + '/?cameo=true', { waitUntil: 'domcontentloaded' });
    const first = await eventsAt(page, 'home');
    expect(first[0].data.cameo).toBe(true);
    expect(first.some((e) => e.data.slot === 'cameo')).toBe(false);

    await page.evaluate(() => window.passage.randomize());
    await page.waitForFunction(() =>
        window.events.some((e) => e.data.source === 'reroll' && e.data.stop)
    );
    const before = await page.evaluate(() => window.events);
    // Show the still-pending image in a manual scene using the same ferry.
    await page.evaluate(() => window.passage.cameo(true));
    await page.locator('#log').click();
    await (await ledge.promise).fallback();
    await page.waitForFunction(() => {
        const canvas = document.querySelector<HTMLCanvasElement>('#cameoArt')!;
        return canvas
            .getContext('2d')!
            .getImageData(0, 0, canvas.width, canvas.height)
            .data.some(Boolean);
    });
    expect(await page.evaluate(() => window.events)).toEqual(before);
});
