import { expect, test } from '@playwright/test';

test('shared links accept old names and pin visuals without changing audio', async ({
    page,
}) => {
    await page.goto(
        '/?boat=M%2FV+Tacoma&animal=fox&shore=owl&cameo=1&music=tide&waves=true&volume=90'
    );
    await page.waitForFunction(() => window.passage?.ferry() === 'tacoma');
    expect(await page.evaluate(() => window.passage.state())).toMatchObject({
        ferry: 'tacoma',
        shore: 'owl',
        cameo: true,
        music: 'off',
        waves: false,
        volume: 18,
    });
    const link = new URL(await page.evaluate(() => window.passage.link()));
    expect([...link.searchParams.keys()]).toEqual([
        'ferry',
        'bird',
        'marine',
        'shore',
        'cameo',
        'time',
    ]);
});

test('an invalid command leaves every option unchanged', async ({ page }) => {
    await page.goto('/?time=day&ferry=salish&cameo=0');
    await page.waitForFunction(() => window.passage?.time() === 'day');
    const before = await page.evaluate(() => window.passage.state());
    expect(before.cameo).toBe(false);
    await expect(
        page.evaluate(() => window.passage.set({ boat: 'tacoma', volume: 101 }))
    ).rejects.toThrow('Invalid volume');
    await expect(
        page.evaluate(() =>
            window.passage.set({ cameo: true, constructor: 'test' })
        )
    ).rejects.toThrow('Unknown option constructor');
    expect(await page.evaluate(() => window.passage.state())).toEqual(before);
    expect(
        await page.evaluate(() => window.passage.boat('tacoma'))
    ).toMatchObject({ ferry: 'tacoma' });
});
