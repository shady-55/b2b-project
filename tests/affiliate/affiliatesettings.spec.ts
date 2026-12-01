import { test, expect } from '@playwright/test';
import { AffiliateSettingsPage } from '../pages/affiliatepage';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
// الإعدادات دي بتأثر على الموقع كله، فبنقرا القيم بس ومش بندوس Save
test.describe('Affiliate: Affiliate Settings', () => {
    test('open affiliate settings from side menu', async ({ page }) => {
        const settingsPage = new AffiliateSettingsPage(page);
        await settingsPage.openFromMenu();
        await expect(settingsPage.saveButton).toBeVisible();
    });

    test('settings have valid values', async ({ page }) => {
        const settingsPage = new AffiliateSettingsPage(page);
        await settingsPage.goto();

        await settingsPage.expectNumber(settingsPage.commissionRateInput, 0, 100);
        await settingsPage.expectNumber(settingsPage.minimumWithdrawalInput, 0);
        await settingsPage.expectNumber(settingsPage.processingDaysInput, 0);
        await settingsPage.expectNumber(settingsPage.cookieDurationInput, 0);
    });

    test('affiliate system and hold withdrawals toggles are shown', async ({ page }) => {
        const settingsPage = new AffiliateSettingsPage(page);
        await settingsPage.goto();
        expect(await settingsPage.toggles.count()).toBeGreaterThanOrEqual(2);
    });
});
