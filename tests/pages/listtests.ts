import { test, expect, type Locator, type Page } from '@playwright/test';
import { ListPage, normalize } from './listpage';

export { expect, normalize };

type Open<P extends ListPage> = (page: Page) => Promise<P>;

/**
 * بيولد تيست لفلتر dropdown ليه عمود في الجدول:
 * بيجرب كل اختيار (أو أول limit) ويتأكد إن كل الصفوف بنفس القيمة.
 * expected: لو القيمة في الجدول غير اسم الاختيار (زي Enabled → Yes)
 */
export function dropdownFilterTest<P extends ListPage>(
    open: Open<P>,
    filter: string,
    dropdown: (p: P) => Locator,
    column: string,
    options: { limit?: number; expected?: (option: string) => string } = {}
) {
    test(`filter by ${filter} (every option)`, async ({ page }) => {
        test.setTimeout(120_000);
        const listPage = await open(page);
        const all = await listPage.getDropdownOptions(dropdown(listPage));
        console.log(`${filter} options:`, all);
        expect(all.length, `${filter} dropdown should have options`).toBeGreaterThan(0);

        const toCheck = options.limit ? all.slice(0, options.limit) : all;

        for (const option of toCheck) {
            await test.step(`${filter} = ${option}`, async () => {
                await listPage.selectFilter(dropdown(listPage), option);
                const value = options.expected ? options.expected(option) : option;
                await listPage.expectColumnEquals(column, value);
                console.log(`${filter} = ${option}: ${await listPage.dataRows.count()} row(s) on page`);
            });
        }
    });
}

/**
 * فلتر الدولة: بناخد دولة من أول صف ونفلتر بيها
 * (الاختيارات الأولى زي Global / Europe مناطق مش دول)
 */
export function countryFilterTest<P extends ListPage>(open: Open<P>, dropdown: (p: P) => Locator, column = 'Country') {
    test('filter by Country (country of first row)', async ({ page }) => {
        const listPage = await open(page);
        await listPage.expectHasResults();
        const country = (await listPage.getColumnValues(column)).find((c) => c && c !== '-' && c !== 'N/A');
        test.skip(!country, 'no row has a country');
        console.log('Filtering by country:', country);

        await listPage.selectFilter(dropdown(listPage), country!);
        await listPage.expectHasResults();
        await listPage.expectColumnEquals(column, country!);
    });
}

/**
 * بيولد تيستات الـ pagination: Rows per page + الصفحة اللي بعدها
 */
export function paginationTests<P extends ListPage>(open: Open<P>) {
    test('rows per page = 20', async ({ page }) => {
        const listPage = await open(page);
        const total = await listPage.getTotalCount();

        await listPage.setPageSize(20);

        await expect(listPage.dataRows).toHaveCount(Math.min(20, total), { timeout: 15_000 });
        await expect(listPage.footerRow).toContainText(`Showing 1 to ${Math.min(20, total)} of`);
    });

    test('go to next page', async ({ page }) => {
        const listPage = await open(page);
        const total = await listPage.getTotalCount();
        test.skip(total <= 10, 'only one page of data');

        const firstPage = await listPage.dataRows.allInnerTexts();
        await listPage.goToNextPage();

        await expect(listPage.activePageButton).toHaveText('2');
        await expect(listPage.footerRow).toContainText('Showing 11 to');
        await expect.poll(() => listPage.dataRows.allInnerTexts()).not.toEqual(firstPage);
    });
}

/**
 * بحث بنص مش موجود → "No results."
 */
export function noResultsSearchTest<P extends ListPage>(open: Open<P>, input: (p: P) => Locator) {
    test('search with non-existing text shows no results', async ({ page }) => {
        const listPage = await open(page);
        await listPage.fill(input(listPage), `no-such-record-${Date.now()}`);
        await listPage.expectNoResults();
    });
}
