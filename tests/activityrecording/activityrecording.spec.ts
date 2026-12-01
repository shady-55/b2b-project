import { test } from '@playwright/test';
import { ActivityRecordingPage } from '../pages/activityrecordingpage';
import { daysAgo } from '../pages/listpage';
import { dropdownFilterTest, noResultsSearchTest, paginationTests } from '../pages/listtests';
import { credentials } from '../testdata/env';

// الجلسة جاهزة من auth.setup.ts (من غير login ولا OTP)
const open = async (page) => {
    const activityPage = new ActivityRecordingPage(page);
    await activityPage.goto();
    return activityPage;
};

test.describe('Activity Recording', () => {
    test('open activity recording from side menu', async ({ page }) => {
        const activityPage = new ActivityRecordingPage(page);
        await activityPage.openFromMenu();
        await activityPage.expectColumns(['Actor', 'Role', 'Activity', 'Action', 'Scope', 'Target Type', 'IP Address', 'Timestamp']);
    });

    // كل login بيتسجل، فالـ login بتاع auth.setup لازم يكون موجود
    test('search by my email shows my login activity', async ({ page }) => {
        const activityPage = await open(page);

        await activityPage.fill(activityPage.searchInput, credentials.email);

        await activityPage.expectHasResults();
        await activityPage.expectColumnContains('Actor', credentials.email);
    });

    test('filter by IP address', async ({ page }) => {
        const activityPage = await open(page);
        const ip = (await activityPage.getColumnValues('IP Address')).find((v) => /^\d+\.\d+\.\d+\.\d+$/.test(v));
        test.skip(!ip, 'no IP on first page');
        console.log('Filtering by IP:', ip);

        await activityPage.fill(activityPage.ipInput, ip!);

        await activityPage.expectHasResults();
        await activityPage.expectColumnEquals('IP Address', ip!);
    });

    // الاختيارات كتير والجدول تقيل، فبنجرب أول 4 بس
    dropdownFilterTest(open, 'Scope', (p) => p.scopeDropdown, 'Scope', { limit: 4 });

    dropdownFilterTest(open, 'Action', (p) => p.actionDropdown, 'Action', { limit: 4 });

    dropdownFilterTest(open, 'Target Type', (p) => p.targetTypeDropdown, 'Target Type', { limit: 4 });

    test('filter by date (last 7 days)', async ({ page }) => {
        const activityPage = await open(page);
        const from = daysAgo(7);
        const to = daysAgo(0);

        await activityPage.setDateRange(activityPage.fromDate, activityPage.toDate, from, to);

        await activityPage.expectColumnDatesBetween('Timestamp', from, to);
    });

    noResultsSearchTest(open, (p) => p.ipInput);

    paginationTests(open);
});
