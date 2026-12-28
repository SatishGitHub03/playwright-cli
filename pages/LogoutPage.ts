import { Locator, Page } from '@playwright/test';

export class LogoutPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly continueLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.heading = page.getByRole('heading', { name: 'Account Logout', exact: true });
        this.continueLink = page.getByRole('link', { name: 'Continue', exact: true });
    }

    /**
     * Verifies logout confirmation.
     * @returns Promise<boolean> - true when logout confirmation is visible
     */
    async isLogoutConfirmationVisible(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /**
     * Continues to the home page.
     */
    async clickContinue(): Promise<void> {
        await this.continueLink.click();
    }
}
