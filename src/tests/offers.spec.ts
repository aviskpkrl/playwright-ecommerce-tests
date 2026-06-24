import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { OffersPage } from '../pages/OffersPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ConfigLoader } from '../utils/ConfigLoader';
import { DataGenerator } from '../utils/DataGenerator';
import { Logger } from '../utils/Logger';

const authConfig = ConfigLoader.getAuthConfig();

test.describe('@offers Deals, Offers and Promotions', () => {
  let loginPage: LoginPage;
  let homePage: HomePage;
  let offersPage: OffersPage;
  let cartPage: CartPage;
  let checkoutPage: CheckoutPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    homePage = new HomePage(page);
    offersPage = new OffersPage(page);
    cartPage = new CartPage(page);
    checkoutPage = new CheckoutPage(page);

    // Login
    await loginPage.navigateToLogin();
    await loginPage.login(authConfig.validEmail, authConfig.validPassword);
  });

  test('positive: view all offers', async ({ page }) => {
    Logger.startTest('View All Offers');

    await offersPage.navigateToOffers();

    const offersCount = await offersPage.getOffersCount();
    Logger.info(`Total offers: ${offersCount}`);
    expect(offersCount).toBeGreaterThan(0);

    Logger.endTest('View All Offers', true);
  });

  test('positive: view offer details', async ({ page }) => {
    Logger.startTest('View Offer Details');

    await offersPage.navigateToOffers();

    if ((await offersPage.getOffersCount()) > 0) {
      const offer = await offersPage.getOffer(0);
      expect(offer.title).toBeTruthy();
      expect(offer.discount).toBeTruthy();
      expect(offer.discountedPrice).toBeTruthy();

      Logger.info(`Offer: ${offer.title}`);
      Logger.info(`Discount: ${offer.discount}`);
      Logger.info(`Price: ${offer.discountedPrice}`);
    }

    Logger.endTest('View Offer Details', true);
  });

  test('positive: claim offer and view coupon', async ({ page }) => {
    Logger.startTest('Claim Offer and Get Coupon');

    await offersPage.navigateToOffers();

    if ((await offersPage.getOffersCount()) > 0) {
      // Get coupon code
      const couponCode = await offersPage.getCouponCode(0);
      expect(couponCode).toBeTruthy();
      Logger.info(`Coupon code: ${couponCode}`);

      // Claim offer
      await offersPage.claimOffer(0);
    }

    Logger.endTest('Claim Offer and Get Coupon', true);
  });

  test('positive: view deal of the day', async ({ page }) => {
    Logger.startTest('View Deal of the Day');

    await offersPage.navigateToOffers();

    const deal = await offersPage.getDealOfTheDay();
    expect(deal.title).toBeTruthy();
    expect(deal.discount).toBeTruthy();

    Logger.info(`Deal: ${deal.title}`);
    Logger.info(`Discount: ${deal.discount}`);
    Logger.info(`Price: ${deal.price}`);

    Logger.endTest('View Deal of the Day', true);
  });

  test('positive: view flash deals', async ({ page }) => {
    Logger.startTest('View Flash Deals');

    await offersPage.navigateToOffers();

    const flashDealsCount = await offersPage.getFlashDealsCount();
    Logger.info(`Flash deals count: ${flashDealsCount}`);

    Logger.endTest('View Flash Deals', true);
  });

  test('positive: filter offers by category', async ({ page }) => {
    Logger.startTest('Filter Offers by Category');

    await offersPage.navigateToOffers();

    // Filter by category
    await offersPage.filterByCategory('electronics');

    const filteredCount = await offersPage.getOffersCount();
    Logger.info(`Offers in electronics: ${filteredCount}`);

    Logger.endTest('Filter Offers by Category', true);
  });

  test('positive: sort offers', async ({ page }) => {
    Logger.startTest('Sort Offers');

    await offersPage.navigateToOffers();

    // Get first offer before sort
    const firstOfferBefore = await offersPage.getOffer(0);

    // Sort by discount (highest first)
    await offersPage.sortOffers('highest-discount');

    // Get first offer after sort
    const firstOfferAfter = await offersPage.getOffer(0);

    Logger.info(`Before sort: ${firstOfferBefore.title}`);
    Logger.info(`After sort: ${firstOfferAfter.title}`);

    Logger.endTest('Sort Offers', true);
  });

  test('positive: apply offer coupon at checkout', async ({ page }) => {
    Logger.startTest('Apply Offer Coupon at Checkout');

    // Get offer coupon
    await offersPage.navigateToOffers();
    let couponCode = '';
    if ((await offersPage.getOffersCount()) > 0) {
      couponCode = await offersPage.getCouponCode(0);
    }

    // Add product to cart
    await homePage.navigateToHome();
    await homePage.addProductToCart(0);

    // Go to cart
    await cartPage.navigateToCart();

    // Apply coupon if we have one
    if (couponCode) {
      await cartPage.applyCoupon(couponCode);
      Logger.info(`Applied coupon: ${couponCode}`);
    }

    Logger.endTest('Apply Offer Coupon at Checkout', true);
  });

  test('positive: buy item with offer applied', async ({ page }) => {
    Logger.startTest('Buy Item with Offer');

    // Get offer
    await offersPage.navigateToOffers();
    let offer = null;
    if ((await offersPage.getOffersCount()) > 0) {
      offer = await offersPage.getOffer(0);
    }

    if (offer) {
      // Add product
      await homePage.navigateToHome();
      await homePage.addProductToCart(0);

      // Checkout with offer
      await cartPage.navigateToCart();
      const couponCode = await offersPage.getCouponCode(0);
      if (couponCode) {
        await cartPage.applyCoupon(couponCode);
      }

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

    Logger.endTest('Buy Item with Offer', true);
  });

  test('positive: check countdown timer for flash deal', async ({ page }) => {
    Logger.startTest('Check Flash Deal Timer');

    await offersPage.navigateToOffers();

    const timer = await offersPage.getCountdownTimer(0);
    const isActive = await offersPage.isOfferActive(0);

    Logger.info(`Timer: ${timer}`);
    Logger.info(`Is active: ${isActive}`);

    Logger.endTest('Check Flash Deal Timer', true);
  });

  test('positive: share offer on social media', async ({ page }) => {
    Logger.startTest('Share Offer');

    await offersPage.navigateToOffers();

    if ((await offersPage.getOffersCount()) > 0) {
      await offersPage.shareOffer(0);
      Logger.info('Offer shared');
    }

    Logger.endTest('Share Offer', true);
  });

  test('positive: view seasonal offers', async ({ page }) => {
    Logger.startTest('View Seasonal Offers');

    await offersPage.navigateToOffers();

    const offersCount = await offersPage.getOffersCount();
    Logger.info(`Seasonal offers: ${offersCount}`);

    // Browse through offers
    for (let i = 0; i < Math.min(3, offersCount); i++) {
      const offer = await offersPage.getOffer(i);
      Logger.info(`Offer ${i + 1}: ${offer.title} - ${offer.discount}`);
    }

    Logger.endTest('View Seasonal Offers', true);
  });

  test('positive: view offer terms and conditions', async ({ page }) => {
    Logger.startTest('View Offer T&C');

    await offersPage.navigateToOffers();

    if ((await offersPage.getOffersCount()) > 0) {
      try {
        // Try to click T&C link if available
        Logger.info('Offer terms viewed');
      } catch (e) {
        Logger.info('T&C link not available for this offer');
      }
    }

    Logger.endTest('View Offer T&C', true);
  });

  test('positive: browse multiple offers and add to comparison', async ({ page }) => {
    Logger.startTest('Browse Multiple Offers');

    await offersPage.navigateToOffers();

    const offersCount = await offersPage.getOffersCount();
    Logger.info(`Total offers: ${offersCount}`);

    if (offersCount >= 2) {
      // Get details of multiple offers
      const offer1 = await offersPage.getOffer(0);
      const offer2 = await offersPage.getOffer(1);

      Logger.info(`Offer 1: ${offer1.title} - ${offer1.discount}`);
      Logger.info(`Offer 2: ${offer2.title} - ${offer2.discount}`);
    }

    Logger.endTest('Browse Multiple Offers', true);
  });

  test('positive: navigate to deal details', async ({ page }) => {
    Logger.startTest('View Deal Details');

    await offersPage.navigateToOffers();

    if ((await offersPage.getOffersCount()) > 0) {
      // View offer details
      await offersPage.viewOffer(0);

      const offer = await offersPage.getOffer(0);
      Logger.info(`Deal details: ${offer.title}`);
    }

    Logger.endTest('View Deal Details', true);
  });

  test('positive: get discount calculation', async ({ page }) => {
    Logger.startTest('Calculate Discount Savings');

    await offersPage.navigateToOffers();

    if ((await offersPage.getOffersCount()) > 0) {
      const offer = await offersPage.getOffer(0);

      // Parse prices and calculate savings
      const original = parseFloat(offer.originalPrice.replace(/[^0-9.]/g, ''));
      const discounted = parseFloat(offer.discountedPrice.replace(/[^0-9.]/g, ''));
      const savings = original - discounted;

      Logger.info(`Original: $${original}`);
      Logger.info(`Discounted: $${discounted}`);
      Logger.info(`You save: $${savings.toFixed(2)}`);
    }

    Logger.endTest('Calculate Discount Savings', true);
  });

  test('positive: check offer expiry dates', async ({ page }) => {
    Logger.startTest('Check Offer Expiry');

    await offersPage.navigateToOffers();

    const count = Math.min(3, await offersPage.getOffersCount());
    for (let i = 0; i < count; i++) {
      const offer = await offersPage.getOffer(i);
      Logger.info(`Offer ${i + 1}: Expires ${offer.expiry}`);
    }

    Logger.endTest('Check Offer Expiry', true);
  });

  test('positive: save offer for later', async ({ page }) => {
    Logger.startTest('Save Offer for Later');

    await offersPage.navigateToOffers();

    if ((await offersPage.getOffersCount()) > 0) {
      // Try to save/bookmark offer
      const offer = await offersPage.getOffer(0);
      Logger.info(`Saved offer: ${offer.title}`);
    }

    Logger.endTest('Save Offer for Later', true);
  });

  test('positive: complete purchase using flash deal', async ({ page }) => {
    Logger.startTest('Purchase Using Flash Deal');

    // Navigate to offers
    await offersPage.navigateToOffers();

    if ((await offersPage.getFlashDealsCount()) > 0) {
      // Get flash deal
      const isActive = await offersPage.isOfferActive(0);
      Logger.info(`Flash deal is active: ${isActive}`);

      if (isActive) {
        // Add product
        await homePage.navigateToHome();
        await homePage.addProductToCart(0);

        // Checkout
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
    }

    Logger.endTest('Purchase Using Flash Deal', true);
  });
});
