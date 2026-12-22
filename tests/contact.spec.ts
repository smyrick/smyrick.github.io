import { expect, test } from '@playwright/test';
import { site } from '../src/site.ts';

for (const route of ['/', '/blog/']) {
    test(`email feedback follows the clipboard result on ${route}`, async ({
        page,
    }) => {
        await page.goto(route);
        const button = page.locator('[data-copy-email]');
        const status = page.locator('#message');
        const contact = site.social.find((item) => 'copy' in item);
        if (!contact) {
            throw new Error('The site needs an email contact');
        }
        await page.evaluate(() => {
            Object.defineProperty(navigator, 'clipboard', {
                value: {
                    async writeText() {
                        throw new Error('Permission denied');
                    },
                },
            });
        });
        await button.click();
        await expect(status).toHaveText(contact.copy);
        await page.evaluate(() => {
            navigator.clipboard.writeText = async (address) => {
                document.body.dataset.copied = address;
            };
        });
        await button.click();
        await expect(page.locator('body')).toHaveAttribute(
            'data-copied',
            contact.copy
        );
        await expect(status).toHaveText('Email address copied');
        await expect(status).toBeEmpty();
    });
}
