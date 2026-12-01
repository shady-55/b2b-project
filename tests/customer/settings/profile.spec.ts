import { test, expect } from '@playwright/test';
import { ProfilePage } from '../pages/profilepage';
import { customerCredentials } from '../testdata/customerenv';

// مهم: التستات دي مش بتغير الباسورد الحقيقي (negative بس) عشان الجلسة والـ .env يفضلوا شغالين
const open = async (page) => {
    const profilePage = new ProfilePage(page);
    await profilePage.goto();
    return profilePage;
};

test.describe('Customer: Profile', () => {
    test('open profile from Settings menu', async ({ page }) => {
        const profilePage = new ProfilePage(page);
        await profilePage.openFromMenu();
        await expect(profilePage.changePasswordButton).toBeVisible();
    });

    test('profile shows the logged in customer email', async ({ page }) => {
        const profilePage = await open(page);
        expect(await profilePage.info('Email')).toBe(customerCredentials.email);
    });

    test('profile name equals the name in the header', async ({ page }) => {
        const profilePage = await open(page);
        const name = await profilePage.info('Full Name');
        await expect(profilePage.nameHeading).toHaveText(name);
        await expect(profilePage.shell.profileLink).toContainText(name);
    });

    test('2FA switch is visible', async ({ page }) => {
        const profilePage = await open(page);
        await expect(profilePage.twoFactorSwitch).toBeVisible();
    });
});

test.describe('Customer: Profile — Change Password', () => {
    test('change password opens the form, cancel hides it', async ({ page }) => {
        const profilePage = await open(page);
        await profilePage.openChangePassword();
        await expect(profilePage.newPasswordInput).toBeVisible();
        await expect(profilePage.confirmPasswordInput).toBeVisible();

        await profilePage.cancelPasswordButton.click();

        await expect(profilePage.currentPasswordInput).toBeHidden();
        await profilePage.shell.expectNoRequestSent();
    });

    test('show password button reveals the password', async ({ page }) => {
        const profilePage = await open(page);
        await profilePage.openChangePassword();
        await profilePage.newPasswordInput.fill('NewPass123!');
        await expect(profilePage.newPasswordInput).toHaveAttribute('type', 'password');

        await profilePage.showPasswordButton(profilePage.newPasswordInput).click();

        await expect(profilePage.newPasswordInput).toHaveAttribute('type', 'text');
    });

    test('empty fields are not submitted', async ({ page }) => {
        const profilePage = await open(page);
        await profilePage.openChangePassword();

        await profilePage.updatePasswordButton.click({ force: true });

        await expect(profilePage.currentPasswordInput).toBeVisible();
        await profilePage.shell.expectNoRequestSent();
    });

    test('confirm password not matching is not submitted', async ({ page }) => {
        const profilePage = await open(page);
        await profilePage.openChangePassword();

        await profilePage.fillPasswords(`wrong-${Date.now()}`, 'NewPass123!', 'Different123!');
        await profilePage.updatePasswordButton.click({ force: true });

        await expect(profilePage.currentPasswordInput).toBeVisible();
        await profilePage.shell.expectNoRequestSent();
    });

    // Bug: مفيش validation في الفورم للباسورد الضعيف ("123")، الطلب بيتبعت للسيرفر على طول
    // (الـ mismatch بيتمنع في الفورم، الضعيف لأ)
    test('weak new password is not submitted', async ({ page }) => {
        const profilePage = await open(page);
        await profilePage.openChangePassword();

        // باسورد حالي غلط عن قصد: لو الموقع بعت الطلب، الباسورد الحقيقي ميتغيرش
        await profilePage.fillPasswords(`wrong-${Date.now()}`, '123', '123');
        await profilePage.updatePasswordButton.click({ force: true });

        await expect(profilePage.currentPasswordInput).toBeVisible();
        await profilePage.shell.expectNoRequestSent();
    });

    test('wrong current password is rejected', async ({ page }) => {
        const profilePage = await open(page);
        await profilePage.openChangePassword();

        await profilePage.fillPasswords(`wrong-${Date.now()}`, 'NewPass123!', 'NewPass123!');
        await profilePage.updatePasswordButton.click();

        await expect(profilePage.shell.toast.first()).toBeVisible();
        await expect(profilePage.shell.toast.first()).not.toContainText(/success/i);
        // لسه عامل login والباسورد متغيرش
        await expect(profilePage.heading).toBeVisible();
    });
});
