import { capture } from './analytics.js';

const message = document.querySelector('#message');
let resetTimer;

for (const button of document.querySelectorAll('[data-copy-email]')) {
    const { copyEmail: email } = button.dataset;
    if (!email) continue;

    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(email);
            message.textContent = 'Email address copied';
            capture('email_copied', { page_path: location.pathname });
        } catch {
            message.textContent = email;
        }

        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
            message.textContent = '';
        }, 3000);
    });
}
