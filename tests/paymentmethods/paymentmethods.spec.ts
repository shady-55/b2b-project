import { test, expect } from '@playwright/test';
import { PaymentMethodsPage, TopupReviewPage, AddPaymentMethodPage } from '../pages/paymentmethodspage';
import { dropdownFilterTest, noResultsSearchTest, paginationTests } from '../pages/listtests';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const paymentMethodsPage = new PaymentMethodsPage(page);
    await paymentMethodsPage.goto();
    return paymentMethodsPage;
};

test.describe('Payment Methods: All Payment Methods', () => {
    test('open payment methods from side menu', async ({ page }) => {
        const paymentMethodsPage = new PaymentMethodsPage(page);
        await paymentMethodsPage.openFromMenu();
        await paymentMethodsPage.expectColumns(['Payment Method', 'Currency', 'Customer Fields', 'Availability', 'Transactions', 'Status']);
    });

    test('search by payment method name', async ({ page }) => {
        const paymentMethodsPage = await open(page);
        const name = (await paymentMethodsPage.getFirstLines('Payment Method'))[0];
        console.log('Searching by name:', name);

        await paymentMethodsPage.fill(paymentMethodsPage.searchInput, name);

        await paymentMethodsPage.expectHasResults();
        await paymentMethodsPage.expectColumnContains('Payment Method', name);
    });

    dropdownFilterTest(open, 'Status', (p) => p.statusDropdown, 'Status');

    noResultsSearchTest(open, (p) => p.searchInput);

    paginationTests(open);

    test('add payment method button opens the form', async ({ page }) => {
        const paymentMethodsPage = await open(page);
        await paymentMethodsPage.addButton.click();
        await expect(page).toHaveURL(/\/payment-methods\/add/);
    });

    test('top-up review button opens the queue', async ({ page }) => {
        const paymentMethodsPage = await open(page);
        await paymentMethodsPage.topupReviewButton.click();
        await expect(page).toHaveURL(/\/payment-methods\/topups/);
    });
});

test.describe('Payment Methods: Add New Method', () => {
    test('submit empty form shows required errors', async ({ page }) => {
        const addPage = new AddPaymentMethodPage(page);
        await addPage.goto();

        await addPage.submit();

        await addPage.expectNotSubmitted();
        await addPage.expectErrors(['Payment method name is required', 'Display name is required']);
    });

    test('preview shows the display name while typing', async ({ page }) => {
        const addPage = new AddPaymentMethodPage(page);
        await addPage.goto();
        const displayName = `Auto Pay ${Date.now()}`;

        await addPage.displayNameInput.fill(displayName);

        await addPage.expectPreviewShows(displayName);
    });

    test('cancel goes back without saving', async ({ page }) => {
        const addPage = new AddPaymentMethodPage(page);
        await addPage.goto();

        await addPage.nameInput.fill('Should Not Be Saved');
        await addPage.cancelButton.click();

        await expect(page).not.toHaveURL(/\/payment-methods\/add/);
        expect(addPage.sentRequests, 'no request should be sent').toEqual([]);
    });
});
