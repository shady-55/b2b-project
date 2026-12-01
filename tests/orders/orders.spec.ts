import { test, expect } from '@playwright/test';
import { OrdersPage, OrdersRequestPage } from '../pages/orderspage';
import { dropdownFilterTest, noResultsSearchTest, paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const ordersPage = new OrdersPage(page);
    await ordersPage.goto();
    return ordersPage;
};

test.describe('Orders: All Orders', () => {
    test('open orders from side menu', async ({ page }) => {
        const ordersPage = new OrdersPage(page);
        await ordersPage.openFromMenu();
        await ordersPage.expectColumns(['Name & Email', 'Order Number', 'Date', 'Payment', 'Source', 'Balance Before', 'Amount', 'Balance After', 'Status']);
    });

    test('order numbers have ORD- format', async ({ page }) => {
        const ordersPage = await open(page);
        await ordersPage.expectEveryRow(
            () => ordersPage.getColumnValues('Order Number'),
            (v) => /^ORD-/.test(v),
            'order number should start with ORD-'
        );
    });

    test('search by customer email', async ({ page }) => {
        const ordersPage = await open(page);
        const email = (await ordersPage.getEmails('Name & Email'))[0];
        console.log('Searching by email:', email);

        await ordersPage.fill(ordersPage.searchInput, email);

        await ordersPage.expectHasResults();
        await ordersPage.expectColumnContains('Name & Email', email);
    });

    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Status');

    // مفيش عمود للـ Sales Staff، فبنتأكد إن الفلتر اشتغل والعدد مزدش
    test('filter by sales staff', async ({ page }) => {
        const ordersPage = await open(page);
        const allTotal = await ordersPage.getTotalCount();
        const staff = await ordersPage.getDropdownOptions(ordersPage.salesStaffDropdown);
        expect(staff.length, 'sales staff dropdown should have options').toBeGreaterThan(0);

        // اسم الموظف أول سطر في الاختيار (التاني الإيميل)
        const option = staff[0].split('\n')[0].trim();
        await ordersPage.salesStaffDropdown.click();
        await ordersPage.option.filter({ hasText: option }).first().click();
        await ordersPage.waitForTable();

        await expect(ordersPage.salesStaffDropdown).toContainText(option);
        const total = await ordersPage.getTotalCount().catch(() => 0);
        console.log(`Sales Staff = ${option}: ${total} of ${allTotal} orders`);
        expect(total).toBeLessThanOrEqual(allTotal);
    });

    noResultsSearchTest(open, (p) => p.searchInput);

    paginationTests(open);
});

test.describe('Orders: Orders Request', () => {
    test('orders request page shows coming soon', async ({ page }) => {
        const ordersRequestPage = new OrdersRequestPage(page);
        await ordersRequestPage.openFromMenu();
        await ordersRequestPage.expectComingSoon();
    });
});
