import { expect, type Locator, type Page } from '@playwright/test';

// بيشيل أي حاجة غير الحروف والأرقام عشان "In Progress" = "in_progress" = "IN-PROGRESS"
export const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// بيحوّل أي تاريخ في الجداول لـ Date (اليوم بس من غير الوقت)
// الصيغ اللي في الموقع: 22-11-2026 / 29/11/2026 / 29/11/26 / Nov 29, 2026 / 22 Nov 2026 / 2026-11-29
export function parseDate(text: string): Date | null {
    const dmy = text.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/);
    if (dmy) {
        const year = dmy[3].length === 2 ? 2000 + Number(dmy[3]) : Number(dmy[3]);
        return new Date(year, Number(dmy[2]) - 1, Number(dmy[1]));
    }
    const iso = text.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));

    const parsed = new Date(text.split('\n')[0]);
    if (isNaN(parsed.getTime())) return null;
    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

// تاريخ بصيغة input[type=date]
export function toInputDate(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function daysAgo(days: number): Date {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - days);
    return d;
}

/**
 * الأساس المشترك لكل صفحات القوايم في الـ Admin Panel
 * (فلاتر فوق + جدول + صف "Showing 1 to 10 of N" + Rows per page + أرقام الصفحات)
 */
export class ListPage {
    //============= variables =============
    readonly page: Page;
    readonly url: string;

    //============= locators ==============
    readonly heading: Locator;
    readonly tableHeaders: Locator;
    readonly dataRows: Locator;
    readonly footerRow: Locator;
    readonly pageSizeDropdown: Locator;
    readonly nextPageButton: Locator;
    readonly activePageButton: Locator;
    readonly option: Locator;

    //============= constructor ===========
    constructor(page: Page, url: string, heading: string) {
        this.page = page;
        this.url = url;

        this.heading = page.locator(`//main//*[self::h1 or self::h2 or self::h3][normalize-space()='${heading}']`).first();
        // آخر صف في الـ thead هو أسماء الأعمدة (أوقات بيبقى فوقه صف عنوان)
        this.tableHeaders = page.locator('table thead tr:last-child th');
        // صفوف الداتا بس: بنستبعد صف "No results." وصف الـ pagination (الاتنين خلية واحدة)
        this.dataRows = page.locator('table tbody tr').filter({ has: page.locator('td:nth-child(2)') });
        this.footerRow = page.locator('table tbody tr').filter({ hasText: /Showing \d+ to \d+ of/ });
        this.pageSizeDropdown = page.locator("//*[normalize-space()='Rows per page']/following::button[@role='combobox'][1]");
        // آخر زرار فيه أيقونة في صف الـ pagination هو "الصفحة اللي بعدها"
        this.nextPageButton = this.footerRow.locator('button:has(svg)').last();
        this.activePageButton = this.footerRow.locator("button[data-variant='default']");
        this.option = page.getByRole('option');
    }

    //============= helpers ===============
    textInput(placeholder: string): Locator {
        return this.page.locator(`//main//input[@placeholder='${placeholder}']`);
    }

    // الدروب داون اللي بعد الـ label بتاعها
    labeledDropdown(label: string): Locator {
        return this.page
            .locator(`//main//label[normalize-space()='${label}']/following::button[@role='combobox'][1]`)
            .first();
    }

    // للدروب داون اللي مالهاش label: بنجيبها بترتيبها في الصفحة
    nthDropdown(index: number): Locator {
        return this.page.locator("main button[role='combobox']").nth(index);
    }

    labeledDate(label: string): Locator {
        return this.page.locator(`//main//label[normalize-space()='${label}']/following::input[@type='date'][1]`);
    }

    // بيستنى الجدول يخلص تحميل بعد أي تغيير في الفلاتر
    // (الصفحات فيها polling فـ networkidle مش بيحصل، فبنستنى أسماء الأعمدة والصفوف نفسها)
    async waitForTable() {
        await this.page.waitForTimeout(700); // الـ debounce بتاع الفلاتر
        await expect
            .poll(async () => (await this.tableHeaders.allInnerTexts()).join('').trim().length, {
                message: 'table headers should load',
                timeout: 30_000,
            })
            .toBeGreaterThan(0);
        await expect(this.dataRows.first().or(this.page.getByText('No results.').first())).toBeVisible({ timeout: 30_000 });
    }

    //============= navigation ============
    async goto() {
        await this.page.goto(this.url);
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
        await this.waitForTable();
    }

    // بيفتح الصفحة من القايمة الجانبية (menu → link)
    async openFromMenu(menu: string, link?: string) {
        await this.page.goto('/');
        const menuItem = this.page.locator(`//aside//span[normalize-space()='${menu}']`).first();
        await expect(menuItem).toBeVisible({ timeout: 30_000 });
        await menuItem.click();
        if (link) {
            await this.page.locator(`//aside//a[@href='${this.url}']`).first().click();
        }
        await expect(this.page).toHaveURL(new RegExp(this.url.replace(/[/-]/g, '\\$&')));
        await expect(this.heading).toBeVisible({ timeout: 30_000 });
        await this.waitForTable();
    }

    //============= filter actions ========
    async fill(input: Locator, text: string) {
        await input.fill(text);
        await this.waitForTable();
    }

    async setDateRange(from: Locator, to: Locator, fromDate: Date, toDate: Date) {
        await from.fill(toInputDate(fromDate));
        await to.fill(toInputDate(toDate));
        await this.waitForTable();
    }

