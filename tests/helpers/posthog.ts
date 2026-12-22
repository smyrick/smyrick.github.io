import type { Page } from '@playwright/test';

const origin = 'https://shanemyrick.com';
const host = 'https://us.i.posthog.com';
export const tracker = host + '/static/array.js';

// Mirror the local build at its production origin and replace any real token.
export async function localSite(
    page: Page,
    baseURL: string | undefined,
    configured = true
) {
    if (!baseURL) throw new Error('Playwright preview URL is missing');
    await page.route(origin + '/**', async (route) => {
        const url = new URL(route.request().url());
        const response = await page.request.get(baseURL + url.pathname);
        if (url.pathname !== '/') return route.fulfill({ response });
        const config = configured
            ? `data-token="phc_test" data-host="${host}"`
            : '';
        const body = (await response.text()).replace(
            /<script data-posthog[^>]*>/,
            (tag) =>
                tag
                    .replace(/ data-(token|host)="[^"]*"/g, '')
                    .replace('data-posthog', 'data-posthog ' + config)
        );
        await route.fulfill({ response, body });
    });
    await page.route(tracker, (route) =>
        route.fulfill({
            contentType: 'application/javascript',
            body: `window.events = [];
                window.config = window.posthog._i[0][1];
                window.posthog.capture = (name, properties = {}) => {
                    const sent = window.config.before_send({event: name, properties});
                    window.events.push({name, data: sent.properties});
                };
                for (const [method, ...args] of window.posthog) window.posthog[method](...args);`,
        })
    );
    return origin;
}
