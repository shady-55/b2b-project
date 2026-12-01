import { test, expect } from '@playwright/test';
import { CustomerLoginPage } from './pages/customerloginpage';
import { CustomerShell } from './pages/customerlistpage';
import { customerCredentials } from './testdata/customerenv';

// التستات دي بتختبر الـ login نفسه، فلازم تبدأ من غير جلسة محفوظة
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Customer: Login', () => {
    let loginPage: CustomerLoginPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new CustomerLoginPage(page);
        await loginPage.goto();
    });

    test('valid login opens the dashboard', async () => {
        await loginPage.login(customerCredentials.email, customerCredentials.password);
        await loginPage.expectLoginSuccess();
    });

    test('wrong password', async () => {
        await loginPage.login(customerCredentials.email, `wrong-${Date.now()}`);
        await loginPage.expectLoginFailed();
    });

    test('unregistered email', async () => {
        await loginPage.login(`not-registered-${Date.now()}@example.com`, customerCredentials.password);
        await loginPage.expectLoginFailed();
    });

    test('empty email and password', async () => {
        await loginPage.login('', '');
        await loginPage.expectLoginFailed();
    });

    test('empty password', async () => {
        await loginPage.login(customerCredentials.email, '');
        await loginPage.expectLoginFailed();
    });

    test('invalid email format', async () => {
        await loginPage.login('not-an-email', customerCredentials.password);
        await loginPage.expectLoginFailed();
    });

    test('show password button reveals the password', async () => {
        await loginPage.passwordInput.fill('Secret123!');
        await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');

        await loginPage.showPasswordButton.click();

        await expect(loginPage.passwordInput).toHaveAttribute('type', 'text');
        await expect(loginPage.passwordInput).toHaveValue('Secret123!');
    });

    test('forgot password link opens forgot password page', async ({ page }) => {
        await loginPage.forgotPasswordLink.click();
        await expect(page).toHaveURL(/\/forgot-password/);
    });

    test('protected page without login redirects to login', async ({ page }) => {
        await page.goto('/orders');
        await expect(page).toHaveURL(/\/login/, { timeout: 30_000 });
        await expect(loginPage.emailInput).toBeVisible();
    });

    test('logout returns to login and blocks protected pages', async ({ page }) => {
        const shell = new CustomerShell(page);
        await loginPage.login(customerCredentials.email, customerCredentials.password);
        await loginPage.expectLoginSuccess();

        await shell.logoutButton.click();

        await expect(page).toHaveURL(/\/login/, { timeout: 30_000 });
        await page.goto('/orders');
        await expect(page).toHaveURL(/\/login/, { timeout: 30_000 });
    });
});
