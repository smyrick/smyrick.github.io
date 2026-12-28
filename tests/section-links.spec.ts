import { expect, test } from '@playwright/test';

for (const action of ['reset', 'randomize'] as const) {
    test(`history restores the crossing after ${action} removes pins`, async ({
        page,
    }) => {
        await page.goto('/?time=day#home');
        await page.waitForFunction(
            () => window.passage?.state().time === 'day'
        );
        const state = () => page.evaluate(() => window.passage.state());
        const initial = await state();
        await page.evaluate(() => {
            location.hash = 'writing?cameo=true';
        });
        await expect
            .poll(state)
            .toMatchObject({ section: 'writing', cameo: true });
        const changed = await page.evaluate(
            (key) => window.passage[key](),
            action
        );
        await expect(page).toHaveURL(
            action === 'reset' ? '/#home' : '/?time=day#writing'
        );
        await page.goBack();
        await expect.poll(state).toEqual(initial);
        await page.goForward();
        await expect.poll(state).toEqual(changed);
    });
}

test('controls keep the crossing and history restores each scene', async ({
    page,
}) => {
    await page.goto('/#home');
    await page.waitForFunction(() => window.passage?.state());
    const state = () => page.evaluate(() => window.passage.state());
    const initial = await state();
    await page.evaluate(() => {
        location.hash = 'writing?controls=1';
    });
    await expect(page.locator('#controls')).toBeVisible();
    const writing = { ...initial, section: 'writing' };
    await expect.poll(state).toEqual(writing);

    await page.evaluate((cameo) => {
        location.hash = 'talks?time=sunset&cameo=' + !cameo;
    }, initial.cameo);
    const talks = {
        ...initial,
        section: 'talks',
        time: 'sunset',
        cameo: !initial.cameo,
    };
    await expect.poll(state).toEqual(talks);
    await page.goBack();
    await expect.poll(state).toEqual(writing);
    await page.goBack();
    await expect.poll(state).toEqual(initial);
    await expect(page.locator('#controls')).toBeHidden();
    await page.goForward();
    await expect.poll(state).toEqual(writing);
    await page.goForward();
    await expect.poll(state).toEqual(talks);
    await expect(page.locator('#controls')).toBeVisible();
});

test('same-section history preserves manual changes to pinned subjects', async ({
    page,
}) => {
    await page.goto('/?cameo=true#home');
    await page.waitForFunction(() => window.passage?.state().cameo);
    await page.evaluate(() => {
        window.passage.set({ cameo: false });
        location.hash = 'home?time=sunset';
    });
    await expect(page).toHaveURL('/?cameo=true&time=sunset#home');
    const state = () => page.evaluate(() => window.passage.state());
    await expect.poll(state).toMatchObject({ cameo: false, time: 'sunset' });
    await page.goBack();
    await expect.poll(state).toMatchObject({ cameo: false, time: 'live' });
    await page.goForward();
    await expect.poll(state).toMatchObject({ cameo: false, time: 'sunset' });
});

test('section links accept scene parameters after the hash', async ({
    page,
}) => {
    await page.goto('/#home?cameo=true');
    await expect(page).toHaveURL('/?cameo=true#home');
    expect(await page.evaluate(() => window.passage.state().cameo)).toBe(true);

    await page.evaluate(() => {
        location.hash =
            'writing?controls=1&boat=M%2FV+Tacoma&time=sunset&cameo=0';
    });
    await expect(page.locator('#controls')).toBeVisible();
    await expect
        .poll(() => page.evaluate(() => window.passage.state()))
        .toMatchObject({
            section: 'writing',
            ferry: 'tacoma',
            time: 'sunset',
            cameo: true,
        });
    expect(new URL(page.url()).hash).toBe('#writing');
});
