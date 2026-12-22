import { expect, type Locator, type Page } from '@playwright/test';

export async function bounds(locator: Locator) {
    const box = await locator.boundingBox();
    if (!box) throw new Error('Expected a visible element for ' + locator);
    return box;
}

export async function checkTicketPosition(page: Page, width: number) {
    const links = await bounds(page.locator('.social'));
    const button = await bounds(page.locator('#log'));
    const prompt = await bounds(page.locator('.scroll'));
    expect(button.y).toBeGreaterThan(links.y + links.height);
    expect(button.height).toBeGreaterThanOrEqual(44);
    expect(button.x).toBeGreaterThan(0);
    expect(button.x + button.width).toBeLessThan(width);
    expect(prompt.y - button.y - button.height).toBeGreaterThan(100);
}
