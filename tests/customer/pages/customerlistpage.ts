import { expect, type Locator, type Page } from '@playwright/test';
import { ListPage } from '../../pages/listpage';

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// "$47,775.00" → 47775 / "-$10.00" → -10 / "€9.66" → 9.66
export function money(text: string): number {
    const m = text.replace(/,/g, '').match(/(-)?\s*[$€£]?\s*(-)?(\d+(?:\.\d+)?)/);
    if (!m) return NaN;
    return (m[1] || m[2] ? -1 : 1) * Number(m[3]);
}

/**
 * الحاجات المشتركة في كل صفحات لوحة الكستمر:
 * القايمة الجانبية + الهيدر (السلة / البروفايل) + رسايل الـ toast
 */
export class CustomerShell {
    //============= variables =============
    readonly page: Page;
    // الطلبات اللي اتبعتت للـ API (POST / PUT / PATCH / DELETE)
    readonly sentRequests: string[] = [];

    //============= locators ==============
    readonly sidebar: Locator;
    readonly header: Locator;
    readonly cartLink: Locator;
    readonly profileLink: Locator;
    readonly logoutButton: Locator;
    readonly toast: Locator;
    readonly dialog: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        this.page = page;
        this.sidebar = page.locator('aside');
        this.header = page.getByRole('banner');
        this.cartLink = page.getByRole('link', { name: 'Shopping cart' });
        this.profileLink = this.header.locator("a[href='/profile']");
        this.logoutButton = this.sidebar.getByRole('button', { name: 'Logout' });
        this.toast = page.locator('[data-sonner-toast]');
        this.dialog = page.getByRole('dialog');

        page.on('request', (r) => {
            if (['xhr', 'fetch'].includes(r.resourceType()) && r.method() !== 'GET' && !r.url().includes('cdn-cgi')) {
                this.sentRequests.push(`${r.method()} ${r.url()}`);
            }
        });
    }

    //============= helpers ===============
    menuLink(href: string): Locator {
        return this.sidebar.locator(`a[href='${href}']`).first();
    }

    // النص كله اللي في الـ main (للكروت اللي مفيهاش locators واضحة)
    async mainText(): Promise<string> {
        return this.page.locator('main').innerText();
    }

    // القيمة اللي بعد الـ label في نفس الكارت ("Total Credits\n$50.00")
    // 'i' عشان بعض الـ labels بتظهر CAPITAL بالـ CSS (AFFILIATE WALLET BALANCE)
    async valueAfter(label: string, scope: Locator = this.page.locator('main')): Promise<string> {
        const text = await scope.innerText();
        return text.match(new RegExp(`(?:^|\\n)\\s*${escapeRegex(label)}\\s*\\n\\s*([^\\n]+)`, 'i'))?.[1].trim() ?? '';
    }

    // القيمة اللي قبل الـ label ("1\nTotal Referrals")
    async valueBefore(label: string, scope: Locator = this.page.locator('main')): Promise<string> {
        const text = await scope.innerText();
        return text.match(new RegExp(`([^\\n]+)\\n\\s*${escapeRegex(label)}\\s*(\\n|$)`, 'i'))?.[1].trim() ?? '';
    }

    // الرقم اللي على أيقونة السلة في الهيدر (مفيش رقم = 0)
    async cartCount(): Promise<number> {
        const text = (await this.cartLink.innerText()).trim();
        return Number(text.match(/\d+/)?.[0] ?? 0);
    }

    //============= navigation ============
    // بيفتح الصفحة من القايمة الجانبية (submenu زي Settings لو اللينك جواها)
    async openFromMenu(href: string, submenu?: string) {
        await this.page.goto('/dashboard');
        await expect(this.menuLink('/dashboard')).toBeVisible({ timeout: 30_000 });
        if (submenu) {
            await this.sidebar.getByRole('button', { name: submenu }).click();
        }
        await this.menuLink(href).click();
        await expect(this.page).toHaveURL(new RegExp(`${escapeRegex(href)}(\\?|$)`));
    }

    //============= assertions ============
    async expectToast(text: string | RegExp) {
        await expect(this.toast.filter({ hasText: text }).first()).toBeVisible();
    }

    async expectNoRequestSent() {
        await this.page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => {});
        expect(this.sentRequests, 'no request should be sent').toEqual([]);
    }
}

/**
 * صفحات القوايم في لوحة الكستمر: نفس جدول الأدمن (ListPage) + الـ shell بتاع الكستمر
 */
export class CustomerListPage extends ListPage {
    readonly shell: CustomerShell;

    constructor(page: Page, url: string, heading: string) {
        super(page, url, heading);
        this.shell = new CustomerShell(page);
    }

    async openFromMenu(submenu?: string) {
        await this.shell.openFromMenu(this.url, submenu);
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
        await this.waitForTable();
    }
}
