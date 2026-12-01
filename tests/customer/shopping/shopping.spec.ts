import { test, expect } from '@playwright/test';
import { ShoppingPage, ShoppingCategoryPage, BulkOrderPage } from '../pages/shoppingpage';

const open = async (page) => {
    const shoppingPage = new ShoppingPage(page);
    await shoppingPage.goto();
    return shoppingPage;
};

test.describe('Customer: Shopping', () => {
    test('open shopping from side menu', async ({ page }) => {
        const shoppingPage = new ShoppingPage(page);
        await shoppingPage.openFromMenu();
        await expect(shoppingPage.searchInput).toBeVisible();
        await expect(shoppingPage.allChip).toBeVisible();
        expect(await shoppingPage.cards.count()).toBeGreaterThan(0);
    });

    test('search shows only matching items', async ({ page }) => {
        const shoppingPage = await open(page);
        const word = 'Gift';

        await shoppingPage.search(word);

        await expect(page).toHaveURL(/search=Gift/);
        await expect(shoppingPage.cards.first()).toBeVisible();
        const titles = await shoppingPage.getCardTitles();
        const wrong = titles.filter((t) => !t.toLowerCase().includes(word.toLowerCase()));
        expect(wrong, `every item should contain "${word}"`).toEqual([]);
    });

    test('search with non-existing text shows "No Items found"', async ({ page }) => {
        const shoppingPage = await open(page);
        await shoppingPage.search(`no-such-item-${Date.now()}`);
        await expect(shoppingPage.noItems).toBeVisible();
        await expect(shoppingPage.cards).toHaveCount(0);
    });

    test('reset clears the search', async ({ page }) => {
        const shoppingPage = await open(page);
        await shoppingPage.search(`no-such-item-${Date.now()}`);
        await expect(shoppingPage.noItems).toBeVisible();

        await shoppingPage.resetButton.click();
        await shoppingPage.waitForCards();

        await expect(shoppingPage.searchInput).toHaveValue('');
        await expect(shoppingPage.cards.first()).toBeVisible();
    });

    test('main category chip filters by category', async ({ page }) => {
        const shoppingPage = await open(page);
        const chips = (await page.locator('main').getByRole('button').allInnerTexts()).map((c) => c.trim());
        const name = chips.find((c) => c === 'Gift Cards') ?? chips[chips.indexOf('All') + 1];
        console.log('Category chip:', name);

        await shoppingPage.chip(name).click();

        await expect(page).toHaveURL(/category=/);
        await shoppingPage.waitForCards();
    });

    test('"All" chip removes the category filter', async ({ page }) => {
        const shoppingPage = await open(page);
        const chips = (await page.locator('main').getByRole('button').allInnerTexts()).map((c) => c.trim());
        await shoppingPage.chip(chips[chips.indexOf('All') + 1]).click();
        await expect(page).toHaveURL(/category=/);

        await shoppingPage.allChip.click();

        await expect(page).not.toHaveURL(/category=/);
    });

    test('open category card shows its subcategories', async ({ page }) => {
        const shoppingPage = await open(page);
        const card = page.locator("main a[href^='/shopping/category/']").first();
        const title = (await card.locator('h3').innerText()).trim();

        await card.click();

        const categoryPage = new ShoppingCategoryPage(page);
        await expect(categoryPage.heading).toHaveText(title, { timeout: 30_000 });
        await expect(page.locator('main')).toContainText(`Browse subcategories under ${title}`);
    });

    test('category back link returns to shopping', async ({ page }) => {
        const shoppingPage = await open(page);
        await page.locator("main a[href^='/shopping/category/']").first().click();
        const categoryPage = new ShoppingCategoryPage(page);
        await expect(categoryPage.heading).toBeVisible({ timeout: 30_000 });

        await categoryPage.backLink.click();

        await expect(shoppingPage.heading).toBeVisible();
    });

    test('open subcategory card opens bulk order page', async ({ page }) => {
        await open(page);
        const card = page.locator("main a[href^='/shopping/bulk-order/']").first();
        const title = (await card.locator('h3').innerText()).trim();

        await card.click();

        const bulkPage = new BulkOrderPage(page);
        await expect(bulkPage.heading).toHaveText(title, { timeout: 30_000 });
        await expect(bulkPage.noItemsSelected).toBeVisible();
        await expect(bulkPage.addAllToCartButton).toBeDisabled();
        await expect(bulkPage.checkoutNowButton).toBeDisabled();
    });

    test('add filter dialog lists countries', async ({ page }) => {
        const shoppingPage = await open(page);
        await shoppingPage.openFilter();

        expect(await shoppingPage.filterCheckboxes.count()).toBeGreaterThan(10);
        await expect(shoppingPage.clearFilterButton).toBeDisabled();
    });

    test('selecting a country enables Clear, Clear unselects it', async ({ page }) => {
        const shoppingPage = await open(page);
        await shoppingPage.openFilter();
        const country = shoppingPage.filterCheckboxes.first();

        await country.click();
        await expect(country).toBeChecked();
        await expect(shoppingPage.clearFilterButton).toBeEnabled();

        await shoppingPage.clearFilterButton.click();
        await expect(country).not.toBeChecked();
    });

    test('apply country filter closes the dialog', async ({ page }) => {
        const shoppingPage = await open(page);
        await shoppingPage.openFilter();
        await shoppingPage.filterDialog.getByRole('checkbox', { name: /Egypt/ }).first().click();

        await shoppingPage.applyFiltersButton.click();

        await expect(shoppingPage.applyFiltersButton).toBeHidden();
        await shoppingPage.waitForCards();
    });
});
