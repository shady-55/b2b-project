import { test, expect } from '@playwright/test';
import { WalletsPage } from '../pages/walletspage';
import { money } from '../pages/customerlistpage';
import { daysAgo } from '../../pages/listpage';
import { dropdownFilterTest, noResultsSearchTest, paginationTests } from '../../pages/listtests';

const open = async (page) => {
    const walletsPage = new WalletsPage(page);
    await walletsPage.goto();
    return walletsPage;
};

test.describe('Customer: Wallets', () => {
    test('open wallets from side menu', async ({ page }) => {
        const walletsPage = new WalletsPage(page);
        await walletsPage.openFromMenu();
        await expect(walletsPage.transactionsTab).toHaveAttribute('aria-selected', 'true');
        await walletsPage.expectColumns([
            'Date', 'Reference Number', 'Payment Type', 'Payment Status', 'Order Status',
            'Wallet', 'Order No', 'Notes', 'Balance Before', 'Amount', 'Balance After',
        ]);
    });

    test('USD and EUR wallets show a valid balance', async ({ page }) => {
        const walletsPage = await open(page);
        expect(await walletsPage.walletBalance('USD')).toBeGreaterThanOrEqual(0);
        expect(await walletsPage.walletBalance('EUR')).toBeGreaterThanOrEqual(0);
    });

    test('balance after = balance before + amount (every transaction)', async ({ page }) => {
        const walletsPage = await open(page);
        await walletsPage.expectHasResults();
        const before = await walletsPage.getColumnValues('Balance Before');
        const amount = await walletsPage.getColumnValues('Amount');
        const after = await walletsPage.getColumnValues('Balance After');

        const wrong = before
            .map((b, i) => ({ before: b, amount: amount[i], after: after[i] }))
            .filter((r) => Math.abs(money(r.before) + money(r.amount) - money(r.after)) > 0.01);
        expect(wrong, 'rows where the math is wrong').toEqual([]);
    });

    test('latest USD transaction balance equals USD wallet balance', async ({ page }) => {
        const walletsPage = await open(page);
        const balance = await walletsPage.walletBalance('USD');
        await walletsPage.selectFilter(walletsPage.walletDropdown, 'USD Wallet');
        await walletsPage.expectHasResults();

        expect(money((await walletsPage.getColumnValues('Balance After'))[0])).toBe(balance);
    });

    for (const currency of ['USD', 'EUR']) {
        test(`filter by Wallet = ${currency}`, async ({ page }) => {
            const walletsPage = await open(page);
            await walletsPage.selectFilter(walletsPage.walletDropdown, `${currency} Wallet`);
            await walletsPage.expectColumnContains('Wallet', currency);
        });
    }

    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Payment Status');

    for (const [option, days] of [['Last 1 Day', 1], ['Last 7 Days', 7], ['Last 30 Days', 30]] as const) {
        test(`filter by Date Range = ${option}`, async ({ page }) => {
            const walletsPage = await open(page);
            await walletsPage.selectFilter(walletsPage.dateRangeDropdown, option);
            await walletsPage.expectColumnDatesBetween('Date', daysAgo(days), daysAgo(0));
        });
    }

    test('search by Order No', async ({ page }) => {
        const walletsPage = await open(page);
        const orderNo = (await walletsPage.getColumnValues('Order No')).find((o) => o.startsWith('ORD-'));
        test.skip(!orderNo, 'no transaction with an order on first page');

        await walletsPage.fill(walletsPage.searchInput, orderNo!);

        await walletsPage.expectHasResults();
        await walletsPage.expectColumnContains('Order No', orderNo!);
    });

    test('search by Reference Number', async ({ page }) => {
        const walletsPage = await open(page);
        const reference = (await walletsPage.getColumnValues('Reference Number')).find((r) => r && r !== '-');
        test.skip(!reference, 'no reference number on first page');

        await walletsPage.fill(walletsPage.searchInput, reference!);

        await walletsPage.expectHasResults();
        await walletsPage.expectColumnContains('Reference Number', reference!);
    });

    noResultsSearchTest(open, (p) => p.searchInput);

    test('reset filters brings back all transactions', async ({ page }) => {
        const walletsPage = await open(page);
        const total = await walletsPage.getTotalCount();
        await walletsPage.fill(walletsPage.searchInput, `no-such-record-${Date.now()}`);
        await walletsPage.expectNoResults();

        await walletsPage.resetFiltersButton.click();
        await walletsPage.waitForTable();

        await expect(walletsPage.searchInput).toHaveValue('');
        await expect.poll(() => walletsPage.getTotalCount()).toBe(total);
    });

    test('download report', async ({ page }) => {
        const walletsPage = await open(page);
        const download = page.waitForEvent('download', { timeout: 30_000 });
        await walletsPage.downloadReportButton.click();
        expect((await download).suggestedFilename()).toMatch(/\.(csv|xlsx?|pdf)$/i);
    });

    paginationTests(open);
});

