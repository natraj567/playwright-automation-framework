
export function buildPayload(
    payload: string,
    testData: Record<string, any>
): any {

    // Convert JSON string into an object
    const parsedPayload = JSON.parse(payload);

    // Recursively replace placeholders in objects and arrays
    function replaceValues(value: any): any {

        // Replace placeholder values
        if (typeof value === 'string' && value.startsWith('#')) {

            const columnName = value.substring(1);

            if (!(columnName in testData)) {
                throw new Error(
                    `Test data column not found: ${columnName}`
                );
            }

            return testData[columnName];
        }

        // Handle arrays
        if (Array.isArray(value)) {
            return value.map(item => replaceValues(item));
        }

        // Handle nested JSON objects
        if (value !== null && typeof value === 'object') {

            const updatedObject: Record<string, any> = {};

            for (const key of Object.keys(value)) {
                updatedObject[key] = replaceValues(value[key]);
            }

            return updatedObject;
        }

        // Preserve null, boolean, number and empty string values
        return value;
    }

    return replaceValues(parsedPayload);
}
