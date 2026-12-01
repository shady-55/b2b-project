import { test, expect } from '@playwright/test';
import { GeneralSettingsPage } from '../pages/settingspage';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
// الإعدادات دي بتأثر على الموقع كله، فبنقرا القيم بس ومش بندوس Save
test.describe('Settings: General Settings', () => {
    test('open general settings from side menu', async ({ page }) => {
        const settingsPage = new GeneralSettingsPage(page);
        await settingsPage.openFromMenu();
        await expect(settingsPage.saveButton).toBeVisible();
    });

    test('all sections are shown', async ({ page }) => {
        const settingsPage = new GeneralSettingsPage(page);
        await settingsPage.goto();

        for (const section of ['Platform Status', 'Financial Settings', 'Allowed IP Addresses', 'Auto Delivery Overview']) {
            await expect(settingsPage.section(section), `"${section}" section`).toBeVisible();
        }
    });

    // لو الـ Maintenance شغال الموقع كله بيقف، فلازم يكون مقفول على الـ dev
    test('maintenance mode is off', async ({ page }) => {
        const settingsPage = new GeneralSettingsPage(page);
        await settingsPage.goto();
        await expect(settingsPage.maintenanceToggle).not.toBeChecked();
    });

    test('financial settings have valid values', async ({ page }) => {
        const settingsPage = new GeneralSettingsPage(page);
        await settingsPage.goto();

        await settingsPage.expectNumber(settingsPage.minWithdrawalInput, 0);
        await settingsPage.expectNumber(settingsPage.platformFeeInput, 0, 100);
        await settingsPage.expectNumber(settingsPage.salesProfitRateInput, 0, 100);
    });
});
