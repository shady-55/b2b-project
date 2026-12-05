import { test, expect } from '@playwright/test';
import { ExchangeRatePage } from '../pages/settingspage';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
// الإعدادات دي بتأثر على الموقع كله، فبنقرا القيم بس ومش بندوس Save
test.describe('Settings: Exchange Rate', () => {
    test('open exchange rate from side menu', async ({ page }) => {
        const exchangePage = new ExchangeRatePage(page);
        await exchangePage.openFromMenu();
        await expect(exchangePage.saveButton).toBeVisible();
    });

    test('every exchange rate is a positive number', async ({ page }) => {
        const exchangePage = new ExchangeRatePage(page);
        await exchangePage.goto();
        // الأسعار بتتحمل من الـ API بعد ما العنوان يظهر
        await expect(exchangePage.rateInputs.first()).toBeVisible({ timeout: 30_000 });

        const count = await exchangePage.rateInputs.count();
        expect(count, 'at least one rate').toBeGreaterThan(0);
        for (let i = 0; i < count; i++) {
            await exchangePage.expectNumber(exchangePage.rateInputs.nth(i), Number.MIN_VALUE);
        }
    });

    test('switch direction changes the labels and back', async ({ page }) => {
        const exchangePage = new ExchangeRatePage(page);
        await exchangePage.goto();
        await expect(exchangePage.rateInputs.first()).toBeVisible({ timeout: 30_000 });
        const labelsBefore = await exchangePage.rateLabels.allInnerTexts();
        const buttonBefore = await exchangePage.switchButton.innerText();

        await exchangePage.switchButton.click();

        await expect(exchangePage.switchButton).not.toHaveText(buttonBefore);
        await expect.poll(() => exchangePage.rateLabels.allInnerTexts()).not.toEqual(labelsBefore);

        await exchangePage.switchButton.click();

        await expect(exchangePage.switchButton).toHaveText(buttonBefore);
        await expect.poll(() => exchangePage.rateLabels.allInnerTexts()).toEqual(labelsBefore);
    });
});
