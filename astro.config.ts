import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
    site: 'https://shanemyrick.com',
    prerenderConflictBehavior: 'error',
    integrations: [sitemap()],
    vite: {
        plugins: [tailwindcss()],
    },
});
