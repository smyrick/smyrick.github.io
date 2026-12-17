// Records clicks on links that leave the site and on the scene-link copy button.
document.addEventListener('click', (event) => {
    if (event.target.closest?.('#deckCopy'))
        window.posthog?.capture('scene_link_copied');
});

document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href]');
    if (
        !link ||
        link.origin === location.origin ||
        !/^https?:$/.test(link.protocol)
    )
        return;

    window.posthog?.capture('outbound_link_clicked', {
        link_host: link.hostname,
        link_url: link.href,
        link_text: link.textContent.trim().slice(0, 80),
        page_path: location.pathname,
    });
});
