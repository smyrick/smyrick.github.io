import { capture } from './analytics.ts';

document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[href]');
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
