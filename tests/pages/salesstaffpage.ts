import { type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';
import { FormPage } from './formpage';

export class SalesStaffPage extends ListPage {
    //============= locators ==============
    readonly searchInput: Locator;
    readonly countryDropdown: Locator;
    readonly statusDropdown: Locator;
    readonly fromDate: Locator;
    readonly toDate: Locator;
    readonly createButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/users/sales-staff', 'Sales Staff');

        this.searchInput = this.textInput('Search by name, email…');
        this.countryDropdown = this.labeledDropdown('Country');
        this.statusDropdown = this.labeledDropdown('Status');
        this.fromDate = this.labeledDate('From Date');
        this.toDate = this.labeledDate('To Date');
        this.createButton = page.locator("//button[normalize-space()='Create New Sales Staff']");
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Users', 'Sales Staff');
    }
}

export class CreateSalesStaffPage extends FormPage {
    //============= locators ==============
    readonly fullNameInput: Locator;
    readonly emailInput: Locator;
    readonly phoneInput: Locator;
    readonly passportInput: Locator;
    readonly passwordInput: Locator;
    readonly confirmPasswordInput: Locator;
    readonly generatePasswordButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/users/sales-staff/create', 'Create New Sales Staff', 'Create Sales Staff');

        this.fullNameInput = page.locator("//input[@id='full_name']");
        this.emailInput = page.locator("//input[@id='email']");
        this.phoneInput = page.locator("//input[@id='phone']");
        this.passportInput = page.locator("//input[@id='passport_number']");
        this.passwordInput = page.locator("//input[@id='password-input']");
        this.confirmPasswordInput = page.locator("//input[@id='confirm_password-input']");
        this.generatePasswordButton = page.locator("//button[normalize-space()='Generate Password']");
    }
}
