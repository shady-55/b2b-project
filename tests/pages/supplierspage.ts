import { type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';
import { FormPage } from './formpage';

// Suppliers → All Suppliers
export class SuppliersPage extends ListPage {
    //============= locators ==============
    readonly searchInput: Locator;
    readonly statusDropdown: Locator;
    readonly autoDeliveryDropdown: Locator;
    readonly addButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/suppliers/all', 'All Suppliers');

        this.searchInput = this.textInput('Search by name, description or URL…');
        this.statusDropdown = this.labeledDropdown('Status');
        this.autoDeliveryDropdown = this.labeledDropdown('Auto Delivery');
        this.addButton = page.locator("//button[normalize-space()='Add New Supplier']");
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Suppliers', 'All Suppliers');
    }
}

// Suppliers → Add New Supplier
export class CreateSupplierPage extends FormPage {
    //============= locators ==============
    readonly descriptionInput: Locator;
    readonly emailInput: Locator;
    readonly phoneInput: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/suppliers/create', 'Create New Supplier', 'Create Supplier');

        this.descriptionInput = page.locator("//textarea[@id='description']");
        this.emailInput = page.locator("//input[@id='email']");
        this.phoneInput = page.locator("//input[@id='phone']");
    }
}

// Suppliers → Sup Products Reports
export class SupProductsReportsPage extends ListPage {
    //============= locators ==============
    readonly searchInput: Locator;
    readonly statusDropdown: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/reports/sup-products', 'Supplier Products Reports');

        this.searchInput = this.textInput('Search suppliers...');
        this.statusDropdown = this.labeledDropdown('Status');
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Suppliers', 'Sup Products Reports');
    }
}

// Suppliers → Suppliers Orders Activities
export class SupplierOrdersActivitiesPage extends ListPage {
    //============= locators ==============
    readonly searchInput: Locator;
    readonly statusDropdown: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/suppliers/orders-activities', 'Supplier Orders Activities');

        this.searchInput = this.textInput('Search suppliers...');
        this.statusDropdown = this.labeledDropdown('Status');
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Suppliers', 'Suppliers Orders Activities');
    }
}
