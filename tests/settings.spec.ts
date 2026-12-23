import { expect, test } from '@playwright/test';
import { bounds } from './helpers/layout.ts';

test.afterEach(async ({ page }) => {
    expect(await page.pageErrors()).toEqual([]);
});

test('Escape dismisses settings before minimizing the scene controls', async ({
    page,
}) => {
    await page.goto('/?controls=1&time=day');
    const trigger = page.locator('#tune');
    const settings = page.locator('#settings');
    await expect(page.locator('#controls')).toBeVisible();
    await trigger.press('Enter');
    await expect(settings).toBeVisible();
    await page.locator('#sync').focus();
    await page.keyboard.press('Escape');
    await expect(settings).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(page.locator('#controls')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#controlsToggle')).toBeVisible();
});

test('settings stay below the button and dismiss on an outside click', async ({
    page,
}) => {
    await page.goto('/?time=day');
    const trigger = page.locator('#tune');
    const settings = page.locator('#settings');
    for (const viewport of [
        page.viewportSize()!,
        { width: 320, height: 568 },
        { width: 667, height: 375 },
    ]) {
        await page.setViewportSize(viewport);
        await trigger.click();
        await expect(settings).toBeInViewport({ ratio: 1 });
        const button = await bounds(trigger);
        expect((await bounds(settings)).y).toBeGreaterThan(
            button.y + button.height
        );
        await page.locator('#light').click();
        await expect(settings).toBeHidden();
    }
});

test('article settings keep time controls open and return focus after a scene selection', async ({
    page,
}) => {
    await page.goto('/');
    const article = await page
        .locator('#writing a[data-slug]')
        .first()
        .getAttribute('href');
    await page.goto(article!);
    const trigger = page.locator('#tune');
    await trigger.click();
    await page.locator('#sync').click();
    await expect(page.locator('#settings')).toBeVisible();
    await page.locator('[data-scene="sunset"]').click();
    await expect(page.locator('#settings')).toBeHidden();
    await expect(trigger).toBeFocused();
});
