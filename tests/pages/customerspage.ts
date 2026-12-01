import { type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';
import { FormPage } from './formpage';

export class CustomersPage extends ListPage {
    //============= locators ==============
    readonly searchInput: Locator;
    readonly phoneInput: Locator;
    readonly companyInput: Locator;
    readonly countryDropdown: Locator;
    readonly statusDropdown: Locator;
    readonly sourceDropdown: Locator;
    readonly fromDate: Locator;
    readonly toDate: Locator;
    readonly createButton: Locator;
    readonly sendInvitationButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/users/customers', 'Customers List');

        this.searchInput = this.textInput('Search by name, email…');
        this.phoneInput = this.textInput('Filter by phone…');
        this.companyInput = this.textInput('Filter by company…');
        this.countryDropdown = this.labeledDropdown('Country');
        this.statusDropdown = this.labeledDropdown('Status');
        this.sourceDropdown = this.labeledDropdown('Source');
        this.fromDate = this.labeledDate('From Date');
        this.toDate = this.labeledDate('To Date');
        this.createButton = page.locator("//button[normalize-space()='Create New Customer']");
        this.sendInvitationButton = page.locator("//button[normalize-space()='Send Invitation']");
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Users', 'Customers');
    }
}

export class CreateCustomerPage extends FormPage {
    //============= locators ==============
    readonly fullNameInput: Locator;
    readonly emailInput: Locator;
    readonly phoneInput: Locator;
    readonly companyNameInput: Locator;
    readonly companyAddressInput: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/users/customers/create', 'Create New Customer', 'Create Customer');

        this.fullNameInput = page.locator("//input[@id='full_name']");
        this.emailInput = page.locator("//input[@id='email']");
        this.phoneInput = page.locator("//input[@id='phone']");
        this.companyNameInput = page.locator("//input[@id='company_name']");
        this.companyAddressInput = page.locator("//textarea[@id='company_address']");
    }
}
