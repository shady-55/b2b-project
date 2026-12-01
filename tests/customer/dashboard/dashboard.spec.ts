import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/dashboardpage';
import { OrdersPage } from '../pages/orderspage';
import { WalletsPage } from '../pages/walletspage';
import { money } from '../pages/customerlistpage';
import { parseDate } from '../../pages/listpage';
import { customerCredentials } from '../testdata/customerenv';

const open = async (page) => {
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    return dashboardPage;
};

test.describe('Customer: Dashboard', () => {
    test('open dashboard from side menu', async ({ page }) => {
        const dashboardPage = new DashboardPage(page);
        await dashboardPage.openFromMenu();
        await expect(dashboardPage.welcomeText).toBeVisible();
        await expect(dashboardPage.totalPaidValue).toBeVisible();
        await expect(dashboardPage.availableBalanceValue).toBeVisible();
    });

    test('cards show valid numbers', async ({ page }) => {
        const dashboardPage = await open(page);
        expect(money(await dashboardPage.totalPaidValue.innerText())).toBeGreaterThanOrEqual(0);
        expect(Number(await dashboardPage.totalOrdersValue.innerText())).toBeGreaterThanOrEqual(0);
        expect(money(await dashboardPage.availableBalanceValue.innerText())).not.toBeNaN();
    });

    test('Total Orders card equals orders page total', async ({ page }) => {
        const dashboardPage = await open(page);
        const cardTotal = Number(await dashboardPage.totalOrdersValue.innerText());

        const ordersPage = new OrdersPage(page);
        await ordersPage.goto();
        expect(await ordersPage.getTotalCount()).toBe(cardTotal);
    });

    test('Available Balance card equals USD wallet balance', async ({ page }) => {
        const dashboardPage = await open(page);
        const cardBalance = money(await dashboardPage.availableBalanceValue.innerText());

        const walletsPage = new WalletsPage(page);
        await walletsPage.goto();
        expect(await walletsPage.walletBalance('USD')).toBe(cardBalance);
    });

    test('recent orders table columns', async ({ page }) => {
        const dashboardPage = await open(page);
        await dashboardPage.expectColumns(['Order ID', 'Customer', 'Date & Time', 'Amount', 'Payment', 'Source', 'Status']);
    });

    test('recent orders belong to the logged in customer', async ({ page }) => {
        const dashboardPage = await open(page);
        await dashboardPage.expectHasResults();
        await dashboardPage.expectColumnContains('Customer', customerCredentials.email);
    });

    test('recent orders are sorted by date (newest first)', async ({ page }) => {
        const dashboardPage = await open(page);
        const dates = (await dashboardPage.getColumnValues('Date & Time')).map((d) => parseDate(d)!.getTime());
        expect(dates).toEqual([...dates].sort((a, b) => b - a));
    });

    test('recent orders match first orders on orders page', async ({ page }) => {
        const dashboardPage = await open(page);
        const recent = await dashboardPage.getColumnValues('Order ID');

        const ordersPage = new OrdersPage(page);
        await ordersPage.goto();
        const orders = await ordersPage.getColumnValues('Order ID');
        expect(orders.slice(0, recent.length)).toEqual(recent);
    });

    test('Total Paid chart switches between 12M and 30D', async ({ page }) => {
        const dashboardPage = await open(page);
        const chart = dashboardPage.totalPaidChart;
        const months = await dashboardPage.chartText(chart);
        expect(months).toContain('Jan');

        await dashboardPage.chartButton(chart, '30D').click();
        await expect.poll(() => dashboardPage.chartText(chart)).not.toBe(months);

        await dashboardPage.chartButton(chart, '12M').click();
        await expect.poll(() => dashboardPage.chartText(chart)).toContain('Jan');
    });

    test('Orders vs Date chart switches between 30D and 7D', async ({ page }) => {
        const dashboardPage = await open(page);
        const chart = dashboardPage.ordersChart;
        const thirtyDays = await dashboardPage.chartText(chart);

        await dashboardPage.chartButton(chart, '7D').click();

        await expect.poll(() => dashboardPage.chartText(chart)).not.toBe(thirtyDays);
    });

    test('header profile link opens profile', async ({ page }) => {
        const dashboardPage = await open(page);
        await dashboardPage.shell.profileLink.click();
        await expect(page).toHaveURL(/\/profile/);
    });
});
