import { test, expect } from '@playwright/test';
import { CustomersWalletsPage } from '../pages/walletspage';
import { noResultsSearchTest, paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const walletsPage = new CustomersWalletsPage(page);
    await walletsPage.goto();
    return walletsPage;
};

test.describe('Wallets: Customers Wallets', () => {
    test('open customers wallets from side menu', async ({ page }) => {
        const walletsPage = new CustomersWalletsPage(page);
        await walletsPage.openFromMenu();
        await walletsPage.expectColumns(['User Name & Email', 'USD Wallet', 'EUR Wallet', 'Affiliate Wallet', 'Note']);
    });

    test('search by name (one word)', async ({ page }) => {
        const walletsPage = await open(page);
        const word = (await walletsPage.getFirstLines('User Name & Email'))[0].split(' ')[0];
        console.log('Searching by name:', word);

        await walletsPage.fill(walletsPage.nameInput, word);

        await walletsPage.expectHasResults();
        await walletsPage.expectColumnContains('User Name & Email', word);
    });

    test('search by email', async ({ page }) => {
        const walletsPage = await open(page);
        const email = (await walletsPage.getEmails('User Name & Email')).find((e) => e && !e.includes('+'));
        test.skip(!email, 'no email without "+" on first page');
        console.log('Searching by email:', email);

        await walletsPage.fill(walletsPage.emailInput, email!);

        await walletsPage.expectHasResults();
        await walletsPage.expectColumnContains('User Name & Email', email!);
    });

    // Bug: الاسم اللي فيه مسافة بيرجع "No results." (كلمة واحدة بس بتشتغل)
    test('search by full name with spaces', async ({ page }) => {
        const walletsPage = await open(page);
        const name = (await walletsPage.getFirstLines('User Name & Email')).find((n) => n.includes(' '));
        test.skip(!name, 'no name with spaces on first page');
        console.log('Searching by full name:', name);

        await walletsPage.fill(walletsPage.nameInput, name!);

        await walletsPage.expectHasResults();
        await walletsPage.expectColumnContains('User Name & Email', name!);
    });

    // Bug: الإيميل اللي فيه "+" بيتبعت للـ API على شكل "\+" فبيرجع "No results."
    test('search by email containing "+"', async ({ page }) => {
        const walletsPage = await open(page);
        const email = (await walletsPage.getEmails('User Name & Email')).find((e) => e.includes('+'));
        test.skip(!email, 'no email with "+" on first page');
        console.log('Searching by email:', email);

        await walletsPage.fill(walletsPage.emailInput, email!);

        await walletsPage.expectHasResults();
        await walletsPage.expectColumnContains('User Name & Email', email!);
    });

    test('filter by currency (every option)', async ({ page }) => {
        const walletsPage = await open(page);
        const allTotal = await walletsPage.getTotalCount();
        const currencies = await walletsPage.getDropdownOptions(walletsPage.currencyDropdown);
        expect(currencies).toEqual(expect.arrayContaining(['USD', 'EUR']));

        for (const currency of currencies) {
            await test.step(`Currency = ${currency}`, async () => {
                await walletsPage.selectFilter(walletsPage.currencyDropdown, currency);
                await expect(walletsPage.currencyDropdown).toContainText(currency);
                const total = await walletsPage.getTotalCount().catch(() => 0);
                console.log(`Currency = ${currency}: ${total} of ${allTotal} wallets`);
                expect(total).toBeLessThanOrEqual(allTotal);
            });
        }
    });

    noResultsSearchTest(open, (p) => p.nameInput);

    paginationTests(open);
});
