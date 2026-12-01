import { test, expect } from '@playwright/test';
import { LicenseManagerPage, AddLicenseKeyPage } from '../pages/licensemanagerpage';
import { dropdownFilterTest, noResultsSearchTest, paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const licensePage = new LicenseManagerPage(page);
    await licensePage.goto();
    return licensePage;
};

test.describe('License Manager: All Licenses', () => {
    test('open license manager from side menu', async ({ page }) => {
        const licensePage = new LicenseManagerPage(page);
        await licensePage.openFromMenu();
        await licensePage.expectColumns(['ID', 'Product Name', 'Product SKU', 'License Code', 'Pin', 'Serial', 'Owner', 'Status', 'Code Seen', 'Created Time']);
    });

    test('filter by product SKU', async ({ page }) => {
        const licensePage = await open(page);
        const sku = (await licensePage.getColumnValues('Product SKU')).find((s) => s && s !== 'N/A');
        test.skip(!sku, 'no license with product SKU on first page');
        console.log('Filtering by SKU:', sku);

        await licensePage.fill(licensePage.skuInput, sku!);

        await licensePage.expectHasResults();
        await licensePage.expectColumnContains('Product SKU', sku!);
    });

    test('search by owner name', async ({ page }) => {
        const licensePage = await open(page);
        const owner = (await licensePage.getFirstLines('Owner')).find((o) => o && o !== 'N/A');
        test.skip(!owner, 'no license with owner on first page');
        console.log('Searching by owner:', owner);

        await licensePage.fill(licensePage.ownerInput, owner!);

        await licensePage.expectHasResults();
        await licensePage.expectColumnContains('Owner', owner!);
    });

    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Status');

    dropdownFilterTest(open, 'Code Seen', (p) => p.codeSeenDropdown, 'Code Seen');

    noResultsSearchTest(open, (p) => p.skuInput);

    paginationTests(open);
});

test.describe('License Manager: Add New License Key', () => {
    test('submit without product is blocked', async ({ page }) => {
        const addPage = new AddLicenseKeyPage(page);
        await addPage.goto();

        await addPage.codeInput.fill(`AUTO-${Date.now()}`);
        await addPage.submit();

        await addPage.expectNotSubmitted();
        await addPage.expectInvalidFields();
    });

    test('add manual / single is the default mode', async ({ page }) => {
        const addPage = new AddLicenseKeyPage(page);
        await addPage.goto();

        await addPage.expectTabSelected(addPage.addManualTab);
        await addPage.expectTabSelected(addPage.singleTab);
        await expect(addPage.codeInput).toBeVisible();
    });

    test('upload via excel tab hides manual fields', async ({ page }) => {
        const addPage = new AddLicenseKeyPage(page);
        await addPage.goto();

        await addPage.uploadExcelTab.click();

        await addPage.expectTabSelected(addPage.uploadExcelTab);
        await expect(addPage.codeInput).toBeHidden();
    });

    test('product dropdown lists products', async ({ page }) => {
        const addPage = new AddLicenseKeyPage(page);
        await addPage.goto();

        await addPage.productDropdown.click();

        await expect(addPage.option.first()).toBeVisible();
        expect(await addPage.option.count()).toBeGreaterThan(0);
    });
});
