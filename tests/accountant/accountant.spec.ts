import { test, expect } from '@playwright/test';
import { AccountantPage } from '../pages/accountantpage';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
test.describe('Accountant Dashboard', () => {
    test('open accountant from side menu', async ({ page }) => {
        const accountantPage = new AccountantPage(page);
        await accountantPage.openFromMenu();
        await accountantPage.expectColumns(['Product Name', 'Sales', 'Units Sold', 'Growth']);
    });

    test('top selling products shows at most 10 products', async ({ page }) => {
        const accountantPage = new AccountantPage(page);
        await accountantPage.goto();
        await accountantPage.expectHasResults();
        expect(await accountantPage.dataRows.count()).toBeLessThanOrEqual(10);
    });

    test('top selling products are sorted by sales (highest first)', async ({ page }) => {
        const accountantPage = new AccountantPage(page);
        await accountantPage.goto();
        await accountantPage.expectHasResults();

        const sales = await accountantPage.getSales();
        console.log('Sales:', sales);
        expect(sales.every((v) => !isNaN(v) && v >= 0), 'sales should be numbers >= 0').toBe(true);
        expect(sales, 'sales should be sorted highest first').toEqual([...sales].sort((a, b) => b - a));
    });

    test('growth has percentage format', async ({ page }) => {
        const accountantPage = new AccountantPage(page);
        await accountantPage.goto();
        await accountantPage.expectEveryRow(
            () => accountantPage.getColumnValues('Growth'),
            (v) => /^[+-]?[\d.,]+%$/.test(v),
            'growth should be like "+100%"'
        );
    });
});
