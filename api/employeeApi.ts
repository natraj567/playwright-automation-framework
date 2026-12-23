import type { APIRequestContext, APIResponse } from '@playwright/test';

export class PostEmployeeApi {

    constructor(private apiContext: APIRequestContext) {}

    // Create Employee using POST API
    async createEmployee(
        endpoint: string,
        employeePayload: object
    ): Promise<APIResponse> {

        const response = await this.apiContext.post(
            endpoint,
            {
                data: employeePayload
            }
        );

        return response;
    }
}
