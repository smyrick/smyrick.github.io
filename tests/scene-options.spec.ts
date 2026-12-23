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

test('invalid shore links leave both the shore and sky draws unpinned', async ({
    page,
}) => {
    // The previous heron and fox cannot repeat unless a link forces them.
    await page.addInitScript(() =>
        localStorage.setItem(
            'passage.trip',
            JSON.stringify({ bird: 'heron', shore: 'fox' })
        )
    );
    for (const params of ['shore=heron', 'animal=heron', 'shore=unknown']) {
        await page.goto('/?' + params);
        await page.waitForFunction(() => window.passage?.bird());
        const link = new URL(await page.evaluate(() => window.passage.link()));
        expect(link.searchParams.get('bird')).not.toBe('heron');
        expect(link.searchParams.get('shore')).not.toBe('fox');
        const choices = await page.evaluate(
            () => window.passage.options().shore
        );
        expect(choices).not.toContain('heron');
        expect(choices).toContain(link.searchParams.get('shore'));
    }
});

test('a cached page restores the current link and refreshes the visible picker after reset', async ({
    page,
}) => {
    await page.goto('/?controls=1&ferry=tacoma&time=sunset');
    await expect(page.locator('[data-option="time"]')).toHaveValue('sunset');
    await page.locator('#deckReset').click();
    const before = await page.evaluate(() => window.passage.state());
    expect(before.time).toBe('live');
    const after = await page.evaluate(() => {
        window.dispatchEvent(
            new PageTransitionEvent('pageshow', { persisted: true })
        );
        return window.passage.state();
    });
    expect(after.time).toBe('live');
    expect(after.ferry).not.toBe(before.ferry);
    for (const [key, value] of Object.entries(after)) {
        await expect(page.locator('[data-option="' + key + '"]')).toHaveValue(
            String(value)
        );
    }
    expect(await page.pageErrors()).toEqual([]);
});

test('Back restores a shared scene without replacing its picker with stale form values', async ({
    page,
}) => {
    await page.goto('/?controls=1&ferry=tacoma&time=day');
    const ferry = page.locator('[data-option="ferry"]');
    await ferry.selectOption('salish');
    expect(await page.evaluate(() => window.passage.ferry())).toBe('salish');
    await page.evaluate(() => window.passage.volume(72));
    const article = await page
        .locator('#writing a[data-slug]')
        .first()
        .getAttribute('href');
    await page.goto(article!);
    await page.goBack();
    await expect(ferry).toHaveValue('tacoma');
    expect(await page.evaluate(() => window.passage.ferry())).toBe('tacoma');
    const volume = await page.locator('#volume').inputValue();
    await expect(page.locator('[data-option="volume"]')).toHaveValue(volume);
    await expect(page.locator('#level')).toHaveText(volume + '%');
    expect(await page.pageErrors()).toEqual([]);
});

test('an invalid command leaves every option unchanged', async ({ page }) => {
    await page.goto('/?time=day&ferry=salish&cameo=0');
    await page.waitForFunction(() => window.passage?.time() === 'day');
    const before = await page.evaluate(() => window.passage.state());
    expect(before.cameo).toBe(false);
    await expect(
        page.evaluate(() =>
            window.passage.set({ bird: 'heron', shore: 'heron' })
        )
    ).rejects.toThrow('Invalid shore');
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

test('the picker, saved trip and log use the same subject IDs', async ({
    page,
}) => {
    await page.goto(
        '/?controls=1&ferry=kennewick&bird=heron&marine=seals&shore=owl&cameo=true'
    );
    const picker = page.locator('[data-option="marine"]');
    await expect(picker).toHaveValue('seals');
    const saved = await page.evaluate(() =>
        localStorage.getItem('passage.trip')
    );
    expect(JSON.parse(saved!)).toEqual({
        ferry: 'kennewick',
        bird: 'heron',
        marine: 'seals',
        shore: 'owl',
        cameo: true,
    });
    for (const [label, id, name] of [
        ['Orcas', 'orcas', 'Orca pair'],
        ['Harbor seals', 'seals', 'Harbor seals'],
        ['Humpback', 'humpback', 'Humpback whale'],
    ]) {
        await picker.selectOption({ label });
        const link = await page.evaluate(() => window.passage.link());
        expect(new URL(link).searchParams.get('marine')).toBe(id);
        await page.locator('#collapse').click();
        await page.locator('#log').click();
        await expect(page.locator('#marineName')).toHaveText(name);
        await page.locator('#dismiss').click();
        await page.locator('#controlsToggle').click();
    }
});
