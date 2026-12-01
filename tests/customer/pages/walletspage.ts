import { expect, type Locator, type Page } from '@playwright/test';
import { CustomerListPage, money } from './customerlistpage';

// Wallets: كروت المحافظ (USD / EUR) + تاب Transactions + تاب Top-Up Requests
export class WalletsPage extends CustomerListPage {
    //============= locators ==============
    readonly downloadReportButton: Locator;
    readonly transactionsTab: Locator;
    readonly topUpsTab: Locator;
    // فلاتر الـ Transactions (مالهاش labels حقيقية فبترتيبها)
    readonly walletDropdown: Locator;
    readonly statusDropdown: Locator;
    readonly dateRangeDropdown: Locator;
    readonly searchInput: Locator;
    readonly resetFiltersButton: Locator;

    // Add Funds dialog
    readonly addFundsDialog: Locator;
    readonly amountInput: Locator;
    readonly amountLimits: Locator;
    readonly countryDropdown: Locator;
    readonly paymentMethods: Locator;
    readonly submitTopUpButton: Locator;
    readonly cancelTopUpButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/wallets', 'Wallets');

        this.downloadReportButton = page.getByRole('button', { name: 'Download Report' });
        this.transactionsTab = page.getByRole('tab', { name: 'Transactions' });
        this.topUpsTab = page.getByRole('tab', { name: /Top-Up Requests/ });
        this.walletDropdown = this.nthDropdown(0);
        this.statusDropdown = this.nthDropdown(1);
        this.dateRangeDropdown = this.nthDropdown(2);
        this.searchInput = this.textInput('Search by Order ID or Reference ID...');
        this.resetFiltersButton = page.getByRole('button', { name: 'Reset Filters' });

        this.addFundsDialog = page.getByRole('dialog', { name: 'Add Funds' });
        this.amountInput = this.addFundsDialog.getByRole('spinbutton', { name: 'Amount to Add' });
        this.amountLimits = this.addFundsDialog.getByText(/Min: .* Max: /);
        this.countryDropdown = this.addFundsDialog.getByRole('combobox');
        this.paymentMethods = this.addFundsDialog.locator("//label[normalize-space()='Select Payment Method']/following-sibling::div[1]/button");
        this.submitTopUpButton = this.addFundsDialog.getByRole('button', { name: 'Submit Top-Up Proof' });
        this.cancelTopUpButton = this.addFundsDialog.getByRole('button', { name: 'Cancel' });
    }

    //============= helpers ===============
    // زرار Add Funds بتاع المحفظة (USD أول واحدة و EUR التانية)
    addFundsButton(currency: 'USD' | 'EUR'): Locator {
        return this.page.getByRole('button', { name: 'Add Funds' }).nth(currency === 'USD' ? 0 : 1);
    }

    quickAmountButton(text: string): Locator {
        return this.addFundsDialog.getByRole('button', { name: text, exact: true });
    }

    // "Currency USD Available Balance $47775.00"
    async walletBalance(currency: 'USD' | 'EUR'): Promise<number> {
        const text = await this.shell.mainText();
        // الـ labels بتظهر CAPITAL بالـ CSS فبنطابق من غير حساسية للحروف
        const match = text.match(new RegExp(`Currency\\s+${currency}\\s+Available Balance\\s+([^\\n]+)`, 'i'));
        return money(match?.[1] ?? '');
    }

    // "Min: $9.00 • Max: $86.00"
    async getAmountLimits(): Promise<{ min: number; max: number }> {
        const text = await this.amountLimits.innerText();
        const [, min, max] = text.match(/Min:\s*([^•]+)•\s*Max:\s*(.+)/) ?? [];
        return { min: money(min ?? ''), max: money(max ?? '') };
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu();
    }

    async openTopUps() {
        await this.topUpsTab.click();
        await expect(this.page.getByRole('tabpanel')).toBeVisible();
        await this.waitForTable();
    }

    // الموقع بيقبل Top-Up من غير إثبات تحويل (Bug)، فبنمنع الطلب يوصل للسيرفر
    // عشان التستات متعملش طلبات شحن حقيقية — الطلب لسه بيتسجل في shell.sentRequests
    async blockTopUpRequests() {
        await this.page.route('**/manual-payments/topups**', (route) =>
            route.request().method() === 'GET' ? route.fallback() : route.abort()
        );
    }

    async openAddFunds(currency: 'USD' | 'EUR' = 'USD') {
        await this.blockTopUpRequests();
        await this.addFundsButton(currency).click();
        await expect(this.addFundsDialog).toBeVisible();
    }
}
