import { Locator, Page } from '@playwright/test';

export class CartPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly cartTable: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.heading = page.getByRole('heading', { name: /Shopping Cart/i });
        this.cartTable = page.locator('#content .table-responsive table');
    }

    /**
     * Verifies the shopping cart page is displayed.
     * @returns Promise<boolean> - true when the cart is visible
     */
    async isCartPageDisplayed(): Promise<boolean> {
        await this.heading.waitFor({ state: 'visible' });
        return await this.heading.isVisible();
    }

    /**
     * Verifies a product row in the cart.
     * @param productName - Expected product name
     * @param quantity - Expected quantity
     * @returns Promise<boolean> - true when product and quantity match
     */
    async isProductInCart(productName: string, quantity: string): Promise<boolean> {
        const row = this.cartTable.locator('tbody tr').filter({ hasText: productName });
        if (await row.count() !== 1) {
            return false;
        }
        const quantityInput = row.locator('input[name^="quantity"]');
        return await quantityInput.inputValue() === quantity;
    }

    /**
     * Gets the cart unit price and line total for a product.
     * @param productName - Product name in the cart
     * @returns Promise<{ unitPrice: string; lineTotal: string }> - Cart prices
     */
    async getCartPrices(productName: string): Promise<{ unitPrice: string; lineTotal: string }> {
        const row = this.cartTable.locator('tbody tr').filter({ hasText: productName }).first();
        const cells = row.locator('td');
        return {
            unitPrice: (await cells.nth(4).innerText()).trim(),
            lineTotal: (await cells.nth(5).innerText()).trim(),
        };
    }

    /**
     * Gets the cart total label and amount.
     * @returns Promise<string[]> - Total table text
     */
    async getCartTotals(): Promise<string[]> {
        const totalsTable = this.page.locator('#content table.table-bordered').last();
        return await totalsTable.locator('tr').allInnerTexts();
    }
}
