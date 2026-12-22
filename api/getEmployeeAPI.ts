import { APIRequestContext, APIResponse } from '@playwright/test';
export class GetEmployeeApi {

    constructor(private apicontext: APIRequestContext) { }

    // Get Employee using GET API

    async getEmployee(endpoint: string): Promise<APIResponse> {
        const response = await this.apicontext.get(endpoint);
        return response;
    }
}