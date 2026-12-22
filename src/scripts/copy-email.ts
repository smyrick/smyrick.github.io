import { capture } from './analytics.ts';

// Passage places feedback outside the scrolling scene. The footer displays it inline.
for (const button of document.querySelectorAll<HTMLButtonElement>(
    '[data-copy-email]'
)) {
    const message = document.getElementById(
        button.getAttribute('aria-controls') ?? ''
    );
    const { copyEmail: email } = button.dataset;
    if (!message || !email) {
        continue;
    }

    let resetTimer: number | undefined;
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(email);
            message.textContent = 'Email address copied';
            capture('email_copied', { page_path: location.pathname });
        } catch {
            // Leave a selectable address when the browser blocks clipboard access.
            message.textContent = email;
        }

        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
            message.textContent = '';
        }, 3000);
    });
}