    // بيرجع كل الاختيارات اللي في الدروب داون (من غير "All ...")
    async getDropdownOptions(dropdown: Locator): Promise<string[]> {
        await dropdown.click();
        await expect(this.option.first()).toBeVisible();
        const texts = await this.option.allInnerTexts();
        await this.page.keyboard.press('Escape');
        await expect(this.option.first()).toBeHidden();
        return texts.map((t) => t.trim()).filter((t) => t && !/^all\b/i.test(t));
    }

    async selectFilter(dropdown: Locator, optionText: string) {
        await dropdown.click();
        await expect(this.option.first()).toBeVisible();
        // الأول بندور على الاختيار بالنص بالظبط ("Seen" متاخدش "Not Seen" ولا "All Code Seen")
        const exact = this.page.getByRole('option', { name: optionText, exact: true });
        if ((await exact.count()) > 0) {
            await exact.first().click();
        } else {
            // الدول قبلها علم زي "🇪🇬 Egypt": الاختيار بيخلص بالنص ده
            const escaped = optionText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            await this.option.filter({ hasText: new RegExp(`(^|\\s)${escaped}\\s*$`) }).first().click();
        }
        await expect(this.option.first()).toBeHidden();
        await this.waitForTable();
    }

    async setPageSize(size: number) {
        await this.selectFilter(this.pageSizeDropdown, String(size));
    }

    async goToNextPage() {
        await this.nextPageButton.click();
        await this.waitForTable();
    }

    //============= table readers =========
    async getHeaders(): Promise<string[]> {
        return (await this.tableHeaders.allInnerTexts()).map((h) => h.trim());
    }

    async columnIndex(header: string): Promise<number> {
        const headers = (await this.getHeaders()).map((h) => h.toLowerCase());
        const index = headers.indexOf(header.toLowerCase());
        if (index === -1) throw new Error(`Column "${header}" not found. Headers: ${headers.join(', ')}`);
        return index;
    }

    async getColumnValues(header: string): Promise<string[]> {
        const index = await this.columnIndex(header);
        return this.dataRows.evaluateAll(
            (rows, i) => rows.map((row) => (row.querySelectorAll('td')[i] as HTMLElement)?.innerText.trim() ?? ''),
            index
        );
    }

    // أول سطر في الخلية (زي الاسم في "Name & Email")
    async getFirstLines(header: string): Promise<string[]> {
        return (await this.getColumnValues(header)).map((v) => v.split('\n')[0].trim());
    }

    // أول إيميل موجود في الخلية
    async getEmails(header: string): Promise<string[]> {
        return (await this.getColumnValues(header)).map((v) => v.match(/[\w.+-]+@[\w.-]+\.\w+/)?.[0] ?? '');
    }

    // العدد الكلي من "Showing 1 to 10 of 88"
    async getTotalCount(): Promise<number> {
        // لما مفيش نتايج صف الـ pagination بيختفي
        if ((await this.footerRow.count()) === 0) return 0;
        const text = await this.footerRow.innerText();
        return Number(text.match(/of\s+([\d,]+)/)?.[1].replace(/,/g, '') ?? NaN);
    }

    //============= assertions ============
    async expectLoaded() {
        await expect(this.heading).toBeVisible();
        await expect(this.tableHeaders.first()).toBeVisible();
    }

    async expectColumns(headers: string[]) {
        await expect.poll(() => this.getHeaders()).toEqual(expect.arrayContaining(headers));
    }

    // بيستنى لحد ما كل الصفوف تطابق الشرط (عشان الـ debounce والـ API)
    async expectEveryRow<T>(read: () => Promise<T[]>, check: (value: T) => boolean, message: string) {
        await expect
            .poll(async () => {
                const values = await read();
                const bad = values.filter((v) => !check(v));
                return bad.length === 0 ? 'ok' : `${message} — mismatches: ${JSON.stringify(bad.slice(0, 5))}`;
            }, { message, timeout: 15_000 })
            .toBe('ok');
    }

    // كل خلايا العمود = القيمة (بعد normalize)
    async expectColumnEquals(header: string, value: string) {
        await this.expectEveryRow(
            () => this.getColumnValues(header),
            (v) => normalize(v) === normalize(value),
            `every "${header}" cell should be "${value}"`
        );
    }

    // كل خلايا العمود فيها النص (من غير حساسية للحروف الكبيرة)
    async expectColumnContains(header: string, text: string) {
        await this.expectEveryRow(
            () => this.getColumnValues(header),
            (v) => v.toLowerCase().includes(text.toLowerCase()),
            `every "${header}" cell should contain "${text}"`
        );
    }

    // كل تواريخ العمود بين from و to
    async expectColumnDatesBetween(header: string, from: Date, to: Date) {
        await this.expectEveryRow(
            () => this.getColumnValues(header),
            (v) => {
                const d = parseDate(v);
                return d !== null && d >= from && d <= to;
            },
            `every "${header}" date should be between ${toInputDate(from)} and ${toInputDate(to)}`
        );
    }

    async expectNoResults() {
        await expect(this.dataRows).toHaveCount(0, { timeout: 15_000 });
        await expect(this.page.getByText('No results.').first()).toBeVisible();
    }

    async expectHasResults() {
        await expect(this.dataRows.first()).toBeVisible({ timeout: 15_000 });
    }
}
