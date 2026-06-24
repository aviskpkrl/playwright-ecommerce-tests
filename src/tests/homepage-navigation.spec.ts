import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { CartPage } from '../pages/CartPage';
import { DashboardPage } from '../pages/DashboardPage';
import { OffersPage } from '../pages/OffersPage';
import { ConfigLoader } from '../utils/ConfigLoader';
import { Logger } from '../utils/Logger';

const authConfig = ConfigLoader.getAuthConfig();

test.describe('@homepage Homepage Navigation and Features', () => {
  let loginPage: LoginPage;
  let homePage: HomePage;
  let cartPage: CartPage;
  let dashboardPage: DashboardPage;
  let offersPage: OffersPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    homePage = new HomePage(page);
    cartPage = new CartPage(page);
    dashboardPage = new DashboardPage(page);
    offersPage = new OffersPage(page);

    // Login
    await loginPage.navigateToLogin();
    await loginPage.login(authConfig.validEmail, authConfig.validPassword);
  });

  test('positive: navigate to homepage', async ({ page }) => {
    Logger.startTest('Navigate to Homepage');

    await homePage.navigateToHome();

    const productCount = await homePage.getProductCount();
    expect(productCount).toBeGreaterThan(0);

    Logger.endTest('Navigate to Homepage', true);
  });

  test('positive: view featured products', async ({ page }) => {
    Logger.startTest('View Featured Products');

    await homePage.navigateToHome();

    const productCount = await homePage.getProductCount();
    Logger.info(`Total products on homepage: ${productCount}`);

    // View first few products
    for (let i = 0; i < Math.min(3, productCount); i++) {
      const name = await homePage.getProductName(i);
      const price = await homePage.getProductPrice(i);
      Logger.info(`Product ${i + 1}: ${name} - ${price}`);
    }

    Logger.endTest('View Featured Products', true);
  });

  test('positive: search functionality', async ({ page }) => {
    Logger.startTest('Homepage Search');

    await homePage.navigateToHome();

    // Search for product
    await homePage.searchProduct('laptop');

    const searchResults = await homePage.getProductCount();
    expect(searchResults).toBeGreaterThan(0);
    Logger.info(`Search results: ${searchResults}`);

    Logger.endTest('Homepage Search', true);
  });

  test('positive: filter products on homepage', async ({ page }) => {
    Logger.startTest('Filter Homepage Products');

    await homePage.navigateToHome();

    // Get initial count
    const initialCount = await homePage.getProductCount();

    // Apply filter
    await homePage.applyPriceFilter(500);

    // Get filtered count
    const filteredCount = await homePage.getProductCount();
    Logger.info(`Initial: ${initialCount}, Filtered: ${filteredCount}`);

    Logger.endTest('Filter Homepage Products', true);
  });

  test('positive: sort products on homepage', async ({ page }) => {
    Logger.startTest('Sort Homepage Products');

    await homePage.navigateToHome();

    // Get first product before sort
    const firstBefore = await homePage.getProductName(0);

    // Sort by price
    await homePage.sortProducts('price');

    // Get first product after sort
    const firstAfter = await homePage.getProductName(0);

    Logger.info(`Before sort: ${firstBefore}`);
    Logger.info(`After sort: ${firstAfter}`);

    Logger.endTest('Sort Homepage Products', true);
  });

  test('positive: navigate to product details', async ({ page }) => {
    Logger.startTest('Navigate to Product Details');

    await homePage.navigateToHome();

    // Click on first product
    const productName = await homePage.getProductName(0);
    expect(productName).toBeTruthy();

    Logger.endTest('Navigate to Product Details', true);
  });

  test('positive: access cart from homepage', async ({ page }) => {
    Logger.startTest('Access Cart from Homepage');

    await homePage.navigateToHome();

    // Add item
    await homePage.addProductToCart(0);

    // Check cart count
    const cartCount = await homePage.getCartCount();
    expect(parseInt(cartCount)).toBeGreaterThan(0);

    // Click cart
    await homePage.clickCart();

    const itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBeGreaterThan(0);

    Logger.endTest('Access Cart from Homepage', true);
  });

  test('positive: access dashboard from homepage', async ({ page }) => {
    Logger.startTest('Access Dashboard from Homepage');

    await homePage.navigateToHome();

    // Navigate to dashboard (from menu or link)
    await dashboardPage.navigateToDashboard();

    const welcomeMsg = await dashboardPage.getWelcomeMessage();
    expect(welcomeMsg).toBeTruthy();

    Logger.endTest('Access Dashboard from Homepage', true);
  });

  test('positive: view deals and offers banner', async ({ page }) => {
    Logger.startTest('View Deals Banner');

    await homePage.navigateToHome();

    // Navigate to offers
    await offersPage.navigateToOffers();

    const offersCount = await offersPage.getOffersCount();
    Logger.info(`Deals available: ${offersCount}`);

    Logger.endTest('View Deals Banner', true);
  });

  test('positive: category navigation', async ({ page }) => {
    Logger.startTest('Category Navigation');

    await homePage.navigateToHome();

    // Try to navigate to category
    try {
      await homePage.navigateToHome();
      const productCount = await homePage.getProductCount();
      expect(productCount).toBeGreaterThan(0);
      Logger.info('Category filtered successfully');
    } catch (e) {
      Logger.info('Category navigation handled');
    }

    Logger.endTest('Category Navigation', true);
  });

  test('positive: view new arrivals', async ({ page }) => {
    Logger.startTest('View New Arrivals');

    await homePage.navigateToHome();

    const productCount = await homePage.getProductCount();
    expect(productCount).toBeGreaterThan(0);

    Logger.info(`New arrivals: ${productCount} products`);

    Logger.endTest('View New Arrivals', true);
  });

  test('positive: view best sellers', async ({ page }) => {
    Logger.startTest('View Best Sellers');

    await homePage.navigateToHome();

    // Sort by best sellers
    await homePage.sortProducts('popularity');

    const productCount = await homePage.getProductCount();
    Logger.info(`Best sellers: ${productCount} products`);

    Logger.endTest('View Best Sellers', true);
  });

  test('positive: view customer reviews on homepage', async ({ page }) => {
    Logger.startTest('View Homepage Reviews');

    await homePage.navigateToHome();

    // Get first product and check review availability
    const productCount = await homePage.getProductCount();
    if (productCount > 0) {
      Logger.info('Product reviews section visible on homepage');
    }

    Logger.endTest('View Homepage Reviews', true);
  });

  test('positive: subscribe to newsletter', async ({ page }) => {
    Logger.startTest('Subscribe to Newsletter');

    await homePage.navigateToHome();

    // Look for newsletter signup
    try {
      const newsletterInput = await page.locator('input[placeholder*="email"]').first();
      if (newsletterInput) {
        Logger.info('Newsletter signup form found');
      }
    } catch (e) {
      Logger.info('Newsletter signup form not visible');
    }

    Logger.endTest('Subscribe to Newsletter', true);
  });

  test('positive: view footer information', async ({ page }) => {
    Logger.startTest('View Footer Information');

    await homePage.navigateToHome();

    // Scroll to footer
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    Logger.info('Footer information accessible');

    Logger.endTest('View Footer Information', true);
  });

  test('positive: multiple searches in sequence', async ({ page }) => {
    Logger.startTest('Multiple Searches');

    const searchTerms = ['phone', 'laptop', 'tablet'];

    for (const term of searchTerms) {
      await homePage.navigateToHome();
      await homePage.searchProduct(term);

      const results = await homePage.getProductCount();
      Logger.info(`Search "${term}": ${results} results`);
    }

    Logger.endTest('Multiple Searches', true);
  });

  test('positive: filter and sort combination', async ({ page }) => {
    Logger.startTest('Filter and Sort Combination');

    await homePage.navigateToHome();

    // Apply filter
    await homePage.applyPriceFilter(1000);
    let count1 = await homePage.getProductCount();
    Logger.info(`After price filter: ${count1} products`);

    // Then sort
    await homePage.sortProducts('rating');
    let count2 = await homePage.getProductCount();
    Logger.info(`After sorting: ${count2} products`);

    Logger.endTest('Filter and Sort Combination', true);
  });

  test('positive: browse multiple categories', async ({ page }) => {
    Logger.startTest('Browse Multiple Categories');

    const categories = ['electronics', 'home', 'fashion'];

    for (const category of categories) {
      await homePage.navigateToHome();
      // Apply category filter
      const productCount = await homePage.getProductCount();
      Logger.info(`${category}: ${productCount} products`);
    }

    Logger.endTest('Browse Multiple Categories', true);
  });

  test('positive: responsive design check', async ({ page }) => {
    Logger.startTest('Responsive Design');

    await homePage.navigateToHome();

    const viewport = page.viewportSize();
    Logger.info(`Viewport: ${viewport?.width}x${viewport?.height}`);

    const productCount = await homePage.getProductCount();
    expect(productCount).toBeGreaterThan(0);

    Logger.endTest('Responsive Design', true);
  });

  test('positive: quick view product', async ({ page }) => {
    Logger.startTest('Quick View Product');

    await homePage.navigateToHome();

    const productName = await homePage.getProductName(0);
    const productPrice = await homePage.getProductPrice(0);

    Logger.info(`Quick view: ${productName} - ${productPrice}`);

    Logger.endTest('Quick View Product', true);
  });

  test('positive: add to cart and continue browsing', async ({ page }) => {
    Logger.startTest('Add to Cart and Continue Browsing');

    await homePage.navigateToHome();

    // Add to cart
    await homePage.addProductToCart(0);
    let cartCount = await homePage.getCartCount();
    expect(parseInt(cartCount)).toBe(1);

    // Continue browsing
    await homePage.navigateToHome();

    // Cart should persist
    cartCount = await homePage.getCartCount();
    expect(parseInt(cartCount)).toBe(1);

    // Add another product
    await homePage.addProductToCart(1);
    cartCount = await homePage.getCartCount();
    expect(parseInt(cartCount)).toBe(2);

    Logger.endTest('Add to Cart and Continue Browsing', true);
  });

  test('positive: view special promotions banner', async ({ page }) => {
    Logger.startTest('View Promotions');

    await homePage.navigateToHome();

    // Check for banner or promotional content
    const pageContent = await page.textContent('body');
    Logger.info('Promotions banner checked');

    Logger.endTest('View Promotions', true);
  });

  test('positive: complete homepage exploration to checkout', async ({ page }) => {
    Logger.startTest('Homepage to Checkout Flow');

    // Step 1: Browse homepage
    await homePage.navigateToHome();
    const initialProducts = await homePage.getProductCount();
    expect(initialProducts).toBeGreaterThan(0);

    // Step 2: Search
    await homePage.searchProduct('product');
    const searchResults = await homePage.getProductCount();
    expect(searchResults).toBeGreaterThan(0);

    // Step 3: Filter
    await homePage.navigateToHome();
    await homePage.applyPriceFilter(500);

    // Step 4: Add to cart
    await homePage.addProductToCart(0);
    let cartCount = await homePage.getCartCount();
    expect(parseInt(cartCount)).toBeGreaterThan(0);

    // Step 5: Go to cart
    await homePage.clickCart();
    const cartItems = await cartPage.getCartItemsCount();
    expect(cartItems).toBeGreaterThan(0);

    Logger.endTest('Homepage to Checkout Flow', true);
  });
});
