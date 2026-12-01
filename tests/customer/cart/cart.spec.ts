import { test, expect, type Page } from '@playwright/test';
import { CartPage } from '../pages/cartpage';
import { ProductCatalogPage, ProductDetailPage } from '../pages/productcatalogpage';

// التستات دي بتغير السلة، فبتشتغل ورا بعض ومحدش تاني بيلمس السلة
test.describe.configure({ mode: 'serial' });

const open = async (page: Page) => {
    const cartPage = new CartPage(page);
    await cartPage.goto();
    return cartPage;
};

/**
 * بيفتح أول منتج VOUCHER متاح ومش موجود في السلة (عشان منلمسش حاجة الكستمر حاططها)
 */
async function openProductNotInCart(page: Page, cartNames: string[]) {
    const catalogPage = new ProductCatalogPage(page);
    await catalogPage.goto();
    const products = await catalogPage.getProducts();
    const index = products.findIndex((p) => p.type === 'VOUCHER' && p.stock === 'In Stock' && !cartNames.includes(p.name));
    expect(index, 'an in-stock voucher that is not in the cart').toBeGreaterThanOrEqual(0);

    await catalogPage.openProduct(index);
    const detailPage = new ProductDetailPage(page);
    await detailPage.expectLoaded(products[index].name);
    return { detailPage, name: products[index].name };
}

test.describe('Customer: Cart', () => {
    test('open cart from side menu', async ({ page }) => {
        const cartPage = new CartPage(page);
        await cartPage.openFromMenu();
        await expect(cartPage.continueShoppingButton).toBeVisible();
    });

    test('header cart counter equals number of items', async ({ page }) => {
        const cartPage = await open(page);
        const names = await cartPage.getItemNames();
        expect(await cartPage.shell.cartCount()).toBe(names.length);
    });

    test('order summary: subtotal = sum of items, total = subtotal + fee - savings', async ({ page }) => {
        const cartPage = await open(page);
        const names = await cartPage.getItemNames();
        test.skip(names.length === 0, 'cart is empty');

        let sum = 0;
        for (const name of names) sum += await cartPage.itemTotal(name);
        const summary = await cartPage.summary();
        console.log('Summary:', summary);

        expect(summary.itemsCount).toBe(names.length);
        expect(summary.subtotal).toBeCloseTo(sum, 2);
        expect(summary.total).toBeCloseTo(summary.subtotal + summary.platformFee - summary.youSave, 2);
    });

    test('add product to cart, change quantity, then remove it', async ({ page }) => {
        test.setTimeout(180_000);
        let cartPage = await open(page);
        const cartNames = await cartPage.getItemNames();
        const countBefore = await cartPage.shell.cartCount();

        const { detailPage, name } = await openProductNotInCart(page, cartNames);
        const price = await detailPage.price();
        console.log('Adding to cart:', name, price);

        try {
            await test.step('add to cart', async () => {
                await detailPage.addToCartButton.click();
                await detailPage.shell.expectToast(`${name} added to cart!`);
                await expect.poll(() => detailPage.shell.cartCount()).toBe(countBefore + 1);
            });

            cartPage = await open(page);

            await test.step('item is in the cart with quantity 1', async () => {
                await expect(cartPage.item(name)).toHaveCount(1);
                expect(await cartPage.quantity(name)).toBe(1);
                expect(await cartPage.itemTotal(name)).toBeCloseTo(price, 2);
                await expect(cartPage.minusButton(name)).toBeDisabled();
            });

            await test.step('+ increases quantity and item total', async () => {
                await cartPage.plusButton(name).click();
                await expect.poll(() => cartPage.quantity(name)).toBe(2);
                await expect.poll(() => cartPage.itemTotal(name)).toBeCloseTo(price * 2, 2);
            });

            await test.step('- decreases quantity', async () => {
                await cartPage.minusButton(name).click();
                await expect.poll(() => cartPage.quantity(name)).toBe(1);
                await expect(cartPage.minusButton(name)).toBeDisabled();
            });
        } finally {
            // تنضيف: نشيل المنتج اللي ضفناه (حتى لو حاجة فوق فشلت)
            await test.step('remove item', async () => {
                cartPage = await open(page);
                if ((await cartPage.item(name).count()) > 0) await cartPage.removeItem(name);
            });
        }

        await expect.poll(() => cartPage.shell.cartCount()).toBe(countBefore);
        expect(await cartPage.getItemNames()).toEqual(cartNames);
    });

    test('continue shopping opens shopping page', async ({ page }) => {
        const cartPage = await open(page);
        await cartPage.continueShoppingButton.click();
        await expect(page).toHaveURL(/\/shopping/);
    });

    test('header cart icon opens the cart', async ({ page }) => {
        const cartPage = new CartPage(page);
        await page.goto('/dashboard');
        await cartPage.shell.cartLink.click();
        await expect(cartPage.heading).toBeVisible({ timeout: 30_000 });
    });
});
