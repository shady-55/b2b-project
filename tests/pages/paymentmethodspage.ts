import { expect, type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';
import { FormPage } from './formpage';

// Payment Methods → All Payment Methods
export class PaymentMethodsPage extends ListPage {
    //============= locators ==============
    readonly searchInput: Locator;
    readonly statusDropdown: Locator;
    readonly addButton: Locator;
    readonly topupReviewButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/payment-methods', 'Payment Methods');

        this.searchInput = this.textInput('Search methods...');
        // الدروب داون بتاعة الحالة جوه عنوان الجدول ومالهاش label
        this.statusDropdown = this.nthDropdown(0);
        this.addButton = page.locator("//button[normalize-space()='Add Payment Method']");
        this.topupReviewButton = page.locator("//button[normalize-space()='Top-up Review Queue']");
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Payment Methods', 'All Payment Methods');
    }
}

// Payment Methods → Top-up Review
export class TopupReviewPage extends ListPage {
    //============= locators ==============
    readonly searchInput: Locator;
    readonly statusDropdown: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/payment-methods/topups', 'Top-up Review Queue');

        this.searchInput = this.textInput('Search by reference or method...');
        this.statusDropdown = this.nthDropdown(0);
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Payment Methods', 'Top-up Review');
    }
}

// Payment Methods → Add New Method
export class AddPaymentMethodPage extends FormPage {
    //============= locators ==============
    readonly nameInput: Locator;
    readonly displayNameInput: Locator;
    readonly descriptionInput: Locator;
    readonly minAmountInput: Locator;
    readonly maxAmountInput: Locator;
    readonly currencyDropdown: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/payment-methods/add', 'Add New Payment Method', 'Save Payment Method');

        this.nameInput = page.locator("//input[@name='name']");
        this.displayNameInput = page.locator("//input[@name='displayName']");
        this.descriptionInput = page.locator("//textarea[@name='description']");
        this.minAmountInput = page.locator("//input[@name='minAmount']");
        this.maxAmountInput = page.locator("//input[@name='maxAmount']");
        this.currencyDropdown = this.dropdown('Currency');
    }

    //============= assertions ============
    // النص بيظهر في كارت "Preview (Customer Side)" (قيمة الـ input نفسها مش بتتحسب text)
    async expectPreviewShows(text: string) {
        await expect(this.page.getByText(text).first()).toBeVisible();
    }
}
