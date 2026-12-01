import { type Locator, type Page } from '@playwright/test';
import { ListPage } from './listpage';

export class ActivityRecordingPage extends ListPage {
    //============= locators ==============
    readonly searchInput: Locator;
    readonly ipInput: Locator;
    readonly scopeDropdown: Locator;
    readonly actionDropdown: Locator;
    readonly targetTypeDropdown: Locator;
    readonly fromDate: Locator;
    readonly toDate: Locator;

    //============= constructor ===========
    constructor(page: Page) {
        super(page, '/activity-recording', 'Activity Recording');

        this.searchInput = this.textInput('Enter full search keyword...');
        this.ipInput = this.textInput('Enter full IP address...');
        this.scopeDropdown = this.labeledDropdown('Scope');
        this.actionDropdown = this.labeledDropdown('Action');
        this.targetTypeDropdown = this.labeledDropdown('Target Type');
        this.fromDate = this.labeledDate('From Date');
        this.toDate = this.labeledDate('To Date');
    }

    //============= actions ===============
    async openFromMenu() {
        await super.openFromMenu('Activity Recording');
    }
}
