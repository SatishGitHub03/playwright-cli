import { Locator, Page } from '@playwright/test';

export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly myAccountLink: Locator;
    private readonly registerLink: Locator;
    private readonly loginLink: Locator;
    private readonly logoutLink: Locator;
    private readonly searchInput: Locator;
    private readonly searchButton: Locator;
    private readonly cartButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.myAccountLink = page.locator('#top-links a[data-toggle="dropdown"]');
        this.registerLink = page.locator('#top-links ul.dropdown-menu').getByRole('link', { name: 'Register', exact: true });
        this.loginLink = page.locator('#top-links ul.dropdown-menu').getByRole('link', { name: 'Login', exact: true });
        this.logoutLink = page.locator('#top-links ul.dropdown-menu').getByRole('link', { name: 'Logout', exact: true });
        this.searchInput = page.locator('#search input[name="search"]');
        this.searchButton = page.locator('#search button[type="button"]');
        this.cartButton = page.locator('#cart-total');
    }

    /**
     * Navigates to the application URL.
     * @param url - Application URL
     */
    async navigateTo(url: string): Promise<void> {
        await this.page.goto(url);
    }

    /**
     * Opens the My Account menu.
     */
    async clickMyAccount(): Promise<void> {
        await this.myAccountLink.click();
    }

    /**
     * Opens the registration page from the My Account menu.
     */
    async clickRegister(): Promise<void> {
        await this.registerLink.click();
    }

    /**
     * Opens the login page from the My Account menu.
     */
    async clickLogin(): Promise<void> {
        await this.loginLink.click();
    }

    /**
     * Opens the logout page from the My Account menu.
     */
    async clickLogout(): Promise<void> {
        await this.logoutLink.click();
    }

    /**
     * Searches for a product.
     * @param productName - Product name to search for
     */
    async searchProduct(productName: string): Promise<void> {
        await this.searchInput.fill(productName);
        await this.searchButton.click();
    }

    /**
     * Opens the cart dropdown.
     */
    async clickCartButton(): Promise<void> {
        await this.cartButton.click();
    }
}
