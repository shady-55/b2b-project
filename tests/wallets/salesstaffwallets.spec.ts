import { test, expect } from '@playwright/test';
import { SalesStaffWalletsPage, SalesWithdrawalsPage } from '../pages/walletspage';
import { noResultsSearchTest, paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const walletsPage = new SalesStaffWalletsPage(page);
    await walletsPage.goto();
    return walletsPage;
};

// "$1,234.50" → 1234.5
const money = (v: string) => Number(v.replace(/[^0-9.-]/g, ''));

test.describe('Wallets: Sales Staff Wallets', () => {
    test('open sales staff wallets from side menu', async ({ page }) => {
        const walletsPage = new SalesStaffWalletsPage(page);
        await walletsPage.openFromMenu();
        await walletsPage.expectColumns(['Staff Name & Email', 'Available Balance', 'Pending Balance', 'Total Earnings', 'This Month', 'Status']);
    });

    test('balances are valid numbers (not negative)', async ({ page }) => {
        const walletsPage = await open(page);
        for (const column of ['Available Balance', 'Pending Balance', 'Total Earnings', 'This Month']) {
            await walletsPage.expectEveryRow(
                async () => (await walletsPage.getColumnValues(column)).map(money),
                (v) => !isNaN(v) && v >= 0,
                `"${column}" should be a number >= 0`
            );
        }
    });

    test('search by email', async ({ page }) => {
        const walletsPage = await open(page);
        // الإيميل اللي فيه "+" عليه bug (شوف customerswallets.spec.ts)
        const email = (await walletsPage.getEmails('Staff Name & Email')).find((e) => e && !e.includes('+'));
        test.skip(!email, 'no staff email without "+" on first page');
        console.log('Searching by email:', email);

        await walletsPage.fill(walletsPage.emailInput, email!);

        await walletsPage.expectHasResults();
        await walletsPage.expectColumnContains('Staff Name & Email', email!);
    });

    noResultsSearchTest(open, (p) => p.nameInput);

    paginationTests(open);

    test('sales withdrawals button opens withdrawals page', async ({ page }) => {
        const walletsPage = await open(page);
        await walletsPage.salesWithdrawalsButton.click();
        await expect(page).toHaveURL(/\/wallets\/sales-withdrawals/);
        await new SalesWithdrawalsPage(page).expectLoaded();
    });
});
