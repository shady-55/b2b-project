import { test, expect } from '@playwright/test';
import { OrdersPage, OrderDetailPage } from '../pages/orderspage';
import { money } from '../pages/customerlistpage';
import { parseDate } from '../../pages/listpage';
import { paginationTests } from '../../pages/listtests';
import { customerCredentials } from '../testdata/customerenv';

// الجلسة جاهزة من customer.setup.ts
const open = async (page) => {
    const ordersPage = new OrdersPage(page);
    await ordersPage.goto();
    return ordersPage;
};

test.describe('Customer: Orders', () => {
    test('open orders from side menu', async ({ page }) => {
        const ordersPage = new OrdersPage(page);
        await ordersPage.openFromMenu();
        await ordersPage.expectColumns(['Order ID', 'Customer', 'Date & Time', 'Amount', 'Payment', 'Source', 'Status']);
    });

    test('every order belongs to the logged in customer', async ({ page }) => {
        const ordersPage = await open(page);
        await ordersPage.expectHasResults();
        await ordersPage.expectColumnContains('Customer', customerCredentials.email);
    });

    test('orders are sorted by date (newest first)', async ({ page }) => {
        const ordersPage = await open(page);
        const dates = (await ordersPage.getColumnValues('Date & Time')).map((d) => parseDate(d)!.getTime());
        expect(dates, 'newest order should be first').toEqual([...dates].sort((a, b) => b - a));
    });

    test('status is a known value', async ({ page }) => {
        const ordersPage = await open(page);
        const known = ['pending', 'processing', 'completed', 'refunded', 'cancelled', 'failed', 'partially_completed'];
        await ordersPage.expectEveryRow(
            () => ordersPage.getColumnValues('Status'),
            (s) => known.includes(s.toLowerCase().replace(/\s+/g, '_')),
            'every status should be a known value'
        );
    });

    test('amount is a positive number', async ({ page }) => {
        const ordersPage = await open(page);
        await ordersPage.expectEveryRow(
            () => ordersPage.getColumnValues('Amount'),
            (a) => money(a) > 0,
            'every amount should be > 0'
        );
    });

    test('Total Orders card equals table total', async ({ page }) => {
        const ordersPage = await open(page);
        const total = await ordersPage.getTotalCount();
        await expect.poll(() => ordersPage.stat('Total Orders')).toBe(String(total));
    });

    test('Completed Orders card is not more than Total Orders', async ({ page }) => {
        const ordersPage = await open(page);
        await expect.poll(() => ordersPage.stat('Total Orders')).not.toBe('');
        const total = Number(await ordersPage.stat('Total Orders'));
        const completed = Number(await ordersPage.stat('Completed Orders'));
        expect(completed).toBeGreaterThanOrEqual(0);
        expect(completed).toBeLessThanOrEqual(total);
    });

    test('open order details from the table', async ({ page }) => {
        const ordersPage = await open(page);
        const orderNumber = await ordersPage.openOrder(0);

        const detailPage = new OrderDetailPage(page);
        await detailPage.expectLoaded(orderNumber);
        await expect(page.locator('main')).toContainText(customerCredentials.email);
    });

    test('order details total equals amount in the table', async ({ page }) => {
        const ordersPage = await open(page);
        const amount = money((await ordersPage.getColumnValues('Amount'))[0]);
        const orderNumber = await ordersPage.openOrder(0);

        const detailPage = new OrderDetailPage(page);
        await detailPage.expectLoaded(orderNumber);
        expect(money(await detailPage.shell.valueAfter('Total', detailPage.summary))).toBe(amount);
    });

    test('back button returns to orders list', async ({ page }) => {
        const ordersPage = await open(page);
        const orderNumber = await ordersPage.openOrder(0);
        const detailPage = new OrderDetailPage(page);
        await detailPage.expectLoaded(orderNumber);

        await detailPage.backLink.click();

        await expect(page).toHaveURL(/\/orders(\?|$)/);
        await expect(ordersPage.heading).toBeVisible();
    });

    test('download invoice opens invoice preview for this order', async ({ page }) => {
        const ordersPage = await open(page);
        const amount = (await ordersPage.getColumnValues('Amount'))[0];
        const orderNumber = await ordersPage.openOrder(0);
        const detailPage = new OrderDetailPage(page);
        await detailPage.expectLoaded(orderNumber);

        await detailPage.downloadInvoiceButton.click();

        await expect(detailPage.invoicePrintButton).toBeVisible();
        await expect(page.getByText(`INV-${orderNumber}`).first()).toBeVisible();
        await expect(page.getByText('Total Due').locator('..')).toContainText(amount);
    });

    test('back to order closes the invoice preview', async ({ page }) => {
        const ordersPage = await open(page);
        const orderNumber = await ordersPage.openOrder(0);
        const detailPage = new OrderDetailPage(page);
        await detailPage.expectLoaded(orderNumber);
        await detailPage.downloadInvoiceButton.click();
        await expect(detailPage.invoicePrintButton).toBeVisible();

        await detailPage.invoiceBackButton.click();

        await expect(detailPage.invoicePrintButton).toBeHidden();
        await expect(detailPage.heading).toBeVisible();
    });

    test('"Open Issue Ticket" opens new ticket for this order', async ({ page }) => {
        const ordersPage = await open(page);
        const orderNumber = await ordersPage.openOrder(0);
        const detailPage = new OrderDetailPage(page);
        await detailPage.expectLoaded(orderNumber);

        await detailPage.openTicketLink.click();

        await expect(page).toHaveURL(/\/tickets\?action=new&category=order/);
        await expect(detailPage.shell.dialog).toBeVisible();
    });

    paginationTests(open);
});
