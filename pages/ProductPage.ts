import { Locator, Page } from '@playwright/test';

export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly productHeading: Locator;
    private readonly quantity: Locator;
    private readonly addToCartButton: Locator;
    private readonly successAlert: Locator;
    private readonly shoppingCartLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.productHeading = page.locator('#content h1');
        this.quantity = page.locator('#input-quantity');
        this.addToCartButton = page.locator('#button-cart');
        this.successAlert = page.locator('.alert-success');
        this.shoppingCartLink = page.locator('.alert-success').getByRole('link', { name: 'shopping cart', exact: true });
    }

    /**
     * Verifies product details are displayed.
     * @param productName - Expected product name
     * @returns Promise<boolean> - true when details match
     */
    async isProductDetailsDisplayed(productName: string): Promise<boolean> {
        return await this.productHeading.innerText().then(text => text.trim() === productName);
    }

    /**
     * Adds the product to the cart.
     * @param quantity - Requested quantity
     * @returns Promise<void>
     */
    async addToCart(quantity: string): Promise<void> {
        await this.quantity.fill(quantity);
        await this.addToCartButton.click();
        await this.successAlert.waitFor({ state: 'visible' });
    }

    /**
     * Opens the shopping cart.
     */
    async clickShoppingCart(): Promise<void> {
        await this.shoppingCartLink.click();
    }
}
