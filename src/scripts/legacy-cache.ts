// Retire the service workers and caches left by the old Gatsby site.
if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const registration of registrations) {
            registration.unregister();
        }

        if (!window.caches) return;
        for (const key of await caches.keys()) {
            if (key.includes('gatsby') || key.includes('workbox')) {
                caches.delete(key);
            }
        }
    });
}
