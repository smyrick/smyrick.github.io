import { startPostHog } from './start-posthog.ts';

type Properties = Record<string, string | number | boolean>;

declare global {
    interface Window {
        posthog?: { capture(name: string, properties?: Properties): void };
    }
}

// ES modules run once per document, before any importer can send its first event.
try {
    startPostHog();
} catch {
    // A blocked SDK must not prevent the rest of this module from loading.
}

export function capture(name: string, properties?: Properties) {
    try {
        window.posthog?.capture?.(name, properties);
    } catch {
        // A blocked or unavailable tracker must never interrupt the site.
    }
}
