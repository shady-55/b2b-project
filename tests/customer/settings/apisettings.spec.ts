import { test, expect } from '@playwright/test';
import { ApiSettingsPage } from '../pages/profilepage';

test.describe('Customer: Connect API', () => {
    test('open Connect API from Settings menu', async ({ page }) => {
        const apiPage = new ApiSettingsPage(page);
        await apiPage.openFromMenu();
        await expect(page.locator('main')).toContainText('Manage your API keys and integration settings');
    });

    test('API access is disabled for this customer', async ({ page }) => {
        const apiPage = new ApiSettingsPage(page);
        await apiPage.goto();
        await expect(apiPage.disabledMessage).toBeVisible();
        await expect(page.locator('main')).toContainText('API integration is currently disabled by administrator');
    });

    test('back link opens profile', async ({ page }) => {
        const apiPage = new ApiSettingsPage(page);
        await apiPage.goto();
        await apiPage.backLink.click();
        await expect(page).toHaveURL(/\/profile/);
    });
});
