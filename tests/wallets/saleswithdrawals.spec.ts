import { test, expect } from '@playwright/test';
import { SalesWithdrawalsPage, SalesStaffWalletsPage } from '../pages/walletspage';
import { dropdownFilterTest, noResultsSearchTest } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const withdrawalsPage = new SalesWithdrawalsPage(page);
    await withdrawalsPage.goto();
    return withdrawalsPage;
};

test.describe('Wallets: Sales Withdrawals', () => {
    test('open sales withdrawals from side menu', async ({ page }) => {
        const withdrawalsPage = new SalesWithdrawalsPage(page);
        await withdrawalsPage.openFromMenu();
        await withdrawalsPage.expectColumns(['Sales Staff', 'Amount', 'Bank & Payout Account', 'Status', 'Requested Date', 'Actions']);
    });

    test('search by staff email', async ({ page }) => {
        const withdrawalsPage = await open(page);
        const email = (await withdrawalsPage.getEmails('Sales Staff')).find(Boolean);
        test.skip(!email, 'no withdrawals');
        console.log('Searching by email:', email);

        await withdrawalsPage.fill(withdrawalsPage.searchInput, email!);

        await withdrawalsPage.expectHasResults();
        await withdrawalsPage.expectColumnContains('Sales Staff', email!);
    });

    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Status');

    // Bug: البحث بيتبعت للـ API (search=...) بس النتايج مش بتتفلتر خالص
    noResultsSearchTest(open, (p) => p.searchInput);

    test('view sales wallets button opens wallets page', async ({ page }) => {
        const withdrawalsPage = await open(page);
        await withdrawalsPage.viewSalesWalletsButton.click();
        await expect(page).toHaveURL(/\/wallets\/sales-staff/);
        await new SalesStaffWalletsPage(page).expectLoaded();
    });
});
