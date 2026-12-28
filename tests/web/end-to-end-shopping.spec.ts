import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

/**
 * Test Case: Complete OpenCart customer shopping journey
 *
 * Tags: @master @sanity @regression @web @e2e
 *
 * Steps:
 * 1) Register a new customer
 * 2) Log out and log back in
 * 3) Search for and open a known product
 * 4) Add the product to the cart
 * 5) Validate product, quantity, price, and totals
 * 6) Verify the journey finishes without page errors
 */
test('End-to-end shopping journey @master @sanity @regression @web @e2e', async ({
    homePage,
    registrationPage,
    accountPage,
    logoutPage,
    loginPage,
    searchResultsPage,
    productPage,
    cartPage,
    page,
}) => {
    const customer = Helper.generateCustomerRegistrationData();
    const product = Helper.getProductDetails();
    const pageErrors: string[] = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    await test.step('1) Register a new customer', async () => {
        await homePage.clickMyAccount();
        await homePage.clickRegister();
        expect(await registrationPage.isRegistrationPageDisplayed()).toBe(true);

        await registrationPage.register(customer);
        expect(await accountPage.isAccountCreatedConfirmationVisible()).toBe(true);
        await accountPage.continueFromCreatedPage();
        expect(await accountPage.isMyAccountPageDisplayed()).toBe(true);
    });

    await test.step('2) Log out and log back in', async () => {
        await homePage.clickMyAccount();
        await homePage.clickLogout();
        expect(await logoutPage.isLogoutConfirmationVisible()).toBe(true);
        await logoutPage.clickContinue();

        await homePage.clickMyAccount();
        await homePage.clickLogin();
        expect(await loginPage.isLoginPageDisplayed()).toBe(true);
        await loginPage.login(customer.email, customer.password);
        expect(await accountPage.isMyAccountPageDisplayed()).toBe(true);
    });

    await test.step('3) Search for and open the known product', async () => {
        await homePage.searchProduct(product.productName);
        expect(await searchResultsPage.isSearchResultsPageDisplayed()).toBe(true);

        await searchResultsPage.clickProduct(product.productName);
        expect(await productPage.isProductDetailsDisplayed(product.productName)).toBe(true);
    });

    await test.step('4) Add the product to the cart', async () => {
        await productPage.addToCart(product.productQuantity);
        await productPage.clickShoppingCart();
    });

    await test.step('5) Validate product, quantity, price, and totals', async () => {
        expect(await cartPage.isCartPageDisplayed()).toBe(true);
        expect(await cartPage.isProductInCart(product.productName, product.productQuantity)).toBe(true);

        const prices = await cartPage.getCartPrices(product.productName);
        expect(prices.unitPrice).toBe(product.totalPrice);
        expect(prices.lineTotal).toBe(product.totalPrice);

        const totals = await cartPage.getCartTotals();
        expect(totals.some(line => line.includes(product.totalPrice))).toBe(true);
    });

    await test.step('6) Verify the journey finishes without page errors', async () => {
        expect(page.url()).toContain('/index.php?route=checkout/cart');
        const pageText = await page.locator('body').innerText();
        expect(pageText).not.toContain('Notice');
        expect(pageText).not.toContain('Warning');
        expect(pageErrors).toEqual([]);
    });

    console.log('✅ End-to-end shopping journey completed successfully!');
});
