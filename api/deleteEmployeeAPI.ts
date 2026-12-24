import { APIRequestContext, APIResponse } from "@playwright/test";

export class DeleteEmployeeApi {
    
    constructor(private apiContext: APIRequestContext) { }

    // Delete Employee using DELETE API

    async deleteEmployee(endpoint: string, requestBody: any): Promise<APIResponse> {

        const response = await this.apiContext.delete(endpoint, {
            data: requestBody
        });
        return response;
    }
}