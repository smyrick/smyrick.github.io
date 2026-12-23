import { expect, test } from '@playwright/test';
import { bounds } from './helpers/layout.ts';

test('the phone log opens on its title and keeps the Close ring inside the header', async ({
    page,
}) => {
    await page.setViewportSize({ width: 393, height: 698 });
    await page.goto(
        '/?time=sunset&ferry=wenatchee&bird=geese&marine=orcas&shore=otter&cameo=false'
    );
    const ticket = page.locator('#log');
    await expect(ticket).toHaveAccessibleName('Crossing log 0.24% chance');
    await page.evaluate(() => document.fonts.ready);
    const size = await bounds(ticket);
    expect(size.width).toBeLessThan(180);
    expect(size.height).toBeGreaterThanOrEqual(44);

    await ticket.press('Enter');
    await expect(page.locator('#guideTitle')).toBeFocused();
    await expect(page.locator('#ferryName')).toHaveText('M/V Wenatchee');
    const close = page.getByRole('button', { name: 'Close crossing log' });
    await close.focus();
    await expect(close).toHaveCSS('outline-style', 'solid');
    const box = await bounds(close);
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    const ring = await close.evaluate((button) => {
        const style = getComputedStyle(button);
        return parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
    });
    const header = await bounds(page.locator('#guide .log-heading'));
    expect(box.y - ring).toBeGreaterThanOrEqual(header.y);
    expect(box.y + box.height + ring).toBeLessThanOrEqual(
        header.y + header.height
    );
    await close.press('Enter');
    await expect(ticket).toBeFocused();
    expect(await page.pageErrors()).toEqual([]);
});

test('the Home ticket updates its odds and highlights on a landscape phone', async ({
    page,
}) => {
    await page.setViewportSize({ width: 667, height: 375 });
    await page.goto(
        '/?ferry=salish&bird=eagle&marine=orcas&shore=fox&cameo=false'
    );
    const ticket = page.locator('#log');
    await expect(ticket).toHaveAccessibleName('Crossing log 0.062% chance');
    await ticket.click();
    await page.locator('#oddsGuide summary').click();
    await expect(page.locator('#fullPercent')).toHaveText('0.062%');
    await page.locator('#dismiss').click();
    await page.evaluate(() =>
        window.passage.set({ bird: 'heron', marine: 'seals', shore: 'bear' })
    );
    await expect(ticket).toHaveAccessibleName('Crossing log Rare find');
    await page.evaluate(() =>
        window.passage.set({
            ferry: 'chimacum',
            marine: 'humpback',
            shore: 'owl',
        })
    );
    await expect(ticket).toHaveAccessibleName('Crossing log Exceptional find');
    await expect(ticket).toBeInViewport({ ratio: 1 });
    expect((await bounds(ticket)).width).toBeLessThan(180);
    await page.evaluate(() => window.passage.cameo(true));
    await expect(ticket).toHaveAccessibleName('Crossing log Special cameo');
    await page.evaluate(() => window.passage.cameo(false));
    await expect(ticket).toHaveAccessibleName('Crossing log Exceptional find');
    expect(await page.pageErrors()).toEqual([]);
});
