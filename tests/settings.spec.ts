import { expect, test } from '@playwright/test';
import pkg from '../package.json' with { type: 'json' };
import { bounds } from './helpers/layout.ts';

test.afterEach(async ({ page }) => {
    expect(await page.pageErrors()).toEqual([]);
});

test('settings show the build version and link to the repository homepage', async ({
    page,
}) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/?time=night');
    await page.locator('#tune').click();
    await page.evaluate(() => document.fonts.ready);
    const link = page.getByRole('link', { name: /Source on GitHub/ });
    await expect(link).toBeInViewport({ ratio: 1 });
    await expect(link).toHaveAttribute('href', pkg.repository.url);
    await expect(link).toHaveAttribute('target', '_blank');
    const sha = process.env.GITHUB_SHA;
    const suffix = sha ? '+' + sha.slice(0, 7) : '';
    await expect(link).toContainText('v' + pkg.version + suffix);
    await page.locator('#volume').press('Tab');
    await expect(link).toBeFocused();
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

test('minimizing and reopening scene controls keeps focus on a visible button', async ({
    page,
}) => {
    await page.goto('/?controls=1');
    const collapse = page.locator('#collapse');
    const toggle = page.locator('#controlsToggle');
    await collapse.press('Enter');
    await expect(toggle).toBeFocused();
    await toggle.press('Enter');
    await expect(collapse).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
});

test('settings still open, dismiss and apply a scene without the Popover API', async ({
    page,
}) => {
    await page.addInitScript(() => {
        for (const key of [
            'hidePopover',
            'showPopover',
            'togglePopover',
            'popover',
        ])
            Reflect.deleteProperty(HTMLElement.prototype, key);
    });
    await page.goto('/?controls=1&time=day');
    const trigger = page.locator('#tune');
    const settings = page.locator('#settings');
    await expect(page.locator('#controls')).toBeVisible();
    await expect(settings).toBeHidden();
    await trigger.press('Enter');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(settings).toBeVisible();
    await page.locator('#sync').press('Escape');
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#controls')).toBeVisible();
    await trigger.click();
    await page.locator('[data-scene="sunset"]').click();
    await expect(settings).toBeHidden();
    await expect(page.locator('[data-option="time"]')).toHaveValue('sunset');
    await trigger.click();
    await page.locator('#light').click();
    await expect(settings).toBeHidden();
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
    await expect(
        page.getByRole('link', { name: /Source on GitHub/ })
    ).toHaveAttribute('href', pkg.repository.url);
    await page.locator('[data-scene="sunset"]').click();
    await expect(page.locator('#settings')).toBeHidden();
    await expect(trigger).toBeFocused();
});
