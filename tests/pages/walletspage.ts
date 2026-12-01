import { type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';

// Wallets → Customers Wallets
export class CustomersWalletsPage extends ListPage {
    //============= locators ==============
    readonly nameInput: Locator;
    readonly emailInput: Locator;
    readonly currencyDropdown: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/wallets/customers', 'Wallets');

        this.nameInput = this.textInput('Search by name...');
        this.emailInput = this.textInput('Search by email...');
        this.currencyDropdown = this.labeledDropdown('Currency');
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Wallets', 'Customers Wallets');
    }
}

// Wallets → Sales Staff Wallets
export class SalesStaffWalletsPage extends ListPage {
    //============= locators ==============
    readonly nameInput: Locator;
    readonly emailInput: Locator;
    readonly currencyDropdown: Locator;
    readonly salesWithdrawalsButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/wallets/sales-staff', 'Sales Staff Wallets');

        this.nameInput = this.textInput('Search by name...');
        this.emailInput = this.textInput('Search by email...');
        this.currencyDropdown = this.labeledDropdown('Currency');
        this.salesWithdrawalsButton = page.locator("//button[normalize-space()='Sales Withdrawals']");
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Wallets', 'Sales Staff Wallets');
    }
}

// Wallets → Sales Withdrawals
export class SalesWithdrawalsPage extends ListPage {
    //============= locators ==============
    readonly searchInput: Locator;
    readonly statusDropdown: Locator;
    readonly viewSalesWalletsButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/wallets/sales-withdrawals', 'Sales Staff Withdrawals');

        this.searchInput = this.textInput('Search by staff name, email, or account...');
        this.statusDropdown = this.labeledDropdown('Status');
        this.viewSalesWalletsButton = page.locator("//button[normalize-space()='View Sales Wallets']");
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Wallets', 'Sales Withdrawals');
    }
}
