import { test as setup } from '@playwright/test';
import { CustomerLoginPage } from './pages/customerloginpage';
import { customerCredentials, CUSTOMER_AUTH_FILE } from './testdata/customerenv';

// الكستمر مفيهوش OTP فبنعمل login جديد كل run ونحفظ الجلسة
setup('customer authenticate (login)', async ({ page }) => {
    const loginPage = new CustomerLoginPage(page);

    await loginPage.goto();
    await loginPage.login(customerCredentials.email, customerCredentials.password);
    await loginPage.expectLoginSuccess();

    await page.context().storageState({ path: CUSTOMER_AUTH_FILE });
});
