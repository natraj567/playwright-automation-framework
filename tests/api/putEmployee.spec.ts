
import fs from 'fs';
import path from 'path';

import { test, expect } from '../../fixtures/test-fixtures';
import { readExcelData } from '../../utils/excelReader';
import { buildPayload } from '../../utils/payloadBuilder';

import type { PutEmployeeData } from '../../types/putEmployee.types';
import { PutEmployeeApi } from '../../api/putEmployeeAPI';

test('Verify PUT Employee Contact Details API', async ({ apiContext }) => {

    // Step 1: Read generated employee number
    const employeeDataPath = path.resolve(
        process.cwd(),
        'test-data',
        'generatedEmployee.json'
    );

    if (!fs.existsSync(employeeDataPath)) {
        throw new Error(
            'Generated employee data not found. Run createEmployee.spec.ts first.'
        );
    }

    const employeeData = JSON.parse(
        fs.readFileSync(employeeDataPath, 'utf-8')
    );

    const empNumber = String(employeeData.empNumber);

    console.log('Dynamic Employee Number:', empNumber);

    // Step 2: Read PUT test data from Excel
    const putEmployeeData = readExcelData<PutEmployeeData>(
        'employeeTestData.xlsx',
        'PutEmployeeData',
        'UpdateEmployee01'
    )[0];

    // Step 3: Validate Excel test data
    expect(putEmployeeData).toBeTruthy();

    // Step 4: Prepare test data with correct data types
    const updatedTestData = {
        ...putEmployeeData,

        // Add dynamic employee number

        // Convert ZIP code and phone numbers into strings
        zipCode: String(putEmployeeData.zipCode),
        homeTelephone: String(putEmployeeData.homeTelephone),
        workTelephone: String(putEmployeeData.workTelephone),
        mobile: String(putEmployeeData.mobile)
    };

    // Step 5: Build dynamic PUT request payload
    const putPayload = buildPayload(
        putEmployeeData.payload,
        updatedTestData
    );

    console.log('PUT Request Payload:', putPayload);

    // Step 6: Build dynamic PUT endpoint
    const putEndpoint =
        `${putEmployeeData.endpoint}${empNumber}/contact-details`;

    console.log('PUT Endpoint:', putEndpoint);

    // Step 7: Create PUT API service object
    const employeeApi = new PutEmployeeApi(apiContext);

    // Step 8: Send PUT request
    const response = await employeeApi.putEmployee(
        putEndpoint,
        putPayload
    );

    // Step 9: Read and log response body
    const responseBody = await response.json();

    console.log('PUT Status Code:', response.status());
    console.log(
        'PUT Response Body:',
        JSON.stringify(responseBody, null, 2)
    );

    // Step 10: Validate response status
    expect(response.status()).toBe(200);

    // Step 11: Validate updated employee contact details
    expect(responseBody.data.street1).toBe(putPayload.street1);
    expect(responseBody.data.street2).toBe(putPayload.street2);
    expect(responseBody.data.city).toBe(putPayload.city);
    expect(responseBody.data.province).toBe(putPayload.province);
    expect(responseBody.data.zipCode).toBe(putPayload.zipCode);
    expect(responseBody.data.countryCode).toBe(putPayload.countryCode);
    expect(responseBody.data.homeTelephone).toBe(putPayload.homeTelephone);
    expect(responseBody.data.workTelephone).toBe(putPayload.workTelephone);
    expect(responseBody.data.mobile).toBe(putPayload.mobile);

    console.log('Employee contact details updated successfully.');
});
