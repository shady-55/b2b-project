import { expect, type Locator, type Page } from '@playwright/test';

/**
 * الأساس المشترك لفورمز الإنشاء (Create Customer / Create Role / Add Payment Method ...)
 */
export class FormPage {
    //============= variables =============
    readonly page: Page;
    readonly url: string;
    // الطلبات اللي اتبعتت للسيرفر (POST / PUT / PATCH / DELETE)
    readonly sentRequests: string[] = [];

    //============= locators ==============
    readonly heading: Locator;
    readonly submitButton: Locator;
    readonly cancelButton: Locator;
    readonly option: Locator;

    //============= constructor ===========
    constructor(page: Page, url: string, heading: string, submitText: string) {
        this.page = page;
        this.url = url;

        this.heading = page.locator(`//*[self::h1 or self::h2][normalize-space()='${heading}']`).first();
        this.submitButton = page.locator(`//button[normalize-space()='${submitText}']`);
        this.cancelButton = page.locator("//button[normalize-space()='Cancel']").first();
        this.option = page.getByRole('option');

        page.on('request', (r) => {
            if (['xhr', 'fetch'].includes(r.resourceType()) && r.method() !== 'GET' && !r.url().includes('cdn-cgi')) {
                this.sentRequests.push(`${r.method()} ${r.url()}`);
            }
        });
    }

    //============= helpers ===============
    // الحقل اللي بعد الـ label بتاعه
    field(label: string): Locator {
        return this.page.locator(`//label[starts-with(normalize-space(),'${label}')]/following::*[self::input or self::textarea][1]`).first();
    }

    // الدروب داون (custom combobox) اللي بعد الـ label بتاعها
    dropdown(label: string): Locator {
        return this.page.locator(`//label[starts-with(normalize-space(),'${label}')]/following::button[@role='combobox'][1]`).first();
    }

    //============= navigation ============
    async goto() {
        await this.page.goto(this.url);
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
    }

    //============= actions ===============
    async selectOption(dropdown: Locator, optionText: string) {
        await dropdown.click();
        await this.page.getByRole('option', { name: optionText, exact: true }).first().click();
        await expect(this.option.first()).toBeHidden();
    }

    async selectFirstOption(dropdown: Locator) {
        await dropdown.click();
        await this.option.first().click();
        await expect(this.option.first()).toBeHidden();
    }

    async submit() {
        await this.submitButton.click();
    }

    //============= assertions ============
    // الفورم ما اتبعتش: لسه في نفس الصفحة ومفيش أي طلب راح للسيرفر
    async expectNotSubmitted() {
        await this.page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => {});
        await expect(this.page).toHaveURL(new RegExp(this.url.replace(/[/-]/g, '\\$&')));
        await expect(this.heading).toBeVisible();
        expect(this.sentRequests, 'no request should be sent').toEqual([]);
    }

    // رسايل الـ validation اللي الموقع بيعرضها
    async expectErrors(messages: string[]) {
        for (const message of messages) {
            await expect(this.page.getByText(message, { exact: true }).first(), `"${message}" should be shown`).toBeVisible();
        }
    }

    // الحقول اللي المتصفح نفسه رافضها (required / type=email ...)
    async expectInvalidFields(minCount = 1) {
        const invalid = await this.page.locator('main form :invalid').count();
        expect(invalid, 'form should have invalid fields').toBeGreaterThanOrEqual(minCount);
    }

    async expectSaved() {
        await expect(this.page).not.toHaveURL(new RegExp(this.url.replace(/[/-]/g, '\\$&') + '$'), { timeout: 30_000 });
    }
}
