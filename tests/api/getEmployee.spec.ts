
import fs from 'fs';
import path from 'path';

import { test, expect } from '../../fixtures/test-fixtures';
import { readExcelData } from '../../utils/excelReader';

import type { LoginData } from '../../types/login.types';
import type { GetEmployeeData } from '../../types/getEmployee.types';

import { UserManagementPage } from '../../pages/userManagement';
import { GetEmployeeApi } from '../../api/getEmployeeAPI';


test('Verify Get Employee API', async ({ apiContext, loginPage, page }) => {

    // Step 1: Define the path of generated employee JSON file
    const employeeDataPath = path.resolve(
        process.cwd(),
        'test-data',
        'generatedEmployee.json'
    );

    // Step 2: Check whether generated employee JSON file exists
    if (!fs.existsSync(employeeDataPath)) {
        throw new Error(
            'Generated employee data not found. Run createEmployee.spec.ts first.'
        );
    }

    // Step 3: Read generated employee number from JSON file
    const employeeData = JSON.parse(
        fs.readFileSync(employeeDataPath, 'utf-8')
    );

    // Convert employee number into string
    const empNumber = String(employeeData.empNumber);

    console.log('Dynamic Employee Number:', empNumber);

    // Step 4: Read GET API test data from Excel
    const getEmployeeData = readExcelData<GetEmployeeData>(
        'employeeTestData.xlsx',
        'GetEmployeeData',
        'getEmployee'
    )[0];

    // Validate GET API test data
    if (!getEmployeeData?.endpoint) {
        throw new Error('GET Employee API endpoint not found in Excel.');
    }

    // Step 5: Create GET Employee API service object
    const employeeApi = new GetEmployeeApi(apiContext);

    // Step 6: Build dynamic GET API endpoint
    const getEmployeeEndpoint =
        `${getEmployeeData.endpoint}${empNumber}`;

    console.log('GET API Endpoint:', getEmployeeEndpoint);

    // Step 7: Send GET API request using dynamic employee number
    const response = await employeeApi.getEmployee(getEmployeeEndpoint);

    // Step 8: Validate HTTP status code
    expect(response.status()).toBe(200);

    // Step 9: Extract GET API response body
    const responseBody = await response.json();

    console.log('GET API Response:', responseBody);

    // Step 10: Validate employee response data
    expect(responseBody.data).toBeTruthy();

    expect(String(responseBody.data.empNumber)).toBe(empNumber);

    // Verify Employee ID updated through UI
    expect(String(responseBody.data.employeeId)).toBe(empNumber);

    console.log('GET API employee verification successful.');

    // Step 11: Read valid login credentials from Excel
    const loginData = readExcelData<LoginData>(
        'loginTestData.xlsx',
        'LoginData',
        'validLogin'
    )[0];

    // Validate login test data
    if (!loginData?.username || !loginData?.password) {
        throw new Error('Valid login credentials not found in Excel.');
    }

    // Step 12: Navigate to OrangeHRM login page
    await loginPage.navigateToLoginPage();

    // Step 13: Login to OrangeHRM
    await loginPage.login(
        loginData.username,
        loginData.password
    );

    // Step 14: Create User Management page object
    const userManagementPage = new UserManagementPage(page);

    // Step 15: Search employee in UI using dynamic employee number
    await userManagementPage.searchEmployee(empNumber);

    // Step 16: Verify employee is displayed in UI
    await expect(
        page.getByRole('row').filter({ hasText: empNumber }).first()
    ).toBeVisible({
        timeout: 60000
    });

    console.log('GET API and UI employee verification completed.');

});
