import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();

/**
 * Configuration loader for environment variables
 */
export class ConfigLoader {
  /**
   * Get application configuration
   */
  static getAppConfig() {
    return {
      baseUrl: process.env.BASE_URL || 'https://practicesoftwaretesting.com',
      headless: process.env.HEADLESS !== 'false',
      slowMo: parseInt(process.env.SLOW_MO || '0', 10),
      screenshotOnFailure: process.env.SCREENSHOT_ON_FAILURE !== 'false',
      videoOnFailure: process.env.VIDEO_ON_FAILURE !== 'false',
    };
  }

  /**
   * Get authentication configuration
   */
  static getAuthConfig() {
    return {
      validEmail: process.env.VALID_EMAIL || 'user@practicesoftwaretesting.com',
      validPassword: process.env.VALID_PASSWORD || 'SuperSecretPassword!',
      invalidEmail: process.env.INVALID_EMAIL || 'invalid@test.com',
      invalidPassword: process.env.INVALID_PASSWORD || 'WrongPassword123',
    };
  }

  /**
   * Get checkout configuration
   */
  static getCheckoutConfig() {
    return {
      firstName: process.env.CUSTOMER_FIRST_NAME || 'John',
      lastName: process.env.CUSTOMER_LAST_NAME || 'Doe',
      email: process.env.CUSTOMER_EMAIL || 'customer@test.com',
      address: process.env.CUSTOMER_ADDRESS || '123 Main Street',
      city: process.env.CUSTOMER_CITY || 'New York',
      state: process.env.CUSTOMER_STATE || 'NY',
      postalCode: process.env.CUSTOMER_POSTAL_CODE || '10001',
      country: process.env.CUSTOMER_COUNTRY || 'United States',
    };
  }

  /**
   * Get API configuration
   */
  static getApiConfig() {
    return {
      baseUrl: process.env.API_BASE_URL || 'https://api.practicesoftwaretesting.com',
      timeout: parseInt(process.env.API_TIMEOUT || '30000', 10),
    };
  }

  /**
   * Get specific environment variable with fallback
   */
  static getEnv(key: string, defaultValue: string = ''): string {
    return process.env[key] || defaultValue;
  }

  /**
   * Check if running in CI environment
   */
  static isCI(): boolean {
    return process.env.CI === 'true';
  }
}
