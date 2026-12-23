import { expect, test, type Page } from '@playwright/test';
import { checkTicketPosition } from './helpers/layout.ts';

async function loadTrip(page: Page) {
    await page.goto(
        '/?time=sunset&ferry=tacoma&bird=eagle&marine=orcas&shore=fox&cameo=false'
    );
    await page.waitForFunction(() => window.passage?.time() === 'sunset');
    await page.evaluate(() => document.fonts.ready);
}

test.afterEach(async ({ page }) => {
    expect(await page.pageErrors()).toEqual([]);
});

test('the phone ticket sits under the social links, apart from the scroll prompt', async ({
    page,
}) => {
    await loadTrip(page);
    const ticket = page.locator('#log');
    await expect(ticket).toHaveAccessibleName('Crossing log 0.16% chance');
    for (const width of [320, 390]) {
        const height = width === 320 ? 568 : 844;
        await page.setViewportSize({ width, height });
        await checkTicketPosition(page, width);
        await ticket.click();
        await expect(page.locator('#ferryName')).toHaveText('M/V Tacoma');
        await expect(page.locator('.log-links button').last()).toBeInViewport({
            ratio: 1,
        });
        await expect(page.locator('#crossingOdds')).toBeInViewport({
            ratio: 1,
        });
        const log = await page.locator('#guide').innerText();
        expect(log.match(/%/g)).toHaveLength(1);
        expect(log.match(/1 in /g)).toHaveLength(1);
        await page.locator('#dismiss').click();
    }
    await page.evaluate(() =>
        window.passage.set({ ferry: 'salish', cameo: true })
    );
    await expect(ticket).toHaveAccessibleName('Crossing log Special cameo');
    await ticket.click();
    await expect(page.locator('#ferryName')).toHaveText('M/V Salish');
});

test('expanded odds show each wildlife draw by location', async ({ page }) => {
    await loadTrip(page);
    await page.locator('#log').click();
    const odds = page.locator('#oddsGuide');
    await expect(page.locator('.catalog canvas')).toHaveCount(0);
    await odds.locator('summary').click();
    const locations = ['Sky & pier', 'At sea', 'On shore'];
    const sightings = ['Bald eagle', 'Orca pair', 'Red fox'];
    await expect(odds.locator('h3')).toHaveText(locations);
    for (const [i, name] of locations.entries()) {
        const group = odds.getByRole('region', { name });
        await expect(group.locator('canvas')).toHaveCount([4, 3, 9][i]);
        const pick = group.locator('[aria-current="true"]');
        await expect(pick).toContainText(sightings[i]);
        const labels = await group.locator('small').allTextContents();
        expect(labels.reduce((n, label) => n + parseInt(label), 0)).toBe(100);
    }
});

test('the ferry window shows the fleet and returns to the same log', async ({
    page,
}, info) => {
    await loadTrip(page);
    const scene = await page.evaluate(() => window.passage.link());
    await page.locator('#log').click();
    const button = page.getByRole('button', { name: 'All ferries' });
    await button.focus();
    await button.press('Enter');
    const fleet = page.getByRole('dialog', { name: 'All ferries' });
    await expect(fleet).toBeVisible();
    await expect(fleet.locator('canvas.ferry')).toHaveCount(10);
    await expect(fleet.locator('h3')).toHaveCount(3);
    await expect(fleet.locator('li small').first()).toHaveText(/^TAC · \d+%$/);
    await expect(
        fleet.locator('li[data-group="ferry"][data-index="7"]')
    ).toContainText('M/V Salish');
    await expect(fleet.locator('[aria-current="true"]')).toContainText(
        'M/V Tacoma'
    );
    await expect(fleet.locator('li span:visible')).toHaveText(['Yours']);
    await page.screenshot({ path: info.outputPath('all-ferries.png') });
    await fleet.locator('li').last().scrollIntoViewIfNeeded();
    const back = fleet.getByRole('button', { name: 'Back to crossing log' });
    await expect(back).toBeInViewport({ ratio: 1 });
    await back.click();
    await expect(fleet).toBeHidden();
    await expect(button).toBeFocused();
    await expect(page.locator('#guide')).toBeVisible();
    expect(await page.evaluate(() => window.passage.link())).toBe(scene);
});

test('wildlife highlights follow the crossing, including after reopening', async ({
    page,
}, info) => {
    await loadTrip(page);
    const ticket = page.locator('#log');
    await ticket.click();
    const button = page.getByRole('button', { name: 'All wildlife' });
    await button.click();
    const wildlife = page.getByRole('dialog', { name: 'All wildlife' });
    await expect(wildlife.locator('canvas.bird')).toHaveCount(4);
    await expect(wildlife.locator('canvas.marine')).toHaveCount(3);
    await expect(wildlife.locator('canvas.shore')).toHaveCount(9);
    const marked = wildlife.locator('[aria-current="true"]');
    await expect(marked).toContainText(['Bald eagle', 'Orca pair', 'Red fox']);
    await expect(wildlife.locator('li span:visible')).toHaveCount(3);
    await page.screenshot({ path: info.outputPath('all-wildlife.png') });
    await page.keyboard.press('Escape');
    await expect(wildlife).toBeHidden();
    await expect(page.locator('#guide')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#guide')).toBeHidden();
    await page.evaluate(() =>
        window.passage.set({ bird: 'geese', marine: 'seals', shore: 'owl' })
    );
    await ticket.click();
    await button.click();
    await expect(wildlife.locator('li')).toHaveCount(16);
    await expect(marked).toHaveCount(3);
    await expect(marked).toContainText([
        'Canada geese',
        'Harbor seals',
        'Snowy owl',
    ]);
});

test('the heron appears only in Sky & pier', async ({ page }) => {
    await page.goto('/?controls=1&bird=eagle&shore=fox&cameo=false');
    await expect(
        page.locator('[data-option="shore"] option[value="heron"]')
    ).toHaveCount(0);
    await page.locator('[data-option="bird"]').selectOption({ label: 'Heron' });
    const link = await page.evaluate(() => window.passage.link());
    expect(new URL(link).searchParams.get('bird')).toBe('heron');
    await page.goto(link);
    await page.locator('#log').click();
    await expect(page.locator('#birdName')).toHaveText('Great blue heron');
    await expect(page.locator('#shoreName')).toHaveText('Red fox');
    const portrait = (canvas: HTMLCanvasElement) => canvas.toDataURL();
    const bird = await page.locator('#birdArt').evaluate(portrait);
    const shore = await page.locator('#shoreArt').evaluate(portrait);
    expect(bird).not.toBe(shore);
    await page.getByRole('button', { name: 'All wildlife' }).click();
    const heron = page
        .locator('#wildlifeGuide li')
        .filter({ hasText: 'Great blue heron' });
    await expect(heron).toHaveCount(1);
    await expect(heron).toHaveAttribute('aria-current', 'true');
    await expect(heron.locator('small')).toHaveText('Sky & pier · 20%');
});
