import { test, expect } from '@playwright/test';
import { StaffPage, CreateStaffPage } from '../pages/staffpage';
import { daysAgo } from '../pages/listpage';
import { dropdownFilterTest, countryFilterTest, noResultsSearchTest, paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const staffPage = new StaffPage(page);
    await staffPage.goto();
    return staffPage;
};

test.describe('Users: Staff list', () => {
    test('open staff from side menu', async ({ page }) => {
        const staffPage = new StaffPage(page);
        await staffPage.openFromMenu();
        await staffPage.expectColumns(['Staff Details', 'Role', 'Status', 'Country', 'Phone', 'Created Time', 'Last Login']);
    });

    test('filter by name', async ({ page }) => {
        const staffPage = await open(page);
        const name = (await staffPage.getFirstLines('Staff Details'))[0];
        console.log('Filtering by name:', name);

        await staffPage.fill(staffPage.nameInput, name);

        await staffPage.expectHasResults();
        await staffPage.expectColumnContains('Staff Details', name);
    });

    test('filter by email', async ({ page }) => {
        const staffPage = await open(page);
        const email = (await staffPage.getEmails('Staff Details'))[0];
        console.log('Filtering by email:', email);

        await staffPage.fill(staffPage.emailInput, email);

        await staffPage.expectHasResults();
        await staffPage.expectColumnContains('Staff Details', email);
    });

    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Status');

    countryFilterTest(open, (p) => p.countryDropdown);

    test('filter by created date (last 30 days)', async ({ page }) => {
        const staffPage = await open(page);
        const from = daysAgo(30);
        const to = daysAgo(0);

        await staffPage.setDateRange(staffPage.fromDate, staffPage.toDate, from, to);

        await staffPage.expectColumnDatesBetween('Created Time', from, to);
    });

    noResultsSearchTest(open, (p) => p.nameInput);

    paginationTests(open);
});

test.describe('Users: Create staff', () => {
    test('submit empty form is blocked', async ({ page }) => {
        const createStaffPage = new CreateStaffPage(page);
        await createStaffPage.goto();

        await createStaffPage.submit();

        await createStaffPage.expectNotSubmitted();
        await createStaffPage.expectInvalidFields(3);
    });

    test('invalid email is blocked', async ({ page }) => {
        const createStaffPage = new CreateStaffPage(page);
        await createStaffPage.goto();

        await createStaffPage.nameInput.fill('Auto Staff');
        await createStaffPage.emailInput.fill('not-an-email');
        await createStaffPage.phoneInput.fill('+201000000000');
        await createStaffPage.submit();

        await createStaffPage.expectNotSubmitted();
        const valid = await createStaffPage.emailInput.evaluate((el: HTMLInputElement) => el.validity.valid);
        expect(valid, 'email should be invalid').toBe(false);
    });

    test('generate password fills password fields', async ({ page }) => {
        const createStaffPage = new CreateStaffPage(page);
        await createStaffPage.goto();

        await createStaffPage.generatePasswordButton.click();

        await expect(createStaffPage.passwordInput).not.toHaveValue('');
        const password = await createStaffPage.passwordInput.inputValue();
        await expect(createStaffPage.confirmPasswordInput).toHaveValue(password);
    });
});
