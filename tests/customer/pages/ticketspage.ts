import { expect, type Locator, type Page } from '@playwright/test';
import { CustomerListPage, CustomerShell } from './customerlistpage';

// Issue Tickets: كروت (Open / In Progress / Closed) + جدول + New Ticket dialog
export class TicketsPage extends CustomerListPage {
    //============= locators ==============
    readonly newTicketButton: Locator;
    readonly ticketDialog: Locator;
    readonly categoryDropdown: Locator;
    readonly priorityDropdown: Locator;
    readonly titleInput: Locator;
    readonly descriptionInput: Locator;
    readonly descriptionHint: Locator;
    readonly submitTicketButton: Locator;
    readonly cancelTicketButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/tickets', 'Issue Tickets');

        this.newTicketButton = page.getByRole('button', { name: 'New Ticket' });
        this.ticketDialog = page.getByRole('dialog', { name: 'Create New Ticket' });
        this.categoryDropdown = this.ticketDialog.getByRole('combobox').nth(0);
        this.priorityDropdown = this.ticketDialog.getByRole('combobox').nth(1);
        this.titleInput = this.ticketDialog.getByPlaceholder('Enter a brief title for your issue');
        this.descriptionInput = this.ticketDialog.getByPlaceholder('Describe your issue in detail');
        this.descriptionHint = this.ticketDialog.getByText('Description must be at least 10 characters.');
        this.submitTicketButton = this.ticketDialog.getByRole('button', { name: 'Submit Ticket' });
        this.cancelTicketButton = this.ticketDialog.getByRole('button', { name: 'Cancel' });
    }

    //============= helpers ===============
    // كروت فوق الجدول: Open / In Progress / Closed
    async stat(label: string): Promise<number> {
        return Number(await this.shell.valueAfter(label));
    }

    viewLink(index = 0): Locator {
        return this.dataRows.nth(index).getByRole('link', { name: 'View' });
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu();
    }

    async openNewTicket() {
        await this.newTicketButton.click();
        await expect(this.ticketDialog).toBeVisible();
    }

    async selectInDialog(dropdown: Locator, option?: string): Promise<string> {
        await dropdown.click();
        const item = option ? this.option.filter({ hasText: option }).first() : this.option.first();
        const text = (await item.innerText()).trim();
        await item.click();
        await expect(this.option.first()).toBeHidden();
        return text;
    }

    async fillTicket(data: { title: string; description: string }) {
        const category = await this.selectInDialog(this.categoryDropdown);
        const priority = await this.selectInDialog(this.priorityDropdown);
        await this.titleInput.fill(data.title);
        await this.descriptionInput.fill(data.description);
        return { category, priority };
    }
}

// Issue Tickets → View (المحادثة + تفاصيل التيكت)
export class TicketDetailPage {
    //============= variables =============
    readonly page: Page;
    readonly shell: CustomerShell;

    //============= locators ==============
    readonly heading: Locator;
    readonly backLink: Locator;
    readonly closedNotice: Locator;
    readonly closeTicketButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        this.page = page;
        this.shell = new CustomerShell(page);
        this.heading = page.locator('main h1').first();
        this.backLink = page.locator("main a[href='/tickets']").first();
        this.closedNotice = page.getByText('This ticket is closed. Further replies are disabled.');
        this.closeTicketButton = page.getByRole('button', { name: 'Close Ticket' });
    }

    //============= assertions ============
    async expectLoaded(ticketId: string) {
        await expect(this.heading).toHaveText(ticketId, { timeout: 30_000 });
    }
}
