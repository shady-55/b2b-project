import { expect, type Locator, type Page } from '@playwright/test';

export class ProfilePage {
    //============= variables =============
    readonly page: Page;
    readonly url = '/profile';

    //============= locators ==============
    readonly heading: Locator;
    readonly profileImageInput: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        this.page = page;

        this.heading = page.locator("//main//h1[normalize-space()='Profile']");
        this.profileImageInput = page.locator("//input[@id='profile-image-upload']");
    }

    //============= helpers ===============
    section(name: string): Locator {
        return this.page.locator(`//main//*[self::h2 or self::h3][normalize-space()='${name}']`);
    }

    //============= actions ===============
    async goto() {
        await this.page.goto(this.url);
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
    }

    async openFromMenu() {
        await this.page.goto('/');
        await this.page.locator("//aside//span[normalize-space()='Profile']").first().click();
        await expect(this.page).toHaveURL(/\/profile/);
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
    }
}
