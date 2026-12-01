import { expect, type Locator, type Page } from '@playwright/test';
import { CustomerListPage } from './customerlistpage';

// Dashboard: كروت (Total Paid / Total Orders / Available Balance) + 2 charts + جدول Recent Orders
export class DashboardPage extends CustomerListPage {
    //============= locators ==============
    readonly welcomeText: Locator;
    readonly totalPaidValue: Locator;
    readonly totalOrdersValue: Locator;
    readonly availableBalanceValue: Locator;
    readonly totalPaidChart: Locator;
    readonly ordersChart: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        // الداشبورد مفيهاش h1 في الـ main، فالـ heading هنا مش مستخدم
        super(page, '/dashboard', 'Dashboard');

        this.welcomeText = this.shell.header.getByText('Welcome back');
        // أول "Total Paid" هو الكارت، التاني عنوان الـ chart
        this.totalPaidValue = this.cardValue('Total Paid');
        this.totalOrdersValue = this.cardValue('Total Orders');
        this.availableBalanceValue = this.cardValue('Available Balance');
        this.totalPaidChart = this.chart('Total Paid');
        this.ordersChart = this.chart('Orders vs Date');
    }

    //============= helpers ===============
    cardValue(label: string): Locator {
        return this.page.locator(`(//main//*[normalize-space(text())='${label}'])[1]/following::h4[1]`);
    }

    // الكارت اللي فيه عنوان الـ chart والزراير والرسمة (svg)
    chart(title: string): Locator {
        return this.page.locator(`//main//h4[normalize-space()='${title}']/ancestor::*[.//*[local-name()='svg']][1]`);
    }

    chartButton(chart: Locator, name: string): Locator {
        return chart.getByRole('button', { name, exact: true });
    }

    //============= navigation ============
    async goto() {
        await this.page.goto(this.url);
        await expect(this.totalOrdersValue).toBeVisible({ timeout: 30_000 });
        await this.waitForTable();
    }

    async openFromMenu() {
        await this.shell.openFromMenu(this.url);
        await expect(this.totalOrdersValue).toBeVisible({ timeout: 30_000 });
        await this.waitForTable();
    }

    //============= actions ===============
    // نص الـ chart (أسماء المحاور والقيم) عشان نعرف إنه اتغير
    async chartText(chart: Locator): Promise<string> {
        return chart.innerText();
    }
}
