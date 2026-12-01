import { test } from '@playwright/test';
import { SignUpRequestsPage } from '../pages/signuprequestspage';
import { daysAgo } from '../pages/listpage';
import { dropdownFilterTest, countryFilterTest, noResultsSearchTest, paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const signUpRequestsPage = new SignUpRequestsPage(page);
    await signUpRequestsPage.goto();
    return signUpRequestsPage;
};

test.describe('Users: Sign Up Requests', () => {
    test('open sign up requests from side menu', async ({ page }) => {
        const signUpRequestsPage = new SignUpRequestsPage(page);
        await signUpRequestsPage.openFromMenu();
        await signUpRequestsPage.expectColumns(['Name', 'Email', 'Company', 'Country', 'Business Type', 'Expected Volume', 'Request Date', 'Status']);
    });

    test('search by name', async ({ page }) => {
        const signUpRequestsPage = await open(page);
        const name = (await signUpRequestsPage.getColumnValues('Name'))[0];
        console.log('Searching by name:', name);

        await signUpRequestsPage.fill(signUpRequestsPage.searchInput, name);

        await signUpRequestsPage.expectHasResults();
        await signUpRequestsPage.expectColumnContains('Name', name);
    });

    test('filter by email', async ({ page }) => {
        const signUpRequestsPage = await open(page);
        const email = (await signUpRequestsPage.getColumnValues('Email'))[0];
        console.log('Filtering by email:', email);

        await signUpRequestsPage.fill(signUpRequestsPage.emailInput, email);

        await signUpRequestsPage.expectHasResults();
        await signUpRequestsPage.expectColumnContains('Email', email);
    });

    test('filter by company', async ({ page }) => {
        const signUpRequestsPage = await open(page);
        const company = (await signUpRequestsPage.getColumnValues('Company')).find((c) => c && c !== '-');
        test.skip(!company, 'no request with company on first page');
        console.log('Filtering by company:', company);

        await signUpRequestsPage.fill(signUpRequestsPage.companyInput, company!);

        await signUpRequestsPage.expectHasResults();
        await signUpRequestsPage.expectColumnContains('Company', company!);
    });

    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Status');

    countryFilterTest(open, (p) => p.countryDropdown);

    test('filter by request date (last 30 days)', async ({ page }) => {
        const signUpRequestsPage = await open(page);
        const from = daysAgo(30);
        const to = daysAgo(0);

        await signUpRequestsPage.setDateRange(signUpRequestsPage.fromDate, signUpRequestsPage.toDate, from, to);

        await signUpRequestsPage.expectColumnDatesBetween('Request Date', from, to);
    });

    noResultsSearchTest(open, (p) => p.searchInput);

    paginationTests(open);
});
