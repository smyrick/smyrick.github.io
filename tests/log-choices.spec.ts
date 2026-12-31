import { expect, test } from '@playwright/test';
import { shared } from './helpers/crossing.ts';

test.beforeEach(async ({ page }) => {
    await page.goto(shared + '&time=day');
    await page.waitForFunction(() => window.passage?.time() === 'day');
    await page.locator('#log').click();
});

test.afterEach(async ({ page }) => {
    expect(await page.pageErrors()).toEqual([]);
});

test('arrow keys keep the focus ring on the chosen wildlife card', async ({
    page,
}) => {
    await page.getByRole('button', { name: 'All wildlife' }).press('Enter');
    const eagle = page.getByRole('radio', { name: 'Bald eagle' });
    const geese = page.getByRole('radio', { name: 'Canada geese' });
    await eagle.press('ArrowRight');
    await expect(geese).toBeChecked();
    await expect(geese).toBeFocused();
    await expect(geese).toHaveCSS('outline-style', 'solid');
    await expect(eagle).toHaveCSS('outline-style', 'none');
});

test('the wildlife gallery changes one pick per group and updates the log', async ({
    page,
}) => {
    const before = await page.evaluate(() => window.passage.state());
    const odds = page.locator('#crossingOdds');
    const original = await odds.innerText();
    await page.getByRole('button', { name: 'All wildlife' }).click();
    const gallery = page.getByRole('dialog', { name: 'All wildlife' });
    const radio = (name: string) => gallery.getByRole('radio', { name });
    await expect(radio('Bald eagle')).toBeChecked();
    await radio('Great blue heron').check();
    await radio('Harbor seals').check();
    await radio('Snowy owl').check();
    const names = ['Great blue heron', 'Harbor seals', 'Snowy owl'];
    await expect(gallery.locator('[aria-current="true"]')).toContainText(names);
    await expect(radio('Bald eagle')).not.toBeChecked();
    await gallery.getByRole('button', { name: 'Back' }).click();
    await expect(page.locator('.manifest h3')).toHaveText([
        'M/V Salish',
        ...names,
    ]);
    await expect(odds).not.toHaveText(original);
    await page.locator('#oddsGuide summary').click();
    await expect(
        page.locator('#oddsGuide [aria-current="true"]')
    ).toContainText(names);
    expect(await page.evaluate(() => window.passage.state())).toEqual({
        ...before,
        bird: 'heron',
        marine: 'seals',
        shore: 'owl',
    });
});

test('the key reveals the code field and Escape returns to the log', async ({
    page,
}) => {
    const key = page.getByRole('button', { name: 'Have a code?' });
    const code = page.getByLabel('Secret code');
    await expect(code).toBeHidden();
    await expect(key).toHaveAttribute('aria-expanded', 'false');
    await key.press('Enter');
    await expect(key).toHaveAttribute('aria-expanded', 'true');
    await expect(code).toBeFocused();
    await code.fill('test');
    await code.press('Escape');
    await expect(key).toBeFocused();
    await expect(code).toBeHidden();
    await key.click();
    await expect(code).toHaveValue('');
    await key.click();
    await expect(code).toBeHidden();
    await expect(page.locator('#guide')).toBeVisible();
});

test('a secret code reveals the cameo without changing the draw or the URL', async ({
    page,
}) => {
    const url = page.url();
    const before = await page.evaluate(() => window.passage.state());
    const saved = () =>
        page.evaluate(() => localStorage.getItem('passage.trip'));
    const draw = await saved();
    await page.getByRole('button', { name: 'Have a code?' }).click();
    const code = page.getByLabel('Secret code');
    await code.fill('wrong');
    await page.getByRole('button', { name: 'Unlock' }).click();
    await expect(code).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#codeMessage')).toBeVisible();
    await expect(page.locator('#cameoEntry')).toHaveCount(0);
    expect(await page.evaluate(() => window.passage.state())).toEqual(before);

    await code.fill(' DiVa ');
    await code.press('Enter');
    const visit = page.getByRole('link', { name: 'Visit the lighthouse' });
    await expect(visit).toBeFocused();
    await expect(code).toBeHidden();
    await expect(page.locator('#cameoName')).toBeInViewport();
    await expect(page.locator('#ticketSummary')).toHaveText('Special cameo');
    await expect(page).toHaveURL(url);
    expect(await saved()).toBe(draw);
    await visit.click();
    await expect(page).toHaveURL(url + '#writing');
    await expect(page.locator('#guide')).toBeHidden();
    await expect(page.locator('nav [aria-current]')).toHaveAttribute(
        'href',
        '#writing'
    );
    expect(await page.evaluate(() => window.passage.state())).toEqual({
        ...before,
        cameo: true,
        section: 'writing',
    });
});
