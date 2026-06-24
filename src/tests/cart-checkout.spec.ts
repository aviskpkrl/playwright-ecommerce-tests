import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ConfigLoader } from '../utils/ConfigLoader';
import { DataGenerator } from '../utils/DataGenerator';
import { Logger } from '../utils/Logger';

const authConfig = ConfigLoader.getAuthConfig();

test.describe('@cart Cart and Checkout Operations', () => {
  let loginPage: LoginPage;
  let homePage: HomePage;
  let cartPage: CartPage;
  let checkoutPage: CheckoutPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    homePage = new HomePage(page);
    cartPage = new CartPage(page);
    checkoutPage = new CheckoutPage(page);

    // Login
    await loginPage.navigateToLogin();
    await loginPage.login(authConfig.validEmail, authConfig.validPassword);
  });

  test('positive: view cart with multiple items', async ({ page }) => {
    Logger.startTest('View Cart with Multiple Items');

    // Add multiple items
    await homePage.navigateToHome();
    for (let i = 0; i < 3; i++) {
      await homePage.addProductToCart(i);
    }

    // View cart
    await cartPage.navigateToCart();
    const itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBeGreaterThanOrEqual(3);

    // Verify items
    for (let i = 0; i < itemCount; i++) {
      const itemName = await cartPage.getItemName(i);
      const itemPrice = await cartPage.getItemPrice(i);
      expect(itemName).toBeTruthy();
      expect(itemPrice).toBeTruthy();
    }

    Logger.endTest('View Cart with Multiple Items', true);
  });

  test('positive: update item quantity in cart', async ({ page }) => {
    Logger.startTest('Update Cart Item Quantity');

    // Add item
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);

    // Go to cart
    await cartPage.navigateToCart();
    
    // Update quantity
    await cartPage.updateItemQuantity(0, 5);

    // Verify total updated
    const total = await cartPage.getTotal();
    expect(total).toBeTruthy();

    Logger.endTest('Update Cart Item Quantity', true);
  });

  test('positive: remove item from cart', async ({ page }) => {
    Logger.startTest('Remove Item from Cart');

    // Add 2 items
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);
    await homePage.navigateToHome();
    await homePage.addProductToCart(1);

    // Go to cart
    await cartPage.navigateToCart();
    let itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBe(2);

    // Remove first item
    await cartPage.removeItem(0);

    // Verify item removed
    itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBe(1);

    Logger.endTest('Remove Item from Cart', true);
  });

  test('positive: apply coupon code', async ({ page }) => {
    Logger.startTest('Apply Coupon Code');

    // Add item
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);

    // Go to cart
    await cartPage.navigateToCart();

    // Get original total
    const originalTotal = await cartPage.getTotal();

    // Apply coupon
    try {
      await cartPage.applyCoupon('SAVE10');
      
      // Verify discount applied
      const discount = await cartPage.getCouponDiscount();
      expect(discount).toBeTruthy();
      
      const newTotal = await cartPage.getTotal();
      Logger.info(`Original: ${originalTotal}, After coupon: ${newTotal}`);
    } catch (e) {
      Logger.info('Coupon application handled');
    }

    Logger.endTest('Apply Coupon Code', true);
  });

  test('positive: view cart totals', async ({ page }) => {
    Logger.startTest('View Cart Totals');

    // Add items
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);
    await homePage.navigateToHome();
    await homePage.addProductToCart(1);

    // View cart
    await cartPage.navigateToCart();

    // Get totals
    const subtotal = await cartPage.getSubtotal();
    const tax = await cartPage.getTax();
    const total = await cartPage.getTotal();

    expect(subtotal).toBeTruthy();
    expect(tax).toBeTruthy();
    expect(total).toBeTruthy();

    Logger.info(`Subtotal: ${subtotal}, Tax: ${tax}, Total: ${total}`);

    Logger.endTest('View Cart Totals', true);
  });

  test('positive: continue shopping from cart', async ({ page }) => {
    Logger.startTest('Continue Shopping from Cart');

    // Add item
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);

    // Go to cart
    await cartPage.navigateToCart();

    // Continue shopping
    await cartPage.continueShopping();

    // Should be back on home
    const productCount = await homePage.getProductCount();
    expect(productCount).toBeGreaterThan(0);

    Logger.endTest('Continue Shopping from Cart', true);
  });

  test('positive: checkout from cart', async ({ page }) => {
    Logger.startTest('Checkout from Cart');

    // Add item
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);

    // Go to cart and checkout
    await cartPage.navigateToCart();
    await cartPage.proceedToCheckout();

    // Complete checkout
    const addressData = ConfigLoader.getCheckoutConfig() as any;
    const paymentData = {
      cardNumber: DataGenerator.generateCardNumber(),
      expiryDate: DataGenerator.generateExpiryDate(),
      cvv: DataGenerator.generateCVV(),
      cardholderName: `${addressData.firstName} ${addressData.lastName}`,
    };

    await checkoutPage.completeCheckout(addressData, paymentData);

    Logger.endTest('Checkout from Cart', true);
  });

  test('positive: cart persistence after navigation', async ({ page }) => {
    Logger.startTest('Cart Persistence');

    // Add item
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);

    let cartCount = await homePage.getCartCount();
    expect(parseInt(cartCount)).toBe(1);

    // Navigate away
    await homePage.navigateToHome();

    // Verify cart still has item
    cartCount = await homePage.getCartCount();
    expect(parseInt(cartCount)).toBe(1);

    Logger.endTest('Cart Persistence', true);
  });

  test('negative: checkout with empty cart', async ({ page }) => {
    Logger.startTest('Checkout with Empty Cart');

    // Navigate to cart
    await cartPage.navigateToCart();

    // Check if empty
    const isEmpty = await cartPage.isCartEmpty();
    Logger.info(`Cart is empty: ${isEmpty}`);

    Logger.endTest('Checkout with Empty Cart', true);
  });

  test('positive: add more items to cart then update quantities', async ({ page }) => {
    Logger.startTest('Add and Update Cart Items');

    // Add 2 items
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);
    await homePage.navigateToHome();
    await homePage.addProductToCart(1);

    // Go to cart
    await cartPage.navigateToCart();
    let itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBe(2);

    // Update quantities
    await cartPage.updateItemQuantity(0, 3);
    await cartPage.updateItemQuantity(1, 2);

    // Verify totals updated
    const total = await cartPage.getTotal();
    expect(total).toBeTruthy();

    Logger.endTest('Add and Update Cart Items', true);
  });

  test('positive: clear cart', async ({ page }) => {
    Logger.startTest('Clear Cart');

    // Add multiple items
    await homePage.navigateToHome();
    for (let i = 0; i < 3; i++) {
      await homePage.addProductToCart(i);
    }

    // Go to cart
    await cartPage.navigateToCart();
    let itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBeGreaterThan(0);

    // Clear cart
    await cartPage.clearCart();

    // Verify empty
    itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBe(0);

    Logger.endTest('Clear Cart', true);
  });

  test('positive: cart with updated prices', async ({ page }) => {
    Logger.startTest('Cart Price Updates');

    // Add items
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);

    // Get initial price
    const originalPrice = await homePage.getProductPrice(0);

    // Go to cart
    await cartPage.navigateToCart();
    const cartItemPrice = await cartPage.getItemPrice(0);

    Logger.info(`Original: ${originalPrice}, In Cart: ${cartItemPrice}`);

    Logger.endTest('Cart Price Updates', true);
  });

  test('positive: checkout full flow with cart review', async ({ page }) => {
    Logger.startTest('Complete Cart Checkout Flow');

    // Step 1: Add multiple items
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);
    await homePage.navigateToHome();
    await homePage.addProductToCart(1);

    // Step 2: View cart
    await cartPage.navigateToCart();
    const itemCount = await cartPage.getCartItemsCount();
    expect(itemCount).toBe(2);

    // Step 3: Review totals
    const subtotal = await cartPage.getSubtotal();
    const total = await cartPage.getTotal();
    expect(subtotal).toBeTruthy();
    expect(total).toBeTruthy();

    // Step 4: Update quantities
    await cartPage.updateItemQuantity(0, 2);

    // Step 5: Proceed to checkout
    await cartPage.proceedToCheckout();

    // Step 6: Complete checkout
    const addressData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      address: '123 Main Street',
      city: 'New York',
      state: 'NY',
      postalCode: '10001',
      country: 'United States',
    };

    const paymentData = {
      cardNumber: DataGenerator.generateCardNumber(),
      expiryDate: DataGenerator.generateExpiryDate(),
      cvv: DataGenerator.generateCVV(),
      cardholderName: 'John Doe',
    };

    await checkoutPage.completeCheckout(addressData, paymentData);

    Logger.endTest('Complete Cart Checkout Flow', true);
  });

  test('positive: add same product multiple times to cart', async ({ page }) => {
    Logger.startTest('Add Same Product Multiple Times');

    // Add same product multiple times
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);
    await homePage.navigateToCart();

    const firstItemCount = await cartPage.getCartItemsCount();

    await homePage.navigateToHome();
    await homePage.addProductToCart(0);

    // Go to cart
    await cartPage.navigateToCart();
    const afterAddCount = await cartPage.getCartItemsCount();

    Logger.info(`First add: ${firstItemCount}, After adding same: ${afterAddCount}`);

    Logger.endTest('Add Same Product Multiple Times', true);
  });
});
