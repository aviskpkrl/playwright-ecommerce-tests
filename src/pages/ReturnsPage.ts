import { Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';
import { BaseElement } from '../base/BaseElement';

/**
 * ReturnsPage - Page Object for returns and cancellations
 */
export class ReturnsPage extends BasePage {
  // Selectors
  readonly returnsTab = "[data-test='returns-tab']";
  readonly returnsList = "[data-test='returns-list']";
  readonly returnItem = "[data-test='return-item']";
  readonly returnNumber = "[data-test='return-number']";
  readonly returnOrderId = "[data-test='order-id']";
  readonly returnReason = "[data-test='return-reason']";
  readonly returnStatus = "[data-test='return-status']";
  readonly returnDate = "[data-test='return-date']";
  readonly initiateReturnButton = "button[data-test='initiate-return']";
  readonly cancelReturnButton = "button[data-test='cancel-return']";
  readonly viewReturnDetailsButton = "button[data-test='view-details']";
  readonly returnReasonSelect = "select[name='reason']";
  readonly returnComments = "textarea[name='comments']";
  readonly attachmentUpload = "input[type='file']";
  readonly submitReturnButton = "button[data-test='submit-return']";
  readonly returnConfirmation = "[data-test='return-confirmation']";
  readonly noReturnsMessage = "[data-test='no-returns-message']";
  readonly refundStatus = "[data-test='refund-status']";
  readonly refundAmount = "[data-test='refund-amount']";
  readonly expectedRefundDate = "[data-test='refund-date']";
  readonly trackReturnButton = "button[data-test='track-return']";
  readonly printReturnLabel = "button[data-test='print-label']";

  // Cancellations
  readonly cancellationsTab = "[data-test='cancellations-tab']";
  readonly cancellationsList = "[data-test='cancellations-list']";
  readonly cancellationItem = "[data-test='cancellation-item']";
  readonly cancelOrderButton = "button[data-test='cancel-order']";
  readonly cancellationReason = "select[name='cancellation-reason']";
  readonly confirmCancellation = "button[data-test='confirm-cancel']";
  readonly cancellationConfirmation = "[data-test='cancellation-confirmation']";

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to returns page
   */
  async navigateToReturns(): Promise<void> {
    await this.navigateTo('/dashboard/returns');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to cancellations page
   */
  async navigateToCancellations(): Promise<void> {
    await this.navigateTo('/dashboard/cancellations');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get returns count
   */
  async getReturnsCount(): Promise<number> {
    return await this.page.locator(this.returnItem).count();
  }

  /**
   * Get return by index
   */
  async getReturn(index: number): Promise<{
    returnNumber: string;
    orderId: string;
    reason: string;
    status: string;
  }> {
    const returns = await this.page.locator(this.returnItem).all();
    if (returns.length <= index) {
      return { returnNumber: '', orderId: '', reason: '', status: '' };
    }

    const returnNumbers = await this.page.locator(this.returnNumber).all();
    const orderIds = await this.page.locator(this.returnOrderId).all();
    const reasons = await this.page.locator(this.returnReason).all();
    const statuses = await this.page.locator(this.returnStatus).all();

    return {
      returnNumber: returnNumbers.length > index ? await returnNumbers[index].textContent() || '' : '',
      orderId: orderIds.length > index ? await orderIds[index].textContent() || '' : '',
      reason: reasons.length > index ? await reasons[index].textContent() || '' : '',
      status: statuses.length > index ? await statuses[index].textContent() || '' : '',
    };
  }

  /**
   * Initiate return
   */
  async initiateReturn(index: number): Promise<void> {
    const buttons = await this.page.locator(this.initiateReturnButton).all();
    if (buttons.length > index) {
      await buttons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Submit return with details
   */
  async submitReturn(reason: string, comments: string): Promise<void> {
    const reasonSelect = new BaseElement(this.page, this.returnReasonSelect);
    const commentsArea = new BaseElement(this.page, this.returnComments);
    const submitBtn = new BaseElement(this.page, this.submitReturnButton);

    await reasonSelect.selectOption(reason);
    await commentsArea.setValue(comments);
    await submitBtn.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get refund status
   */
  async getRefundStatus(index: number): Promise<string> {
    const statuses = await this.page.locator(this.refundStatus).all();
    if (statuses.length > index) {
      return await statuses[index].textContent() || '';
    }
    return '';
  }

  /**
   * Get refund amount
   */
  async getRefundAmount(index: number): Promise<string> {
    const amounts = await this.page.locator(this.refundAmount).all();
    if (amounts.length > index) {
      return await amounts[index].textContent() || '';
    }
    return '';
  }

  /**
   * Track return
   */
  async trackReturn(index: number): Promise<void> {
    const buttons = await this.page.locator(this.trackReturnButton).all();
    if (buttons.length > index) {
      await buttons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Print return label
   */
  async printReturnLabel(index: number): Promise<void> {
    const buttons = await this.page.locator(this.printReturnLabel).all();
    if (buttons.length > index) {
      await buttons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Get cancellations count
   */
  async getCancellationsCount(): Promise<number> {
    return await this.page.locator(this.cancellationItem).count();
  }

  /**
   * Cancel order
   */
  async cancelOrder(index: number): Promise<void> {
    const buttons = await this.page.locator(this.cancelOrderButton).all();
    if (buttons.length > index) {
      await buttons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Confirm cancellation
   */
  async confirmCancellation(reason: string): Promise<void> {
    const reasonSelect = new BaseElement(this.page, this.cancellationReason);
    const confirmBtn = new BaseElement(this.page, this.confirmCancellation);

    await reasonSelect.selectOption(reason);
    await confirmBtn.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * View return details
   */
  async viewReturnDetails(index: number): Promise<void> {
    const buttons = await this.page.locator(this.viewReturnDetailsButton).all();
    if (buttons.length > index) {
      await buttons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }
}
