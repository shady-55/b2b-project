import { expect, type Locator, type Page } from '@playwright/test';
import { CustomerListPage, money } from './customerlistpage';

// Affiliate Program: رصيد المحفظة + الإحصائيات + لينك الدعوة + جدول Your Referrals
export class AffiliatePage extends CustomerListPage {
    //============= locators ==============
    readonly referralLink: Locator;
    readonly copyLinkButton: Locator;
    readonly regenerateButton: Locator;
    readonly shareEmailLink: Locator;
    readonly activityButton: Locator;
    readonly withdrawButton: Locator;

    // Affiliate Wallet Activity dialog
    readonly activityDialog: Locator;
    readonly activityRows: Locator;

    // Request Withdrawal dialog
    readonly withdrawDialog: Locator;
    readonly withdrawAmountInput: Locator;
    readonly withdrawMethodInput: Locator;
    readonly accountNameInput: Locator;
    readonly accountNumberInput: Locator;
    readonly notesInput: Locator;
    readonly confirmWithdrawButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/affiliate', 'Affiliate Program');

        this.referralLink = page.locator("//main//p[normalize-space()='Your Referral Link']/following-sibling::p[1]");
        this.copyLinkButton = page.getByRole('button', { name: 'Copy Link' });
        this.regenerateButton = page.getByRole('button', { name: 'Regenerate' });
        this.shareEmailLink = page.getByRole('link', { name: 'Share via Email' });
        this.activityButton = page.getByRole('button', { name: 'View Activity & Movements' });
        this.withdrawButton = page.getByRole('button', { name: 'Withdraw to Main Wallet' });

        this.activityDialog = page.getByRole('dialog').filter({ hasText: 'Affiliate Wallet Activity' });
        this.activityRows = this.activityDialog.locator('table tbody tr').filter({ has: page.locator('td:nth-child(2)') });

        this.withdrawDialog = page.getByRole('dialog', { name: 'Request Withdrawal' });
        this.withdrawAmountInput = this.withdrawDialog.getByRole('spinbutton', { name: 'Amount (USD)' });
        this.withdrawMethodInput = this.withdrawDialog.getByPlaceholder('e.g. Bank Transfer');
        this.accountNameInput = this.withdrawDialog.getByPlaceholder('e.g. John Doe');
        this.accountNumberInput = this.withdrawDialog.getByPlaceholder('e.g. 123456789');
        this.notesInput = this.withdrawDialog.getByPlaceholder('Add any details or notes');
        this.confirmWithdrawButton = this.withdrawDialog.getByRole('button', { name: 'Confirm Withdrawal' });
    }

    //============= readers ===============
    async walletBalance(): Promise<number> {
        return money(await this.shell.valueAfter('Affiliate Wallet Balance'));
    }

    // الإحصائيات: الرقم فوق الاسم ("1\nTotal Referrals")
    async stat(label: 'Total Referrals' | 'Active Users' | 'Total Earnings' | 'Total Earned' | 'This Month'): Promise<number> {
        return money(await this.shell.valueBefore(label));
    }

    async activityValue(label: 'Total Credits' | 'Total Withdrawals' | 'Affiliate Balance'): Promise<number> {
        return money(await this.shell.valueAfter(label, this.activityDialog));
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu();
    }

    async openActivity() {
        await this.activityButton.click();
        await expect(this.activityDialog).toBeVisible();
    }

    async openWithdraw() {
        await this.withdrawButton.click();
        await expect(this.withdrawDialog).toBeVisible();
    }
}
