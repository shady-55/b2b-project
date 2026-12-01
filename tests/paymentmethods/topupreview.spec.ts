import { test } from '@playwright/test';
import { TopupReviewPage } from '../pages/paymentmethodspage';
import { dropdownFilterTest, noResultsSearchTest, paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const topupPage = new TopupReviewPage(page);
    await topupPage.goto();
    return topupPage;
};

test.describe('Payment Methods: Top-up Review', () => {
    test('open top-up review from side menu', async ({ page }) => {
        const topupPage = new TopupReviewPage(page);
        await topupPage.openFromMenu();
        await topupPage.expectColumns(['Ref #', 'Customer', 'Payment Method', 'Amount', 'Status', 'Submitted']);
    });

    test('search by reference', async ({ page }) => {
        const topupPage = await open(page);
        const ref = (await topupPage.getColumnValues('Ref #'))[0];
        console.log('Searching by reference:', ref);

        await topupPage.fill(topupPage.searchInput, ref);

        await topupPage.expectHasResults();
        await topupPage.expectColumnContains('Ref #', ref);
    });

    // "Pending (Needs Action)" في الدروب داون = "Pending Review" في الجدول
    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Status', {
        expected: (option) => (option.startsWith('Pending') ? 'Pending Review' : option),
    });

    noResultsSearchTest(open, (p) => p.searchInput);

    paginationTests(open);
});
