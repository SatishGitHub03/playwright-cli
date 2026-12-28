import { Locator, Page } from '@playwright/test';

export class RegistrationPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly firstName: Locator;
    private readonly lastName: Locator;
    private readonly email: Locator;
    private readonly telephone: Locator;
    private readonly password: Locator;
    private readonly passwordConfirmation: Locator;
    private readonly privacyPolicy: Locator;
    private readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.heading = page.getByRole('heading', { name: 'Register Account', exact: true });
        this.firstName = page.locator('#input-firstname');
        this.lastName = page.locator('#input-lastname');
        this.email = page.locator('#input-email');
        this.telephone = page.locator('#input-telephone');
        this.password = page.locator('#input-password');
        this.passwordConfirmation = page.locator('#input-confirm');
        this.privacyPolicy = page.locator('input[name="agree"]');
        this.continueButton = page.locator('input[type="submit"][value="Continue"]');
    }

    /**
     * Verifies the registration page is displayed.
     * @returns Promise<boolean> - true when the page is displayed
     */
    async isRegistrationPageDisplayed(): Promise<boolean> {
        await this.heading.waitFor({ state: 'visible' });
        return await this.heading.isVisible();
    }

    /**
     * Registers a customer.
     * @param customer - Generated customer registration data
     */
    async register(customer: {
        firstName: string;
        lastName: string;
        email: string;
        telephone: string;
        password: string;
    }): Promise<void> {
        await this.firstName.fill(customer.firstName);
        await this.lastName.fill(customer.lastName);
        await this.email.fill(customer.email);
        await this.telephone.fill(customer.telephone);
        await this.password.fill(customer.password);
        await this.passwordConfirmation.fill(customer.password);
        await this.privacyPolicy.check();
        await this.continueButton.click();
    }
}
