import { Page } from '@playwright/test';
import { BasePage, StepConfig, ActionConfig } from '../base/BasePage';
import { BaseElement } from '../base/BaseElement';

/**
 * LoginPage - Page Object for login functionality
 */
export class LoginPage extends BasePage {
  // Selectors
  readonly emailInput = "input[name='email']";
  readonly passwordInput = "input[name='password']";
  readonly loginButton = "button[type='submit']";
  readonly emailError = "[data-test='email-error']";
  readonly passwordError = "[data-test='password-error']";
  readonly loginError = "[data-test='login-error']";
  readonly rememberMeCheckbox = "input[name='remember_me']";
  readonly forgotPasswordLink = "a[href*='forgot']";
  readonly signUpLink = "a[href*='register']";
  readonly successMessage = ".success-message, .toast-success, [role='alert']";

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to login page
   */
  async navigateToLogin(): Promise<void> {
    await this.navigateTo('/login');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Login with email and password using dispatcher pattern
   */
  async login(email: string, password: string): Promise<void> {
    const steps: StepConfig[] = [
      {
        sName: 'emailInput',
        configs: [
          { action: 'waitForElement', timeout: 10000 },
          { action: 'setValue', value: email },
        ],
      },
      {
        sName: 'passwordInput',
        configs: [{ action: 'setValue', value: password }],
      },
      {
        sName: 'loginButton',
        configs: [{ action: 'click' }],
      },
    ];

    await this.execute(steps);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Login and remember me
   */
  async loginWithRememberMe(email: string, password: string): Promise<void> {
    const steps: StepConfig[] = [
      {
        sName: 'emailInput',
        configs: [{ action: 'setValue', value: email }],
      },
      {
        sName: 'passwordInput',
        configs: [{ action: 'setValue', value: password }],
      },
      {
        sName: 'rememberMeCheckbox',
        configs: [{ action: 'check' }],
      },
      {
        sName: 'loginButton',
        configs: [{ action: 'click' }],
      },
    ];

    await this.execute(steps);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Verify email error message
   */
  async verifyEmailError(expectedError: string): Promise<boolean> {
    const element = new BaseElement(this.page, this.emailError);
    return await element.validateText(expectedError);
  }

  /**
   * Verify password error message
   */
  async verifyPasswordError(expectedError: string): Promise<boolean> {
    const element = new BaseElement(this.page, this.passwordError);
    return await element.validateText(expectedError);
  }

  /**
   * Verify login error message
   */
  async verifyLoginError(expectedError: string): Promise<boolean> {
    const element = new BaseElement(this.page, this.loginError);
    return await element.validateText(expectedError);
  }

  /**
   * Check if email input is visible
   */
  async isEmailInputVisible(): Promise<boolean> {
    const element = new BaseElement(this.page, this.emailInput);
    return await element.isVisible();
  }

  /**
   * Check if login button is enabled
   */
  async isLoginButtonEnabled(): Promise<boolean> {
    const element = new BaseElement(this.page, this.loginButton);
    return await element.isEnabled();
  }

  /**
   * Get email input value
   */
  async getEmailInputValue(): Promise<string> {
    const element = new BaseElement(this.page, this.emailInput);
    return await element.getValue();
  }

  /**
   * Clear email input
   */
  async clearEmailInput(): Promise<void> {
    const element = new BaseElement(this.page, this.emailInput);
    await element.clear();
  }

  /**
   * Clear password input
   */
  async clearPasswordInput(): Promise<void> {
    const element = new BaseElement(this.page, this.passwordInput);
    await element.clear();
  }

  /**
   * Click forgot password link
   */
  async clickForgotPassword(): Promise<void> {
    const element = new BaseElement(this.page, this.forgotPasswordLink);
    await element.click();
  }

  /**
   * Click sign up link
   */
  async clickSignUp(): Promise<void> {
    const element = new BaseElement(this.page, this.signUpLink);
    await element.click();
  }

  /**
   * Verify success message
   */
  async verifySuccessMessage(expectedMessage: string): Promise<void> {
    const element = new BaseElement(this.page, this.successMessage);
    await element.validateToast(expectedMessage);
  }
}
