import { expect, type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';
import { FormPage } from './formpage';

// License Manager → License Manager
export class LicenseManagerPage extends ListPage {
    //============= locators ==============
    readonly ownerInput: Locator;
    readonly skuInput: Locator;
    readonly statusDropdown: Locator;
    readonly codeSeenDropdown: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/license-manager/all', 'License Manager');

        this.ownerInput = this.textInput('Search by owner name...');
        this.skuInput = this.textInput('Filter by product SKU...');
        // الدروب داون مالهاش labels: Status / Code Seen بالترتيب
        this.statusDropdown = this.nthDropdown(0);
        this.codeSeenDropdown = this.nthDropdown(1);
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('License Manager', 'License Manager');
    }
}

// License Manager → Add New License Key
export class AddLicenseKeyPage extends FormPage {
    //============= locators ==============
    readonly productDropdown: Locator;
    readonly codeInput: Locator;
    readonly pinInput: Locator;
    readonly serialInput: Locator;
    readonly expireDateInput: Locator;
    readonly addManualTab: Locator;
    readonly uploadExcelTab: Locator;
    readonly singleTab: Locator;
    readonly multiTab: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/license-manager/add', 'Add New License Key', 'Save License Key');

        this.productDropdown = this.dropdown('Product');
        this.codeInput = page.locator("//input[@id='code']");
        this.pinInput = page.locator("//input[@id='pin']");
        this.serialInput = page.locator("//input[@id='serial']");
        this.expireDateInput = page.locator("//input[@id='expiresAt']");
        this.addManualTab = page.getByRole('tab', { name: 'Add Manual' });
        this.uploadExcelTab = page.getByRole('tab', { name: 'Upload Via Excel' });
        this.singleTab = page.getByRole('tab', { name: 'Single' });
        this.multiTab = page.getByRole('tab', { name: 'Multi' });
    }

    //============= assertions ============
    async expectTabSelected(tab: Locator) {
        await expect(tab).toHaveAttribute('aria-selected', 'true');
    }
}
