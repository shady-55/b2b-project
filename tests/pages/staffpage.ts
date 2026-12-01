import { type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';
import { FormPage } from './formpage';

export class StaffPage extends ListPage {
    //============= locators ==============
    readonly nameInput: Locator;
    readonly emailInput: Locator;
    readonly countryDropdown: Locator;
    readonly statusDropdown: Locator;
    readonly fromDate: Locator;
    readonly toDate: Locator;
    readonly createButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/users/staff', 'Staff');

        this.nameInput = this.textInput('Filter by name…');
        this.emailInput = this.textInput('Filter by email…');
        this.countryDropdown = this.labeledDropdown('Country');
        this.statusDropdown = this.labeledDropdown('Status');
        this.fromDate = this.labeledDate('From Date');
        this.toDate = this.labeledDate('To Date');
        this.createButton = page.locator("//button[normalize-space()='Create New Staff']");
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Users', 'Staff');
    }
}

export class CreateStaffPage extends FormPage {
    //============= locators ==============
    readonly nameInput: Locator;
    readonly emailInput: Locator;
    readonly phoneInput: Locator;
    readonly passwordInput: Locator;
    readonly confirmPasswordInput: Locator;
    readonly generatePasswordButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/users/staff/create', 'Create New Staff Member', 'Create Staff Member');

        this.nameInput = page.locator("//input[@id='name']");
        this.emailInput = page.locator("//input[@id='email']");
        this.phoneInput = page.locator("//input[@id='phone']");
        this.passwordInput = page.locator("//input[@id='password-input']");
        this.confirmPasswordInput = page.locator("//input[@id='confirmPassword-input']");
        this.generatePasswordButton = page.locator("//button[normalize-space()='Generate Password']");
    }
}
