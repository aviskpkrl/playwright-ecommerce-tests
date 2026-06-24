import { Page } from '@playwright/test';
import { BasePage, StepConfig } from '../base/BasePage';
import { BaseElement } from '../base/BaseElement';

/**
 * OffersPage - Page Object for deals and promotions
 */
export class OffersPage extends BasePage {
  // Selectors
  readonly offersList = "[data-test='offers-list']";
  readonly offerCard = "[data-test='offer-card']";
  readonly offerTitle = "[data-test='offer-title']";
  readonly offerDescription = "[data-test='offer-description']";
  readonly discountPercentage = "[data-test='discount-percentage']";
  readonly originalPrice = "[data-test='original-price']";
  readonly discountedPrice = "[data-test='discounted-price']";
  readonly offerExpiry = "[data-test='offer-expiry']";
  readonly viewOfferButton = "button[data-test='view-offer']";
  readonly claimOfferButton = "button[data-test='claim-offer']";
  readonly applyCouponButton = "button[data-test='apply-coupon']";
  readonly couponCode = "[data-test='coupon-code']";
  readonly offerBanner = "[data-test='offer-banner']";
  readonly promotionalBanner = "[data-test='promo-banner']";
  readonly dealOfTheDay = "[data-test='deal-of-day']";
  readonly flashDeals = "[data-test='flash-deals']";
  readonly seasonalOffers = "[data-test='seasonal-offers']";
  readonly filterByCategory = "select[name='category-filter']";
  readonly filterByDiscount = "input[name='discount-range']";
  readonly sortOffers = "select[name='sort-offers']";
  readonly noOffersMessage = "[data-test='no-offers-message']";
  readonly savedOffers = "[data-test='saved-offers']";
  readonly shareOfferButton = "button[data-test='share-offer']";
  readonly offerTermsLink = "a[data-test='terms-link']";
  readonly countdownTimer = "[data-test='countdown-timer']";

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to offers page
   */
  async navigateToOffers(): Promise<void> {
    await this.navigateTo('/offers');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to deals page
   */
  async navigateToDeals(): Promise<void> {
    await this.navigateTo('/deals');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get offers count
   */
  async getOffersCount(): Promise<number> {
    return await this.page.locator(this.offerCard).count();
  }

  /**
   * Get offer by index
   */
  async getOffer(index: number): Promise<{
    title: string;
    discount: string;
    originalPrice: string;
    discountedPrice: string;
    expiry: string;
  }> {
    const offers = await this.page.locator(this.offerCard).all();
    if (offers.length <= index) {
      return {
        title: '',
        discount: '',
        originalPrice: '',
        discountedPrice: '',
        expiry: '',
      };
    }

    const titles = await this.page.locator(this.offerTitle).all();
    const discounts = await this.page.locator(this.discountPercentage).all();
    const origPrices = await this.page.locator(this.originalPrice).all();
    const discPrices = await this.page.locator(this.discountedPrice).all();
    const expiries = await this.page.locator(this.offerExpiry).all();

    return {
      title: titles.length > index ? await titles[index].textContent() || '' : '',
      discount: discounts.length > index ? await discounts[index].textContent() || '' : '',
      originalPrice: origPrices.length > index ? await origPrices[index].textContent() || '' : '',
      discountedPrice: discPrices.length > index ? await discPrices[index].textContent() || '' : '',
      expiry: expiries.length > index ? await expiries[index].textContent() || '' : '',
    };
  }

  /**
   * View offer details
   */
  async viewOffer(index: number): Promise<void> {
    const buttons = await this.page.locator(this.viewOfferButton).all();
    if (buttons.length > index) {
      await buttons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Claim offer
   */
  async claimOffer(index: number): Promise<void> {
    const buttons = await this.page.locator(this.claimOfferButton).all();
    if (buttons.length > index) {
      await buttons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Get coupon code
   */
  async getCouponCode(index: number): Promise<string> {
    const codes = await this.page.locator(this.couponCode).all();
    if (codes.length > index) {
      return await codes[index].textContent() || '';
    }
    return '';
  }

  /**
   * Apply coupon
   */
  async applyCoupon(index: number): Promise<void> {
    const buttons = await this.page.locator(this.applyCouponButton).all();
    if (buttons.length > index) {
      await buttons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Filter by category
   */
  async filterByCategory(category: string): Promise<void> {
    const element = new BaseElement(this.page, this.filterByCategory);
    await element.selectOption(category);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Sort offers
   */
  async sortOffers(sortOption: string): Promise<void> {
    const element = new BaseElement(this.page, this.sortOffers);
    await element.selectOption(sortOption);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get deal of the day
   */
  async getDealOfTheDay(): Promise<{
    title: string;
    discount: string;
    price: string;
  }> {
    const title = await this.page.locator(this.dealOfTheDay).locator(this.offerTitle).textContent();
    const discount = await this.page.locator(this.dealOfTheDay).locator(this.discountPercentage).textContent();
    const price = await this.page.locator(this.dealOfTheDay).locator(this.discountedPrice).textContent();

    return {
      title: title || '',
      discount: discount || '',
      price: price || '',
    };
  }

  /**
   * Get flash deals count
   */
  async getFlashDealsCount(): Promise<number> {
    return await this.page.locator(this.flashDeals).count();
  }

  /**
   * Share offer
   */
  async shareOffer(index: number): Promise<void> {
    const buttons = await this.page.locator(this.shareOfferButton).all();
    if (buttons.length > index) {
      await buttons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Get countdown timer
   */
  async getCountdownTimer(index: number): Promise<string> {
    const timers = await this.page.locator(this.countdownTimer).all();
    if (timers.length > index) {
      return await timers[index].textContent() || '';
    }
    return '';
  }

  /**
   * Check if offer is active (not expired)
   */
  async isOfferActive(index: number): Promise<boolean> {
    const timer = await this.getCountdownTimer(index);
    return timer.length > 0 && !timer.includes('Expired');
  }
}
