import { test } from '@playwright/test';
import { useProductsPage, dropdownFilterTest } from '../../pages/filtersetup';

test.describe.configure({ mode: 'serial' });

test.describe('Filter: Stock', () => {
    const ctx = useProductsPage();

    // الفلتر بيقول "In Stock" والجدول بيكتب "Available"
    dropdownFilterTest(ctx, 'Stock', 'Stock', undefined, {
        'In Stock': ['Available'],
        'Out of Stock': ['Unavailable', 'Not Available'],
    });
});
