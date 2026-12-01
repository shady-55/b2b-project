import { expect, type Locator, type Page } from '@playwright/test';
import { CustomerShell, money } from './customerlistpage';

// Cart: كروت المنتجات (حذف / - / الكمية / +) + Order Summary
export class CartPage {
    //============= variables =============
    readonly page: Page;
    readonly shell: CustomerShell;
    readonly url = '/cart';

    //============= locators ==============
    readonly heading: Locator;
    readonly itemsCountText: Locator;
    readonly items: Locator;
    readonly itemNames: Locator;
    readonly clearCartButton: Locator;
    readonly checkoutButton: Locator;
    readonly continueShoppingButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        this.page = page;
        this.shell = new CustomerShell(page);

        this.heading = page.locator("//main//h1[normalize-space()='Shopping Cart']");
        this.itemsCountText = page.locator('main p').filter({ hasText: /in your cart/ });
        this.items = page.locator("main [data-slot='card']").filter({ has: page.locator('h3') });
        this.itemNames = this.items.locator('h3');
        this.clearCartButton = page.getByRole('button', { name: 'Clear Cart' });
        this.checkoutButton = page.getByRole('button', { name: /Proceed to Checkout/ });
        this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
    }

    //============= helpers ===============
    item(name: string): Locator {
        return this.items.filter({ has: this.page.locator('h3', { hasText: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }) });
    }

    // أزرار الكارت بالترتيب: حذف / - / + (التلاتة شكلهم واحد ومن غير نص)
    removeButton(name: string): Locator {
        return this.item(name).locator('button').nth(0);
    }

    minusButton(name: string): Locator {
        return this.item(name).locator('button').nth(1);
    }

    plusButton(name: string): Locator {
        return this.item(name).locator('button').nth(2);
    }

    async quantity(name: string): Promise<number> {
        const text = await this.item(name).innerText();
        // الكمية هي الرقم اللي في سطر لوحده بعد السعر
        const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
        return Number(lines.find((l) => /^\d+$/.test(l)));
    }

    async itemTotal(name: string): Promise<number> {
        return money(await this.shell.valueAfter('Item total:', this.item(name)));
    }

    async getItemNames(): Promise<string[]> {
        return (await this.itemNames.allInnerTexts()).map((n) => n.trim());
    }

    // Order Summary
    async summary() {
        const text = await this.shell.mainText();
        const value = (label: string) => money(text.match(new RegExp(`${label}[^\\n]*\\n\\s*([^\\n]+)`))?.[1] ?? '');
        return {
            itemsCount: Number(text.match(/Subtotal \((\d+) items?\)/)?.[1]),
            subtotal: value('Subtotal'),
            platformFee: value('Platform Fee'),
            youSave: value('You Save'),
            total: value('Total Payable'),
        };
    }

    //============= navigation ============
    async goto() {
        await this.page.goto(this.url);
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
        await expect(this.itemsCountText.or(this.page.getByText(/cart is empty/i)).first()).toBeVisible({ timeout: 30_000 });
    }

    async openFromMenu() {
        await this.shell.openFromMenu(this.url);
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
    }

    //============= actions ===============
    async removeItem(name: string) {
        await this.removeButton(name).click();
        await expect(this.item(name)).toHaveCount(0, { timeout: 15_000 });
    }
}
