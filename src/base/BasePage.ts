import { Page } from '@playwright/test';
import { BaseElement } from './BaseElement';

export interface ActionConfig {
  action: 'click' | 'typeText' | 'setValue' | 'getText' | 'getValue' | 'isVisible' | 
           'isEnabled' | 'isChecked' | 'check' | 'uncheck' | 'hover' | 'doubleClick' | 
           'pressKey' | 'getAttribute' | 'validateText' | 'validateToast' | 'clear' | 
           'selectOption' | 'waitForElement' | 'scrollIntoView';
  value?: string | number | boolean;
  attribute?: string;
  timeout?: number;
  [key: string]: any;
}

export interface StepConfig {
  sName: string; // Selector name (property name in page object)
  configs: ActionConfig[];
}

/**
 * BasePage serves as the base class for all page objects
 * Provides dispatcher pattern for executing steps
 */
export class BasePage {
  protected page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigate to a specific URL
   */
  async navigateTo(url: string): Promise<void> {
    await this.page.goto(url);
  }

  /**
   * Get current page URL
   */
  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * Get page title
   */
  async getPageTitle(): Promise<string> {
    return this.page.title();
  }

  /**
   * Wait for navigation to complete
   */
  async waitForNavigation(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Dispatcher method - executes a series of steps on page elements
   * Each step specifies a selector name and actions to perform
   */
  async execute(steps: StepConfig[]): Promise<Map<string, any>> {
    const results = new Map<string, any>();

    for (const step of steps) {
      const selector = this.getSelector(step.sName);
      if (!selector) {
        console.warn(`Selector not found for: ${step.sName}`);
        continue;
      }

      const element = new BaseElement(this.page, selector);
      const stepResults: any = {};

      for (const config of step.configs) {
        try {
          stepResults[config.action] = await this.executeAction(element, config);
        } catch (error) {
          console.error(`Error executing action ${config.action} on ${step.sName}:`, error);
          throw error;
        }
      }

      results.set(step.sName, stepResults);
    }

    return results;
  }

  /**
   * Execute a single action on an element
   */
  private async executeAction(element: BaseElement, config: ActionConfig): Promise<any> {
    switch (config.action) {
      case 'click':
        return await element.click();
      case 'typeText':
        return await element.typeText(config.value as string);
      case 'setValue':
        return await element.setValue(config.value as string);
      case 'getText':
        return await element.getText();
      case 'getValue':
        return await element.getValue();
      case 'isVisible':
        return await element.isVisible();
      case 'isEnabled':
        return await element.isEnabled();
      case 'isChecked':
        return await element.isChecked();
      case 'check':
        return await element.check();
      case 'uncheck':
        return await element.uncheck();
      case 'hover':
        return await element.hover();
      case 'doubleClick':
        return await element.doubleClick();
      case 'pressKey':
        return await element.pressKey(config.value as string);
      case 'getAttribute':
        return await element.getAttribute(config.attribute || config.value as string);
      case 'validateText':
        return await element.validateText(config.value as string);
      case 'validateToast':
        return await element.validateToast(config.value as string, config.timeout);
      case 'clear':
        return await element.clear();
      case 'selectOption':
        return await element.selectOption(config.value as any);
      case 'waitForElement':
        return await element.waitForElement(config.timeout);
      case 'scrollIntoView':
        return await element.scrollIntoView();
      default:
        throw new Error(`Unknown action: ${config.action}`);
    }
  }

  /**
   * Get selector from page object property
   * Override in child classes to provide dynamic selector support
   */
  protected getSelector(sName: string): string | null {
    const selector = (this as any)[sName];
    return typeof selector === 'string' ? selector : null;
  }
}
