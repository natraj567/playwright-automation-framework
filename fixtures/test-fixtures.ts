
import { test as base, expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { LoginPage } from '../pages/login';

type MyFixtures = {
    loginPage: LoginPage;
    apiContext: APIRequestContext;
};

export const test = base.extend<MyFixtures>({

    loginPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await use(loginPage);
    },

    apiContext: async ({ playwright }, use) => {

        const baseURL = process.env.ORANGEHRM_API_BASE_URL;
        const token = process.env.ORANGEHRM_API_TOKEN;

        if (!baseURL) {
            throw new Error('ORANGEHRM_API_BASE_URL is missing in .env');
        }

        if (!token) {
            throw new Error('ORANGEHRM_API_TOKEN is missing in .env');
        }

        const context = await playwright.request.newContext({

            baseURL: baseURL,

            extraHTTPHeaders: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
                'Content-Type': 'application/json'
            }

        });

        try {
            await use(context);
        } finally {
            await context.dispose();
        }
    }
});

export { expect };
