// Check before Astro writes the values into HTML. A browser-side guard would
// run too late to keep an accidentally supplied personal key out of the page.
export function posthogConfig(token, host) {
    const projectToken = token?.trim();
    return {
        token: /^phc_[a-zA-Z0-9_-]+$/.test(projectToken)
            ? projectToken
            : undefined,
        host: host === 'https://us.i.posthog.com' ? host : undefined,
    };
}
