import { Locator, Page } from '@playwright/test';

export class SearchResultsPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly content: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.heading = page.getByRole('heading', { name: 'Search -', exact: false });
        this.content = page.locator('#content');
    }

    /**
     * Verifies search results are displayed.
     * @returns Promise<boolean> - true when the search page is visible
     */
    async isSearchResultsPageDisplayed(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /**
     * Opens a product from search results.
     * @param productName - Product name to open
     */
    async clickProduct(productName: string): Promise<void> {
        await this.content.getByRole('link', { name: productName, exact: true }).first().click();
    }
}
