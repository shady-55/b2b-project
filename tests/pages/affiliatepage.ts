import { expect, type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';

// Affiliate → Affiliate Program
export class AffiliateProgramPage extends ListPage {
    //============= locators ==============
    readonly emailInput: Locator;
    readonly fromDate: Locator;
    readonly toDate: Locator;
    readonly exportButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/affiliate/program', 'Affiliate Program');

        this.emailInput = this.textInput('Enter email...');
        this.fromDate = this.labeledDate('From Date');
        this.toDate = this.labeledDate('To Date');
        this.exportButton = page.locator("//button[normalize-space()='Export Report']");
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Affiliate', 'Affiliate Program');
    }

    async exportReport() {
        const [download] = await Promise.all([
            this.page.waitForEvent('download'),
            this.exportButton.click(),
        ]);
        return download;
    }
}

// Affiliate → Affiliate Settings (بنقرا القيم بس، مش بنحفظ)
export class AffiliateSettingsPage {
    //============= variables =============
    readonly page: Page;
    readonly url = '/affiliate/settings';

    //============= locators ==============
    readonly heading: Locator;
    readonly commissionRateInput: Locator;
    readonly minimumWithdrawalInput: Locator;
    readonly processingDaysInput: Locator;
    readonly cookieDurationInput: Locator;
    readonly toggles: Locator;
    readonly saveButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        this.page = page;

        this.heading = page.locator("//main//h1[normalize-space()='Affiliate Settings']");
        const numberAfter = (label: string) =>
            page.locator(`//main//label[normalize-space()='${label}']/following::input[@type='number'][1]`);
        this.commissionRateInput = numberAfter('Default Commission Rate');
        this.minimumWithdrawalInput = numberAfter('Minimum Withdrawal');
        this.processingDaysInput = numberAfter('Withdrawal Processing Days');
        this.cookieDurationInput = numberAfter('Cookie Duration (Days)');
        this.toggles = page.locator("main input[type='checkbox']");
        this.saveButton = page.locator("//button[normalize-space()='Save All Settings']");
    }

    //============= actions ===============
    async goto() {
        await this.page.goto(this.url);
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
    }

    async openFromMenu() {
        await this.page.goto('/');
        await this.page.locator("//aside//span[normalize-space()='Affiliate']").first().click();
        await this.page.locator(`//aside//a[@href='${this.url}']`).click();
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
    }

    //============= assertions ============
    async expectNumber(input: Locator, min: number, max = Infinity) {
        await expect(input).not.toHaveValue('');
        const value = Number(await input.inputValue());
        expect(value, 'value should be a number').not.toBeNaN();
        expect(value).toBeGreaterThanOrEqual(min);
        expect(value).toBeLessThanOrEqual(max);
    }
}
