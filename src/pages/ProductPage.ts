import { Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';
import { BaseElement } from '../base/BaseElement';

/**
 * ProductPage - Page Object for product detail page
 */
export class ProductPage extends BasePage {
  // Selectors
  readonly productTitle = "[data-test='product-title']";
  readonly productDescription = "[data-test='product-description']";
  readonly productPrice = "[data-test='product-price']";
  readonly productRating = "[data-test='product-rating']";
  readonly productImage = "[data-test='product-image']";
  readonly quantityInput = "input[name='quantity']";
  readonly addToCartButton = "button[data-test='add-to-cart']";
  readonly addToWishlistButton = "button[data-test='add-to-wishlist']";
  readonly reviewSection = "[data-test='reviews-section']";
  readonly reviewRating = "[data-test='review-rating']";
  readonly reviewText = "[data-test='review-text']";
  readonly submitReviewButton = "button[data-test='submit-review']";
  readonly backButton = "button[data-test='back-button']";
  readonly availabilityText = "[data-test='availability']";
  readonly specificationsList = "[data-test='specifications'] li";

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to product detail page
   */
  async navigateToProduct(productId: string | number): Promise<void> {
    await this.navigateTo(`/products/${productId}`);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get product title
   */
  async getProductTitle(): Promise<string> {
    const element = new BaseElement(this.page, this.productTitle);
    return await element.getText();
  }

  /**
   * Get product description
   */
  async getProductDescription(): Promise<string> {
    const element = new BaseElement(this.page, this.productDescription);
    return await element.getText();
  }

  /**
   * Get product price
   */
  async getProductPrice(): Promise<string> {
    const element = new BaseElement(this.page, this.productPrice);
    return await element.getText();
  }

  /**
   * Get product rating
   */
  async getProductRating(): Promise<string> {
    const element = new BaseElement(this.page, this.productRating);
    return await element.getText();
  }

  /**
   * Set quantity
   */
  async setQuantity(quantity: number): Promise<void> {
    const element = new BaseElement(this.page, this.quantityInput);
    await element.setValue(String(quantity));
  }

  /**
   * Add to cart
   */
  async addToCart(): Promise<void> {
    const element = new BaseElement(this.page, this.addToCartButton);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Add to wishlist
   */
  async addToWishlist(): Promise<void> {
    const element = new BaseElement(this.page, this.addToWishlistButton);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get availability text
   */
  async getAvailability(): Promise<string> {
    const element = new BaseElement(this.page, this.availabilityText);
    return await element.getText();
  }

  /**
   * Check if product is available
   */
  async isProductAvailable(): Promise<boolean> {
    const availability = await this.getAvailability();
    return !availability.toLowerCase().includes('out of stock');
  }

  /**
   * Get specifications count
   */
  async getSpecificationsCount(): Promise<number> {
    return await this.page.locator(this.specificationsList).count();
  }

  /**
   * Get specification by index
   */
  async getSpecification(index: number): Promise<string> {
    const specs = await this.page.locator(this.specificationsList).all();
    if (specs.length > index) {
      return await specs[index].textContent() || '';
    }
    return '';
  }

  /**
   * Get reviews count
   */
  async getReviewsCount(): Promise<number> {
    return await this.page.locator(this.reviewRating).count();
  }

  /**
   * Get review by index
   */
  async getReview(index: number): Promise<{ rating: string; text: string }> {
    const ratings = await this.page.locator(this.reviewRating).all();
    const texts = await this.page.locator(this.reviewText).all();

    return {
      rating: ratings.length > index ? await ratings[index].textContent() || '' : '',
      text: texts.length > index ? await texts[index].textContent() || '' : '',
    };
  }

  /**
   * Go back to previous page
   */
  async goBack(): Promise<void> {
    const element = new BaseElement(this.page, this.backButton);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }
}
