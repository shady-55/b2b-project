import { test, expect } from '@playwright/test';
import { AutoDeliverySettingsPage } from '../pages/settingspage';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
// الإعدادات دي بتأثر على الموقع كله، فبنقرا القيم بس ومش بندوس Save
test.describe('Settings: Auto Delivery', () => {
    test('open auto delivery settings from side menu', async ({ page }) => {
        const autoDeliveryPage = new AutoDeliverySettingsPage(page);
        await autoDeliveryPage.openFromMenu();
        await expect(autoDeliveryPage.saveButton).toBeVisible();
    });

    test('delay and max amount have valid values', async ({ page }) => {
        const autoDeliveryPage = new AutoDeliverySettingsPage(page);
        await autoDeliveryPage.goto();

        await autoDeliveryPage.expectNumber(autoDeliveryPage.delayInput, 0);
        await autoDeliveryPage.expectNumber(autoDeliveryPage.maxAmountInput, 0);
    });

    test('delay unit dropdown has time units', async ({ page }) => {
        const autoDeliveryPage = new AutoDeliverySettingsPage(page);
        await autoDeliveryPage.goto();

        await autoDeliveryPage.delayUnitDropdown.click();
        const units = (await page.getByRole('option').allInnerTexts()).map((u) => u.trim());
        await page.keyboard.press('Escape');
        console.log('Delay units:', units);

        expect(units).toEqual(expect.arrayContaining(['Minutes']));
    });
});
