import { test, expect } from '@playwright/test';
import { PriceListPage } from '../pages/pricelistpage';
import { noResultsSearchTest, paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const priceListPage = new PriceListPage(page);
    await priceListPage.goto();
    return priceListPage;
};

test.describe('Price List', () => {
    test('open price list from side menu', async ({ page }) => {
        const priceListPage = new PriceListPage(page);
        await priceListPage.openFromMenu();
        await priceListPage.expectColumns(['Product Name', 'Price', 'Discount', 'Product Type', 'Status', 'Category']);
    });

    test('active products tab count = table total', async ({ page }) => {
        const priceListPage = await open(page);
        const tabCount = await priceListPage.getActiveCount();
        const total = await priceListPage.getTotalCount();
        console.log(`Active Products tab: ${tabCount}, table total: ${total}`);
        expect(total).toBe(tabCount);
    });

    test('price list shows active products only', async ({ page }) => {
        const priceListPage = await open(page);
        await priceListPage.expectColumnEquals('Status', 'Active');
    });

    test('search by product name', async ({ page }) => {
        const priceListPage = await open(page);
        const name = (await priceListPage.getNames())[0];
        console.log('Searching by name:', name);

        await priceListPage.search(name);

        await priceListPage.expectHasResults();
        await priceListPage.expectColumnContains('Product Name', name);
    });

    test('search by SKU', async ({ page }) => {
        const priceListPage = await open(page);
        const sku = (await priceListPage.getSkus()).find(Boolean);
        test.skip(!sku, 'no product with SKU on first page');
        console.log('Searching by SKU:', sku);

        await priceListPage.search(sku!);

        await priceListPage.expectHasResults();
        await priceListPage.expectColumnContains('Product Name', sku!);
    });

    noResultsSearchTest(open, (p) => p.searchInput);

    paginationTests(open);

    test('download price list as Excel', async ({ page }) => {
        const priceListPage = await open(page);
        const download = await priceListPage.downloadExcel();
        console.log('Downloaded file:', download.suggestedFilename());
        expect(download.suggestedFilename()).toMatch(/\.xlsx$/i);
    });

    test('send with invalid email is rejected', async ({ page }) => {
        const priceListPage = await open(page);
        const sendRequests: string[] = [];
        page.on('request', (r) => {
            if (['xhr', 'fetch'].includes(r.resourceType()) && r.method() !== 'GET' && !r.url().includes('cdn-cgi')) {
                sendRequests.push(`${r.method()} ${r.url()}`);
            }
        });

        await priceListPage.recipientEmailInput.fill('not-an-email');
        await priceListPage.sendButton.click();

        await priceListPage.expectEmailInvalid();
        expect(sendRequests, 'no request should be sent').toEqual([]);
    });

    test('send with empty email is rejected', async ({ page }) => {
        const priceListPage = await open(page);
        await priceListPage.sendButton.click();
        await priceListPage.expectEmailRequired();
    });

    test('action log tab shows send history table', async ({ page }) => {
        const priceListPage = await open(page);
        await priceListPage.openActionLog();
        await priceListPage.expectColumns(['Recipient', 'Sent By', 'Date & Time', 'Status']);
    });
});
