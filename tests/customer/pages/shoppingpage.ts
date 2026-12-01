import { expect, type Locator, type Page } from '@playwright/test';
import { CustomerShell } from './customerlistpage';

// Shopping: بحث + شيبس الـ main categories + كروت (Category / Subcategory / Product)
export class ShoppingPage {
    //============= variables =============
    readonly page: Page;
    readonly shell: CustomerShell;
    readonly url = '/shopping';

    //============= locators ==============
    readonly heading: Locator;
    readonly searchInput: Locator;
    readonly addFilterButton: Locator;
    readonly resetButton: Locator;
    readonly allChip: Locator;
    readonly cards: Locator;
    readonly cardTitles: Locator;
    readonly noItems: Locator;

    // Add Filter dialog
    readonly filterDialog: Locator;
    readonly filterCheckboxes: Locator;
    readonly applyFiltersButton: Locator;
    readonly clearFilterButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        this.page = page;
        this.shell = new CustomerShell(page);

        this.heading = page.locator("//main//h1[normalize-space()='Shop For Gifts:']");
        this.searchInput = page.locator("main input[placeholder='Search products']");
        this.addFilterButton = page.getByRole('button', { name: 'Add Filter' });
        this.resetButton = page.getByRole('button', { name: 'Reset', exact: true });
        this.allChip = this.chip('All');
        this.cards = page.locator("main a[href^='/shopping/']");
        this.cardTitles = this.cards.locator('h3');
        this.noItems = page.getByText('No Items found');

        this.filterDialog = page.getByRole('dialog');
        this.filterCheckboxes = this.filterDialog.getByRole('checkbox');
        this.applyFiltersButton = this.filterDialog.getByRole('button', { name: 'Apply Filters' });
        this.clearFilterButton = this.filterDialog.getByRole('button', { name: 'Clear' });
    }

    //============= helpers ===============
    chip(name: string): Locator {
        return this.page.locator('main').getByRole('button', { name, exact: true });
    }

    // بيستنى الكروت أو "No Items found"
    async waitForCards() {
        await this.page.waitForTimeout(700); // debounce البحث
        await expect(this.cards.first().or(this.noItems)).toBeVisible({ timeout: 30_000 });
    }

    async getCardTitles(): Promise<string[]> {
        return (await this.cardTitles.allInnerTexts()).map((t) => t.trim());
    }

    //============= navigation ============
    async goto() {
        await this.page.goto(this.url);
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
        await this.waitForCards();
    }

    async openFromMenu() {
        await this.shell.openFromMenu(this.url);
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
        await this.waitForCards();
    }

    //============= actions ===============
    async search(text: string) {
        await this.searchInput.fill(text);
        await this.waitForCards();
    }

    async openFilter() {
        await this.addFilterButton.click();
        await expect(this.applyFiltersButton).toBeVisible();
    }
}

// Shopping → Category (كروت الـ subcategories)
export class ShoppingCategoryPage {
    readonly page: Page;
    readonly heading: Locator;
    readonly backLink: Locator;
    readonly subcategoryCards: Locator;

    constructor(page: Page) {
        this.page = page;
        this.heading = page.locator('main h1').first();
        this.backLink = page.locator("main a[href='/shopping']").first();
        this.subcategoryCards = page.locator("main a[href^='/shopping/bulk-order/']");
    }
}

// Shopping → Subcategory (Bulk Order)
export class BulkOrderPage {
    readonly page: Page;
    readonly heading: Locator;
    readonly addAllToCartButton: Locator;
    readonly checkoutNowButton: Locator;
    readonly noItemsSelected: Locator;

    constructor(page: Page) {
        this.page = page;
        this.heading = page.locator('main h1').first();
        this.addAllToCartButton = page.getByRole('button', { name: 'Add All to Cart' });
        this.checkoutNowButton = page.getByRole('button', { name: 'Checkout Now' });
        this.noItemsSelected = page.getByText('No items selected');
    }
}
