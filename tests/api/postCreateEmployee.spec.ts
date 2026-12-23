
import fs from 'fs';
import path from 'path';

import { test, expect } from '../../fixtures/test-fixtures';
import { readExcelData } from '../../utils/excelReader';

import type { PostEmployeeData } from '../../types/postEmployee.types';
import type { LoginData } from '../../types/login.types';

import { PostEmployeeApi } from '../../api/employeeApi';
import { UserManagementPage } from '../../pages/userManagement';

import { buildPayload } from '../../utils/payloadBuilder';
import { convertImageToBase64 } from '../../utils/imageConverter';
import { generateEmployeeId } from '../../utils/employeeIdGenerator';

test('Create Employee API and Verify in UI', async ({
    apiContext,
    loginPage,
    page
}) => {

    test.setTimeout(60000);

    // Step 1: Read employee test data from Excel
    const employeeData = readExcelData<PostEmployeeData>(
        'employeeTestData.xlsx',
        'EmployeeData',
        'CreateEmployee01'
    )[0];

    // Step 2: Validate employee test data
    if (
        !employeeData?.endpoint ||
        !employeeData?.payload ||
        !employeeData?.firstName ||
        !employeeData?.lastName ||
        !employeeData?.imageName ||
        !employeeData?.imageType
    ) {
        throw new Error('Employee test data is incomplete in Excel.');
    }

    // Step 3: Build dynamic employee payload
    const employeePayload = buildPayload(
        employeeData.payload,
        employeeData
    );

    // Step 4: Generate dynamic employee ID
    const employeeId = generateEmployeeId();

    employeePayload.employeeId = employeeId;

    console.log('Generated Employee ID:', employeeId);

    // Step 5: Read employee image path
    const imagePath = path.resolve(
        process.cwd(),
        'test-data',
        'images',
        employeeData.imageName
    );

    if (!fs.existsSync(imagePath)) {
        throw new Error(`Employee image not found: ${imagePath}`);
    }

    // Step 6: Convert image into Base64
    const base64Image = convertImageToBase64(
        `test-data/images/${employeeData.imageName}`
    );

    // Step 7: Read actual image size
    const imageSize = fs.statSync(imagePath).size;

    // Step 8: Validate image object in payload
    if (
        !employeePayload.empPicture ||
        typeof employeePayload.empPicture !== 'object'
    ) {
        throw new Error(
            'empPicture object is missing from the generated payload.'
        );
    }

    // Step 9: Attach image details
    employeePayload.empPicture.name = employeeData.imageName;
    employeePayload.empPicture.type = employeeData.imageType;
    employeePayload.empPicture.size = imageSize;
    employeePayload.empPicture.base64 = base64Image;

    console.log('Employee Image:', employeeData.imageName);
    console.log('Image Size:', imageSize);
    console.log('Base64 Length:', base64Image.length);

    // Step 10: Log final payload without printing the full Base64 string
    const debugPayload = {
        ...employeePayload,
        empPicture: {
            ...employeePayload.empPicture,
            base64: `[Base64 image data: ${base64Image.length} characters]`
        }
    };

    console.log(
        'Final POST Payload:',
        JSON.stringify(debugPayload, null, 2)
    );

    // Step 11: Create API service object
    const employeeApi = new PostEmployeeApi(apiContext);

    // Step 12: Send POST request
    const response = await employeeApi.createEmployee(
        employeeData.endpoint,
        employeePayload
    );

    // Step 13: Read response body as text
    const responseText = await response.text();

    console.log('POST Status:', response.status());
    console.log('POST Response:', responseText);

    // Step 14: Validate API response status
    expect(
        response.status(),
        `POST API failed. Response: ${responseText}`
    ).toBe(200);

    // Step 15: Parse response body
    const responseBody = JSON.parse(responseText);

    // Step 16: Validate response data
    expect(responseBody.data).toBeTruthy();

    expect(responseBody.data.firstName).toBe(
        employeePayload.firstName
    );

    expect(responseBody.data.lastName).toBe(
        employeePayload.lastName
    );

    expect(responseBody.data.employeeId).toBe(employeeId);

    // Step 17: Capture generated employee number
    const empNumber = String(responseBody.data.empNumber);

    if (!responseBody.data.empNumber) {
        throw new Error(
            'Employee number was not returned by POST API.'
        );
    }

    console.log('Generated Employee Number:', empNumber);

    // Step 18: Read login credentials from Excel
    const loginData = readExcelData<LoginData>(
        'loginTestData.xlsx',
        'LoginData',
        'validLogin'
    )[0];

    if (!loginData?.username || !loginData?.password) {
        throw new Error('Valid login credentials not found in Excel.');
    }

    // Step 19: Navigate to login page
    await loginPage.navigateToLoginPage();

    // Step 20: Login to OrangeHRM
    await loginPage.login(
        loginData.username,
        loginData.password
    );

    // Step 21: Create User Management page object
    const userManagementPage = new UserManagementPage(page);

    // Step 22: Search employee using generated employee ID
    await userManagementPage.searchByEmployeeId(employeeId);

    console.log(
        'Employee searched successfully using Employee ID:',
        employeeId
    );

    // Step 23: Save generated employee number
    const employeeDataPath = path.resolve(
        process.cwd(),
        'test-data',
        'generatedEmployee.json'
    );

    fs.writeFileSync(
        employeeDataPath,
        JSON.stringify(
            {
                empNumber: empNumber,
                employeeId: employeeId
            },
            null,
            2
        )
    );

    console.log(
        'Generated Employee Data saved:',
        employeeDataPath
    );

    // Step 24: Complete POST and UI workflow
    console.log(
        'Employee creation and UI search completed successfully.'
    );

});
