import { expect, type Locator, type Page } from '@playwright/test';

/**
 * صفحات الـ Settings: الإعدادات دي بتأثر على الموقع كله وعلى كل التيم،
 * فالتستات بتقرا القيم وتتأكد منها بس ومش بتدوس Save.
 */
class SettingsBasePage {
    //============= variables =============
    readonly page: Page;
    readonly url: string;
    readonly linkText: string;

    //============= locators ==============
    readonly heading: Locator;

    //============= constructor ===========
    constructor(page: Page, url: string, linkText: string, heading: Locator) {
        this.page = page;
        this.url = url;
        this.linkText = linkText;
        this.heading = heading;
    }

    //============= helpers ===============
    numberAfter(label: string): Locator {
        return this.page.locator(`//main//label[starts-with(normalize-space(),'${label}')]/following::input[@type='number'][1]`);
    }

    toggleAfter(label: string): Locator {
        return this.page.locator(`//main//label[starts-with(normalize-space(),'${label}')]/following::input[@type='checkbox'][1]`);
    }

    //============= actions ===============
    async goto() {
        await this.page.goto(this.url);
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
    }

    async openFromMenu() {
        await this.page.goto('/');
        await this.page.locator("//aside//span[normalize-space()='Settings']").first().click();
        await this.page.locator(`//aside//a[@href='${this.url}']`).click();
        await expect(this.page).toHaveURL(new RegExp(this.url.replace(/[/-]/g, '\\$&')));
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

// Settings → General Settings
export class GeneralSettingsPage extends SettingsBasePage {
    //============= locators ==============
    readonly maintenanceToggle: Locator;
    readonly minWithdrawalInput: Locator;
    readonly platformFeeInput: Locator;
    readonly salesProfitRateInput: Locator;
    readonly ipInput: Locator;
    readonly saveButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/settings/general', 'General Settings', page.locator("//main//h1[normalize-space()='General Settings']"));

        this.maintenanceToggle = this.toggleAfter('Maintenance Mode');
        this.minWithdrawalInput = page.locator("//input[@id='minWithdrawal']");
        this.platformFeeInput = page.locator("//input[@id='platformFee']");
        this.salesProfitRateInput = page.locator("//input[@id='salesProfitRate']");
        this.ipInput = page.locator("//input[contains(@placeholder,'Enter IP address')]");
        this.saveButton = page.locator("//button[normalize-space()='Save Settings']");
    }

    section(name: string): Locator {
        return this.page.locator(`//main//*[self::h2 or self::h3][normalize-space()='${name}']`);
    }
}

// Settings → Landing Page
export class LandingPageSettingsPage extends SettingsBasePage {
    //============= locators ==============
    readonly badgeTextInput: Locator;
    readonly mainHeadingInput: Locator;
    readonly subtitleInput: Locator;
    readonly statValueInputs: Locator;
    readonly statLabelInputs: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        const badge = page.locator("//input[@name='hero.badgeText']");
        super(page, '/settings/landing-page', 'Landing Page', badge);

        this.badgeTextInput = badge;
        this.mainHeadingInput = page.locator("//textarea[@name='hero.heading']");
        this.subtitleInput = page.locator("//textarea[@name='hero.subtitle']");
        this.statValueInputs = page.locator("input[name^='hero.stats.'][name$='.value']");
        this.statLabelInputs = page.locator("input[name^='hero.stats.'][name$='.label']");
    }
}

// Settings → Exchange Rate
export class ExchangeRatePage extends SettingsBasePage {
    //============= locators ==============
    readonly rateInputs: Locator;
    readonly rateLabels: Locator;
    readonly switchButton: Locator;
    readonly saveButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/settings/exchange-rate', 'Exchange Rate', page.locator("//main//h1[normalize-space()='Web Currency Exchange Rate']"));

        this.rateInputs = page.locator("main input[type='number']");
        this.rateLabels = page.locator('main label');
        this.switchButton = page.locator("//button[starts-with(normalize-space(),'Switch to:')]");
        this.saveButton = page.locator("//button[normalize-space()='Save Changes']");
    }
}

// Settings → Auto Delivery Setting
export class AutoDeliverySettingsPage extends SettingsBasePage {
    //============= locators ==============
    readonly enableToggle: Locator;
    readonly delayInput: Locator;
    readonly delayUnitDropdown: Locator;
    readonly maxAmountInput: Locator;
    readonly saveButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/settings/auto-delivery', 'Auto Delivery Setting', page.locator("//main//h1[normalize-space()='Auto Delivery Settings']"));

        this.enableToggle = this.toggleAfter('Enable Auto Delivery');
        this.delayInput = this.numberAfter('Delivery Delay');
        this.delayUnitDropdown = page.locator("main button[role='combobox']").first();
        this.maxAmountInput = this.numberAfter('Maximum Auto Delivery Amount');
        this.saveButton = page.locator("//button[normalize-space()='Save Settings']");
    }
}
