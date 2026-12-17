// Dedicated logger for PostHog Logs. Only lines written through this module are exported;
// the site's other console output is never forwarded.
function send(level, message, attributes) {
    try {
        window.posthog?.logger?.[level]?.(message, attributes);
    } catch {
        // Logging must never break the page.
    }
}

export const siteLogger = {
    info: (message, attributes) => send('info', message, attributes),
    warn: (message, attributes) => send('warn', message, attributes),
};
