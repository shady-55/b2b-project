import { type Page } from '@playwright/test';
import { ListPage } from './listpage';

export class AccountantPage extends ListPage {
    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/accountant', 'Accountant Dashboard');
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Accountant');
    }

    // "$1,234.50" → 1234.5
    async getSales(): Promise<number[]> {
        return (await this.getColumnValues('Sales')).map((v) => Number(v.replace(/[^0-9.-]/g, '')));
    }
}
