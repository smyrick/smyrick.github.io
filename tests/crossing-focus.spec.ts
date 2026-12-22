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
    await expect(ticket).toHaveAccessibleName('Crossing log 3 sightings');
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
