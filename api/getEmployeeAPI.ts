import { APIRequestContext, APIResponse } from '@playwright/test';
export class GetEmployeeApi {

    constructor(private apicontext: APIRequestContext) { }

    // Get Employee using GET API

    async getEmployee(endpoint: string, params?: Record<string, string | number>): Promise<APIResponse> {
        const response = await this.apicontext.get(endpoint, {
            params
        });
        return response;
    }
}