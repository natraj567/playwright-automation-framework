
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({

  testDir: './tests',

  // API execution is controlled by project dependencies
  fullyParallel: false,

  reporter: 'html',

  use: {
    baseURL: process.env.ORANGEHRM_UI_URL,
    trace: 'on-first-retry',
    headless: true,
  },

  projects: [

    // 1. POST - Create Employee
    {
      name: 'POST',
      testMatch: '**/api/postCreateEmployee.spec.ts',
    },

    // 2. GET - Verify Employee
    {
      name: 'GET',
      testMatch: '**/api/getEmployee.spec.ts',
      dependencies: ['POST'],
    },

    // 3. PUT - Update Employee
    {
      name: 'PUT',
      testMatch: '**/api/putEmployee.spec.ts',
      dependencies: ['GET'],
    },

    // 4. DELETE - Delete Employee
    {
      name: 'DELETE',
      testMatch: '**/api/deleteEmployee.spec.ts',
      dependencies: ['PUT'],
    },
    {
      name: 'QUERY',
      testMatch: '**/api/queryParameter.spec.ts',
    },

    // Existing UI browser project
    {
      name: 'chromium',
      testMatch: '**/*.spec.ts',
      testIgnore: '**/api/**',
      use: {
        ...devices['Desktop Chrome'],
      },
    },

  ],

});
