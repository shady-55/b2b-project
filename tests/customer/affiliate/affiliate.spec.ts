import { test, expect } from '@playwright/test';
import { AffiliatePage } from '../pages/affiliatepage';
import { money } from '../pages/customerlistpage';

const open = async (page) => {
    const affiliatePage = new AffiliatePage(page);
    await affiliatePage.goto();
    return affiliatePage;
};

test.describe('Customer: Affiliate Program', () => {
    test('open affiliate from side menu', async ({ page }) => {
        const affiliatePage = new AffiliatePage(page);
        await affiliatePage.openFromMenu();
        await affiliatePage.expectColumns(['User', 'Status', 'Earnings', 'Date Joined']);
        await expect(affiliatePage.referralLink).toBeVisible();
    });

    test('referral link contains a ref code', async ({ page }) => {
        const affiliatePage = await open(page);
        await expect(affiliatePage.referralLink).toHaveText(/^https:\/\/\S+\?ref=[a-f0-9]{16,}$/);
    });

    test('share via email contains the referral link', async ({ page }) => {
        const affiliatePage = await open(page);
        const link = (await affiliatePage.referralLink.innerText()).trim();
        const href = await affiliatePage.shareEmailLink.getAttribute('href');
        expect(href).toMatch(/^mailto:/);
        expect(decodeURIComponent(href!)).toContain(link);
    });

    test('copy link copies the referral link', async ({ page, context }) => {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        const affiliatePage = await open(page);
        const link = (await affiliatePage.referralLink.innerText()).trim();

        await affiliatePage.copyLinkButton.click();

        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(link);
    });

    test('Total Referrals equals number of referrals', async ({ page }) => {
        const affiliatePage = await open(page);
        const rows = (await affiliatePage.getTotalCount()) || (await affiliatePage.dataRows.count());
        expect(await affiliatePage.stat('Total Referrals')).toBe(rows);
    });

    test('Active Users equals referrals with status Active', async ({ page }) => {
        const affiliatePage = await open(page);
        const active = (await affiliatePage.getColumnValues('Status')).filter((s) => s === 'Active').length;
        expect(await affiliatePage.stat('Active Users')).toBe(active);
    });

    test('Total Earnings equals sum of referral earnings', async ({ page }) => {
        const affiliatePage = await open(page);
        const sum = (await affiliatePage.getColumnValues('Earnings')).reduce((a, e) => a + money(e), 0);
        expect(await affiliatePage.stat('Total Earnings')).toBeCloseTo(sum, 2);
    });

    test('activity dialog balance equals wallet balance', async ({ page }) => {
        const affiliatePage = await open(page);
        const balance = await affiliatePage.walletBalance();

        await affiliatePage.openActivity();

        expect(await affiliatePage.activityValue('Affiliate Balance')).toBe(balance);
    });

    // Bug: Total Credits $50 و Total Withdrawals $0 بس Affiliate Balance = $39
    test('affiliate balance = total credits - total withdrawals', async ({ page }) => {
        const affiliatePage = await open(page);
        await affiliatePage.openActivity();

        const credits = await affiliatePage.activityValue('Total Credits');
        const withdrawals = await affiliatePage.activityValue('Total Withdrawals');
        const balance = await affiliatePage.activityValue('Affiliate Balance');
        console.log({ credits, withdrawals, balance });

        expect(balance).toBeCloseTo(credits - withdrawals, 2);
    });

    // Bug: المبلغ بيظهر "50.0000000000" بدل "$50.00" (وعمود Balance فاضي)
    test('activity amounts are shown as money (not raw decimals)', async ({ page }) => {
        const affiliatePage = await open(page);
        await affiliatePage.openActivity();
        await expect(affiliatePage.activityRows.first()).toBeVisible();

        const amounts = await affiliatePage.activityRows.locator('td:nth-child(4)').allInnerTexts();
        for (const amount of amounts) {
            expect(amount.trim(), 'amount format').toMatch(/^[-+]?\$?\d{1,3}(,\d{3})*(\.\d{2})?$/);
        }
    });

    test('withdraw dialog shows available balance', async ({ page }) => {
        const affiliatePage = await open(page);
        const balance = await affiliatePage.walletBalance();

        await affiliatePage.openWithdraw();

        expect(money(await affiliatePage.shell.valueAfter('Available Balance', affiliatePage.withdrawDialog))).toBe(balance);
        await expect(affiliatePage.withdrawMethodInput).toHaveValue('Bank Transfer');
    });

    test('withdraw with empty fields is not submitted', async ({ page }) => {
        const affiliatePage = await open(page);
        await affiliatePage.openWithdraw();

        await affiliatePage.confirmWithdrawButton.click({ force: true });

        await expect(affiliatePage.withdrawDialog).toBeVisible();
        await affiliatePage.shell.expectNoRequestSent();
    });

    test('withdraw more than available balance is rejected', async ({ page }) => {
        const affiliatePage = await open(page);
        const balance = await affiliatePage.walletBalance();
        await affiliatePage.openWithdraw();

        await affiliatePage.withdrawAmountInput.fill(String(Math.ceil(balance) + 1000));
        await affiliatePage.accountNameInput.fill('Auto Test');
        await affiliatePage.accountNumberInput.fill('123456789');
        await affiliatePage.confirmWithdrawButton.click();

        await expect(affiliatePage.withdrawDialog).toBeVisible();
        await page.reload();
        await expect(affiliatePage.heading).toBeVisible({ timeout: 30_000 });
        await expect.poll(() => affiliatePage.walletBalance()).toBe(balance);
    });

    test('withdraw zero or negative amount is not submitted', async ({ page }) => {
        const affiliatePage = await open(page);
        await affiliatePage.openWithdraw();

        for (const amount of ['0', '-10']) {
            await affiliatePage.withdrawAmountInput.fill(amount);
            await affiliatePage.accountNameInput.fill('Auto Test');
            await affiliatePage.accountNumberInput.fill('123456789');
            await affiliatePage.confirmWithdrawButton.click();
            await expect(affiliatePage.withdrawDialog).toBeVisible();
        }
        await affiliatePage.shell.expectNoRequestSent();
    });
});
