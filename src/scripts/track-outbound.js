import { capture } from './analytics.js';

document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href]');
    if (
        !link ||
        link.origin === location.origin ||
        !/^https?:$/.test(link.protocol)
    )
        return;

    capture('outbound_link_clicked', {
        link_host: link.hostname,
        page_path: location.pathname,
    });
});
