import { Page } from '@playwright/test';
import { BasePage, StepConfig } from '../base/BasePage';
import { BaseElement } from '../base/BaseElement';

/**
 * CartPage - Page Object for shopping cart
 */
export class CartPage extends BasePage {
  // Selectors
  readonly cartItems = "[data-test='cart-item']";
  readonly cartItemName = "[data-test='item-name']";
  readonly cartItemPrice = "[data-test='item-price']";
  readonly cartItemQuantity = "input[data-test='item-quantity']";
  readonly removeItemButton = "button[data-test='remove-item']";
  readonly updateQuantityButton = "button[data-test='update-quantity']";
  readonly subtotalAmount = "[data-test='subtotal']";
  readonly taxAmount = "[data-test='tax']";
  readonly totalAmount = "[data-test='total']";
  readonly proceedCheckoutButton = "button[data-test='proceed-checkout']";
  readonly continueShopping = "button[data-test='continue-shopping']";
  readonly applyCouponInput = "input[data-test='coupon-code']";
  readonly applyCouponButton = "button[data-test='apply-coupon']";
  readonly couponDiscount = "[data-test='coupon-discount']";
  readonly emptyCartMessage = "[data-test='empty-cart-message']";
  readonly cartBadge = "[data-test='cart-count']";

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to cart page
   */
  async navigateToCart(): Promise<void> {
    await this.navigateTo('/cart');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get cart items count
   */
  async getCartItemsCount(): Promise<number> {
    return await this.page.locator(this.cartItems).count();
  }

  /**
   * Get item name by index
   */
  async getItemName(index: number): Promise<string> {
    const items = await this.page.locator(this.cartItemName).all();
    if (items.length > index) {
      return await items[index].textContent() || '';
    }
    return '';
  }

  /**
   * Get item price by index
   */
  async getItemPrice(index: number): Promise<string> {
    const prices = await this.page.locator(this.cartItemPrice).all();
    if (prices.length > index) {
      return await prices[index].textContent() || '';
    }
    return '';
  }

  /**
   * Update item quantity
   */
  async updateItemQuantity(index: number, quantity: number): Promise<void> {
    const quantityInputs = await this.page.locator(this.cartItemQuantity).all();
    if (quantityInputs.length > index) {
      await quantityInputs[index].fill(String(quantity));
      const updateButtons = await this.page.locator(this.updateQuantityButton).all();
      if (updateButtons.length > index) {
        await updateButtons[index].click();
      }
    }
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Remove item from cart
   */
  async removeItem(index: number): Promise<void> {
    const removeButtons = await this.page.locator(this.removeItemButton).all();
    if (removeButtons.length > index) {
      await removeButtons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Get subtotal amount
   */
  async getSubtotal(): Promise<string> {
    const element = new BaseElement(this.page, this.subtotalAmount);
    return await element.getText();
  }

  /**
   * Get tax amount
   */
  async getTax(): Promise<string> {
    const element = new BaseElement(this.page, this.taxAmount);
    return await element.getText();
  }

  /**
   * Get total amount
   */
  async getTotal(): Promise<string> {
    const element = new BaseElement(this.page, this.totalAmount);
    return await element.getText();
  }

  /**
   * Apply coupon code
   */
  async applyCoupon(couponCode: string): Promise<void> {
    const couponInput = new BaseElement(this.page, this.applyCouponInput);
    const couponButton = new BaseElement(this.page, this.applyCouponButton);
    
    await couponInput.setValue(couponCode);
    await couponButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get coupon discount amount
   */
  async getCouponDiscount(): Promise<string> {
    const element = new BaseElement(this.page, this.couponDiscount);
    try {
      return await element.getText();
    } catch {
      return '0';
    }
  }

  /**
   * Proceed to checkout
   */
  async proceedToCheckout(): Promise<void> {
    const element = new BaseElement(this.page, this.proceedCheckoutButton);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Continue shopping
   */
  async continueShopping(): Promise<void> {
    const element = new BaseElement(this.page, this.continueShopping);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Check if cart is empty
   */
  async isCartEmpty(): Promise<boolean> {
    try {
      const element = new BaseElement(this.page, this.emptyCartMessage);
      return await element.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Clear cart (remove all items)
   */
  async clearCart(): Promise<void> {
    const count = await this.getCartItemsCount();
    for (let i = count - 1; i >= 0; i--) {
      await this.removeItem(0); // Always remove first item
    }
  }
}
