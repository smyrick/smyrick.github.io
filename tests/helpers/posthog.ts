import type { Page } from '@playwright/test';

interface Payload {
    event?: string;
    properties: Record<string, unknown>;
}

interface Settings {
    before_send(event: Payload): Payload;
    cookieless_mode: string;
    autocapture: boolean;
    disable_session_recording: boolean;
}

declare global {
    interface Window {
        events: { name: string; data: Payload['properties'] }[];
        config: Settings;
    }
}

// Playwright serves this function as the SDK response. It must be self-contained
// and replay calls queued by the snippet before the response arrived.
function recordEvents() {
    type Capture = [
        'capture',
        string,
        Record<string, string | number | boolean>?,
    ];
    const queue = window.posthog as NonNullable<Window['posthog']> &
        Capture[] & {
            _i: [string, Settings][];
        };
    window.events = [];
    window.config = queue._i[0][1];
    queue.capture = (name, properties = {}) => {
        const sent = window.config.before_send({ event: name, properties });
        window.events.push({ name, data: sent.properties });
    };
    for (const [method, ...args] of queue) queue[method](...args);
}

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
            body: `(${recordEvents.toString()})();`,
        })
    );
    return origin;
}
