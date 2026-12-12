import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
    site: 'https://shanemyrick.com',
    integrations: [
        sitemap({
            // The closet gallery and model retain their original noindex policy.
            filter: (page) => !new URL(page).pathname.startsWith('/sites/'),
        }),
    ],
    vite: {
        plugins: [tailwindcss()],
    },
});
