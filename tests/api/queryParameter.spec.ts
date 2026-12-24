import { test, expect } from '../../fixtures/test-fixtures';
import { readExcelData } from '../../utils/excelReader';
import type { GetEmployeeData } from '../../types/getEmployee.types';
import { GetEmployeeApi } from '../../api/getEmployeeAPI';

test('Validate GET Employee API with query parameters', async ({ apiContext }) => {

    // Step 1: Read query parameter test data
    const getEmployeeData = readExcelData<GetEmployeeData>(
        'employeeTestData.xlsx',
        'GetEmployeeData',
        'queryParameter'
    )[0];

    // Step 2: Create API object
    const getEmployeeApi = new GetEmployeeApi(apiContext);

    // Step 3: Define query parameters
    const queryParams = {
        limit: 10,
        //empNumber: 174,
        offset: 1,

    };

    // Step 4: Send GET request
    const response = await getEmployeeApi.getEmployee(
        getEmployeeData.endpoint,
        queryParams
    );

    // Step 5: Validate status
    expect(response.status()).toBe(200);

    // Step 6: Get response body
    const responseBody = await response.json();

    // Step 8: Validate record count
    expect(responseBody.data.length).toBe(10);

    // Step 7: Validate response data
    expect(responseBody.data).toBeDefined();


    console.log('Response:', responseBody);

});