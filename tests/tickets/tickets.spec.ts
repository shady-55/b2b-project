import { test, expect } from '@playwright/test';
import { TicketsPage } from '../pages/ticketspage';
import { dropdownFilterTest, noResultsSearchTest, paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const ticketsPage = new TicketsPage(page);
    await ticketsPage.goto();
    return ticketsPage;
};

test.describe('Tickets: Support Tickets', () => {
    test('open support tickets from side menu', async ({ page }) => {
        const ticketsPage = new TicketsPage(page);
        await ticketsPage.openFromMenu();
        await ticketsPage.expectColumns(['User', 'Subject', 'Ticket Number', 'Type', 'Status', 'Priority', 'Created At']);
    });

    test('search by subject', async ({ page }) => {
        const ticketsPage = await open(page);
        const subject = (await ticketsPage.getColumnValues('Subject'))[0];
        console.log('Searching by subject:', subject);

        await ticketsPage.fill(ticketsPage.subjectInput, subject);

        await ticketsPage.expectHasResults();
        await ticketsPage.expectColumnContains('Subject', subject);
    });

    test('search by email', async ({ page }) => {
        const ticketsPage = await open(page);
        const email = (await ticketsPage.getEmails('User'))[0];
        console.log('Searching by email:', email);

        await ticketsPage.fill(ticketsPage.emailInput, email);

        await ticketsPage.expectHasResults();
        await ticketsPage.expectColumnContains('User', email);
    });

    test('search by ticket number', async ({ page }) => {
        const ticketsPage = await open(page);
        const ticketNumber = (await ticketsPage.getColumnValues('Ticket Number'))[0];
        console.log('Searching by ticket #:', ticketNumber);

        await ticketsPage.fill(ticketsPage.ticketNumberInput, ticketNumber);

        await ticketsPage.expectHasResults();
        await ticketsPage.expectColumnEquals('Ticket Number', ticketNumber);
    });

    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Status');

    dropdownFilterTest(open, 'Category', (p) => p.categoryDropdown, 'Type');

    dropdownFilterTest(open, 'Priority', (p) => p.priorityDropdown, 'Priority');

    noResultsSearchTest(open, (p) => p.subjectInput);

    paginationTests(open);
});

test.describe('Tickets: New Ticket', () => {
    test('submit empty ticket is blocked', async ({ page }) => {
        const ticketsPage = await open(page);
        await ticketsPage.openNewTicket();

        // الزرار بيكون disabled لحد ما الحقول المطلوبة تتملي — ده نفسه المنع
        await expect(ticketsPage.submitTicketButton).toBeDisabled();
        await ticketsPage.submitTicketButton.click({ force: true });

        await expect(ticketsPage.ticketDialog).toBeVisible();
        expect(ticketsPage.sentRequests, 'no ticket should be created').toEqual([]);
    });

    test('cancel closes the new ticket dialog', async ({ page }) => {
        const ticketsPage = await open(page);
        await ticketsPage.openNewTicket();

        await ticketsPage.issueTitleInput.fill('Should Not Be Saved');
        await ticketsPage.cancelTicketButton.click();

        await expect(ticketsPage.ticketDialog).toBeHidden();
        expect(ticketsPage.sentRequests, 'no ticket should be created').toEqual([]);
    });
});
