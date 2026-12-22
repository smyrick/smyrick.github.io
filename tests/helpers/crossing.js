// Older links can pin a different pier bird. Both appearances follow the sky bird.
export const shared =
    '/?ferry=salish&bird=eagle&shore=fox&marine=orcas&pier=puffin&cameo=false';

export async function eventsAt(page, stop) {
    await page.waitForFunction(
        (s) => globalThis.events?.some((e) => e.data.stop === s),
        stop
    );
    return page.evaluate(() => globalThis.events);
}
