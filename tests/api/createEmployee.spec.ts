
import fs from 'fs';
import path from 'path';

import { test, expect } from '../../fixtures/test-fixtures';
import { readExcelData } from '../../utils/excelReader';

import type { EmployeeData } from '../../types/employee.types';
import type { LoginData } from '../../types/login.types';

import { PostEmployeeApi } from '../../api/employeeApi';
import { UserManagementPage } from '../../pages/userManagement';


test('Create Employee API and Verify in UI', async ({
    apiContext,
    loginPage,
    page
}) => {

    // Set maximum execution time for this test (60 seconds)
    test.setTimeout(60000);

    // Step 1: Read employee test data from Excel
    const employeeData = readExcelData<EmployeeData>(
        'employeeTestData.xlsx',
        'EmployeeData',
        'CreateEmployee01'
    )[0];

    // Validate employee test data
    if (!employeeData?.endpoint || !employeeData?.payload) {
        throw new Error('Employee test data not found in Excel.');
    }

    // Step 2: Convert Excel JSON payload string into JavaScript object
    const employeePayload = JSON.parse(employeeData.payload);

    // Step 3: Create POST Employee API service object
    const employeeApi = new PostEmployeeApi(apiContext);

    // Step 4: Send POST request to create a new employee
    const response = await employeeApi.createEmployee(
        employeeData.endpoint,
        employeePayload
    );

    // Step 5: Validate POST API response status
    expect(response.status()).toBe(200);

    // Step 6: Extract POST API response body
    const responseBody = await response.json();

    console.log('POST Response:', responseBody);

    // Step 7: Validate employee details returned by POST API
    expect(responseBody.data).toBeTruthy();

    expect(responseBody.data.firstName).toBe(employeePayload.firstName);

    expect(responseBody.data.lastName).toBe(employeePayload.lastName);

    // Step 8: Capture dynamically generated employee number
    const empNumber = String(responseBody.data.empNumber);

    // Validate generated employee number
    expect(empNumber).toBeTruthy();

    console.log('Generated Employee Number:', empNumber);

    // Step 9: Read valid login credentials from Excel
    const loginData = readExcelData<LoginData>(
        'loginTestData.xlsx',
        'LoginData',
        'validLogin'
    )[0];

    // Validate login data
    if (!loginData?.username || !loginData?.password) {
        throw new Error('Valid login credentials not found in Excel.');
    }

    // Step 10: Navigate to OrangeHRM login page
    await loginPage.navigateToLoginPage();

    // Step 11: Login to OrangeHRM
    await loginPage.login(
        loginData.username,
        loginData.password
    );

    // Step 12: Create User Management page object
    const userManagementPage = new UserManagementPage(page);

    // Step 13: Search for the employee created through POST API
    // Compare the API-generated employee number with the UI employee number
    await userManagementPage.searchEmployeeByName(
        employeePayload.firstName,
        employeePayload.middleName,
        employeePayload.lastName,
        empNumber
    );

    // Step 14: Define the path to store generated employee data
    const employeeDataPath = path.resolve(
        process.cwd(),
        'test-data',
        'generatedEmployee.json'
    );

    // Step 15: Store the latest generated employee number in JSON
    // This overwrites the previous employee number on every successful run
    fs.writeFileSync(
        employeeDataPath,
        JSON.stringify({
            empNumber: empNumber
        }, null, 2)
    );

    console.log('Generated Employee Number saved:', empNumber);

    // Step 16: Complete POST API and UI verification
    console.log(
        'Employee creation and Employee ID update completed successfully.'
    );

});
