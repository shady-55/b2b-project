import { test, expect } from '@playwright/test';
import { TicketsPage, TicketDetailPage } from '../pages/ticketspage';
import { normalize } from '../../pages/listpage';
import { customerCredentials } from '../testdata/customerenv';

const open = async (page) => {
    const ticketsPage = new TicketsPage(page);
    await ticketsPage.goto();
    return ticketsPage;
};

test.describe('Customer: Issue Tickets', () => {
    test('open tickets from side menu', async ({ page }) => {
        const ticketsPage = new TicketsPage(page);
        await ticketsPage.openFromMenu();
        await ticketsPage.expectColumns(['Ticket ID', 'Subject', 'Date', 'Priority', 'Category', 'Status', 'Actions']);
    });

    test('status cards add up to number of tickets', async ({ page }) => {
        const ticketsPage = await open(page);
        const sum = (await ticketsPage.stat('Open')) + (await ticketsPage.stat('In Progress')) + (await ticketsPage.stat('Closed'));
        const total = (await ticketsPage.getTotalCount()) || (await ticketsPage.dataRows.count());
        expect(sum).toBe(total);
    });

    test('each status card matches the rows with that status', async ({ page }) => {
        const ticketsPage = await open(page);
        test.skip((await ticketsPage.getTotalCount()) > 10, 'more than one page of tickets');
        const statuses = (await ticketsPage.getColumnValues('Status')).map(normalize);

        for (const label of ['Open', 'In Progress', 'Closed']) {
            expect(statuses.filter((s) => s === normalize(label)).length, `${label} count`).toBe(await ticketsPage.stat(label));
        }
    });

    test('view ticket opens the ticket conversation', async ({ page }) => {
        const ticketsPage = await open(page);
        await ticketsPage.expectHasResults();
        const ticketId = (await ticketsPage.getColumnValues('Ticket ID'))[0];
        const subject = (await ticketsPage.getColumnValues('Subject'))[0];

        await ticketsPage.viewLink(0).click();

        const detailPage = new TicketDetailPage(page);
        await detailPage.expectLoaded(ticketId);
        await expect(page.locator('main')).toContainText(subject);
        await expect(page.locator('main')).toContainText(customerCredentials.email);
    });

    test('closed ticket cannot be replied or closed again', async ({ page }) => {
        const ticketsPage = await open(page);
        const statuses = await ticketsPage.getColumnValues('Status');
        const index = statuses.findIndex((s) => normalize(s) === 'closed');
        test.skip(index === -1, 'no closed ticket');
        const ticketId = (await ticketsPage.getColumnValues('Ticket ID'))[index];

        await ticketsPage.viewLink(index).click();

        const detailPage = new TicketDetailPage(page);
        await detailPage.expectLoaded(ticketId);
        await expect(detailPage.closedNotice).toBeVisible();
        await expect(detailPage.closeTicketButton).toBeDisabled();
        await expect(page.locator('main textarea')).toHaveCount(0);
    });

    test('back button returns to tickets list', async ({ page }) => {
        const ticketsPage = await open(page);
        await ticketsPage.expectHasResults();
        const ticketId = (await ticketsPage.getColumnValues('Ticket ID'))[0];
        await ticketsPage.viewLink(0).click();
        const detailPage = new TicketDetailPage(page);
        await detailPage.expectLoaded(ticketId);

        await detailPage.backLink.click();

        await expect(ticketsPage.heading).toBeVisible();
    });
});

test.describe('Customer: Issue Tickets — New Ticket', () => {
    test('submit is disabled while the form is empty', async ({ page }) => {
        const ticketsPage = await open(page);
        await ticketsPage.openNewTicket();

        await expect(ticketsPage.submitTicketButton).toBeDisabled();
        await ticketsPage.submitTicketButton.click({ force: true });

        await expect(ticketsPage.ticketDialog).toBeVisible();
        await ticketsPage.shell.expectNoRequestSent();
    });

    test('description shorter than 10 characters keeps submit disabled', async ({ page }) => {
        const ticketsPage = await open(page);
        await ticketsPage.openNewTicket();

        await ticketsPage.fillTicket({ title: 'Short description', description: '123456789' });

        await expect(ticketsPage.descriptionHint).toBeVisible();
        await expect(ticketsPage.submitTicketButton).toBeDisabled();
    });

    test('missing title keeps submit disabled', async ({ page }) => {
        const ticketsPage = await open(page);
        await ticketsPage.openNewTicket();

        await ticketsPage.fillTicket({ title: '', description: 'A valid description text' });

        await expect(ticketsPage.submitTicketButton).toBeDisabled();
    });

    // Bug: عنوان مسافات بس بيخلي زرار Submit Ticket شغال
    test('whitespace only title keeps submit disabled', async ({ page }) => {
        const ticketsPage = await open(page);
        await ticketsPage.openNewTicket();

        await ticketsPage.fillTicket({ title: '     ', description: 'A valid description text' });

        await expect(ticketsPage.submitTicketButton).toBeDisabled();
    });

    test('cancel closes the dialog without creating a ticket', async ({ page }) => {
        const ticketsPage = await open(page);
        await ticketsPage.openNewTicket();
        await ticketsPage.fillTicket({ title: 'Should Not Be Saved', description: 'Should not be saved at all' });

        await ticketsPage.cancelTicketButton.click();

        await expect(ticketsPage.ticketDialog).toBeHidden();
        await ticketsPage.shell.expectNoRequestSent();
    });

    test('create a new ticket', async ({ page }) => {
        const ticketsPage = await open(page);
        const openBefore = await ticketsPage.stat('Open');
        const title = `Auto Ticket ${Date.now()}`;
        await ticketsPage.openNewTicket();
        const { category, priority } = await ticketsPage.fillTicket({
            title,
            description: 'Automation test ticket — please ignore.',
        });
        console.log('Creating ticket:', title, category, priority);

        await expect(ticketsPage.submitTicketButton).toBeEnabled();
        await ticketsPage.submitTicketButton.click();

        await expect(ticketsPage.ticketDialog).toBeHidden({ timeout: 30_000 });
        const row = ticketsPage.dataRows.filter({ hasText: title });
        await expect(row).toHaveCount(1, { timeout: 30_000 });
        await expect(row).toContainText(/open/i);
        await expect.poll(() => ticketsPage.stat('Open')).toBe(openBefore + 1);
    });
});
