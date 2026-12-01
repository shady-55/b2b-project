import { expect, type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';
import { FormPage } from './formpage';

export class RolesPage extends ListPage {
    //============= locators ==============
    readonly createButton: Locator;
    readonly confirmDialog: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/users/roles', 'Roles');

        this.createButton = page.locator("//button[normalize-space()='Create New Role']");
        this.confirmDialog = page.locator("[role='alertdialog'], [role='dialog']").last();
    }

    //============= helpers ===============
    rowByName(name: string): Locator {
        return this.dataRows.filter({ hasText: name });
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Users', 'Roles');
    }

    // بنكبر الصفحة لـ 50 عشان الرول الجديد يبان من غير ما نقلب صفحات
    async showAll() {
        await this.setPageSize(50);
    }

    async deleteRole(name: string) {
        await this.rowByName(name).locator("//button[normalize-space()='Delete']").click();
        await expect(this.confirmDialog).toBeVisible();
        await this.confirmDialog.locator("//button[normalize-space()='Delete' or normalize-space()='Confirm' or normalize-space()='Yes']").last().click();
        await this.waitForTable();
    }

    //============= assertions ============
    async expectRoleListed(name: string) {
        await expect(this.rowByName(name)).toHaveCount(1, { timeout: 15_000 });
    }

    async expectRoleNotListed(name: string) {
        await expect(this.rowByName(name)).toHaveCount(0, { timeout: 15_000 });
    }
}

export class CreateRolePage extends FormPage {
    //============= locators ==============
    readonly roleNameInput: Locator;
    readonly descriptionInput: Locator;
    readonly selectAllButton: Locator;
    readonly clearAllButton: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/users/roles/create', 'Create New Role', 'Create Role');

        this.roleNameInput = page.locator("//input[@id='roleName']");
        this.descriptionInput = page.locator("//textarea[@id='description']");
        this.selectAllButton = page.locator("//button[normalize-space()='Select All']");
        this.clearAllButton = page.locator("//button[normalize-space()='Clear All']");
    }

    //============= actions ===============
    async fillForm(name: string, description: string) {
        await this.roleNameInput.fill(name);
        await this.descriptionInput.fill(description);
        await this.selectAllButton.click();
    }
}
