import type { Page } from '@playwright/test';

// Older links can pin a different pier bird. Both appearances follow the sky bird.
export const shared =
    '/?ferry=salish&bird=eagle&shore=fox&marine=orcas&pier=puffin&cameo=false';

export async function eventsAt(page: Page, stop: string) {
    await page.waitForFunction(
        (s) => window.events?.some((e) => e.data.stop === s),
        stop
    );
    return page.evaluate(() => window.events);
}
