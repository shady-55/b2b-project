import { test, expect } from '@playwright/test';
import { AffiliateProgramPage } from '../pages/affiliatepage';
import { daysAgo } from '../pages/listpage';
import { noResultsSearchTest, paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const affiliatePage = new AffiliateProgramPage(page);
    await affiliatePage.goto();
    return affiliatePage;
};

test.describe('Affiliate: Affiliate Program', () => {
    test('open affiliate program from side menu', async ({ page }) => {
        const affiliatePage = new AffiliateProgramPage(page);
        await affiliatePage.openFromMenu();
        await affiliatePage.expectColumns(['Customer', 'Email', 'Joined Date', 'Total Orders', 'Revenue', 'Total Profit', 'Actions']);
    });

    test('search by email', async ({ page }) => {
        const affiliatePage = await open(page);
        const email = (await affiliatePage.getColumnValues('Email'))[0];
        console.log('Searching by email:', email);

        await affiliatePage.fill(affiliatePage.emailInput, email);

        await affiliatePage.expectHasResults();
        await affiliatePage.expectColumnContains('Email', email);
    });

    test('filter by joined date (last 30 days)', async ({ page }) => {
        const affiliatePage = await open(page);
        const from = daysAgo(30);
        const to = daysAgo(0);

        await affiliatePage.setDateRange(affiliatePage.fromDate, affiliatePage.toDate, from, to);

        await affiliatePage.expectColumnDatesBetween('Joined Date', from, to);
    });

    test('export report downloads a file', async ({ page }) => {
        const affiliatePage = await open(page);
        const download = await affiliatePage.exportReport();
        console.log('Downloaded file:', download.suggestedFilename());
        expect(download.suggestedFilename()).toMatch(/\.(xlsx|csv)$/i);
    });

    noResultsSearchTest(open, (p) => p.emailInput);

    paginationTests(open);
});
