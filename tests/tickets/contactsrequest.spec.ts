import { test, expect } from '@playwright/test';
import { ContactsRequestPage, type ContactStatus } from '../pages/ticketspage';
import { paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const contactsPage = new ContactsRequestPage(page);
    await contactsPage.goto();
    return contactsPage;
};

const statuses: ContactStatus[] = ['New', 'Read', 'Replied', 'Closed'];

test.describe('Tickets: Contacts Request', () => {
    test('open contacts request from side menu', async ({ page }) => {
        const contactsPage = new ContactsRequestPage(page);
        await contactsPage.openFromMenu();
        await contactsPage.expectColumns(['Customer', 'Subject', 'Preview', 'Date', 'Status', 'Actions']);
    });

    test('filter by status (every status)', async ({ page }) => {
        test.setTimeout(120_000);
        const contactsPage = await open(page);

        for (const status of statuses) {
            await test.step(`Status = ${status}`, async () => {
                await contactsPage.filterByStatus(status);
                await contactsPage.expectColumnEquals('Status', status);
                console.log(`Status = ${status}: ${await contactsPage.dataRows.count()} row(s) on page`);
            });
        }
    });

    test('all messages shows the full list again', async ({ page }) => {
        const contactsPage = await open(page);
        const allTotal = await contactsPage.getTotalCount();

        await contactsPage.filterByStatus('New');
        await contactsPage.filterByStatus('All Messages');

        await expect.poll(() => contactsPage.getTotalCount()).toBe(allTotal);
    });

    paginationTests(open);
});
