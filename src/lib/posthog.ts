// Check before Astro writes the values into HTML. A browser-side guard would
// run too late to keep an accidentally supplied personal key out of the page.
export function posthogConfig(token?: string, host?: string) {
    const projectToken = token?.trim();
    const origin = host?.trim().replace(/\/$/, '');
    return {
        token: /^phc_[a-zA-Z0-9_-]+$/.test(projectToken ?? '')
            ? projectToken
            : undefined,
        host: origin === 'https://us.i.posthog.com' ? origin : undefined,
    };
}
