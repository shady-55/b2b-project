import { test } from '@playwright/test';
import { SupplierOrdersActivitiesPage } from '../pages/supplierspage';
import { dropdownFilterTest, noResultsSearchTest } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const activitiesPage = new SupplierOrdersActivitiesPage(page);
    await activitiesPage.goto();
    return activitiesPage;
};

test.describe('Suppliers: Supplier Orders Activities', () => {
    test('open supplier orders activities from side menu', async ({ page }) => {
        const activitiesPage = new SupplierOrdersActivitiesPage(page);
        await activitiesPage.openFromMenu();
        await activitiesPage.expectColumns(['Supplier Name', 'Wallet Balance', 'Total Orders', 'Last Order', 'Status', 'Actions']);
    });

    test('total orders is a number', async ({ page }) => {
        const activitiesPage = await open(page);
        await activitiesPage.expectEveryRow(
            () => activitiesPage.getColumnValues('Total Orders'),
            (v) => /^[\d,]+$/.test(v),
            'total orders should be a number'
        );
    });

    test('search by supplier name', async ({ page }) => {
        const activitiesPage = await open(page);
        const name = (await activitiesPage.getFirstLines('Supplier Name'))[0];
        console.log('Searching by name:', name);

        await activitiesPage.fill(activitiesPage.searchInput, name);

        await activitiesPage.expectHasResults();
        await activitiesPage.expectColumnContains('Supplier Name', name);
    });

    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Status');

    noResultsSearchTest(open, (p) => p.searchInput);
});
