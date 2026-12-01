import { expect, type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';

export class PriceListPage extends ListPage {
    //============= locators ==============
    readonly recipientEmailInput: Locator;
    readonly sendButton: Locator;
    readonly downloadExcelButton: Locator;
    readonly searchInput: Locator;
    readonly logsSearchInput: Locator;
    readonly activeProductsTab: Locator;
    readonly actionLogTab: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/price-list', 'Price List');

        this.recipientEmailInput = page.locator("//input[@id='recipient-email']");
        this.sendButton = page.locator("//button[normalize-space()='Send']");
        this.downloadExcelButton = page.locator("//button[normalize-space()='Download Excel']");
        this.searchInput = this.textInput('Search products by name or sku...');
        this.logsSearchInput = this.textInput('Search logs by recipient or admin...');
        this.activeProductsTab = page.locator("//button[contains(normalize-space(),'Active Products')]");
        this.actionLogTab = page.locator("//button[normalize-space()='Action Log']");
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Price List');
    }

    async search(text: string) {
        await this.fill(this.searchInput, text);
    }

    async openActionLog() {
        await this.actionLogTab.click();
        await expect(this.logsSearchInput).toBeVisible();
        await this.waitForTable();
    }

    // بيدوس Download Excel ويرجع الملف اللي نزل
    async downloadExcel() {
        const [download] = await Promise.all([
            this.page.waitForEvent('download'),
            this.downloadExcelButton.click(),
        ]);
        return download;
    }

    // اسم المنتج = أول سطر في الخلية، الـ SKU = التاني
    async getNames(): Promise<string[]> {
        return this.getFirstLines('Product Name');
    }

    async getSkus(): Promise<string[]> {
        return (await this.getColumnValues('Product Name')).map((v) => (v.split('\n')[1] ?? '').trim());
    }

    // الرقم اللي في التاب بيظهر بعد ما الداتا تتحمل
    async getActiveCount(): Promise<number> {
        await expect(this.activeProductsTab).toHaveText(/\(\d+\)/);
        const text = await this.activeProductsTab.innerText();
        return Number(text.match(/\((\d+)\)/)?.[1] ?? NaN);
    }

    //============= assertions ============
    // الإيميل الغلط بيترفض من المتصفح نفسه (input type=email)
    async expectEmailInvalid() {
        const valid = await this.recipientEmailInput.evaluate((el: HTMLInputElement) => el.validity.valid);
        expect(valid, 'recipient email should be invalid').toBe(false);
    }

    async expectEmailRequired() {
        await expect(this.page.getByRole('alert').filter({ hasText: 'Recipient email is required' })).toBeVisible();
    }
}
