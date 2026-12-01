import { test } from '@playwright/test';
import { RolesPage, CreateRolePage } from '../pages/rolespage';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
test.describe('Users: Roles', () => {
    test('open roles from side menu', async ({ page }) => {
        const rolesPage = new RolesPage(page);
        await rolesPage.openFromMenu();
        await rolesPage.expectColumns(['Name', 'Description', 'Created Time', 'Actions']);
        await rolesPage.expectHasResults();
    });

    test('submit empty role form shows required errors', async ({ page }) => {
        const createRolePage = new CreateRolePage(page);
        await createRolePage.goto();

        await createRolePage.submit();

        await createRolePage.expectNotSubmitted();
        await createRolePage.expectErrors([
            'Role Name is required',
            'Role Description is required',
            'At least one permission is required',
        ]);
    });

    test('role without permissions is blocked', async ({ page }) => {
        const createRolePage = new CreateRolePage(page);
        await createRolePage.goto();

        await createRolePage.roleNameInput.fill(`Auto Role ${Date.now()}`);
        await createRolePage.descriptionInput.fill('Automation test role');
        await createRolePage.submit();

        await createRolePage.expectNotSubmitted();
        await createRolePage.expectErrors(['At least one permission is required']);
    });

    // بيعمل رول جديد وبعدين يمسحه عشان الداتا متتراكمش
    test('create role then delete it', async ({ page }) => {
        test.setTimeout(120_000);
        const rolesPage = new RolesPage(page);
        const createRolePage = new CreateRolePage(page);
        const roleName = `Auto Role ${Date.now()}`;

        await rolesPage.goto();
        await rolesPage.createButton.click();
        await createRolePage.fillForm(roleName, 'Automation test role');
        await createRolePage.submit();
        await createRolePage.expectSaved();

        await rolesPage.goto();
        await rolesPage.showAll();
        await rolesPage.expectRoleListed(roleName);

        await rolesPage.deleteRole(roleName);
        await rolesPage.expectRoleNotListed(roleName);
    });
});
