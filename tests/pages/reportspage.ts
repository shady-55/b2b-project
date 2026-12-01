import { type Page } from '@playwright/test';
import { ListPage } from './listpage';

export type ReportName = 'Order Reports' | 'User Reports' | 'Finance Reports';

const reportUrls: Record<ReportName, string> = {
    'Order Reports': '/reports/orders',
    'User Reports': '/reports/users',
    'Finance Reports': '/reports/finance',
};

// Reports → Order / User / Finance Reports (كل صفحة فيها جدول آخر 5 عمليات)
export class ReportsPage extends ListPage {
    //============= variables =============
    readonly reportName: ReportName;

    //============= constructor ===========
    constructor(page: Page, reportName: ReportName) {
        super(page, reportUrls[reportName], reportName);
        this.reportName = reportName;
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Reports', this.reportName);
    }
}
