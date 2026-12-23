
import fs from 'fs';
import path from 'path';

import { test, expect } from '../../fixtures/test-fixtures';
import { readExcelData } from '../../utils/excelReader';

import type { LoginData } from '../../types/login.types';
import type { GetEmployeeData } from '../../types/getEmployee.types';

import { UserManagementPage } from '../../pages/userManagement';
import { GetEmployeeApi } from '../../api/getEmployeeAPI';

test('Verify Get Employee API', async ({
    apiContext,
    loginPage,
    page
}) => {

    // Step 1: Define generated employee JSON path
    const employeeDataPath = path.resolve(
        process.cwd(),
        'test-data',
        'generatedEmployee.json'
    );

    console.log('GET Working Directory:', process.cwd());
    console.log('GET Employee JSON Path:', employeeDataPath);

    // Step 2: Check whether generated JSON file exists
    const fileExists = fs.existsSync(employeeDataPath);

    console.log('Generated Employee JSON Exists:', fileExists);

    if (!fileExists) {
        throw new Error(
            `Generated employee data not found at: ${employeeDataPath}. Run POST API test first.`
        );
    }

    // Step 3: Read generated employee data
    const employeeData = JSON.parse(
        fs.readFileSync(employeeDataPath, 'utf-8')
    );

    console.log('Generated Employee Data:', employeeData);

    // Step 4: Extract dynamic employee details
    const empNumber = String(employeeData.empNumber);
    const employeeId = String(employeeData.employeeId);

    if (!employeeData.empNumber || !employeeData.employeeId) {
        throw new Error(
            'Employee number or employee ID is missing in generatedEmployee.json.'
        );
    }

    console.log('Dynamic Employee Number:', empNumber);
    console.log('Dynamic Employee ID:', employeeId);

    // Step 5: Read GET API test data from Excel
    const getEmployeeData = readExcelData<GetEmployeeData>(
        'employeeTestData.xlsx',
        'GetEmployeeData',
        'getEmployee'
    )[0];

    if (!getEmployeeData?.endpoint) {
        throw new Error(
            'GET Employee API endpoint not found in Excel.'
        );
    }

    // Step 6: Create GET Employee API service object
    const employeeApi = new GetEmployeeApi(apiContext);

    // Step 7: Build dynamic GET API endpoint
    const getEmployeeEndpoint =
        `${getEmployeeData.endpoint}${empNumber}`;

    console.log('GET API Endpoint:', getEmployeeEndpoint);

    // Step 8: Send GET API request
    const response = await employeeApi.getEmployee(
        getEmployeeEndpoint
    );

    // Step 9: Read response body
    const responseText = await response.text();

    console.log('GET API Status:', response.status());
    console.log('GET API Response:', responseText);

    // Step 10: Validate HTTP status code
    expect(
        response.status(),
        `GET API failed: ${responseText}`
    ).toBe(200);

    // Step 11: Parse response body
    const responseBody = JSON.parse(responseText);

    // Step 12: Validate employee response data
    expect(responseBody.data).toBeTruthy();

    expect(
        String(responseBody.data.empNumber)
    ).toBe(empNumber);

    expect(responseBody.data.firstName).toBeTruthy();

    console.log('GET API employee verification successful.');

    // Step 13: Read login credentials from Excel
    const loginData = readExcelData<LoginData>(
        'loginTestData.xlsx',
        'LoginData',
        'validLogin'
    )[0];

    if (!loginData?.username || !loginData?.password) {
        throw new Error(
            'Valid login credentials not found in Excel.'
        );
    }

    // Step 14: Navigate to OrangeHRM login page
    await loginPage.navigateToLoginPage();

    // Step 15: Login to OrangeHRM
    await loginPage.login(
        loginData.username,
        loginData.password
    );

    // Step 16: Create User Management page object
    const userManagementPage = new UserManagementPage(page);

    // Step 17: Search employee in UI using dynamic employee ID
    await userManagementPage.searchByEmployeeId(employeeId);

    console.log(
        'GET API and UI employee verification completed successfully.'
    );
});
