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

    async searchEmployee(empNumber: string): Promise<void> {
        await this.userLocators.pimMenu.click();

        await expect(this.userLocators.employeeId).toBeVisible({
            timeout: 60000
        });
        
        await this.userLocators.employeeId.fill(empNumber);
        await this.userLocators.searchButton.click();
    }

    // Search for the newly created employee, open Personal Details,
    // verify the API-generated employee number against the URL,
    // update the Employee ID, and validate that the changes are saved successfully.
    
    async searchEmployeeByName(
        firstName: string,
        middleName: string,
        lastName: string,
        apiEmpNumber: string
    ): Promise<void> {

        // Prepare the complete employee name for searching
        const employeeName = `${firstName} ${middleName} ${lastName}`;

        // Step 1: Navigate to the PIM module
        await this.userLocators.pimMenu.click();

        // Wait until the Employee List search field is visible
        await expect(this.userLocators.employeeFirstName).toBeVisible({
            timeout: 60000
        });

        // Step 2: Enter the employee name in the search field
        await this.userLocators.employeeFirstName.fill(employeeName);

        // Step 3: Wait for the matching employee autocomplete suggestion
        const employeeSuggestion =
            this.userLocators.getAutoSuggestionDropDown(employeeName);

        await expect(employeeSuggestion).toBeVisible({
            timeout: 30000
        });

        // Select the matching employee from autocomplete suggestions
        await employeeSuggestion.click();

        // Step 4: Click the Search button
        await this.userLocators.searchButton.click();

        // Step 5: Wait for the employee search result to appear
        await expect(this.userLocators.employeeEditButton.first()).toBeVisible({
            timeout: 30000
        });

        // Step 6: Open the employee Personal Details page
        await this.userLocators.employeeEditButton.first().click();

        // Step 7: Wait until the Personal Details URL is loaded
        await expect(this.page).toHaveURL(/viewPersonalDetails/, {
            timeout: 30000
        });

        // Step 8: Wait for the browser page load event
        await this.page.waitForLoadState('load', {
            timeout: 30000
        });

        // Step 9: Wait until network activity becomes idle
        try {
            await this.page.waitForLoadState('networkidle', {
                timeout: 30000
            });
        } catch {
            console.log('Network activity is continuing.');
        }

        // Step 10: Wait until the Employee ID field is editable
        await expect(this.userLocators.employeeId).toBeEditable({
            timeout: 30000
        });

        console.log('Personal Details page is completely loaded.');

        // Step 11: Extract the employee number from the current URL
        const urlEmpNumber = await this.getEmployeeNumberFromURL();

        // Step 12: Compare the API-generated employee number with the URL employee number
        if (apiEmpNumber !== urlEmpNumber) {
            throw new Error(
                `Employee number mismatch: API=${apiEmpNumber}, URL=${urlEmpNumber}`
            );
        }

        console.log('Employee number matched.');

        // Step 13: Enter the API-generated employee number into the Employee ID field
        await this.userLocators.employeeId.fill(apiEmpNumber);

        // Step 14: Verify that the Employee ID field contains the expected value
        await expect(this.userLocators.employeeId).toHaveValue(
            apiEmpNumber,
            { timeout: 30000 }
        );

        const enteredValue =
            await this.userLocators.employeeId.inputValue();

        console.log('Expected Employee ID:', apiEmpNumber);
        console.log('Entered Employee ID:', enteredValue);

        // Stop execution if the entered Employee ID does not match the expected value
        if (enteredValue !== apiEmpNumber) {
            throw new Error(
                `Employee ID entry failed. Expected: ${apiEmpNumber}, Actual: ${enteredValue}`
            );
        }

        console.log('Employee ID verified. Proceeding to Save.');

        // Step 15: Wait until the Save button is enabled
        await expect(this.userLocators.saveButtons).toBeEnabled({
            timeout: 30000
        });

        // Save the updated Employee ID
        await this.userLocators.saveButtons.click();

        // Step 16: Verify the successful update notification
        await expect(
            this.page.getByText('Successfully Updated', {
                exact: false
            })
        ).toBeVisible({
            timeout: 30000
        });

        console.log('Employee ID update notification received.');

        // Step 17: Reload the Personal Details page to verify the saved data
        await this.page.reload({
            waitUntil: 'domcontentloaded',
            timeout: 30000
        });

        // Step 18: Wait until the Employee ID field is visible after reload
        await expect(this.userLocators.employeeId).toBeVisible({
            timeout: 30000
        });

        // Step 19: Verify that the updated Employee ID is persisted after reload
        await expect(this.userLocators.employeeId).toHaveValue(
            apiEmpNumber,
            { timeout: 30000 }
        );

        console.log(
            `Employee ID successfully saved and verified: ${apiEmpNumber}`
        );
    }

    // Extract the employee number from the current OrangeHRM page URL
    async getEmployeeNumberFromURL(): Promise<string> {

        // Get the current browser URL
        const currentURL = this.page.url();

        console.log('Current URL:', currentURL);

        // Extract the employee number from the URL using a regular expression
        // Example URL: /pim/viewPersonalDetails/empNumber/311
        const match = currentURL.match(/\/empNumber\/(\d+)(?:\/|$|\?)/);

        // Check whether the employee number was successfully extracted
        if (!match) {
            throw new Error(
                `Unable to extract employee number from URL: ${currentURL}`
            );
        }

        // Store the extracted employee number
        const urlEmpNumber = match[1];

        console.log('Extracted Employee Number:', urlEmpNumber);

        // Return the extracted employee number
        return urlEmpNumber;
    }
}