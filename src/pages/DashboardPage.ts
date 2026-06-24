import { Page } from '@playwright/test';
import { BasePage, StepConfig } from '../base/BasePage';
import { BaseElement } from '../base/BaseElement';

/**
 * DashboardPage - Page Object for user dashboard
 */
export class DashboardPage extends BasePage {
  // Selectors
  readonly welcomeMessage = "[data-test='welcome-message']";
  readonly userProfileButton = "[data-test='user-profile']";
  readonly userNameDisplay = "[data-test='user-name']";
  readonly ordersLink = "[data-test='orders-link']";
  readonly ordersTab = "[data-test='orders-tab']";
  readonly ordersList = "[data-test='orders-list']";
  readonly orderItem = "[data-test='order-item']";
  readonly orderNumber = "[data-test='order-number']";
  readonly orderDate = "[data-test='order-date']";
  readonly orderStatus = "[data-test='order-status']";
  readonly orderTotal = "[data-test='order-total']";
  readonly viewOrderButton = "button[data-test='view-order']";
  readonly trackOrderButton = "button[data-test='track-order']";
  readonly wishlistLink = "[data-test='wishlist-link']";
  readonly wishlistTab = "[data-test='wishlist-tab']";
  readonly wishlistItems = "[data-test='wishlist-item']";
  readonly addressBookLink = "[data-test='address-book-link']";
  readonly addressBookTab = "[data-test='address-book-tab']";
  readonly savedAddresses = "[data-test='saved-address']";
  readonly addNewAddressButton = "button[data-test='add-address']";
  readonly paymentMethodsLink = "[data-test='payment-methods-link']";
  readonly savedPaymentMethods = "[data-test='saved-payment']";
  readonly accountSettingsLink = "[data-test='account-settings']";
  readonly editProfileButton = "button[data-test='edit-profile']";
  readonly logoutButton = "button[data-test='logout']";
  readonly noOrdersMessage = "[data-test='no-orders-message']";
  readonly reorderButton = "button[data-test='reorder']";
  readonly downloadInvoiceButton = "button[data-test='download-invoice']";

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to dashboard
   */
  async navigateToDashboard(): Promise<void> {
    await this.navigateTo('/dashboard');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get welcome message
   */
  async getWelcomeMessage(): Promise<string> {
    const element = new BaseElement(this.page, this.welcomeMessage);
    return await element.getText();
  }

  /**
   * Get user name
   */
  async getUserName(): Promise<string> {
    const element = new BaseElement(this.page, this.userNameDisplay);
    return await element.getText();
  }

  /**
   * Click orders tab
   */
  async clickOrdersTab(): Promise<void> {
    const element = new BaseElement(this.page, this.ordersTab);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get orders count
   */
  async getOrdersCount(): Promise<number> {
    return await this.page.locator(this.orderItem).count();
  }

  /**
   * Get order by index
   */
  async getOrder(index: number): Promise<{
    orderNumber: string;
    date: string;
    status: string;
    total: string;
  }> {
    const orders = await this.page.locator(this.orderItem).all();
    if (orders.length <= index) {
      return { orderNumber: '', date: '', status: '', total: '' };
    }

    const orderNumbers = await this.page.locator(this.orderNumber).all();
    const orderDates = await this.page.locator(this.orderDate).all();
    const orderStatuses = await this.page.locator(this.orderStatus).all();
    const orderTotals = await this.page.locator(this.orderTotal).all();

    return {
      orderNumber: orderNumbers.length > index ? await orderNumbers[index].textContent() || '' : '',
      date: orderDates.length > index ? await orderDates[index].textContent() || '' : '',
      status: orderStatuses.length > index ? await orderStatuses[index].textContent() || '' : '',
      total: orderTotals.length > index ? await orderTotals[index].textContent() || '' : '',
    };
  }

  /**
   * View order details
   */
  async viewOrder(index: number): Promise<void> {
    const viewButtons = await this.page.locator(this.viewOrderButton).all();
    if (viewButtons.length > index) {
      await viewButtons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Track order
   */
  async trackOrder(index: number): Promise<void> {
    const trackButtons = await this.page.locator(this.trackOrderButton).all();
    if (trackButtons.length > index) {
      await trackButtons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Reorder
   */
  async reorder(index: number): Promise<void> {
    const reorderButtons = await this.page.locator(this.reorderButton).all();
    if (reorderButtons.length > index) {
      await reorderButtons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Download invoice
   */
  async downloadInvoice(index: number): Promise<void> {
    const downloadButtons = await this.page.locator(this.downloadInvoiceButton).all();
    if (downloadButtons.length > index) {
      await downloadButtons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Click wishlist tab
   */
  async clickWishlistTab(): Promise<void> {
    const element = new BaseElement(this.page, this.wishlistTab);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get wishlist items count
   */
  async getWishlistCount(): Promise<number> {
    return await this.page.locator(this.wishlistItems).count();
  }

  /**
   * Click address book tab
   */
  async clickAddressBookTab(): Promise<void> {
    const element = new BaseElement(this.page, this.addressBookTab);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get saved addresses count
   */
  async getSavedAddressesCount(): Promise<number> {
    return await this.page.locator(this.savedAddresses).count();
  }

  /**
   * Add new address
   */
  async addNewAddress(): Promise<void> {
    const element = new BaseElement(this.page, this.addNewAddressButton);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Click payment methods
   */
  async clickPaymentMethods(): Promise<void> {
    const element = new BaseElement(this.page, this.paymentMethodsLink);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get saved payment methods count
   */
  async getSavedPaymentMethodsCount(): Promise<number> {
    return await this.page.locator(this.savedPaymentMethods).count();
  }

  /**
   * Click account settings
   */
  async clickAccountSettings(): Promise<void> {
    const element = new BaseElement(this.page, this.accountSettingsLink);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Edit profile
   */
  async editProfile(): Promise<void> {
    const element = new BaseElement(this.page, this.editProfileButton);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Logout
   */
  async logout(): Promise<void> {
    const element = new BaseElement(this.page, this.logoutButton);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Check if has orders
   */
  async hasOrders(): Promise<boolean> {
    const count = await this.getOrdersCount();
    return count > 0;
  }
}
