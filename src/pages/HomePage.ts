import { Page } from '@playwright/test';
import { BasePage, StepConfig } from '../base/BasePage';
import { BaseElement } from '../base/BaseElement';

/**
 * HomePage - Page Object for home page functionality
 */
export class HomePage extends BasePage {
  // Selectors
  readonly productItems = "[data-test='product-item']";
  readonly addToCartButton = "button[data-test='add-to-cart']";
  readonly cartIcon = "[data-test='cart-icon']";
  readonly cartBadge = "[data-test='cart-badge']";
  readonly searchInput = "input[placeholder*='Search']";
  readonly searchButton = "button[data-test='search-button']";
  readonly filterButton = "button[data-test='filter-button']";
  readonly priceFilter = "input[name='price']";
  readonly sortSelect = "select[name='sort']";
  readonly productName = "[data-test='product-name']";
  readonly productPrice = "[data-test='product-price']";
  readonly productRating = "[data-test='product-rating']";
  readonly userMenu = "[data-test='user-menu']";
  readonly logoutButton = "[data-test='logout-button']";
  readonly loginLink = "a[href*='login']";
  readonly welcomeMessage = "[data-test='welcome-message']";

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to home page
   */
  async navigateToHome(): Promise<void> {
    await this.navigateTo('/');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Search for product
   */
  async searchProduct(productName: string): Promise<void> {
    const steps: StepConfig[] = [
      {
        sName: 'searchInput',
        configs: [
          { action: 'waitForElement', timeout: 10000 },
          { action: 'setValue', value: productName },
        ],
      },
      {
        sName: 'searchButton',
        configs: [{ action: 'click' }],
      },
    ];

    await this.execute(steps);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Add product to cart
   */
  async addProductToCart(productIndex: number = 0): Promise<void> {
    const buttons = await this.page.locator(this.addToCartButton).all();
    if (buttons.length > productIndex) {
      await buttons[productIndex].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Get cart count
   */
  async getCartCount(): Promise<string> {
    const element = new BaseElement(this.page, this.cartBadge);
    return await element.getText();
  }

  /**
   * Click on cart
   */
  async clickCart(): Promise<void> {
    const element = new BaseElement(this.page, this.cartIcon);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Sort products
   */
  async sortProducts(sortOption: string): Promise<void> {
    const element = new BaseElement(this.page, this.sortSelect);
    await element.selectOption(sortOption);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Apply price filter
   */
  async applyPriceFilter(maxPrice: number): Promise<void> {
    const element = new BaseElement(this.page, this.priceFilter);
    await element.setValue(String(maxPrice));
    await this.clickFilterButton();
  }

  /**
   * Click filter button
   */
  async clickFilterButton(): Promise<void> {
    const element = new BaseElement(this.page, this.filterButton);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get product count
   */
  async getProductCount(): Promise<number> {
    return await this.page.locator(this.productItems).count();
  }

  /**
   * Get product name by index
   */
  async getProductName(index: number = 0): Promise<string> {
    const products = await this.page.locator(this.productName).all();
    if (products.length > index) {
      return await products[index].textContent() || '';
    }
    return '';
  }

  /**
   * Get product price by index
   */
  async getProductPrice(index: number = 0): Promise<string> {
    const prices = await this.page.locator(this.productPrice).all();
    if (prices.length > index) {
      return await prices[index].textContent() || '';
    }
    return '';
  }

  /**
   * Click user menu
   */
  async clickUserMenu(): Promise<void> {
    const element = new BaseElement(this.page, this.userMenu);
    await element.click();
  }

  /**
   * Logout
   */
  async logout(): Promise<void> {
    await this.clickUserMenu();
    const element = new BaseElement(this.page, this.logoutButton);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Check if user is logged in
   */
  async isLoggedIn(): Promise<boolean> {
    try {
      const element = new BaseElement(this.page, this.welcomeMessage);
      return await element.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Click login link
   */
  async clickLoginLink(): Promise<void> {
    const element = new BaseElement(this.page, this.loginLink);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }
}
