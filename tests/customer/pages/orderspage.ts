import { expect, type Locator, type Page } from '@playwright/test';
import { CustomerListPage, CustomerShell } from './customerlistpage';

// Orders (قايمة أوردرات الكستمر)
export class OrdersPage extends CustomerListPage {
    //============= locators ==============
    readonly orderLinks: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/orders', 'Orders');
        this.orderLinks = this.dataRows.locator("td:first-child a");
    }

    //============= helpers ===============
    // كروت الإحصائيات تحت الجدول: Total Orders / Total Revenue / Wallet Payments / Completed Orders
    async stat(label: string): Promise<string> {
        return this.shell.valueAfter(label);
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu();
    }

    async openOrder(index = 0): Promise<string> {
        const orderNumber = (await this.orderLinks.nth(index).innerText()).trim();
        await this.orderLinks.nth(index).click();
        return orderNumber;
    }
}

// Orders → Order Details
export class OrderDetailPage {
    //============= variables =============
    readonly page: Page;
    readonly shell: CustomerShell;

    //============= locators ==============
    readonly heading: Locator;
    readonly orderNumberText: Locator;
    readonly backLink: Locator;
    readonly downloadInvoiceButton: Locator;
    readonly openTicketLink: Locator;
    readonly summary: Locator;
    // Download Invoice بيفتح preview للفاتورة (مش download مباشر)
    readonly invoicePrintButton: Locator;
    readonly invoiceBackButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        this.page = page;
        this.shell = new CustomerShell(page);
        this.heading = page.locator("//main//h1[normalize-space()='Order Details']");
        this.orderNumberText = page.locator("//main//p[starts-with(normalize-space(),'Order:')]");
        this.backLink = page.locator("main a[href='/orders']").first();
        this.downloadInvoiceButton = page.getByRole('button', { name: 'Download Invoice' });
        this.openTicketLink = page.getByRole('link', { name: 'Open Issue Ticket' });
        this.summary = page.locator("//main//h2[normalize-space()='Order Summary']/..");
        this.invoicePrintButton = page.getByRole('button', { name: 'Print / Save PDF' });
        this.invoiceBackButton = page.getByRole('button', { name: 'Back to Order' });
    }

    //============= assertions ============
    async expectLoaded(orderNumber: string) {
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
        await expect(this.orderNumberText).toHaveText(`Order: ${orderNumber}`);
        // مفيش مسافة بين الـ label والقيمة في الـ DOM ("Order Number:ORD-...")
        await expect(this.page.locator('main')).toContainText(new RegExp(`Order Number:\\s*${orderNumber}`));
    }
}
