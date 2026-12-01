import { expect, type Locator, type Page } from '@playwright/test';

export class CustomerLoginPage {
    //============= variables =============
    readonly page: Page;
    readonly url = '/login';

    //============= locators ==============
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly showPasswordButton: Locator;
    readonly submitButton: Locator;
    readonly forgotPasswordLink: Locator;
    readonly sidebarMenu: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        this.page = page;
        this.emailInput = page.locator("//input[@id='email']");
        this.passwordInput = page.locator("//input[@id='password-input']");
        // زرار العين اللي جنب الباسورد
        this.showPasswordButton = page.locator("//input[@id='password-input']/following-sibling::button[1]");
        this.submitButton = page.locator("//button[@id='login-submit']");
        this.forgotPasswordLink = page.getByRole('link', { name: 'Forgot password?' });
        // بتظهر بس بعد login ناجح (الكستمر مفيهوش OTP)
        this.sidebarMenu = page.locator("//aside//a[@href='/orders']");
    }

    //============= methods ===============
    async goto() {
        await this.page.goto(this.url);
        await expect(this.emailInput).toBeVisible({ timeout: 30_000 });
    }

    //============= actions ===============
    async login(email: string, password: string) {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.submitButton.click();
    }

    //============= assertions ============
    async expectLoginSuccess() {
        await expect(this.page).toHaveURL(/\/dashboard/, { timeout: 30_000 });
        await expect(this.sidebarMenu).toBeVisible();
    }

    // الفشل = لسه في صفحة الـ login والفورم موجود ومفيش قايمة
    async expectLoginFailed() {
        await this.page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
        await expect(this.page).toHaveURL(/\/login/);
        await expect(this.emailInput).toBeVisible();
        await expect(this.sidebarMenu).toBeHidden();
    }
}
