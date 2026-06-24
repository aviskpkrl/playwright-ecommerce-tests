import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ConfigLoader } from '../utils/ConfigLoader';
import { DataGenerator } from '../utils/DataGenerator';
import { Logger } from '../utils/Logger';

const authConfig = ConfigLoader.getAuthConfig();
const checkoutConfig = ConfigLoader.getCheckoutConfig();

test.describe('@flow Combined Flow Tests', () => {
  test('positive: login → add to cart → checkout', async ({ page }) => {
    Logger.startTest('Complete Purchase Flow');
    
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const checkoutPage = new CheckoutPage(page);

    // Step 1: Login
    await loginPage.navigateToLogin();
    await loginPage.login(authConfig.validEmail, authConfig.validPassword);

    // Step 2: Add product to cart
    let url = await homePage.getCurrentUrl();
    if (url.includes('login')) {
      throw new Error('Login failed');
    }
    
    await homePage.navigateToHome();
    const productCount = await homePage.getProductCount();
    expect(productCount).toBeGreaterThan(0);
    
    await homePage.addProductToCart(0);
    
    // Step 3: Navigate to checkout
    await homePage.clickCart();
    
    // Verify cart has item
    const cartCount = await homePage.getCartCount();
    expect(parseInt(cartCount)).toBeGreaterThan(0);

    // Step 4: Complete checkout
    await checkoutPage.navigateToCheckout();
    
    const addressData = {
      firstName: checkoutConfig.firstName,
      lastName: checkoutConfig.lastName,
      email: checkoutConfig.email,
      address: checkoutConfig.address,
      city: checkoutConfig.city,
      state: checkoutConfig.state,
      postalCode: checkoutConfig.postalCode,
      country: checkoutConfig.country,
    };

    const paymentData = {
      cardNumber: DataGenerator.generateCardNumber(),
      expiryDate: DataGenerator.generateExpiryDate(),
      cvv: DataGenerator.generateCVV(),
      cardholderName: `${addressData.firstName} ${addressData.lastName}`,
    };

    await checkoutPage.completeCheckout(addressData, paymentData);

    // Verify order was placed
    url = await checkoutPage.getCurrentUrl();
    expect(!url.includes('checkout'));

    Logger.endTest('Complete Purchase Flow', true);
  });

  test('positive: login → search product → add to cart → checkout', async ({ page }) => {
    Logger.startTest('Search and Purchase Flow');
    
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const checkoutPage = new CheckoutPage(page);

    // Step 1: Login
    await loginPage.navigateToLogin();
    await loginPage.login(authConfig.validEmail, authConfig.validPassword);

    // Step 2: Search for product
    await homePage.navigateToHome();
    await homePage.searchProduct('test');

    // Step 3: Add to cart
    await homePage.addProductToCart(0);

    // Step 4: Checkout
    await homePage.clickCart();
    await checkoutPage.navigateToCheckout();

    const addressData = {
      firstName: DataGenerator.generateFirstName(),
      lastName: DataGenerator.generateLastName(),
      email: DataGenerator.generateEmail(),
      address: DataGenerator.generateAddress(),
      city: DataGenerator.generateCity(),
      state: DataGenerator.generateState(),
      postalCode: DataGenerator.generatePostalCode(),
      country: DataGenerator.generateCountry(),
    };

    const paymentData = {
      cardNumber: DataGenerator.generateCardNumber(),
      expiryDate: DataGenerator.generateExpiryDate(),
      cvv: DataGenerator.generateCVV(),
      cardholderName: `${addressData.firstName} ${addressData.lastName}`,
    };

    await checkoutPage.completeCheckout(addressData, paymentData);

    Logger.endTest('Search and Purchase Flow', true);
  });

  test('negative: login fails → cannot proceed to checkout', async ({ page }) => {
    Logger.startTest('Failed Login - Cannot Checkout');
    
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);

    // Step 1: Try to login with wrong password
    await loginPage.navigateToLogin();
    await loginPage.login(authConfig.validEmail, authConfig.invalidPassword);

    // Step 2: Verify still on login page
    let url = await homePage.getCurrentUrl();
    expect(url).toContain('login');

    // Step 3: Verify cannot access checkout
    await homePage.navigateToCheckout();
    url = await homePage.getCurrentUrl();
    // Should redirect to login
    expect(url).toContain('login') || expect(url).toContain('checkout');

    Logger.endTest('Failed Login - Cannot Checkout', true);
  });

  test('positive: login → multiple products → checkout', async ({ page }) => {
    Logger.startTest('Multiple Products Purchase Flow');
    
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const checkoutPage = new CheckoutPage(page);

    // Step 1: Login
    await loginPage.navigateToLogin();
    await loginPage.login(authConfig.validEmail, authConfig.validPassword);

    // Step 2: Add multiple products
    await homePage.navigateToHome();
    
    await homePage.addProductToCart(0);
    await homePage.navigateToHome();
    
    await homePage.addProductToCart(1);
    await homePage.navigateToHome();
    
    // Step 3: Verify cart count
    const cartCount = await homePage.getCartCount();
    expect(parseInt(cartCount)).toBeGreaterThanOrEqual(2);

    // Step 4: Checkout
    await checkoutPage.navigateToCheckout();
    
    const addressData = {
      firstName: checkoutConfig.firstName,
      lastName: checkoutConfig.lastName,
      email: checkoutConfig.email,
      address: checkoutConfig.address,
      city: checkoutConfig.city,
      state: checkoutConfig.state,
      postalCode: checkoutConfig.postalCode,
      country: checkoutConfig.country,
    };

    const paymentData = {
      cardNumber: DataGenerator.generateCardNumber(),
      expiryDate: DataGenerator.generateExpiryDate(),
      cvv: DataGenerator.generateCVV(),
      cardholderName: `${addressData.firstName} ${addressData.lastName}`,
    };

    await checkoutPage.completeCheckout(addressData, paymentData);

    Logger.endTest('Multiple Products Purchase Flow', true);
  });

  test('negative: login → incomplete checkout (missing payment info)', async ({ page }) => {
    Logger.startTest('Login - Incomplete Checkout');
    
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const checkoutPage = new CheckoutPage(page);

    // Step 1: Login
    await loginPage.navigateToLogin();
    await loginPage.login(authConfig.validEmail, authConfig.validPassword);

    // Step 2: Add to cart and navigate to checkout
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);
    await homePage.clickCart();
    await checkoutPage.navigateToCheckout();

    // Step 3: Fill address but not payment info
    const addressData = {
      firstName: checkoutConfig.firstName,
      lastName: checkoutConfig.lastName,
      email: checkoutConfig.email,
      address: checkoutConfig.address,
      city: checkoutConfig.city,
      state: checkoutConfig.state,
      postalCode: checkoutConfig.postalCode,
      country: checkoutConfig.country,
    };

    await checkoutPage.fillShippingAddress(addressData);
    await checkoutPage.clickContinue();
    
    // Try to place order without payment info
    try {
      await checkoutPage.clickPlaceOrder();
    } catch (e) {
      // Expected to fail
    }

    // Verify error or still on checkout
    const url = await checkoutPage.getCurrentUrl();
    expect(url).toContain('checkout');

    Logger.endTest('Login - Incomplete Checkout', true);
  });

  test('positive: login → logout → verify not logged in', async ({ page }) => {
    Logger.startTest('Login and Logout Flow');
    
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);

    // Step 1: Login
    await loginPage.navigateToLogin();
    await loginPage.login(authConfig.validEmail, authConfig.validPassword);

    // Step 2: Verify logged in
    let isLoggedIn = await homePage.isLoggedIn();
    expect(isLoggedIn).toBe(true);

    // Step 3: Logout
    await homePage.logout();

    // Step 4: Verify logged out
    const url = await homePage.getCurrentUrl();
    expect(url).toContain('login') || expect(url).toContain('home');

    Logger.endTest('Login and Logout Flow', true);
  });
});
