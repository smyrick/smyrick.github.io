export function capture(name, properties) {
    try {
        window.posthog?.capture?.(name, properties);
    } catch {
        // A blocked or unavailable tracker must never interrupt the site.
    }
}
