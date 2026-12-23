import { expect, test, type Page, type Route } from '@playwright/test';

declare global {
    interface Window {
        playedLoops: { source: AudioBufferSourceNode; offset: number }[];
    }
}

function observePlayback() {
    window.playedLoops = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
        start.apply(this, args);
        if (this.context instanceof AudioContext) {
            window.playedLoops.push({ source: this, offset: args[1] ?? 0 });
        }
    };
}

// Render 5 ms on either side of the actual loop point without waiting for a song to finish.
async function renderBoundary(index: number) {
    const { source, offset } = window.playedLoops[index];
    const buffer = source.buffer!;
    const half = Math.round(buffer.sampleRate * 0.005);
    const ctx = new OfflineAudioContext(2, half * 2, buffer.sampleRate);
    const copy = ctx.createBufferSource();
    copy.buffer = buffer;
    copy.loop = source.loop;
    copy.loopStart = source.loopStart;
    copy.loopEnd = source.loopEnd;
    copy.connect(ctx.destination);
    copy.start(0, source.loopEnd - half / buffer.sampleRate);
    const samples = (await ctx.startRendering()).getChannelData(0);
    const rms = (part: Float32Array) =>
        Math.sqrt(part.reduce((sum, x) => sum + x * x, 0) / part.length);
    return {
        loops: source.loop,
        startsAtLoop: offset === source.loopStart,
        seconds: source.loopEnd - source.loopStart,
        before: rms(samples.subarray(0, half)),
        after: rms(samples.subarray(half)),
        step: Math.abs(samples[half] - samples[half - 1]),
    };
}

async function checkLoop(page: Page, index: number, seconds: number) {
    await page.waitForFunction((i) => window.playedLoops.length > i, index);
    const boundary = await page.evaluate(renderBoundary, index);
    expect(boundary.loops).toBe(true);
    expect(boundary.startsAtLoop).toBe(true);
    expect(boundary.seconds).toBeCloseTo(seconds, 3);
    // Each recording has sound above -70 dB on both sides, with no abrupt jump.
    expect(boundary.before).toBeGreaterThan(0.00032);
    expect(boundary.after).toBeGreaterThan(0.00032);
    expect(boundary.step).toBeLessThan(0.01);
}

test('only enabled recordings load and each loops without MP3 padding', async ({
    page,
}) => {
    const files: string[] = [];
    page.on('request', (request) => {
        const path = new URL(request.url()).pathname;
        if (path.endsWith('.mp3')) files.push(path);
    });
    await page.addInitScript(observePlayback);
    await page.goto('/?music=tide&waves=true');
    await page.locator('#tune').click();
    await page.evaluate(() => window.passage.volume(10));
    expect(files).toEqual([]);

    await page.locator('#waves').click();
    await checkLoop(page, 0, 53.7);
    expect(files).toEqual(['/audio/shore-sounds.mp3']);
    await page.locator('[data-score="pines"]').click();
    await checkLoop(page, 1, 110.704);
    expect(files).toEqual(['/audio/shore-sounds.mp3', '/audio/pines.mp3']);
    await page.locator('[data-score="tide"]').click();
    await checkLoop(page, 2, 104.555);
    expect(files).toEqual([
        '/audio/shore-sounds.mp3',
        '/audio/pines.mp3',
        '/audio/low-tide.mp3',
    ]);
    expect(await page.pageErrors()).toEqual([]);
});

test('switching music cancels an unfinished download', async ({ page }) => {
    const pending = Promise.withResolvers<Route>();
    await page.route('**/audio/pines.mp3', (route) => pending.resolve(route));
    await page.addInitScript(observePlayback);
    await page.goto('/');
    await page.locator('#tune').click();
    await page.locator('[data-score="pines"]').click();
    const route = await pending.promise;
    const cancelled = page.waitForEvent('requestfailed', (request) =>
        request.url().endsWith('/audio/pines.mp3')
    );
    await page.locator('[data-score="tide"]').click();
    await route.continue();
    await cancelled;
    await checkLoop(page, 0, 104.555);
    await expect(page.locator('#audioError')).toBeEmpty();
    expect(await page.evaluate(() => window.playedLoops.length)).toBe(1);
    expect(await page.pageErrors()).toEqual([]);
});

test('a failed score can be retried without restarting the waves', async ({
    page,
}) => {
    await page.route(
        '**/audio/pines.mp3',
        (route) => route.fulfill({ status: 503 }),
        { times: 1 }
    );
    await page.addInitScript(observePlayback);
    await page.goto('/');
    await page.locator('#tune').click();
    await page.locator('#waves').click();
    await checkLoop(page, 0, 53.7);
    const pines = page.locator('[data-score="pines"]');
    await pines.click();
    await expect(page.locator('#audioError')).toContainText(
        'Could not load music'
    );
    expect(await page.evaluate(() => window.passage.state())).toMatchObject({
        music: 'off',
        waves: true,
    });
    await pines.click();
    await checkLoop(page, 1, 110.704);
    await expect(page.locator('#audioError')).toBeEmpty();
    expect(await page.pageErrors()).toEqual([]);
});
