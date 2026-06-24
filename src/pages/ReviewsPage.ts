import { Page } from '@playwright/test';
import { BasePage, StepConfig } from '../base/BasePage';
import { BaseElement } from '../base/BaseElement';

/**
 * ReviewsPage - Page Object for product reviews
 */
export class ReviewsPage extends BasePage {
  // Selectors
  readonly reviewsList = "[data-test='reviews-list']";
  readonly reviewItem = "[data-test='review-item']";
  readonly reviewAuthor = "[data-test='review-author']";
  readonly reviewRating = "[data-test='review-rating']";
  readonly reviewTitle = "[data-test='review-title']";
  readonly reviewContent = "[data-test='review-content']";
  readonly reviewDate = "[data-test='review-date']";
  readonly reviewVerified = "[data-test='verified-purchase']";
  readonly helpfulButton = "button[data-test='helpful']";
  readonly notHelpfulButton = "button[data-test='not-helpful']";
  readonly helpfulCount = "[data-test='helpful-count']";
  readonly reportReviewButton = "button[data-test='report-review']";
  readonly writeReviewButton = "button[data-test='write-review']";
  readonly ratingInput = "input[name='rating']";
  readonly reviewTitleInput = "input[name='title']";
  readonly reviewContentInput = "textarea[name='content']";
  readonly reviewAuthorNameInput = "input[name='author-name']";
  readonly submitReviewButton = "button[data-test='submit-review']";
  readonly reviewConfirmation = "[data-test='review-confirmation']";
  readonly filterByRating = "select[name='rating-filter']";
  readonly sortReviewsBy = "select[name='sort-reviews']";
  readonly reviewsCount = "[data-test='reviews-count']";
  readonly averageRating = "[data-test='average-rating']";
  readonly ratingDistribution = "[data-test='rating-distribution']";
  readonly noReviewsMessage = "[data-test='no-reviews-message']";

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to reviews page for product
   */
  async navigateToProductReviews(productId: string | number): Promise<void> {
    await this.navigateTo(`/products/${productId}/reviews`);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get reviews count
   */
  async getReviewsCount(): Promise<number> {
    return await this.page.locator(this.reviewItem).count();
  }

  /**
   * Get review by index
   */
  async getReview(index: number): Promise<{
    author: string;
    rating: string;
    title: string;
    content: string;
    date: string;
    isVerified: boolean;
    helpfulCount: string;
  }> {
    const reviews = await this.page.locator(this.reviewItem).all();
    if (reviews.length <= index) {
      return {
        author: '',
        rating: '',
        title: '',
        content: '',
        date: '',
        isVerified: false,
        helpfulCount: '',
      };
    }

    const authors = await this.page.locator(this.reviewAuthor).all();
    const ratings = await this.page.locator(this.reviewRating).all();
    const titles = await this.page.locator(this.reviewTitle).all();
    const contents = await this.page.locator(this.reviewContent).all();
    const dates = await this.page.locator(this.reviewDate).all();
    const verified = await this.page.locator(this.reviewVerified).all();
    const helpfuls = await this.page.locator(this.helpfulCount).all();

    return {
      author: authors.length > index ? await authors[index].textContent() || '' : '',
      rating: ratings.length > index ? await ratings[index].textContent() || '' : '',
      title: titles.length > index ? await titles[index].textContent() || '' : '',
      content: contents.length > index ? await contents[index].textContent() || '' : '',
      date: dates.length > index ? await dates[index].textContent() || '' : '',
      isVerified: verified.length > index,
      helpfulCount: helpfuls.length > index ? await helpfuls[index].textContent() || '0' : '0',
    };
  }

  /**
   * Mark review as helpful
   */
  async markHelpful(index: number): Promise<void> {
    const buttons = await this.page.locator(this.helpfulButton).all();
    if (buttons.length > index) {
      await buttons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Mark review as not helpful
   */
  async markNotHelpful(index: number): Promise<void> {
    const buttons = await this.page.locator(this.notHelpfulButton).all();
    if (buttons.length > index) {
      await buttons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Report review
   */
  async reportReview(index: number): Promise<void> {
    const buttons = await this.page.locator(this.reportReviewButton).all();
    if (buttons.length > index) {
      await buttons[index].click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Write review
   */
  async clickWriteReview(): Promise<void> {
    const element = new BaseElement(this.page, this.writeReviewButton);
    await element.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Submit review
   */
  async submitReview(rating: string, title: string, content: string, authorName: string): Promise<void> {
    const ratingInput = new BaseElement(this.page, this.ratingInput);
    const titleInput = new BaseElement(this.page, this.reviewTitleInput);
    const contentInput = new BaseElement(this.page, this.reviewContentInput);
    const authorInput = new BaseElement(this.page, this.reviewAuthorNameInput);
    const submitBtn = new BaseElement(this.page, this.submitReviewButton);

    await ratingInput.selectOption(rating);
    await titleInput.setValue(title);
    await contentInput.setValue(content);
    await authorInput.setValue(authorName);
    await submitBtn.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Filter reviews by rating
   */
  async filterByRating(rating: string): Promise<void> {
    const element = new BaseElement(this.page, this.filterByRating);
    await element.selectOption(rating);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Sort reviews
   */
  async sortReviews(sortOption: string): Promise<void> {
    const element = new BaseElement(this.page, this.sortReviewsBy);
    await element.selectOption(sortOption);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get average rating
   */
  async getAverageRating(): Promise<string> {
    const element = new BaseElement(this.page, this.averageRating);
    return await element.getText();
  }

  /**
   * Get rating distribution
   */
  async getRatingDistribution(): Promise<string> {
    const element = new BaseElement(this.page, this.ratingDistribution);
    return await element.getText();
  }

  /**
   * Check if has reviews
   */
  async hasReviews(): Promise<boolean> {
    const count = await this.getReviewsCount();
    return count > 0;
  }
}
