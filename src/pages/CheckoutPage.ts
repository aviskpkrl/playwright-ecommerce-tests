import { Page } from '@playwright/test';
import { BasePage, StepConfig } from '../base/BasePage';
import { BaseElement } from '../base/BaseElement';

/**
 * CheckoutPage - Page Object for checkout functionality
 */
export class CheckoutPage extends BasePage {
  // Selectors
  readonly firstNameInput = "input[name='first_name']";
  readonly lastNameInput = "input[name='last_name']";
  readonly emailInput = "input[name='email']";
  readonly addressInput = "input[name='address']";
  readonly cityInput = "input[name='city']";
  readonly stateInput = "input[name='state']";
  readonly postalCodeInput = "input[name='postal_code']";
  readonly countrySelect = "select[name='country']";
  readonly phoneInput = "input[name='phone']";
  
  // Payment fields
  readonly cardNumberInput = "input[name='card_number']";
  readonly expiryDateInput = "input[name='expiry_date']";
  readonly cvvInput = "input[name='cvv']";
  readonly cardholderNameInput = "input[name='cardholder_name']";
  
  // Buttons
  readonly continueButton = "button[data-test='continue-button']";
  readonly placeOrderButton = "button[data-test='place-order-button']";
  readonly submitButton = "button[type='submit']";
  readonly paymentMethodSelect = "select[name='payment_method']";
  
  // Messages
  readonly successMessage = ".success-message, .toast-success, [role='alert']";
  readonly errorMessage = ".error-message, .toast-error, .alert-error";
  readonly requiredFieldError = "[data-test*='error']";

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to checkout page
   */
  async navigateToCheckout(): Promise<void> {
    await this.navigateTo('/checkout');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Fill shipping address using dispatcher pattern
   */
  async fillShippingAddress(addressData: {
    firstName: string;
    lastName: string;
    email: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  }): Promise<void> {
    const steps: StepConfig[] = [
      {
        sName: 'firstNameInput',
        configs: [
          { action: 'waitForElement', timeout: 10000 },
          { action: 'setValue', value: addressData.firstName },
        ],
      },
      {
        sName: 'lastNameInput',
        configs: [{ action: 'setValue', value: addressData.lastName }],
      },
      {
        sName: 'emailInput',
        configs: [{ action: 'setValue', value: addressData.email }],
      },
      {
        sName: 'addressInput',
        configs: [{ action: 'setValue', value: addressData.address }],
      },
      {
        sName: 'cityInput',
        configs: [{ action: 'setValue', value: addressData.city }],
      },
      {
        sName: 'stateInput',
        configs: [{ action: 'setValue', value: addressData.state }],
      },
      {
        sName: 'postalCodeInput',
        configs: [{ action: 'setValue', value: addressData.postalCode }],
      },
      {
        sName: 'countrySelect',
        configs: [{ action: 'selectOption', value: addressData.country }],
      },
    ];

    await this.execute(steps);
  }

  /**
   * Fill payment information using dispatcher pattern
   */
  async fillPaymentInfo(paymentData: {
    cardNumber: string;
    expiryDate: string;
    cvv: string;
    cardholderName: string;
  }): Promise<void> {
    const steps: StepConfig[] = [
      {
        sName: 'cardNumberInput',
        configs: [
          { action: 'waitForElement', timeout: 10000 },
          { action: 'setValue', value: paymentData.cardNumber },
        ],
      },
      {
        sName: 'expiryDateInput',
        configs: [{ action: 'setValue', value: paymentData.expiryDate }],
      },
      {
        sName: 'cvvInput',
        configs: [{ action: 'setValue', value: paymentData.cvv }],
      },
      {
        sName: 'cardholderNameInput',
        configs: [{ action: 'setValue', value: paymentData.cardholderName }],
      },
    ];

    await this.execute(steps);
  }

  /**
   * Select payment method
   */
  async selectPaymentMethod(method: string): Promise<void> {
    const element = new BaseElement(this.page, this.paymentMethodSelect);
    await element.selectOption(method);
  }

  /**
   * Click continue button
   */
  async clickContinue(): Promise<void> {
    const element = new BaseElement(this.page, this.continueButton);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Click place order button
   */
  async clickPlaceOrder(): Promise<void> {
    const element = new BaseElement(this.page, this.placeOrderButton);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Complete full checkout
   */
  async completeCheckout(addressData: any, paymentData: any): Promise<void> {
    await this.fillShippingAddress(addressData);
    await this.clickContinue();
    await this.fillPaymentInfo(paymentData);
    await this.clickPlaceOrder();
  }

  /**
   * Verify success message
   */
  async verifySuccessMessage(expectedMessage: string): Promise<void> {
    const element = new BaseElement(this.page, this.successMessage);
    await element.validateToast(expectedMessage);
  }

  /**
   * Verify error message
   */
  async verifyErrorMessage(expectedMessage: string): Promise<void> {
    const element = new BaseElement(this.page, this.errorMessage);
    await element.validateToast(expectedMessage);
  }

  /**
   * Verify required field error
   */
  async verifyRequiredFieldError(): Promise<boolean> {
    const element = new BaseElement(this.page, this.requiredFieldError);
    return await element.isVisible();
  }

  /**
   * Get first name input value
   */
  async getFirstNameValue(): Promise<string> {
    const element = new BaseElement(this.page, this.firstNameInput);
    return await element.getValue();
  }

  /**
   * Clear all inputs
   */
  async clearAllInputs(): Promise<void> {
    const selectors = [
      this.firstNameInput,
      this.lastNameInput,
      this.emailInput,
      this.addressInput,
      this.cityInput,
      this.stateInput,
      this.postalCodeInput,
      this.cardNumberInput,
      this.expiryDateInput,
      this.cvvInput,
    ];

    for (const selector of selectors) {
      const element = new BaseElement(this.page, selector);
      try {
        await element.clear();
      } catch (e) {
        // Element might not exist
      }
    }
  }
}
