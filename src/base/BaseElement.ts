import { Page, Locator, expect } from '@playwright/test';

/**
 * BaseElement provides reusable methods for interacting with page elements
 */
export class BaseElement {
  private page: Page;
  private locator: Locator;
  private selector: string;

  constructor(page: Page, selector: string) {
    this.page = page;
    this.selector = selector;
    this.locator = page.locator(selector);
  }

  /**
   * Click on the element
   */
  async click(): Promise<void> {
    await this.locator.click();
  }

  /**
   * Type text in the element (input field)
   */
  async typeText(text: string): Promise<void> {
    await this.locator.fill(text);
  }

  /**
   * Set value in input field with clear first
   */
  async setValue(value: string): Promise<void> {
    await this.locator.clear();
    await this.locator.fill(value);
  }

  /**
   * Get text content of the element
   */
  async getText(): Promise<string> {
    return await this.locator.textContent() || '';
  }

  /**
   * Get value of input element
   */
  async getValue(): Promise<string> {
    return await this.locator.inputValue() || '';
  }

  /**
   * Check if element is visible
   */
  async isVisible(): Promise<boolean> {
    return await this.locator.isVisible();
  }

  /**
   * Check if element is enabled
   */
  async isEnabled(): Promise<boolean> {
    return await this.locator.isEnabled();
  }

  /**
   * Check if element is checked (for checkboxes/radio buttons)
   */
  async isChecked(): Promise<boolean> {
    return await this.locator.isChecked();
  }

  /**
   * Check element (checkbox/radio button)
   */
  async check(): Promise<void> {
    await this.locator.check();
  }

  /**
   * Uncheck element (checkbox)
   */
  async uncheck(): Promise<void> {
    await this.locator.uncheck();
  }

  /**
   * Wait for element to be visible
   */
  async waitForElement(timeout: number = 10000): Promise<void> {
    await this.locator.waitFor({ state: 'visible', timeout });
  }

  /**
   * Wait for element to be hidden
   */
  async waitForElementToHide(timeout: number = 10000): Promise<void> {
    await this.locator.waitFor({ state: 'hidden', timeout });
  }

  /**
   * Hover over the element
   */
  async hover(): Promise<void> {
    await this.locator.hover();
  }

  /**
   * Double click on the element
   */
  async doubleClick(): Promise<void> {
    await this.locator.dblclick();
  }

  /**
   * Press key (e.g., 'Enter', 'Tab', 'Escape')
   */
  async pressKey(key: string): Promise<void> {
    await this.locator.press(key);
  }

  /**
   * Get attribute value
   */
  async getAttribute(attributeName: string): Promise<string | null> {
    return await this.locator.getAttribute(attributeName);
  }

  /**
   * Validate element text content
   */
  async validateText(expectedText: string): Promise<boolean> {
    const text = await this.getText();
    return text.includes(expectedText);
  }

  /**
   * Validate toast/notification message
   */
  async validateToast(expectedMessage: string, timeout: number = 5000): Promise<void> {
    const toastLocator = this.page.locator('.toast, .alert, .notification, [role="alert"]');
    await expect(toastLocator).toContainText(expectedMessage, { timeout });
  }

  /**
   * Get count of matching elements
   */
  async getCount(): Promise<number> {
    return await this.page.locator(this.selector).count();
  }

  /**
   * Scroll element into view
   */
  async scrollIntoView(): Promise<void> {
    await this.locator.scrollIntoViewIfNeeded();
  }

  /**
   * Take screenshot of element
   */
  async screenshot(path: string): Promise<void> {
    await this.locator.screenshot({ path });
  }

  /**
   * Clear input field
   */
  async clear(): Promise<void> {
    await this.locator.clear();
  }

  /**
   * Select option from dropdown
   */
  async selectOption(value: string | { label?: string; value?: string; index?: number }): Promise<void> {
    await this.locator.selectOption(value);
  }

  /**
   * Get all text contents
   */
  async getAllTexts(): Promise<string[]> {
    return await this.page.locator(this.selector).allTextContents();
  }
}
