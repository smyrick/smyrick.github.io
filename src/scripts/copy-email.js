import { siteLogger } from './site-logger.js';

const message = document.querySelector('#message');
let resetTimer;

for (const button of document.querySelectorAll('[data-copy-email]')) {
    const { copyEmail: email } = button.dataset;
    if (!email) continue;

    button.addEventListener('click', async () => {
        window.posthog?.capture('email_copied', {
            page_path: location.pathname,
        });
        try {
            await navigator.clipboard.writeText(email);
            message.textContent = 'Email address copied';
            siteLogger.info('email copied to clipboard', {
                page_path: location.pathname,
            });
        } catch {
            message.textContent = email;
            siteLogger.warn(
                'clipboard write failed, showing email address instead',
                {
                    page_path: location.pathname,
                }
            );
        }

        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
            message.textContent = '';
        }, 3000);
    });
}
