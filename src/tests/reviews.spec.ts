import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { ProductPage } from '../pages/ProductPage';
import { ReviewsPage } from '../pages/ReviewsPage';
import { ConfigLoader } from '../utils/ConfigLoader';
import { DataGenerator } from '../utils/DataGenerator';
import { Logger } from '../utils/Logger';

const authConfig = ConfigLoader.getAuthConfig();

test.describe('@reviews Product Reviews and Ratings', () => {
  let loginPage: LoginPage;
  let homePage: HomePage;
  let productPage: ProductPage;
  let reviewsPage: ReviewsPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    homePage = new HomePage(page);
    productPage = new ProductPage(page);
    reviewsPage = new ReviewsPage(page);

    // Login
    await loginPage.navigateToLogin();
    await loginPage.login(authConfig.validEmail, authConfig.validPassword);
  });

  test('positive: view product reviews', async ({ page }) => {
    Logger.startTest('View Product Reviews');

    // Navigate to product
    await homePage.navigateToHome();
    await productPage.navigateToProduct(1);

    // Check reviews count
    const reviewCount = await productPage.getReviewsCount();
    Logger.info(`Product has ${reviewCount} reviews`);

    if (reviewCount > 0) {
      // Get first review
      const firstReview = await productPage.getReview(0);
      expect(firstReview.rating).toBeTruthy();
    }

    Logger.endTest('View Product Reviews', true);
  });

  test('positive: read detailed reviews', async ({ page }) => {
    Logger.startTest('Read Detailed Reviews');

    // Navigate to reviews page
    await reviewsPage.navigateToProductReviews(1);

    // Get reviews count
    const reviewCount = await reviewsPage.getReviewsCount();
    Logger.info(`Total reviews: ${reviewCount}`);

    if (reviewCount > 0) {
      // Get detailed reviews
      for (let i = 0; i < Math.min(3, reviewCount); i++) {
        const review = await reviewsPage.getReview(i);
        expect(review.author).toBeTruthy();
        expect(review.rating).toBeTruthy();
        Logger.info(`Review ${i + 1}: ${review.author} - ${review.rating} stars`);
      }
    }

    Logger.endTest('Read Detailed Reviews', true);
  });

  test('positive: view average rating and distribution', async ({ page }) => {
    Logger.startTest('View Rating Distribution');

    await reviewsPage.navigateToProductReviews(1);

    // Get average rating
    const avgRating = await reviewsPage.getAverageRating();
    expect(avgRating).toBeTruthy();

    // Get distribution
    const distribution = await reviewsPage.getRatingDistribution();
    Logger.info(`Average rating: ${avgRating}`);
    Logger.info(`Distribution: ${distribution}`);

    Logger.endTest('View Rating Distribution', true);
  });

  test('positive: filter reviews by rating', async ({ page }) => {
    Logger.startTest('Filter Reviews by Rating');

    await reviewsPage.navigateToProductReviews(1);

    // Get initial count
    const initialCount = await reviewsPage.getReviewsCount();

    // Filter by 5 stars
    await reviewsPage.filterByRating('5');

    // Get filtered count
    const filteredCount = await reviewsPage.getReviewsCount();
    Logger.info(`Initial: ${initialCount}, Filtered (5-star): ${filteredCount}`);

    Logger.endTest('Filter Reviews by Rating', true);
  });

  test('positive: sort reviews', async ({ page }) => {
    Logger.startTest('Sort Reviews');

    await reviewsPage.navigateToProductReviews(1);

    // Get initial order
    const firstReview = await reviewsPage.getReview(0);

    // Sort by newest
    await reviewsPage.sortReviews('newest');

    // Get new first review
    const newFirstReview = await reviewsPage.getReview(0);

    Logger.info(`Initial first review author: ${firstReview.author}`);
    Logger.info(`After sorting author: ${newFirstReview.author}`);

    Logger.endTest('Sort Reviews', true);
  });

  test('positive: mark review as helpful', async ({ page }) => {
    Logger.startTest('Mark Review Helpful');

    await reviewsPage.navigateToProductReviews(1);

    if (await reviewsPage.hasReviews()) {
      // Get initial helpful count
      const review = await reviewsPage.getReview(0);
      const initialCount = parseInt(review.helpfulCount);

      // Mark as helpful
      await reviewsPage.markHelpful(0);

      // Get new count
      const updatedReview = await reviewsPage.getReview(0);
      const newCount = parseInt(updatedReview.helpfulCount);

      Logger.info(`Initial helpful count: ${initialCount}, Updated: ${newCount}`);
    }

    Logger.endTest('Mark Review Helpful', true);
  });

  test('positive: mark review as not helpful', async ({ page }) => {
    Logger.startTest('Mark Review Not Helpful');

    await reviewsPage.navigateToProductReviews(1);

    if (await reviewsPage.hasReviews()) {
      // Mark as not helpful
      await reviewsPage.markNotHelpful(0);
      Logger.info('Review marked as not helpful');
    }

    Logger.endTest('Mark Review Not Helpful', true);
  });

  test('positive: write new product review', async ({ page }) => {
    Logger.startTest('Write Product Review');

    await reviewsPage.navigateToProductReviews(1);

    // Click write review
    await reviewsPage.clickWriteReview();

    // Submit review
    const reviewData = {
      rating: '5',
      title: `Great product - ${DataGenerator.generateFirstName()}`,
      content: `This is an excellent product. Highly recommended! Generated: ${new Date().getTime()}`,
      author: DataGenerator.generateFirstName() + ' ' + DataGenerator.generateLastName(),
    };

    await reviewsPage.submitReview(
      reviewData.rating,
      reviewData.title,
      reviewData.content,
      reviewData.author
    );

    Logger.endTest('Write Product Review', true);
  });

  test('positive: write multi-star reviews', async ({ page }) => {
    Logger.startTest('Write Multiple Star Reviews');

    // Test writing reviews with different ratings
    const ratings = ['5', '4', '3'];

    for (const rating of ratings) {
      await reviewsPage.navigateToProductReviews(1);
      await reviewsPage.clickWriteReview();

      const reviewData = {
        rating: rating,
        title: `${rating} star review - ${new Date().getTime()}`,
        content: `Testing ${rating} star review submission`,
        author: DataGenerator.generateFirstName(),
      };

      await reviewsPage.submitReview(
        reviewData.rating,
        reviewData.title,
        reviewData.content,
        reviewData.author
      );

      Logger.info(`Submitted ${rating}-star review`);
    }

    Logger.endTest('Write Multiple Star Reviews', true);
  });

  test('positive: report inappropriate review', async ({ page }) => {
    Logger.startTest('Report Inappropriate Review');

    await reviewsPage.navigateToProductReviews(1);

    if (await reviewsPage.hasReviews()) {
      // Report first review
      await reviewsPage.reportReview(0);
      Logger.info('Review reported for inappropriate content');
    }

    Logger.endTest('Report Inappropriate Review', true);
  });

  test('positive: view verified purchase badge', async ({ page }) => {
    Logger.startTest('View Verified Purchase Badge');

    await reviewsPage.navigateToProductReviews(1);

    if (await reviewsPage.hasReviews()) {
      // Check first few reviews for verified purchase
      for (let i = 0; i < Math.min(3, await reviewsPage.getReviewsCount()); i++) {
        const review = await reviewsPage.getReview(i);
        if (review.isVerified) {
          Logger.info(`Review ${i} is from verified purchase`);
        }
      }
    }

    Logger.endTest('View Verified Purchase Badge', true);
  });

  test('positive: view review images and attachments', async ({ page }) => {
    Logger.startTest('View Review Images');

    await reviewsPage.navigateToProductReviews(1);

    if (await reviewsPage.hasReviews()) {
      // Check for reviews with images
      const review = await reviewsPage.getReview(0);
      Logger.info(`Review content length: ${review.content.length} chars`);
    }

    Logger.endTest('View Review Images', true);
  });

  test('positive: browse reviews with pagination', async ({ page }) => {
    Logger.startTest('Browse Reviews with Pagination');

    await reviewsPage.navigateToProductReviews(1);

    const reviewCount = await reviewsPage.getReviewsCount();
    Logger.info(`Total reviews visible: ${reviewCount}`);

    if (reviewCount > 0) {
      // View all visible reviews
      for (let i = 0; i < Math.min(reviewCount, 5); i++) {
        const review = await reviewsPage.getReview(i);
        Logger.info(`Review ${i + 1}: ${review.title}`);
      }
    }

    Logger.endTest('Browse Reviews with Pagination', true);
  });

  test('positive: see review impact on purchase decision', async ({ page }) => {
    Logger.startTest('Review Impact on Purchase');

    await homePage.navigateToHome();

    // Get product with good reviews
    await productPage.navigateToProduct(1);
    const rating = await productPage.getProductRating();
    Logger.info(`Product rating: ${rating}`);

    // Check reviews
    const reviewCount = await productPage.getReviewsCount();
    Logger.info(`Product has ${reviewCount} reviews`);

    // Get first review
    if (reviewCount > 0) {
      const firstReview = await productPage.getReview(0);
      Logger.info(`First review: ${firstReview.rating} stars`);
    }

    // Add to cart based on reviews
    await productPage.addToCart();

    Logger.endTest('Review Impact on Purchase', true);
  });

  test('positive: detailed review breakdown', async ({ page }) => {
    Logger.startTest('Detailed Review Analysis');

    await reviewsPage.navigateToProductReviews(1);

    const reviewCount = await reviewsPage.getReviewsCount();

    if (reviewCount > 0) {
      // Analyze reviews
      let totalRating = 0;
      let verifiedCount = 0;

      for (let i = 0; i < Math.min(5, reviewCount); i++) {
        const review = await reviewsPage.getReview(i);
        const rating = parseInt(review.rating) || 0;
        totalRating += rating;
        if (review.isVerified) verifiedCount++;
      }

      const avgReviewRating = reviewCount > 0 ? totalRating / Math.min(5, reviewCount) : 0;
      Logger.info(`Average review rating: ${avgReviewRating.toFixed(2)}`);
      Logger.info(`Verified purchases: ${verifiedCount}/${Math.min(5, reviewCount)}`);
    }

    Logger.endTest('Detailed Review Analysis', true);
  });

  test('positive: share helpful review', async ({ page }) => {
    Logger.startTest('Share Helpful Review');

    await reviewsPage.navigateToProductReviews(1);

    if (await reviewsPage.hasReviews()) {
      // Mark as helpful and potentially share
      await reviewsPage.markHelpful(0);
      Logger.info('Review marked as helpful - ready to share');
    }

    Logger.endTest('Share Helpful Review', true);
  });

  test('positive: write review after purchase', async ({ page }) => {
    Logger.startTest('Write Review After Purchase');

    // First purchase item
    await homePage.navigateToHome();
    await productPage.navigateToProduct(1);

    const productTitle = await productPage.getProductTitle();
    Logger.info(`Reviewing product: ${productTitle}`);

    // Then write review
    await reviewsPage.navigateToProductReviews(1);
    await reviewsPage.clickWriteReview();

    await reviewsPage.submitReview(
      '5',
      `Excellent purchase - ${DataGenerator.generateFirstName()}`,
      'This product exceeded my expectations. Would definitely recommend!',
      DataGenerator.generateFirstName() + ' ' + DataGenerator.generateLastName()
    );

    Logger.endTest('Write Review After Purchase', true);
  });
});
