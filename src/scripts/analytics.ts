type Properties = Record<string, string | number | boolean>;

declare global {
    interface Window {
        posthog?: { capture(name: string, properties?: Properties): void };
    }
}

export function capture(name: string, properties?: Properties) {
    try {
        window.posthog?.capture?.(name, properties);
    } catch {
        // A blocked or unavailable tracker must never interrupt the site.
    }
}
