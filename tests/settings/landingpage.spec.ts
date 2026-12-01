import { test, expect } from '@playwright/test';
import { LandingPageSettingsPage } from '../pages/settingspage';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
// الإعدادات دي بتأثر على الموقع كله، فبنقرا القيم بس ومش بندوس Save
test.describe('Settings: Landing Page', () => {
    test('open landing page settings from side menu', async ({ page }) => {
        const landingPage = new LandingPageSettingsPage(page);
        await landingPage.openFromMenu();
        await expect(landingPage.mainHeadingInput).toBeVisible();
    });

    test('hero texts are filled', async ({ page }) => {
        const landingPage = new LandingPageSettingsPage(page);
        await landingPage.goto();

        await expect(landingPage.badgeTextInput).not.toHaveValue('');
        await expect(landingPage.mainHeadingInput).not.toHaveValue('');
        await expect(landingPage.subtitleInput).not.toHaveValue('');
    });

    test('every stat has a value and a label', async ({ page }) => {
        const landingPage = new LandingPageSettingsPage(page);
        await landingPage.goto();

        const values = await landingPage.statValueInputs.evaluateAll((els: HTMLInputElement[]) => els.map((e) => e.value));
        const labels = await landingPage.statLabelInputs.evaluateAll((els: HTMLInputElement[]) => els.map((e) => e.value));
        console.log('Stats:', values.map((v, i) => `${v} ${labels[i]}`));

        expect(values.length, 'at least one stat').toBeGreaterThan(0);
        expect(values.length).toBe(labels.length);
        expect(values.filter((v) => !v.trim()), 'empty stat values').toEqual([]);
        expect(labels.filter((l) => !l.trim()), 'empty stat labels').toEqual([]);
    });
});
