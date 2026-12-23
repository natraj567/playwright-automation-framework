// Generate a unique 5-digit employee ID using date, timestamp and randomness
export function generateEmployeeId(): string {

    const date = new Date();

    // Get date and time components
    const dateTime = date.getFullYear().toString() +
        (date.getMonth() + 1).toString().padStart(2, '0') +
        date.getDate().toString().padStart(2, '0') +
        date.getHours().toString().padStart(2, '0') +
        date.getMinutes().toString().padStart(2, '0') +
        date.getSeconds().toString().padStart(2, '0') +
        date.getMilliseconds().toString().padStart(3, '0');

    // Generate 5-digit ID
    const employeeId = String(
        Number(dateTime.slice(-5)) % 90000 + 10000
    );

    return employeeId;
}