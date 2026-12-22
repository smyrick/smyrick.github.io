import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4328';

export default defineConfig({
    testDir: './tests',
    testMatch: '**/*.spec.{js,ts}',
    forbidOnly: !!process.env.CI,
    use: {
        baseURL,
        reducedMotion: 'reduce',
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'], browserName: 'chromium' },
        },
        {
            name: 'webkit',
            use: { ...devices['iPhone 13'], browserName: 'webkit' },
        },
    ],
    webServer: {
        command:
            'npm run preview -- --ignore-lock --host 127.0.0.1 --port 4328',
        url: baseURL,
    },
});
