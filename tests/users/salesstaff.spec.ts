import { test, expect } from '@playwright/test';
import { SalesStaffPage, CreateSalesStaffPage } from '../pages/salesstaffpage';
import { dropdownFilterTest, countryFilterTest, noResultsSearchTest, paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const salesStaffPage = new SalesStaffPage(page);
    await salesStaffPage.goto();
    return salesStaffPage;
};

test.describe('Users: Sales Staff list', () => {
    test('open sales staff from side menu', async ({ page }) => {
        const salesStaffPage = new SalesStaffPage(page);
        await salesStaffPage.openFromMenu();
        await salesStaffPage.expectColumns(['Staff Details', 'Role', 'Status', 'Total Sales', 'This Month Sales', 'Country', 'Last Login']);
    });

    // Sales Representative / Sales Executive ...
    test('every row has a sales role', async ({ page }) => {
        const salesStaffPage = await open(page);
        await salesStaffPage.expectColumnContains('Role', 'Sales');
    });

    test('search by email', async ({ page }) => {
        const salesStaffPage = await open(page);
        const email = (await salesStaffPage.getEmails('Staff Details'))[0];
        console.log('Searching by email:', email);

        await salesStaffPage.fill(salesStaffPage.searchInput, email);

        await salesStaffPage.expectHasResults();
        await salesStaffPage.expectColumnContains('Staff Details', email);
    });

    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Status');

    countryFilterTest(open, (p) => p.countryDropdown);

    noResultsSearchTest(open, (p) => p.searchInput);

    paginationTests(open);
});

test.describe('Users: Create sales staff', () => {
    test('submit empty form is blocked', async ({ page }) => {
        const createSalesStaffPage = new CreateSalesStaffPage(page);
        await createSalesStaffPage.goto();

        await createSalesStaffPage.submit();

        await createSalesStaffPage.expectNotSubmitted();
        await createSalesStaffPage.expectInvalidFields();
    });

    test('generate password fills password fields', async ({ page }) => {
        const createSalesStaffPage = new CreateSalesStaffPage(page);
        await createSalesStaffPage.goto();

        await createSalesStaffPage.generatePasswordButton.click();

        await expect(createSalesStaffPage.passwordInput).not.toHaveValue('');
        const password = await createSalesStaffPage.passwordInput.inputValue();
        await expect(createSalesStaffPage.confirmPasswordInput).toHaveValue(password);
    });
});
