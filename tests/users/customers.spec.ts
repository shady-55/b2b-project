import { test } from '@playwright/test';
import { CustomersPage, CreateCustomerPage } from '../pages/customerspage';
import { daysAgo } from '../pages/listpage';
import { dropdownFilterTest, countryFilterTest, noResultsSearchTest, paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const customersPage = new CustomersPage(page);
    await customersPage.goto();
    return customersPage;
};

test.describe('Users: Customers list', () => {
    test('open customers from side menu', async ({ page }) => {
        const customersPage = new CustomersPage(page);
        await customersPage.openFromMenu();
        await customersPage.expectColumns(['User Details', 'Created By', 'Source', 'Status', 'Country', 'Phone', 'Company Name', 'Verified', 'Created Time']);
    });

    test('search by customer name', async ({ page }) => {
        const customersPage = await open(page);
        const name = (await customersPage.getFirstLines('User Details'))[0];
        console.log('Searching by name:', name);

        await customersPage.fill(customersPage.searchInput, name);

        await customersPage.expectHasResults();
        await customersPage.expectColumnContains('User Details', name);
    });

    test('search by customer email', async ({ page }) => {
        const customersPage = await open(page);
        const email = (await customersPage.getEmails('User Details'))[0];
        console.log('Searching by email:', email);

        await customersPage.fill(customersPage.searchInput, email);

        await customersPage.expectHasResults();
        await customersPage.expectColumnContains('User Details', email);
    });

    test('filter by phone', async ({ page }) => {
        const customersPage = await open(page);
        const phone = (await customersPage.getColumnValues('Phone')).find((p) => p && p !== '-');
        test.skip(!phone, 'no customer with phone on first page');
        console.log('Filtering by phone:', phone);

        await customersPage.fill(customersPage.phoneInput, phone!);

        await customersPage.expectHasResults();
        await customersPage.expectColumnContains('Phone', phone!);
    });

    test('filter by company', async ({ page }) => {
        const customersPage = await open(page);
        const company = (await customersPage.getColumnValues('Company Name')).find((c) => c && c !== '-');
        test.skip(!company, 'no customer with company on first page');
        console.log('Filtering by company:', company);

        await customersPage.fill(customersPage.companyInput, company!);

        await customersPage.expectHasResults();
        await customersPage.expectColumnContains('Company Name', company!);
    });

    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Status');

    dropdownFilterTest(open, 'Source', (p) => p.sourceDropdown, 'Source');

    countryFilterTest(open, (p) => p.countryDropdown);

    test('filter by created date (last 30 days)', async ({ page }) => {
        const customersPage = await open(page);
        const from = daysAgo(30);
        const to = daysAgo(0);

        await customersPage.setDateRange(customersPage.fromDate, customersPage.toDate, from, to);

        await customersPage.expectColumnDatesBetween('Created Time', from, to);
    });

    noResultsSearchTest(open, (p) => p.searchInput);

    paginationTests(open);
});

test.describe('Users: Create customer', () => {
    test('open create customer form from list', async ({ page }) => {
        const customersPage = await open(page);
        const createCustomerPage = new CreateCustomerPage(page);

        await customersPage.createButton.click();

        await createCustomerPage.expectNotSubmitted();
    });

    test('submit empty form shows required errors', async ({ page }) => {
        const createCustomerPage = new CreateCustomerPage(page);
        await createCustomerPage.goto();

        await createCustomerPage.submit();

        await createCustomerPage.expectNotSubmitted();
        await createCustomerPage.expectErrors([
            'Full name is required',
            'Email is required',
            'Phone number is required',
            'Country is required',
            'Company name is required',
            'Company address is required',
        ]);
    });

    test('cancel goes back to customers list', async ({ page }) => {
        const createCustomerPage = new CreateCustomerPage(page);
        await createCustomerPage.goto();

        await createCustomerPage.cancelButton.click();

        await new CustomersPage(page).expectLoaded();
    });
});
