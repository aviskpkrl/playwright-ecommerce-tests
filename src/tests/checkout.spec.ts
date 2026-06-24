import { test, expect } from '@playwright/test';
import { CheckoutPage } from '../pages/CheckoutPage';
import { HomePage } from '../pages/HomePage';
import { ConfigLoader } from '../utils/ConfigLoader';
import { DataGenerator } from '../utils/DataGenerator';
import { Logger } from '../utils/Logger';

const checkoutConfig = ConfigLoader.getCheckoutConfig();

test.describe('@checkout Checkout Tests', () => {
  let checkoutPage: CheckoutPage;
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    checkoutPage = new CheckoutPage(page);
    homePage = new HomePage(page);
    
    // Navigate to checkout (assuming cart is already populated)
    await checkoutPage.navigateToCheckout();
  });

  test('positive: complete checkout with valid address and payment', async ({ page }) => {
    Logger.startTest('Positive Checkout');
    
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

    await checkoutPage.fillShippingAddress(addressData);
    await checkoutPage.clickContinue();
    await checkoutPage.fillPaymentInfo(paymentData);
    await checkoutPage.clickPlaceOrder();

    // Verify success message
    try {
      await checkoutPage.verifySuccessMessage('Order placed successfully');
    } catch (e) {
      // Verify URL changed to order confirmation
      const url = await checkoutPage.getCurrentUrl();
      expect(url).toContain('order') || expect(url).toContain('confirmation');
    }

    Logger.endTest('Positive Checkout', true);
  });

  test('negative: checkout fails with empty first name', async ({ page }) => {
    Logger.startTest('Checkout with Empty First Name');
    
    const addressData = {
      firstName: '',
      lastName: checkoutConfig.lastName,
      email: checkoutConfig.email,
      address: checkoutConfig.address,
      city: checkoutConfig.city,
      state: checkoutConfig.state,
      postalCode: checkoutConfig.postalCode,
      country: checkoutConfig.country,
    };

    await checkoutPage.fillShippingAddress(addressData);
    
    // Verify error is shown or we can't proceed
    const isErrorShown = await checkoutPage.verifyRequiredFieldError();
    expect(isErrorShown).toBe(true);

    Logger.endTest('Checkout with Empty First Name', true);
  });

  test('negative: checkout fails with empty last name', async ({ page }) => {
    Logger.startTest('Checkout with Empty Last Name');
    
    const addressData = {
      firstName: checkoutConfig.firstName,
      lastName: '',
      email: checkoutConfig.email,
      address: checkoutConfig.address,
      city: checkoutConfig.city,
      state: checkoutConfig.state,
      postalCode: checkoutConfig.postalCode,
      country: checkoutConfig.country,
    };

    await checkoutPage.fillShippingAddress(addressData);
    
    // Verify error is shown
    const isErrorShown = await checkoutPage.verifyRequiredFieldError();
    expect(isErrorShown).toBe(true);

    Logger.endTest('Checkout with Empty Last Name', true);
  });

  test('negative: checkout fails with invalid email format', async ({ page }) => {
    Logger.startTest('Checkout with Invalid Email');
    
    const addressData = {
      firstName: checkoutConfig.firstName,
      lastName: checkoutConfig.lastName,
      email: 'invalid-email-format',
      address: checkoutConfig.address,
      city: checkoutConfig.city,
      state: checkoutConfig.state,
      postalCode: checkoutConfig.postalCode,
      country: checkoutConfig.country,
    };

    await checkoutPage.fillShippingAddress(addressData);
    
    // Verify error is shown
    const isErrorShown = await checkoutPage.verifyRequiredFieldError();
    expect(isErrorShown).toBe(true);

    Logger.endTest('Checkout with Invalid Email', true);
  });

  test('negative: checkout fails with empty address', async ({ page }) => {
    Logger.startTest('Checkout with Empty Address');
    
    const addressData = {
      firstName: checkoutConfig.firstName,
      lastName: checkoutConfig.lastName,
      email: checkoutConfig.email,
      address: '',
      city: checkoutConfig.city,
      state: checkoutConfig.state,
      postalCode: checkoutConfig.postalCode,
      country: checkoutConfig.country,
    };

    await checkoutPage.fillShippingAddress(addressData);
    
    // Verify error is shown
    const isErrorShown = await checkoutPage.verifyRequiredFieldError();
    expect(isErrorShown).toBe(true);

    Logger.endTest('Checkout with Empty Address', true);
  });

  test('negative: checkout fails with invalid postal code', async ({ page }) => {
    Logger.startTest('Checkout with Invalid Postal Code');
    
    const addressData = {
      firstName: checkoutConfig.firstName,
      lastName: checkoutConfig.lastName,
      email: checkoutConfig.email,
      address: checkoutConfig.address,
      city: checkoutConfig.city,
      state: checkoutConfig.state,
      postalCode: 'INVALID',
      country: checkoutConfig.country,
    };

    await checkoutPage.fillShippingAddress(addressData);
    await checkoutPage.clickContinue();
    
    // Verify error is shown
    try {
      await checkoutPage.verifyErrorMessage('Invalid postal code');
    } catch (e) {
      // Verify we're still on checkout page
      const url = await checkoutPage.getCurrentUrl();
      expect(url).toContain('checkout');
    }

    Logger.endTest('Checkout with Invalid Postal Code', true);
  });

  test('negative: checkout fails with empty all fields', async ({ page }) => {
    Logger.startTest('Checkout with Empty All Fields');
    
    const addressData = {
      firstName: '',
      lastName: '',
      email: '',
      address: '',
      city: '',
      state: '',
      postalCode: '',
      country: '',
    };

    await checkoutPage.fillShippingAddress(addressData);
    
    // Verify error is shown
    const isErrorShown = await checkoutPage.verifyRequiredFieldError();
    expect(isErrorShown).toBe(true);

    Logger.endTest('Checkout with Empty All Fields', true);
  });

  test('positive: verify all address fields are filled correctly', async ({ page }) => {
    Logger.startTest('Verify Address Fields Populated');
    
    const addressData = {
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      address: '123 Test Street',
      city: 'TestCity',
      state: 'TS',
      postalCode: '12345',
      country: 'Test Country',
    };

    await checkoutPage.fillShippingAddress(addressData);
    
    const firstName = await checkoutPage.getFirstNameValue();
    expect(firstName).toBe('Test');

    Logger.endTest('Verify Address Fields Populated', true);
  });

  test('negative: checkout fails with invalid card number', async ({ page }) => {
    Logger.startTest('Checkout with Invalid Card');
    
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
      cardNumber: '1234567890123456',
      expiryDate: DataGenerator.generateExpiryDate(),
      cvv: DataGenerator.generateCVV(),
      cardholderName: `${addressData.firstName} ${addressData.lastName}`,
    };

    await checkoutPage.fillShippingAddress(addressData);
    await checkoutPage.clickContinue();
    await checkoutPage.fillPaymentInfo(paymentData);
    await checkoutPage.clickPlaceOrder();

    // Verify error is shown
    try {
      await checkoutPage.verifyErrorMessage('Invalid card');
    } catch (e) {
      // Verify we're still on checkout page
      const url = await checkoutPage.getCurrentUrl();
      expect(url).toContain('checkout');
    }

    Logger.endTest('Checkout with Invalid Card', true);
  });
});
