import { test } from '@playwright/test';
import { SupProductsReportsPage } from '../pages/supplierspage';
import { dropdownFilterTest, noResultsSearchTest } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const reportsPage = new SupProductsReportsPage(page);
    await reportsPage.goto();
    return reportsPage;
};

test.describe('Suppliers: Sup Products Reports', () => {
    test('open sup products reports from side menu', async ({ page }) => {
        const reportsPage = new SupProductsReportsPage(page);
        await reportsPage.openFromMenu();
        await reportsPage.expectColumns(['Supplier Name', 'Status', 'Products Count', 'Actions']);
    });

    test('products count has "N Products" format', async ({ page }) => {
        const reportsPage = await open(page);
        await reportsPage.expectEveryRow(
            () => reportsPage.getColumnValues('Products Count'),
            (v) => /^[\d,]+ Products?$/.test(v),
            'products count should be like "10625 Products"'
        );
    });

    test('search by supplier name', async ({ page }) => {
        const reportsPage = await open(page);
        const name = (await reportsPage.getColumnValues('Supplier Name'))[0];
        console.log('Searching by name:', name);

        await reportsPage.fill(reportsPage.searchInput, name);

        await reportsPage.expectHasResults();
        await reportsPage.expectColumnContains('Supplier Name', name);
    });

    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Status');

    noResultsSearchTest(open, (p) => p.searchInput);
});
