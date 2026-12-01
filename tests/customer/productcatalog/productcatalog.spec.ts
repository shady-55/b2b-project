import { test, expect } from '@playwright/test';
import { ProductCatalogPage, ProductDetailPage } from '../pages/productcatalogpage';
import { money } from '../pages/customerlistpage';
import { noResultsSearchTest, paginationTests } from '../../pages/listtests';

const open = async (page) => {
    const catalogPage = new ProductCatalogPage(page);
    await catalogPage.goto();
    return catalogPage;
};

test.describe('Customer: Product Catalog', () => {
    test('open product catalog from side menu', async ({ page }) => {
        const catalogPage = new ProductCatalogPage(page);
        await catalogPage.openFromMenu();
        await catalogPage.expectColumns(['SKU', 'Product ID', 'Product Name', 'Type', 'Price', 'Stock']);
    });

    test('type and stock are known values', async ({ page }) => {
        const catalogPage = await open(page);
        const products = await catalogPage.getProducts();
        for (const product of products) {
            expect(['VOUCHER', 'RANGE', 'TOPUP'], `${product.name} type`).toContain(product.type);
            expect(['In Stock', 'Out of Stock'], `${product.name} stock`).toContain(product.stock);
        }
    });

    test('price is a valid number (range = min - max)', async ({ page }) => {
        const catalogPage = await open(page);
        for (const product of await catalogPage.getProducts()) {
            const [min, max] = product.price.split(' - ').map(money);
            expect(min, `${product.name} price`).toBeGreaterThan(0);
            if (product.type === 'RANGE') expect(max, `${product.name} max price`).toBeGreaterThan(min);
        }
    });

    test('search by SKU', async ({ page }) => {
        const catalogPage = await open(page);
        const sku = (await catalogPage.getColumnValues('SKU')).find((s) => s);
        test.skip(!sku, 'no SKU on first page');
        console.log('Searching by SKU:', sku);

        await catalogPage.fill(catalogPage.searchInput, sku!);

        await catalogPage.expectHasResults();
        await catalogPage.expectColumnContains('SKU', sku!);
    });

    test('search by product name', async ({ page }) => {
        const catalogPage = await open(page);
        const name = (await catalogPage.getProductNames()).find((n) => n.length > 3) ?? '';
        console.log('Searching by name:', name);

        await catalogPage.fill(catalogPage.searchInput, name);

        await catalogPage.expectHasResults();
        await catalogPage.expectEveryRow(
            () => catalogPage.getProductNames(),
            (n) => n.toLowerCase().includes(name.toLowerCase()),
            `every product name should contain "${name}"`
        );
    });

    noResultsSearchTest(open, (p) => p.searchInput);

    test('filter by Subcategory (subcategory of first row)', async ({ page }) => {
        const catalogPage = await open(page);
        const subcategory = (await catalogPage.getProducts())[0].subcategory;
        console.log('Filtering by subcategory:', subcategory);

        await catalogPage.selectFilter(catalogPage.subcategoryDropdown, subcategory);

        await catalogPage.expectHasResults();
        await catalogPage.expectEveryRow(
            async () => (await catalogPage.getProducts()).map((p) => p.subcategory),
            (s) => s === subcategory,
            `every product should be in subcategory "${subcategory}"`
        );
    });

    test('filter dropdowns have options', async ({ page }) => {
        const catalogPage = await open(page);
        for (const [name, dropdown] of [
            ['Main Category', catalogPage.mainCategoryDropdown],
            ['Category', catalogPage.categoryDropdown],
            ['Subcategory', catalogPage.subcategoryDropdown],
            ['Country', catalogPage.countryDropdown],
        ] as const) {
            const options = await catalogPage.getDropdownOptions(dropdown);
            console.log(`${name}: ${options.length} options`);
            expect(options.length, `${name} should have options`).toBeGreaterThan(0);
        }
    });

    test('clear filters brings back all products', async ({ page }) => {
        const catalogPage = await open(page);
        const total = await catalogPage.getTotalCount();
        await catalogPage.fill(catalogPage.searchInput, `no-such-product-${Date.now()}`);
        await catalogPage.expectNoResults();

        await catalogPage.clearFiltersButton.click();
        await catalogPage.waitForTable();

        await expect(catalogPage.searchInput).toHaveValue('');
        await expect.poll(() => catalogPage.getTotalCount()).toBe(total);
    });

    test('download price list', async ({ page }) => {
        const catalogPage = await open(page);
        const download = page.waitForEvent('download', { timeout: 60_000 });
        await catalogPage.downloadPriceListButton.click();
        expect((await download).suggestedFilename()).toMatch(/\.(csv|xlsx?|pdf)$/i);
    });

    test('open product details from the table', async ({ page }) => {
        const catalogPage = await open(page);
        const product = (await catalogPage.getProducts())[0];

        await catalogPage.openProduct(0);

        const detailPage = new ProductDetailPage(page);
        await detailPage.expectLoaded(product.name);
        if (product.sku) expect(await detailPage.info('SKU')).toBe(product.sku);
        expect(await detailPage.info('Type')).toBe(product.type);
        await expect(detailPage.addToCartButton).toBeVisible();
    });

    test('back link returns to product catalog', async ({ page }) => {
        const catalogPage = await open(page);
        await catalogPage.openProduct(0);
        const detailPage = new ProductDetailPage(page);
        await detailPage.expectLoaded();

        await detailPage.backLink.click();

        await expect(catalogPage.heading).toBeVisible();
    });

    paginationTests(open);
});
