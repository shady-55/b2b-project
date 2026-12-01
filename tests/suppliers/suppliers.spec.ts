import { test, expect } from '@playwright/test';
import { SuppliersPage, CreateSupplierPage } from '../pages/supplierspage';
import { dropdownFilterTest, noResultsSearchTest } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const suppliersPage = new SuppliersPage(page);
    await suppliersPage.goto();
    return suppliersPage;
};

test.describe('Suppliers: All Suppliers', () => {
    test('open suppliers from side menu', async ({ page }) => {
        const suppliersPage = new SuppliersPage(page);
        await suppliersPage.openFromMenu();
        await suppliersPage.expectColumns(['Supplier Name', 'Description', 'API URL', 'Status', 'Auto Delivery', 'Created At', 'Actions']);
    });

    test('search by supplier name', async ({ page }) => {
        const suppliersPage = await open(page);
        const name = (await suppliersPage.getColumnValues('Supplier Name'))[0];
        console.log('Searching by name:', name);

        await suppliersPage.fill(suppliersPage.searchInput, name);

        await suppliersPage.expectHasResults();
        await suppliersPage.expectColumnContains('Supplier Name', name);
    });

    test('search by API URL', async ({ page }) => {
        const suppliersPage = await open(page);
        const url = (await suppliersPage.getColumnValues('API URL'))[0];
        console.log('Searching by URL:', url);

        await suppliersPage.fill(suppliersPage.searchInput, url);

        await suppliersPage.expectHasResults();
        await suppliersPage.expectColumnContains('API URL', url);
    });

    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Status');

    // "Enabled" في الدروب داون = "Yes" في الجدول
    dropdownFilterTest(open, 'Auto Delivery', (p) => p.autoDeliveryDropdown, 'Auto Delivery', {
        expected: (option) => (option === 'Enabled' ? 'Yes' : 'No'),
    });

    noResultsSearchTest(open, (p) => p.searchInput);

    test('add new supplier button opens the form', async ({ page }) => {
        const suppliersPage = await open(page);
        await suppliersPage.addButton.click();
        await expect(page).toHaveURL(/\/suppliers\/create/);
    });
});

test.describe('Suppliers: Create Supplier', () => {
    test('submit without supplier name is blocked', async ({ page }) => {
        const createSupplierPage = new CreateSupplierPage(page);
        await createSupplierPage.goto();

        await createSupplierPage.descriptionInput.fill('Should Not Be Saved');
        await createSupplierPage.submit();

        await createSupplierPage.expectNotSubmitted();
        await createSupplierPage.expectInvalidFields();
    });

    test('cancel goes back to suppliers list', async ({ page }) => {
        const createSupplierPage = new CreateSupplierPage(page);
        await createSupplierPage.goto();

        await createSupplierPage.cancelButton.click();

        await new SuppliersPage(page).expectLoaded();
    });
});
