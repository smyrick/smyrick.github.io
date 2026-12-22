import { expect, test, type Page } from '@playwright/test';
import { eventsAt } from './helpers/crossing.ts';
import { localSite, tracker } from './helpers/posthog.ts';

test('local visits and missing configuration leave the SDK unloaded', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL, false);
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));
    await page.goto('/');
    await page.goto(origin);
    await page.waitForFunction(() => window.passage?.section() === 'home');
    expect(requests).not.toContain(tracker);
    expect(await page.evaluate(() => window.posthog)).toBeUndefined();
    await page.evaluate(() => window.passage.section('writing'));
    await page.locator('#writing a[data-slug]').first().click();
    await expect(page.locator('article h1')).toBeVisible();
    expect(await page.pageErrors()).toEqual([]);
});

for (const [key, value] of [
    ['globalPrivacyControl', true],
    ['doNotTrack', '1'],
] as const) {
    test(key + ' prevents PostHog from loading', async ({ page, baseURL }) => {
        const origin = await localSite(page, baseURL);
        await page.addInitScript(
            ({ key, value }) =>
                Object.defineProperty(navigator, key, { value }),
            { key, value }
        );
        await page.goto(origin);
        await page.waitForFunction(() => window.passage?.section() === 'home');
        expect(await page.evaluate(() => window.posthog)).toBeUndefined();
    });
}

test('PostHog uses cookieless events and drops URL parameters and referrers', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    await page.goto(origin + '/?private=secret#sites');
    const settings = await page.evaluate(() => {
        const {
            cookieless_mode,
            autocapture,
            disable_session_recording,
            before_send,
        } = window.config;
        const event = before_send({
            properties: { $current_url: location.href, $referrer: 'private' },
        });
        return {
            cookieless_mode,
            autocapture,
            disable_session_recording,
            event,
        };
    });
    expect(settings).toEqual({
        cookieless_mode: 'always',
        autocapture: false,
        disable_session_recording: true,
        event: {
            properties: {
                $current_url: origin + '/',
                pageview_id: expect.any(String),
            },
        },
    });
});

test('a failure during SDK initialization leaves Passage usable', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    await page.addInitScript(() => {
        Object.defineProperty(window, 'posthog', {
            value: {
                __SV: 1,
                init() {
                    throw new Error('SDK blocked');
                },
            },
        });
    });
    await page.goto(origin);
    await page.locator('#log').click();
    await expect(page.locator('#guide')).toBeVisible();
    expect(await page.pageErrors()).toEqual([]);
});

async function deniedCopies(page: Page) {
    return page.evaluate(() => {
        const email = document.querySelector<HTMLElement>('[data-copy-email]')!;
        const scene = document.querySelector<HTMLElement>('#deckCopy')!;
        Object.defineProperty(navigator, 'clipboard', {
            value: {
                writeText: () => {
                    throw new Error('Denied');
                },
            },
        });
        email.click();
        scene.click();
        return window.events.length;
    });
}

test('only successful copies count and a tracker error cannot break the clipboard', async ({
    page,
    baseURL,
}) => {
    const origin = await localSite(page, baseURL);
    await page.goto(origin + '/?cameo=false');
    const initial = await eventsAt(page, 'home');
    expect(await deniedCopies(page)).toBe(initial.length);
    await page.evaluate(() => {
        navigator.clipboard.writeText = async () => {};
        document.querySelector<HTMLElement>('[data-copy-email]')!.click();
        document.querySelector<HTMLElement>('#deckCopy')!.click();
    });
    expect(
        await page.evaluate(
            (n) => window.events.slice(n).map((e) => e.name),
            initial.length
        )
    ).toEqual(['email_copied', 'scene_link_copied']);
    await page.evaluate(() => {
        window.posthog!.capture = () => {
            throw new Error('Blocked');
        };
        document.querySelector<HTMLElement>('#deckNotice')!.textContent = '';
        document.querySelector<HTMLElement>('#deckCopy')!.click();
    });
    await expect(page.locator('#deckNotice')).toHaveText('Scene link copied.');
    expect(await page.pageErrors()).toEqual([]);
});
