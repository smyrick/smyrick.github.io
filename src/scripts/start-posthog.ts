interface EventPayload {
    properties: Record<string, unknown>;
}

interface Snippet extends HTMLScriptElement {
    loadPostHog(): {
        init(token: string, config: ReturnType<typeof settings>): void;
    };
}

function settings(host: string) {
    // One document can host several draws. Never persist this ID across loads.
    const pageviewId = crypto.randomUUID();
    return {
        api_host: host,
        defaults: '2026-08-30',
        cookieless_mode: 'always',
        person_profiles: 'never',
        autocapture: false,
        capture_pageview: true,
        capture_pageleave: false,
        capture_dead_clicks: false,
        capture_exceptions: false,
        capture_heatmaps: false,
        capture_performance: false,
        disable_session_recording: true,
        disable_surveys: true,
        advanced_disable_flags: true,
        disable_external_dependency_loading: true,
        save_campaign_params: false,
        save_referrer: false,
        before_send(event: EventPayload | null) {
            if (!event) return null;
            event.properties.pageview_id = pageviewId;
            event.properties.$current_url = location.origin + location.pathname;
            delete event.properties.$referrer;
            return event;
        },
    };
}

function allowsTracking(origin: string | undefined) {
    if (location.origin !== origin || navigator.doNotTrack === '1')
        return false;
    return !(
        'globalPrivacyControl' in navigator && navigator.globalPrivacyControl
    );
}

function checkDevelopmentConfig({ token, host }: DOMStringMap) {
    if (token && host) return;
    const key = !token ? 'PUBLIC_POSTHOG_PROJECT_TOKEN' : 'PUBLIC_POSTHOG_HOST';
    console.error(
        `Set ${key} to configure PostHog for production. Development visits are never tracked.`
    );
}

/** Install the queue before Passage observes its first crossing, even while the SDK downloads. */
export function startPostHog() {
    const snippet = document.querySelector<Snippet>('script[data-posthog]');
    if (typeof snippet?.loadPostHog !== 'function') return;
    const { token, host, origin, dev } = snippet.dataset;
    if (dev) return checkDevelopmentConfig(snippet.dataset);
    if (!token?.startsWith('phc_') || !host || !allowsTracking(origin)) return;
    snippet.loadPostHog().init(token, settings(host));
}
