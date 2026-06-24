import { faker } from '@faker-js/faker';

/**
 * DataGenerator provides random data generation for testing
 */
export class DataGenerator {
  /**
   * Generate random email
   */
  static generateEmail(): string {
    return faker.internet.email();
  }

  /**
   * Generate random password
   */
  static generatePassword(): string {
    return faker.internet.password({
      length: 12,
      memorable: false,
      pattern: /[A-Za-z0-9!@#$%]/,
    });
  }

  /**
   * Generate random first name
   */
  static generateFirstName(): string {
    return faker.person.firstName();
  }

  /**
   * Generate random last name
   */
  static generateLastName(): string {
    return faker.person.lastName();
  }

  /**
   * Generate random phone number
   */
  static generatePhoneNumber(): string {
    return faker.phone.number();
  }

  /**
   * Generate random address
   */
  static generateAddress(): string {
    return faker.location.streetAddress();
  }

  /**
   * Generate random city
   */
  static generateCity(): string {
    return faker.location.city();
  }

  /**
   * Generate random state
   */
  static generateState(): string {
    return faker.location.state({ abbreviated: true });
  }

  /**
   * Generate random postal code
   */
  static generatePostalCode(): string {
    return faker.location.zipCode();
  }

  /**
   * Generate random country
   */
  static generateCountry(): string {
    return faker.location.country();
  }

  /**
   * Generate random product name
   */
  static generateProductName(): string {
    return faker.commerce.productName();
  }

  /**
   * Generate random product price
   */
  static generateProductPrice(): string {
    return faker.commerce.price({ min: 1, max: 1000 });
  }

  /**
   * Generate random card number
   */
  static generateCardNumber(): string {
    return faker.finance.creditCardNumber('visa');
  }

  /**
   * Generate random CVV
   */
  static generateCVV(): string {
    return faker.finance.creditCardCVV();
  }

  /**
   * Generate random expiry date (MM/YY format)
   */
  static generateExpiryDate(): string {
    const date = faker.date.future();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${month}/${year}`;
  }

  /**
   * Generate complete customer data
   */
  static generateCustomerData() {
    return {
      firstName: this.generateFirstName(),
      lastName: this.generateLastName(),
      email: this.generateEmail(),
      phone: this.generatePhoneNumber(),
      address: this.generateAddress(),
      city: this.generateCity(),
      state: this.generateState(),
      postalCode: this.generatePostalCode(),
      country: this.generateCountry(),
    };
  }

  /**
   * Generate complete payment data
   */
  static generatePaymentData() {
    return {
      cardNumber: this.generateCardNumber(),
      expiryDate: this.generateExpiryDate(),
      cvv: this.generateCVV(),
      cardholderName: `${this.generateFirstName()} ${this.generateLastName()}`,
    };
  }

  /**
   * Generate random number between min and max
   */
  static generateRandomNumber(min: number, max: number): number {
    return faker.number.int({ min, max });
  }

  /**
   * Generate random string
   */
  static generateRandomString(length: number = 10): string {
    return faker.string.alphanumeric(length);
  }

  /**
   * Generate UUID
   */
  static generateUUID(): string {
    return faker.string.uuid();
  }
}
