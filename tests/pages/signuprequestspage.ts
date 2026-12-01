import { type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';

export class SignUpRequestsPage extends ListPage {
    //============= locators ==============
    readonly searchInput: Locator;
    readonly emailInput: Locator;
    readonly companyInput: Locator;
    readonly countryDropdown: Locator;
    readonly statusDropdown: Locator;
    readonly fromDate: Locator;
    readonly toDate: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/users/signup-requests', 'Sign Up Requests');

        this.searchInput = this.textInput('Search by name, email…');
        this.emailInput = this.textInput('Filter by email…');
        this.companyInput = this.textInput('Filter by company…');
        this.countryDropdown = this.labeledDropdown('Country');
        this.statusDropdown = this.labeledDropdown('Status');
        this.fromDate = this.labeledDate('From Date');
        this.toDate = this.labeledDate('To Date');
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Users', 'Sign Up Requests');
    }
}
