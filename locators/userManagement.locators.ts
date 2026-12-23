import { Page } from '@playwright/test';

export class UserManagementLocators {

    constructor(private page: Page) { }

    get pimMenu() {
        return this.page.getByText('PIM');
    }

    get addButton() {
        return this.page.getByRole('button', { name: 'Add' });
    }

    get firstName() {
        return this.page.getByPlaceholder('First Name');
    }

    get middleName() {
        return this.page.getByPlaceholder('Middle Name');
    }

    get lastName() {
        return this.page.getByPlaceholder('Last Name');
    }

    get employeeId() {
        return this.page
            .locator('div.oxd-input-group')
            .filter({ hasText: 'Employee Id' })
            .locator('input');
    }

    get saveButton() {
        return this.page.getByRole('button', { name: 'Save' });
    }

    get addEmployeeHeading() {
        return this.page.getByRole('heading', {
            name: 'Add Employee'
        });

    }

    get successMessage() {
        return this.page.getByText(/Successfully (Saved|Updated)/);
    }

    get formLoader() {
        return this.page.locator('.oxd-form-loader');
    }

    get searchButton() {
        return this.page.getByRole('button', { name: 'Search' });
    }

    get employeeFirstName() {
        return this.page
            .locator('div.oxd-input-group')
            .filter({ hasText: 'Employee Name' })
            .locator('input');
    }

    get employeeRows() {
        return this.page.locator('.oxd-table-row');
    }

    get employeeEditButton() {
        return this.page.locator(
            'button.oxd-icon-button.oxd-table-cell-action-space'
        ).first();
    }

    getAutoSuggestionDropDown(employeeName: string) {
        return this.page
            .locator('.oxd-autocomplete-option')
            .filter({ hasText: employeeName });
    }

    get saveButtons() {
        return this.page
            .locator('form.oxd-form')
            .locator('.oxd-form-actions')
            .getByRole('button', { name: 'Save', exact: true })
            .first();
    }

    employeeRowByID(employeeId: string) {
        return this.page
            .getByRole('row')
            .filter({ hasText: employeeId })
            .first();
    }
}