test.describe('Customer: Wallets — Top-Up Requests', () => {
    test('top-up requests tab shows requests', async ({ page }) => {
        const walletsPage = await open(page);
        await walletsPage.openTopUps();
        await walletsPage.expectColumns(['Reference', 'Date & Time', 'Payment Method', 'Wallet', 'Amount', 'Status', 'Actions']);
    });

    test('tab counter equals number of requests', async ({ page }) => {
        const walletsPage = await open(page);
        const counter = Number((await walletsPage.topUpsTab.innerText()).match(/\d+/)?.[0]);
        await walletsPage.openTopUps();

        const total = (await walletsPage.getTotalCount()) || (await walletsPage.dataRows.count());
        expect(total).toBe(counter);
    });

    test('status is a known value', async ({ page }) => {
        const walletsPage = await open(page);
        await walletsPage.openTopUps();
        await walletsPage.expectEveryRow(
            () => walletsPage.getFirstLines('Status'),
            (s) => ['Pending Review', 'Approved', 'Rejected', 'Cancelled'].includes(s),
            'every status should be a known value'
        );
    });

    test('rejected requests show a reason', async ({ page }) => {
        const walletsPage = await open(page);
        await walletsPage.openTopUps();
        const rejected = (await walletsPage.getColumnValues('Status')).filter((s) => s.startsWith('Rejected'));
        test.skip(rejected.length === 0, 'no rejected requests');
        for (const status of rejected) {
            expect(status).toMatch(/Reason:\s*\S+/);
        }
    });

    test('details button opens request details', async ({ page }) => {
        const walletsPage = await open(page);
        await walletsPage.openTopUps();
        // الـ dialog مفيهوش رقم الـ Reference، فبنقارن المبلغ والحالة
        const amount = (await walletsPage.getColumnValues('Amount'))[0];
        const status = (await walletsPage.getFirstLines('Status'))[0];

        await walletsPage.dataRows.first().getByRole('button', { name: 'Details' }).click();

        await expect(walletsPage.shell.dialog).toBeVisible();
        await expect(walletsPage.shell.dialog).toContainText('Top-Up Request Details');
        await expect(walletsPage.shell.dialog).toContainText(amount);
        await expect(walletsPage.shell.dialog).toContainText(status);
    });
});

test.describe('Customer: Wallets — Add Funds', () => {
    test('add funds dialog opens with limits and payment methods', async ({ page }) => {
        const walletsPage = await open(page);
        await walletsPage.openAddFunds('USD');

        await expect(walletsPage.amountInput).toBeVisible();
        const { min, max } = await walletsPage.getAmountLimits();
        expect(min).toBeGreaterThan(0);
        expect(max).toBeGreaterThan(min);
        expect(await walletsPage.paymentMethods.count()).toBeGreaterThan(0);
    });

    test('dialog shows the current wallet balance', async ({ page }) => {
        const walletsPage = await open(page);
        const balance = await walletsPage.walletBalance('USD');
        await walletsPage.openAddFunds('USD');

        expect(money(await walletsPage.shell.valueAfter('Current Live Balance', walletsPage.addFundsDialog))).toBe(balance);
    });

    // Bug: الضغط على $50 مش بيكتب المبلغ في الحقل
    test('quick amount button fills the amount', async ({ page }) => {
        const walletsPage = await open(page);
        await walletsPage.openAddFunds('USD');

        await walletsPage.quickAmountButton('$50').click();

        await expect(walletsPage.amountInput).toHaveValue('50');
    });

    // Bug: الحد الأقصى $86 بس فيه زراير $100 / $500 / $1000
    test('quick amount buttons are within min / max limits', async ({ page }) => {
        const walletsPage = await open(page);
        await walletsPage.openAddFunds('USD');
        const { min, max } = await walletsPage.getAmountLimits();

        const quick = (await walletsPage.addFundsDialog.getByRole('button', { name: /^\$\d+$/ }).allInnerTexts()).map(money);
        const outside = quick.filter((q) => q < min || q > max);
        expect(outside, `quick amounts outside Min ${min} / Max ${max}`).toEqual([]);
    });

    test('amount below minimum is not submitted', async ({ page }) => {
        const walletsPage = await open(page);
        await walletsPage.openAddFunds('USD');
        const { min } = await walletsPage.getAmountLimits();

        await walletsPage.amountInput.fill(String(Math.max(min - 1, 0)));
        await walletsPage.submitTopUpButton.click({ force: true });

        await expect(walletsPage.addFundsDialog).toBeVisible();
        await walletsPage.shell.expectNoRequestSent();
    });

    test('amount above maximum is not submitted', async ({ page }) => {
        const walletsPage = await open(page);
        await walletsPage.openAddFunds('USD');
        const { max } = await walletsPage.getAmountLimits();

        await walletsPage.amountInput.fill(String(max + 1));
        await walletsPage.submitTopUpButton.click({ force: true });

        await expect(walletsPage.addFundsDialog).toBeVisible();
        await walletsPage.shell.expectNoRequestSent();
    });

    // Bug: الموقع بيبعت Top-Up من غير إثبات تحويل والسيرفر بيقبله (Pending Review)
    // الطلب بيتمنع في التست (blockTopUpRequests) عشان ميتعملش طلب شحن حقيقي كل run
    test('valid amount without transfer proof is not submitted', async ({ page }) => {
        const walletsPage = await open(page);
        await walletsPage.openAddFunds('USD');
        const { min } = await walletsPage.getAmountLimits();

        await walletsPage.amountInput.fill(String(min));
        await walletsPage.submitTopUpButton.click({ force: true });

        await expect(walletsPage.addFundsDialog).toBeVisible();
        await walletsPage.shell.expectNoRequestSent();
    });

    test('cancel closes the add funds dialog', async ({ page }) => {
        const walletsPage = await open(page);
        await walletsPage.openAddFunds('EUR');

        await walletsPage.cancelTopUpButton.click();

        await expect(walletsPage.addFundsDialog).toBeHidden();
        await walletsPage.shell.expectNoRequestSent();
    });
});
