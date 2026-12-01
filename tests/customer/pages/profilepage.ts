import { expect, type Locator, type Page } from '@playwright/test';
import { CustomerShell } from './customerlistpage';

// Settings → Profile: البيانات الشخصية + Change Password + 2FA
export class ProfilePage {
    //============= variables =============
    readonly page: Page;
    readonly shell: CustomerShell;
    readonly url = '/profile';

    //============= locators ==============
    readonly heading: Locator;
    readonly nameHeading: Locator;
    readonly changePasswordButton: Locator;
    readonly currentPasswordInput: Locator;
    readonly newPasswordInput: Locator;
    readonly confirmPasswordInput: Locator;
    readonly updatePasswordButton: Locator;
    readonly cancelPasswordButton: Locator;
    readonly twoFactorSwitch: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        this.page = page;
        this.shell = new CustomerShell(page);

        this.heading = page.locator("//main//h1[normalize-space()='Profile']");
        this.nameHeading = page.locator('main h2').first();
        this.changePasswordButton = page.getByRole('button', { name: /Change Password/ });
        this.currentPasswordInput = page.getByPlaceholder('Enter current password');
        this.newPasswordInput = page.getByPlaceholder('Enter new password');
        this.confirmPasswordInput = page.getByPlaceholder('Enter confirm new password');
        this.updatePasswordButton = page.getByRole('button', { name: 'Update Password' });
        this.cancelPasswordButton = page.locator('main').getByRole('button', { name: 'Cancel' });
        this.twoFactorSwitch = page.getByRole('switch');
    }

    //============= helpers ===============
    // "Full Name\nshady tetst cc"
    async info(label: 'Full Name' | 'Company Name' | 'Email' | 'Phone' | 'Country'): Promise<string> {
        return this.page.locator(`//main//p[normalize-space()='${label}']/following-sibling::p[1]`).innerText();
    }

    // زرار العين اللي جنب حقل الباسورد
    showPasswordButton(input: Locator): Locator {
        return input.locator('xpath=following-sibling::button[1]');
    }

    //============= navigation ============
    async goto() {
        await this.page.goto(this.url);
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
        await expect(this.nameHeading).not.toBeEmpty();
    }

    async openFromMenu() {
        await this.shell.openFromMenu(this.url, 'Settings');
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
    }

    //============= actions ===============
    async openChangePassword() {
        await this.changePasswordButton.click();
        await expect(this.currentPasswordInput).toBeVisible();
    }

    async fillPasswords(current: string, next: string, confirm: string) {
        await this.currentPasswordInput.fill(current);
        await this.newPasswordInput.fill(next);
        await this.confirmPasswordInput.fill(confirm);
    }
}

// Settings → Connect API
export class ApiSettingsPage {
    readonly page: Page;
    readonly shell: CustomerShell;
    readonly url = '/api-settings';
    readonly heading: Locator;
    readonly disabledMessage: Locator;
    readonly backLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.shell = new CustomerShell(page);
        this.heading = page.locator("//main//h1[normalize-space()='API Settings']");
        this.disabledMessage = page.getByText('API Access Disabled');
        this.backLink = page.locator("main a[href='/profile']").first();
    }

    async goto() {
        await this.page.goto(this.url);
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
    }

    async openFromMenu() {
        await this.shell.openFromMenu(this.url, 'Settings');
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
    }
}
