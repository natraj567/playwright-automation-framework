import { APIRequestContext, APIResponse } from "@playwright/test";

export class PutEmployeeApi {

    constructor(private apiContext: APIRequestContext) {}

    // Update Employee using PUT API
    async putEmployee(
        endpoint: string,
        requestBody: any
    ): Promise<APIResponse> {

        const response = await this.apiContext.put(endpoint, {
            data: requestBody
        });

        return response;
    }
}