import { Locator, Page } from '@playwright/test';

export class LoginPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly email: Locator;
    private readonly password: Locator;
    private readonly loginButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.heading = page.getByRole('heading', { name: 'Returning Customer', exact: true });
        this.email = page.locator('#input-email');
        this.password = page.locator('#input-password');
        this.loginButton = page.locator('input[type="submit"][value="Login"]');
    }

    /**
     * Verifies the login page is displayed.
     * @returns Promise<boolean> - true when the login page is displayed
     */
    async isLoginPageDisplayed(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /**
     * Logs in with customer credentials.
     * @param email - Customer email
     * @param password - Customer password
     */
    async login(email: string, password: string): Promise<void> {
        await this.email.fill(email);
        await this.password.fill(password);
        await this.loginButton.click();
    }
}
