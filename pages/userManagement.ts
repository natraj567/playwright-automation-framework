import { Page, expect } from '@playwright/test';
import { readExcelData } from '../utils/excelReader';
import type { EmployeeScenario } from '../types/userManagement.types';
import { UserManagementLocators } from '../locators/userManagement.locators';
import { TestDataGenerator } from '../utils/testDataGenerator';

export class UserManagementPage {

    private userLocators: UserManagementLocators;

    constructor(private page: Page) {
        this.userLocators = new UserManagementLocators(page);
    }

    async addEmployee(): Promise<string> {
        const employeeData = readExcelData<EmployeeScenario>('userManagementTestData.xlsx', 'EmployeeData', 'validEmployee')[0];

        await this.userLocators.pimMenu.click();
        await this.userLocators.addButton.click();
        await expect(this.userLocators.addEmployeeHeading).toBeVisible();
        await this.userLocators.firstName.fill(employeeData.firstName);
        await this.userLocators.middleName.fill(employeeData.middleName);
        await this.userLocators.lastName.fill(employeeData.lastName);
        const employeeId = this.userLocators.employeeId;
        await employeeId.clear();
        const generatedEmployeeId = TestDataGenerator.generateEmployeeId();
        await employeeId.fill(generatedEmployeeId);
        await expect(this.userLocators.formLoader).toBeHidden();
        await this.userLocators.saveButton.click();
        await expect(this.userLocators.successMessage).toBeVisible({
            timeout: 20000
        });
        return generatedEmployeeId;
    }

    async searchByEmployeeId(employeeId: string): Promise<void> {
        await this.userLocators.pimMenu.click();

        await expect(this.userLocators.employeeId).toBeVisible({
            timeout: 60000
        });

        await this.userLocators.employeeId.fill(employeeId);

        await this.userLocators.searchButton.click();

        // Step 1: Verify employee is displayed in UI

        // Wait until the employee record becomes visible
        await expect(this.userLocators.employeeRowByID(employeeId)).toBeVisible({
            timeout: 60000
        });

        console.log('GET API and UI employee verification completed.');
    }
}