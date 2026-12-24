import fs from 'fs';
import path from 'path';
import { test, expect } from '../../fixtures/test-fixtures';
import { DeleteEmployeeApi } from '../../api/deleteEmployeeAPI';
import { readExcelData } from '../../utils/excelReader';
import { DeleteEmployeeData } from '../../types/deleteEmployee.types';

test('Delete Employee API', async ({ apiContext }) => {

    // 1. Read generated employee data
    const filePath = path.resolve(
        process.cwd(),
        'test-data/generatedEmployee.json'
    );

    if (!fs.existsSync(filePath)) {
        throw new Error('Generated employee data not found. Run POST API first.');
    }

    const employeeData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const empNumber = Number(employeeData.empNumber);

    expect(empNumber).toBeGreaterThan(0);

    // 2. Read DELETE endpoint from Excel
    const excelData = readExcelData<DeleteEmployeeData>(
        'employeeTestData.xlsx',
        'DeleteEmployeeData',
        'deleteEmployee'
    );

    // 3. Prepare DELETE payload
    const payload = {
        ids: [empNumber]
    };

    console.log('DELETE Employee Number:', empNumber);
    console.log('DELETE Payload:', payload);
    console.log('DELETE Endpoint:', excelData[0].endpoint);

    // 4. Call DELETE API
    const deleteEmployeeApi = new DeleteEmployeeApi(apiContext);

    const response = await deleteEmployeeApi.deleteEmployee(
        excelData[0].endpoint,
        payload
    );

    const responseBody = await response.text();

    console.log('DELETE Status:', response.status());
    console.log('DELETE Response:', responseBody);

    // 5. Validate response
    expect(response.status()).toBe(200);

    // 6. Verify employee is deleted
    const getResponse = await apiContext.get(
        `api/v2/pim/employees/${empNumber}`
    );

    console.log('GET After DELETE Status:', getResponse.status());

    expect(
        getResponse.status(),
        'GET request should not return a successful response for deleted employee'
    ).not.toBe(200);
});