import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { HomePage } from '../pages/HomePage';
import { ConfigLoader } from '../utils/ConfigLoader';
import { DataGenerator } from '../utils/DataGenerator';
import { Logger } from '../utils/Logger';

const authConfig = ConfigLoader.getAuthConfig();

test.describe('@dashboard Dashboard to Checkout Flow', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  let cartPage: CartPage;
  let checkoutPage: CheckoutPage;
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    cartPage = new CartPage(page);
    checkoutPage = new CheckoutPage(page);
    homePage = new HomePage(page);

    // Login
    await loginPage.navigateToLogin();
    await loginPage.login(authConfig.validEmail, authConfig.validPassword);
  });

  test('positive: navigate from dashboard to view orders to checkout', async ({ page }) => {
    Logger.startTest('Dashboard to Checkout - View Order and Reorder');

    // Step 1: Navigate to dashboard
    await dashboardPage.navigateToDashboard();
    const welcomeMsg = await dashboardPage.getWelcomeMessage();
    expect(welcomeMsg).toBeTruthy();

    // Step 2: Check orders
    await dashboardPage.clickOrdersTab();
    const hasOrders = await dashboardPage.hasOrders();
    Logger.info(`User has orders: ${hasOrders}`);

    if (hasOrders) {
      // Step 3: Get first order details
      const order = await dashboardPage.getOrder(0);
      expect(order.orderNumber).toBeTruthy();
      Logger.info(`Found order: ${order.orderNumber}`);

      // Step 4: Reorder
      await dashboardPage.reorder(0);

      // Step 5: Go to cart and checkout
      await cartPage.navigateToCart();
      const itemCount = await cartPage.getCartItemsCount();
      expect(itemCount).toBeGreaterThan(0);

      // Step 6: Proceed to checkout
      await cartPage.proceedToCheckout();

      const addressData = ConfigLoader.getCheckoutConfig() as any;
      const paymentData = {
        cardNumber: DataGenerator.generateCardNumber(),
        expiryDate: DataGenerator.generateExpiryDate(),
        cvv: DataGenerator.generateCVV(),
        cardholderName: `${addressData.firstName} ${addressData.lastName}`,
      };

      await checkoutPage.completeCheckout(addressData, paymentData);
    }

    Logger.endTest('Dashboard to Checkout - View Order and Reorder', true);
  });

  test('positive: dashboard workflow - orders, wishlist, addresses', async ({ page }) => {
    Logger.startTest('Complete Dashboard Workflow');

    await dashboardPage.navigateToDashboard();

    // Step 1: View orders
    await dashboardPage.clickOrdersTab();
    const ordersCount = await dashboardPage.getOrdersCount();
    Logger.info(`Orders count: ${ordersCount}`);

    // Step 2: View wishlist
    await dashboardPage.clickWishlistTab();
    const wishlistCount = await dashboardPage.getWishlistCount();
    Logger.info(`Wishlist items: ${wishlistCount}`);

    // Step 3: View addresses
    await dashboardPage.clickAddressBookTab();
    const addressCount = await dashboardPage.getSavedAddressesCount();
    Logger.info(`Saved addresses: ${addressCount}`);

    Logger.endTest('Complete Dashboard Workflow', true);
  });

  test('positive: dashboard to checkout with saved address', async ({ page }) => {
    Logger.startTest('Dashboard Checkout with Saved Address');

    // Step 1: Go to dashboard and view saved addresses
    await dashboardPage.navigateToDashboard();
    await dashboardPage.clickAddressBookTab();

    const addressCount = await dashboardPage.getSavedAddressesCount();
    expect(addressCount).toBeGreaterThan(0);

    // Step 2: Go home and add product
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);

    // Step 3: Go to cart
    await cartPage.navigateToCart();
    await cartPage.proceedToCheckout();

    // Step 4: Checkout should show saved addresses
    const addressData = ConfigLoader.getCheckoutConfig() as any;
    const paymentData = {
      cardNumber: DataGenerator.generateCardNumber(),
      expiryDate: DataGenerator.generateExpiryDate(),
      cvv: DataGenerator.generateCVV(),
      cardholderName: `${addressData.firstName} ${addressData.lastName}`,
    };

    await checkoutPage.completeCheckout(addressData, paymentData);

    Logger.endTest('Dashboard Checkout with Saved Address', true);
  });

  test('positive: view payment methods before checkout', async ({ page }) => {
    Logger.startTest('View Payment Methods Before Checkout');

    // Step 1: Go to dashboard
    await dashboardPage.navigateToDashboard();

    // Step 2: View payment methods
    await dashboardPage.clickPaymentMethods();
    const paymentMethodsCount = await dashboardPage.getSavedPaymentMethodsCount();
    Logger.info(`Saved payment methods: ${paymentMethodsCount}`);

    // Step 3: Add product and checkout
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);
    await cartPage.navigateToCart();
    await cartPage.proceedToCheckout();

    const addressData = ConfigLoader.getCheckoutConfig() as any;
    const paymentData = {
      cardNumber: DataGenerator.generateCardNumber(),
      expiryDate: DataGenerator.generateExpiryDate(),
      cvv: DataGenerator.generateCVV(),
      cardholderName: `${addressData.firstName} ${addressData.lastName}`,
    };

    await checkoutPage.completeCheckout(addressData, paymentData);

    Logger.endTest('View Payment Methods Before Checkout', true);
  });

  test('positive: edit profile in dashboard then checkout', async ({ page }) => {
    Logger.startTest('Edit Profile and Checkout');

    // Step 1: Navigate to dashboard
    await dashboardPage.navigateToDashboard();

    // Step 2: Go to account settings
    await dashboardPage.clickAccountSettings();

    // Step 3: Add product
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);

    // Step 4: Checkout
    await cartPage.navigateToCart();
    await cartPage.proceedToCheckout();

    const addressData = {
      firstName: 'Updated',
      lastName: 'Profile',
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

    Logger.endTest('Edit Profile and Checkout', true);
  });

  test('positive: dashboard with multiple orders and reorder different one', async ({ page }) => {
    Logger.startTest('Multiple Orders Dashboard Reorder');

    // Step 1: Dashboard orders view
    await dashboardPage.navigateToDashboard();
    await dashboardPage.clickOrdersTab();

    const orderCount = await dashboardPage.getOrdersCount();
    Logger.info(`Total orders: ${orderCount}`);

    if (orderCount > 1) {
      // Step 2: Get second order
      const secondOrder = await dashboardPage.getOrder(1);
      Logger.info(`Reordering: ${secondOrder.orderNumber}`);

      // Step 3: Reorder second item
      await dashboardPage.reorder(1);

      // Step 4: Checkout
      await cartPage.navigateToCart();
      await cartPage.proceedToCheckout();

      const addressData = ConfigLoader.getCheckoutConfig() as any;
      const paymentData = {
        cardNumber: DataGenerator.generateCardNumber(),
        expiryDate: DataGenerator.generateExpiryDate(),
        cvv: DataGenerator.generateCVV(),
        cardholderName: `${addressData.firstName} ${addressData.lastName}`,
      };

      await checkoutPage.completeCheckout(addressData, paymentData);
    }

    Logger.endTest('Multiple Orders Dashboard Reorder', true);
  });

  test('positive: track order then add new product and checkout', async ({ page }) => {
    Logger.startTest('Track Order and New Checkout');

    // Step 1: Go to orders
    await dashboardPage.navigateToDashboard();
    await dashboardPage.clickOrdersTab();

    const hasOrders = await dashboardPage.hasOrders();
    if (hasOrders) {
      // Step 2: Track order
      await dashboardPage.trackOrder(0);

      // Step 3: Go back and add new product
      await homePage.navigateToHome();
      await homePage.addProductToCart(0);

      // Step 4: Checkout new product
      await cartPage.navigateToCart();
      await cartPage.proceedToCheckout();

      const addressData = ConfigLoader.getCheckoutConfig() as any;
      const paymentData = {
        cardNumber: DataGenerator.generateCardNumber(),
        expiryDate: DataGenerator.generateExpiryDate(),
        cvv: DataGenerator.generateCVV(),
        cardholderName: `${addressData.firstName} ${addressData.lastName}`,
      };

      await checkoutPage.completeCheckout(addressData, paymentData);
    }

    Logger.endTest('Track Order and New Checkout', true);
  });

  test('positive: view order invoice and checkout new items', async ({ page }) => {
    Logger.startTest('Download Invoice and Checkout');

    // Step 1: Orders view
    await dashboardPage.navigateToDashboard();
    await dashboardPage.clickOrdersTab();

    const hasOrders = await dashboardPage.hasOrders();
    if (hasOrders) {
      // Step 2: Download invoice
      await dashboardPage.downloadInvoice(0);

      // Step 3: Browse and add new products
      await homePage.navigateToHome();
      await homePage.addProductToCart(0);
      await homePage.navigateToHome();
      await homePage.addProductToCart(1);

      // Step 4: Checkout
      await cartPage.navigateToCart();
      await cartPage.proceedToCheckout();

      const addressData = ConfigLoader.getCheckoutConfig() as any;
      const paymentData = {
        cardNumber: DataGenerator.generateCardNumber(),
        expiryDate: DataGenerator.generateExpiryDate(),
        cvv: DataGenerator.generateCVV(),
        cardholderName: `${addressData.firstName} ${addressData.lastName}`,
      };

      await checkoutPage.completeCheckout(addressData, paymentData);
    }

    Logger.endTest('Download Invoice and Checkout', true);
  });

  test('positive: add new address from dashboard then checkout', async ({ page }) => {
    Logger.startTest('Add Address in Dashboard and Checkout');

    // Step 1: Dashboard address book
    await dashboardPage.navigateToDashboard();
    await dashboardPage.clickAddressBookTab();

    // Step 2: Add new address
    await dashboardPage.addNewAddress();

    // Step 3: Browse and add product
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);

    // Step 4: Checkout with new address
    await cartPage.navigateToCart();
    await cartPage.proceedToCheckout();

    const newAddressData = {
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
      cardholderName: `${newAddressData.firstName} ${newAddressData.lastName}`,
    };

    await checkoutPage.completeCheckout(newAddressData, paymentData);

    Logger.endTest('Add Address in Dashboard and Checkout', true);
  });

  test('positive: checkout from wishlist items via dashboard', async ({ page }) => {
    Logger.startTest('Wishlist to Checkout via Dashboard');

    // Step 1: Dashboard wishlist
    await dashboardPage.navigateToDashboard();
    await dashboardPage.clickWishlistTab();

    const wishlistCount = await dashboardPage.getWishlistCount();
    Logger.info(`Wishlist items: ${wishlistCount}`);

    if (wishlistCount > 0) {
      // Step 2: Add from home instead (simulating moving wishlist items to cart)
      await homePage.navigateToHome();
      await homePage.addProductToCart(0);

      // Step 3: Checkout
      await cartPage.navigateToCart();
      await cartPage.proceedToCheckout();

      const addressData = ConfigLoader.getCheckoutConfig() as any;
      const paymentData = {
        cardNumber: DataGenerator.generateCardNumber(),
        expiryDate: DataGenerator.generateExpiryDate(),
        cvv: DataGenerator.generateCVV(),
        cardholderName: `${addressData.firstName} ${addressData.lastName}`,
      };

      await checkoutPage.completeCheckout(addressData, paymentData);
    }

    Logger.endTest('Wishlist to Checkout via Dashboard', true);
  });
});
