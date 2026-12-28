import { Locator, Page } from '@playwright/test';

export class AccountPage {
    private readonly page: Page;

    // Locators
    private readonly createdHeading: Locator;
    private readonly accountHeading: Locator;
    private readonly editAccountLink: Locator;
    private readonly continueLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.createdHeading = page.getByRole('heading', { name: 'Your Account Has Been Created!', exact: true });
        this.accountHeading = page.locator('#content').getByRole('heading', { name: 'My Account', exact: true });
        this.editAccountLink = page.getByRole('link', { name: 'Edit your account information', exact: true });
        this.continueLink = page.getByRole('link', { name: 'Continue', exact: true });
    }

    /**
     * Verifies the account-created confirmation.
     * @returns Promise<boolean> - true when the confirmation is visible
     */
    async isAccountCreatedConfirmationVisible(): Promise<boolean> {
        return await this.createdHeading.isVisible();
    }

    /**
     * Verifies the authenticated account area.
     * @returns Promise<boolean> - true when account navigation is visible
     */
    async isMyAccountPageDisplayed(): Promise<boolean> {
        return await this.accountHeading.isVisible() && await this.editAccountLink.isVisible();
    }

    /**
     * Continues from account-created confirmation.
     */
    async continueFromCreatedPage(): Promise<void> {
        await this.continueLink.click();
    }
}
