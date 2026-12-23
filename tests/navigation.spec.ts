import { expect, test } from '@playwright/test';

test('mobile section masks follow layout, motion preferences and scrolling', async ({
    page,
}) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/?time=day');
    const writing = page.locator('#writing');
    await expect(writing).toHaveCSS('--view-top', '-800px');
    await page.locator('#home').evaluate((home) => {
        home.style.minHeight = '1100px';
    });
    await expect(writing).toHaveCSS('--view-top', '-1100px');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const top = await writing.evaluate(
        (section: HTMLElement) => section.offsetTop
    );
    expect(top).toBeGreaterThan(1100);
    await expect(writing).toHaveCSS('--view-top', -top + 'px');
    await page.evaluate((y) => window.scrollTo(0, y), top);
    await expect(writing).toHaveCSS('--view-top', '0px');
    await expect(page.locator('#home')).toHaveJSProperty('inert', true);
    await expect(page.locator('nav [aria-current]')).toHaveAttribute(
        'href',
        '#writing'
    );
    expect(await page.pageErrors()).toEqual([]);
});

test('stationary animation frames reuse section measurements and leave navigation alone', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/?time=day#writing');
    await expect(page.locator('#home')).toHaveJSProperty('inert', true);
    await page.evaluate(() => document.fonts.ready);
    const work = await page.evaluate(async () => {
        const frame = () => new Promise(requestAnimationFrame);
        await frame();
        await frame();
        let reads = 0;
        let writes = 0;
        const observer = new MutationObserver(
            (records) => (writes += records.length)
        );
        const getter = Object.getOwnPropertyDescriptor(
            HTMLElement.prototype,
            'offsetTop'
        )!.get!;
        for (const section of document.querySelectorAll('#journey > section')) {
            Object.defineProperty(section, 'offsetTop', {
                get() {
                    reads++;
                    return getter.call(section);
                },
            });
        }
        for (const node of document.querySelectorAll(
            '#journey > section, .bio, .scroll, nav a'
        ))
            observer.observe(node, { attributes: true });
        for (let i = 0; i < 4; i++) await frame();
        observer.disconnect();
        return { reads, writes };
    });
    expect(work).toEqual({ reads: 0, writes: 0 });
    expect(await page.pageErrors()).toEqual([]);
});
