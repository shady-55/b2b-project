import { test, expect } from '@playwright/test';
import { ProfilePage } from '../pages/profilepage';
import { credentials } from '../testdata/env';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
test.describe('Profile', () => {
    test('open profile from side menu', async ({ page }) => {
        const profilePage = new ProfilePage(page);
        await profilePage.openFromMenu();
    });

    test('all profile sections are shown', async ({ page }) => {
        const profilePage = new ProfilePage(page);
        await profilePage.goto();

        for (const section of ['Personal Information', 'Employment Information', 'Additional Information']) {
            await expect(profilePage.section(section), `"${section}" section`).toBeVisible();
        }
    });

    test('profile shows the logged in email', async ({ page }) => {
        const profilePage = new ProfilePage(page);
        await profilePage.goto();
        await expect(page.locator('main')).toContainText(credentials.email);
    });

    test('profile image upload accepts images', async ({ page }) => {
        const profilePage = new ProfilePage(page);
        await profilePage.goto();

        await expect(profilePage.profileImageInput).toHaveCount(1);
        const accept = await profilePage.profileImageInput.getAttribute('accept');
        console.log('Profile image accept:', accept);
        expect(accept ?? '').toMatch(/image/);
    });
});
