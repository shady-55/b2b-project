import { expect, type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';

// Orders → All Orders
export class OrdersPage extends ListPage {
    //============= locators ==============
    readonly searchInput: Locator;
    readonly statusDropdown: Locator;
    readonly salesStaffDropdown: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/orders/all', 'Orders');

        this.searchInput = this.textInput('Search by email...');
        this.statusDropdown = this.labeledDropdown('Status');
        this.salesStaffDropdown = this.labeledDropdown('Sales Staff');
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Orders', 'All Orders');
    }
}

// Orders → Orders Request (لسه Coming Soon)
export class OrdersRequestPage {
    //============= variables =============
    readonly page: Page;
    readonly url = '/orders/requests';

    //============= locators ==============
    readonly comingSoon: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        this.page = page;
        this.comingSoon = page.getByText('Coming Soon', { exact: false });
    }

    //============= actions ===============
    async openFromMenu() {
        await this.page.goto('/');
        await this.page.locator("//aside//span[normalize-space()='Orders']").first().click();
        await this.page.locator(`//aside//a[@href='${this.url}']`).click();
        await expect(this.page).toHaveURL(/\/orders\/requests/);
    }

    //============= assertions ============
    async expectComingSoon() {
        await expect(this.comingSoon).toBeVisible({ timeout: 30_000 });
    }
}
