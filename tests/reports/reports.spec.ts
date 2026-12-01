import { test, expect } from '@playwright/test';
import { ReportsPage, type ReportName } from '../pages/reportspage';
import { parseDate } from '../pages/listpage';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const reports: { name: ReportName; columns: string[]; dateColumn: string }[] = [
    { name: 'Order Reports', columns: ['Order ID', 'Customer', 'Date', 'Status', 'Amount'], dateColumn: 'Date' },
    { name: 'User Reports', columns: ['Name', 'Email', 'User Type', 'Last Active', 'Total Orders'], dateColumn: '' },
    { name: 'Finance Reports', columns: ['Transaction ID', 'User', 'Type', 'Payment Method', 'Date', 'Amount'], dateColumn: 'Date' },
];

for (const report of reports) {
    test.describe(`Reports: ${report.name}`, () => {
        test(`open ${report.name} from side menu`, async ({ page }) => {
            const reportsPage = new ReportsPage(page, report.name);
            await reportsPage.openFromMenu();
            await reportsPage.expectColumns(report.columns);
        });

        test('recent table shows at most 5 rows', async ({ page }) => {
            const reportsPage = new ReportsPage(page, report.name);
            await reportsPage.goto();
            await reportsPage.expectHasResults();
            expect(await reportsPage.dataRows.count()).toBeLessThanOrEqual(5);
        });

        if (report.dateColumn) {
            test('recent rows are newest first', async ({ page }) => {
                const reportsPage = new ReportsPage(page, report.name);
                await reportsPage.goto();
                await reportsPage.expectHasResults();

                const dates = (await reportsPage.getColumnValues(report.dateColumn)).map((d) => parseDate(d)!.getTime());
                const sorted = [...dates].sort((a, b) => b - a);
                expect(dates, 'dates should be sorted newest first').toEqual(sorted);
            });
        }
    });
}

test('Reports: amounts in order reports are positive numbers', async ({ page }) => {
    const reportsPage = new ReportsPage(page, 'Order Reports');
    await reportsPage.goto();
    await reportsPage.expectEveryRow(
        async () => (await reportsPage.getColumnValues('Amount')).map((v) => Number(v.replace(/[^0-9.-]/g, ''))),
        (v) => !isNaN(v) && v >= 0,
        'amount should be a number >= 0'
    );
});
