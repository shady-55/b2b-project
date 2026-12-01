import { expect, type Locator, type Page } from '@playwright/test';
import { CustomerListPage, CustomerShell, money } from './customerlistpage';

// Product Catalog: فلاتر (Search / Main Category / Category / Subcategory / Country) + جدول المنتجات
export class ProductCatalogPage extends CustomerListPage {
    //============= locators ==============
    readonly searchInput: Locator;
    readonly mainCategoryDropdown: Locator;
    readonly categoryDropdown: Locator;
    readonly subcategoryDropdown: Locator;
    readonly countryDropdown: Locator;
    readonly clearFiltersButton: Locator;
    readonly downloadPriceListButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/product-catalog', 'Product Catalog');

        this.searchInput = this.textInput('Search by Name or SKU');
        this.mainCategoryDropdown = this.nthDropdown(0);
        this.categoryDropdown = this.nthDropdown(1);
        this.subcategoryDropdown = this.nthDropdown(2);
        this.countryDropdown = this.nthDropdown(3);
        this.clearFiltersButton = page.getByRole('button', { name: 'Clear Filters' });
        this.downloadPriceListButton = page.getByRole('button', { name: 'Download Price List' });
    }

    //============= table readers =========
    // خلية "Product Name" فيها: (الحروف الأولى لو مفيش صورة) + الاسم + "Subcategory • TYPE"
    async getProducts(): Promise<{ sku: string; name: string; subcategory: string; type: string; price: string; stock: string }[]> {
        const skus = await this.getColumnValues('SKU');
        const names = await this.getColumnValues('Product Name');
        const types = await this.getColumnValues('Type');
        const prices = await this.getColumnValues('Price');
        const stocks = await this.getColumnValues('Stock');
        return names.map((cell, i) => {
            const lines = cell.split('\n').map((l) => l.trim()).filter(Boolean);
            const last = lines[lines.length - 1] ?? '';
            return {
                sku: skus[i],
                name: lines[lines.length - 2] ?? '',
                subcategory: last.split(' • ')[0].trim(),
                type: types[i],
                price: prices[i],
                stock: stocks[i],
            };
        });
    }

    async getProductNames(): Promise<string[]> {
        return (await this.getProducts()).map((p) => p.name);
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu();
    }

    async openProduct(index = 0) {
        await this.dataRows.nth(index).locator('td').nth(2).locator('a').click();
    }
}

// Product Catalog → صفحة المنتج
export class ProductDetailPage {
    //============= variables =============
    readonly page: Page;
    readonly shell: CustomerShell;

    //============= locators ==============
    readonly heading: Locator;
    readonly backLink: Locator;
    readonly addToCartButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        this.page = page;
        this.shell = new CustomerShell(page);
        this.heading = page.locator('main h1').first();
        this.backLink = page.getByRole('link', { name: 'Back to Product Catalog' });
        this.addToCartButton = page.getByRole('button', { name: 'Add to Cart' });
    }

    //============= readers ===============
    // "SKU PRO-000099 Product ID ... Type VOUCHER Selling Price $10 Platform Fees $0"
    async info(label: 'SKU' | 'Product ID' | 'Type' | 'Selling Price' | 'Platform Fees'): Promise<string> {
        const text = (await this.shell.mainText()).replace(/\s+/g, ' ');
        return text.match(new RegExp(`${label} (\\S+)`))?.[1] ?? '';
    }

    async price(): Promise<number> {
        return money(await this.info('Selling Price'));
    }

    //============= assertions ============
    async expectLoaded(name?: string) {
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
        if (name) await expect(this.heading).toHaveText(name);
    }
}
