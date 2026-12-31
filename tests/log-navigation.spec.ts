import { expect, test } from '@playwright/test';
import { shared } from './helpers/crossing.ts';

test('opening the lighthouse in a new tab preserves the latest crossing and the original log', async ({
    page,
}) => {
    await page.goto(shared + '&time=day');
    await page.locator('#log').click();
    await page.getByRole('button', { name: 'Have a code?' }).click();
    await page.getByLabel('Secret code').fill('diva');
    await page.getByRole('button', { name: 'Unlock' }).click();
    const visit = page.getByRole('link', { name: 'Visit the lighthouse' });
    await expect(visit).toBeVisible();

    // The link must also track changes made after the cameo was revealed.
    await page.getByRole('button', { name: 'All wildlife' }).click();
    await page.getByRole('radio', { name: 'Snowy owl' }).check();
    await page.getByRole('button', { name: 'Back to crossing log' }).click();
    await expect(page.locator('#shoreName')).toHaveText('Snowy owl');
    const [tab] = await Promise.all([
        page.context().waitForEvent('page'),
        visit.click({ modifiers: ['ControlOrMeta'] }),
    ]);
    await tab.waitForFunction(() => window.passage?.section() === 'writing');
    expect(await tab.evaluate(() => window.passage.state())).toMatchObject({
        ferry: 'salish',
        bird: 'eagle',
        shore: 'owl',
        marine: 'orcas',
        cameo: true,
        time: 'day',
    });
    await expect(page.locator('#guide')).toBeVisible();
    await expect(page).toHaveURL(shared + '&time=day');
    expect(await tab.pageErrors()).toEqual([]);
    expect(await page.pageErrors()).toEqual([]);
});

test('Back to an inline post closes the crossing log and its gallery', async ({
    page,
}) => {
    await page.goto(shared + '#blog/why-saas-still-matters');
    await expect(page.locator('article h1')).toBeVisible();
    await page.locator('nav a[href="#home"]').click();
    await page.locator('#log').click();
    await page.getByRole('button', { name: 'Have a code?' }).click();
    await page.getByLabel('Secret code').fill('unfinished');
    await page.getByRole('button', { name: 'All wildlife' }).click();
    await expect(page.locator('#wildlifeGuide')).toBeVisible();
    await page.goBack();
    await expect(page.locator('article h1')).toBeVisible();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await page.goForward();
    await page.locator('#log').click();
    await expect(page.getByLabel('Secret code')).toBeHidden();
    await page.getByRole('button', { name: 'Have a code?' }).click();
    await expect(page.getByLabel('Secret code')).toHaveValue('');
    expect(await page.pageErrors()).toEqual([]);
});
