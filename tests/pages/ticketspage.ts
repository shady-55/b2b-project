import { expect, type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';

// Tickets → Support Tickets
export class TicketsPage extends ListPage {
    //============= variables =============
    // الطلبات اللي اتبعتت للسيرفر (POST / PUT / PATCH / DELETE)
    readonly sentRequests: string[] = [];

    //============= locators ==============
    readonly subjectInput: Locator;
    readonly emailInput: Locator;
    readonly ticketNumberInput: Locator;
    readonly statusDropdown: Locator;
    readonly categoryDropdown: Locator;
    readonly priorityDropdown: Locator;
    readonly newTicketButton: Locator;

    // فورم "Create New Ticket" (بيفتح في dialog)
    readonly ticketDialog: Locator;
    readonly customerSearchInput: Locator;
    readonly issueTitleInput: Locator;
    readonly issueDescriptionInput: Locator;
    readonly submitTicketButton: Locator;
    readonly cancelTicketButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/tickets/all', 'Tickets');

        this.subjectInput = this.textInput('Search by subject…');
        this.emailInput = this.textInput('Search by email…');
        this.ticketNumberInput = this.textInput('Search by ticket #…');
        // الدروب داون مالهاش labels: Status / Category / Priority بالترتيب
        this.statusDropdown = this.nthDropdown(0);
        this.categoryDropdown = this.nthDropdown(1);
        this.priorityDropdown = this.nthDropdown(2);
        this.newTicketButton = page.locator("//button[normalize-space()='New Ticket']");

        this.ticketDialog = page.getByRole('dialog');
        this.customerSearchInput = this.ticketDialog.locator("//input[contains(@placeholder,'Search by name or email')]");
        this.issueTitleInput = this.ticketDialog.locator("//input[@placeholder='Enter a brief title for your issue']");
        this.issueDescriptionInput = this.ticketDialog.locator("//textarea[@placeholder='Describe the issue in detail']");
        this.submitTicketButton = this.ticketDialog.locator("//button[normalize-space()='Submit Ticket']");
        this.cancelTicketButton = this.ticketDialog.locator("//button[normalize-space()='Cancel']");

        page.on('request', (r) => {
            if (['xhr', 'fetch'].includes(r.resourceType()) && r.method() !== 'GET' && !r.url().includes('cdn-cgi')) {
                this.sentRequests.push(`${r.method()} ${r.url()}`);
            }
        });
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Tickets', 'Support Tickets');
    }

    async openNewTicket() {
        await this.newTicketButton.click();
        await expect(this.ticketDialog).toBeVisible();
    }
}

// Tickets → Contacts Request
export type ContactStatus = 'All Messages' | 'New' | 'Read' | 'Replied' | 'Closed';

export class ContactsRequestPage extends ListPage {
    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/tickets/contacts-request', 'Contacts Request');
    }

    //============= helpers ===============
    statusButton(status: ContactStatus): Locator {
        return this.page.locator(`//main//button[normalize-space()='${status}']`).first();
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Tickets', 'Contacts Request');
    }

    async filterByStatus(status: ContactStatus) {
        await this.statusButton(status).click();
        await this.waitForTable();
    }
}
