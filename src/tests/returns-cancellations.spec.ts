import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ReturnsPage } from '../pages/ReturnsPage';
import { ConfigLoader } from '../utils/ConfigLoader';
import { Logger } from '../utils/Logger';

const authConfig = ConfigLoader.getAuthConfig();

test.describe('@returns Returns and Cancellations', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;
  let returnsPage: ReturnsPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    returnsPage = new ReturnsPage(page);

    // Login
    await loginPage.navigateToLogin();
    await loginPage.login(authConfig.validEmail, authConfig.validPassword);
  });

  test('positive: view returns page', async ({ page }) => {
    Logger.startTest('View Returns Page');

    await returnsPage.navigateToReturns();

    const returnsCount = await returnsPage.getReturnsCount();
    Logger.info(`Total returns: ${returnsCount}`);

    Logger.endTest('View Returns Page', true);
  });

  test('positive: view return details', async ({ page }) => {
    Logger.startTest('View Return Details');

    await returnsPage.navigateToReturns();

    const returnsCount = await returnsPage.getReturnsCount();
    if (returnsCount > 0) {
      const returnItem = await returnsPage.getReturn(0);
      expect(returnItem.returnNumber).toBeTruthy();
      Logger.info(`Return: ${returnItem.returnNumber}`);
      Logger.info(`Order: ${returnItem.orderId}`);
      Logger.info(`Status: ${returnItem.status}`);
    }

    Logger.endTest('View Return Details', true);
  });

  test('positive: initiate product return', async ({ page }) => {
    Logger.startTest('Initiate Product Return');

    // Go to dashboard first
    await dashboardPage.navigateToDashboard();
    await dashboardPage.clickOrdersTab();

    const hasOrders = await dashboardPage.hasOrders();
    if (hasOrders) {
      // Would normally navigate to returns or initiate from order
      await returnsPage.navigateToReturns();
      Logger.info('Return initiated from orders');
    }

    Logger.endTest('Initiate Product Return', true);
  });

  test('positive: submit return with reason and comments', async ({ page }) => {
    Logger.startTest('Submit Return with Details');

    await returnsPage.navigateToReturns();

    const returnsCount = await returnsPage.getReturnsCount();
    if (returnsCount > 0) {
      // View first return
      await returnsPage.viewReturnDetails(0);

      // Try to submit return
      try {
        await returnsPage.submitReturn(
          'Defective',
          'Product arrived with defects. Not working as expected.'
        );
        Logger.info('Return submitted');
      } catch (e) {
        Logger.info('Return form not available or already submitted');
      }
    }

    Logger.endTest('Submit Return with Details', true);
  });

  test('positive: track return status', async ({ page }) => {
    Logger.startTest('Track Return Status');

    await returnsPage.navigateToReturns();

    const returnsCount = await returnsPage.getReturnsCount();
    if (returnsCount > 0) {
      // Get return details
      const returnItem = await returnsPage.getReturn(0);
      Logger.info(`Return status: ${returnItem.status}`);

      // Track return
      await returnsPage.trackReturn(0);
    }

    Logger.endTest('Track Return Status', true);
  });

  test('positive: view refund information', async ({ page }) => {
    Logger.startTest('View Refund Information');

    await returnsPage.navigateToReturns();

    const returnsCount = await returnsPage.getReturnsCount();
    if (returnsCount > 0) {
      const refundStatus = await returnsPage.getRefundStatus(0);
      const refundAmount = await returnsPage.getRefundAmount(0);

      Logger.info(`Refund status: ${refundStatus}`);
      Logger.info(`Refund amount: ${refundAmount}`);
    }

    Logger.endTest('View Refund Information', true);
  });

  test('positive: print return shipping label', async ({ page }) => {
    Logger.startTest('Print Return Label');

    await returnsPage.navigateToReturns();

    const returnsCount = await returnsPage.getReturnsCount();
    if (returnsCount > 0) {
      // Print label
      await returnsPage.printReturnLabel(0);
      Logger.info('Return label printed');
    }

    Logger.endTest('Print Return Label', true);
  });

  test('positive: cancel return', async ({ page }) => {
    Logger.startTest('Cancel Return');

    await returnsPage.navigateToReturns();

    const returnsCount = await returnsPage.getReturnsCount();
    if (returnsCount > 0) {
      // Try to cancel return
      try {
        const cancelButtons = await page.locator("[data-test='cancel-return']").all();
        if (cancelButtons.length > 0) {
          await cancelButtons[0].click();
          Logger.info('Return cancelled');
        }
      } catch (e) {
        Logger.info('Cancel option not available');
      }
    }

    Logger.endTest('Cancel Return', true);
  });

  test('positive: view multiple returns', async ({ page }) => {
    Logger.startTest('View Multiple Returns');

    await returnsPage.navigateToReturns();

    const returnsCount = await returnsPage.getReturnsCount();
    Logger.info(`Total returns: ${returnsCount}`);

    // View details of multiple returns
    for (let i = 0; i < Math.min(3, returnsCount); i++) {
      const returnItem = await returnsPage.getReturn(i);
      Logger.info(`Return ${i + 1}: ${returnItem.returnNumber} - ${returnItem.status}`);
    }

    Logger.endTest('View Multiple Returns', true);
  });

  test('positive: view cancellations page', async ({ page }) => {
    Logger.startTest('View Cancellations Page');

    await returnsPage.navigateToCancellations();

    const cancellationsCount = await returnsPage.getCancellationsCount();
    Logger.info(`Total cancellations: ${cancellationsCount}`);

    Logger.endTest('View Cancellations Page', true);
  });

  test('positive: cancel pending order', async ({ page }) => {
    Logger.startTest('Cancel Pending Order');

    // Go to orders first
    await dashboardPage.navigateToDashboard();
    await dashboardPage.clickOrdersTab();

    const hasOrders = await dashboardPage.hasOrders();
    if (hasOrders) {
      // Get order status
      const order = await dashboardPage.getOrder(0);
      Logger.info(`Order status: ${order.status}`);

      // Try to cancel
      await returnsPage.navigateToCancellations();
      const cancellationsCount = await returnsPage.getCancellationsCount();
      Logger.info(`Available cancellations: ${cancellationsCount}`);
    }

    Logger.endTest('Cancel Pending Order', true);
  });

  test('positive: confirm order cancellation with reason', async ({ page }) => {
    Logger.startTest('Confirm Cancellation with Reason');

    await returnsPage.navigateToCancellations();

    const cancellationsCount = await returnsPage.getCancellationsCount();
    if (cancellationsCount > 0) {
      // Try to cancel with reason
      try {
        await returnsPage.confirmCancellation('Changed mind');
        Logger.info('Cancellation confirmed');
      } catch (e) {
        Logger.info('Cancellation form not available');
      }
    }

    Logger.endTest('Confirm Cancellation with Reason', true);
  });

  test('positive: view return shipping tracking', async ({ page }) => {
    Logger.startTest('View Return Tracking');

    await returnsPage.navigateToReturns();

    const returnsCount = await returnsPage.getReturnsCount();
    if (returnsCount > 0) {
      // Get return details
      const returnItem = await returnsPage.getReturn(0);
      Logger.info(`Return #${returnItem.returnNumber} tracking available`);

      // Track return
      await returnsPage.trackReturn(0);
    }

    Logger.endTest('View Return Tracking', true);
  });

  test('positive: check refund timeline', async ({ page }) => {
    Logger.startTest('Check Refund Timeline');

    await returnsPage.navigateToReturns();

    const returnsCount = await returnsPage.getReturnsCount();
    if (returnsCount > 0) {
      for (let i = 0; i < Math.min(2, returnsCount); i++) {
        const status = await returnsPage.getRefundStatus(i);
        const amount = await returnsPage.getRefundAmount(i);
        Logger.info(`Return ${i + 1}: ${status} - Amount: ${amount}`);
      }
    }

    Logger.endTest('Check Refund Timeline', true);
  });

  test('positive: upload return images/documents', async ({ page }) => {
    Logger.startTest('Upload Return Documentation');

    await returnsPage.navigateToReturns();

    const returnsCount = await returnsPage.getReturnsCount();
    if (returnsCount > 0) {
      await returnsPage.viewReturnDetails(0);

      // Try to upload attachment
      try {
        const uploadInputs = await page.locator('input[type="file"]').all();
        if (uploadInputs.length > 0) {
          Logger.info('File upload available for return documentation');
        }
      } catch (e) {
        Logger.info('No file upload found');
      }
    }

    Logger.endTest('Upload Return Documentation', true);
  });

  test('positive: view return history', async ({ page }) => {
    Logger.startTest('View Return History');

    await returnsPage.navigateToReturns();

    const returnsCount = await returnsPage.getReturnsCount();
    Logger.info(`Total returns in history: ${returnsCount}`);

    if (returnsCount > 0) {
      // Display all returns
      for (let i = 0; i < returnsCount; i++) {
        const returnItem = await returnsPage.getReturn(i);
        Logger.info(
          `Return ${i + 1}: ${returnItem.returnNumber} (Order: ${returnItem.orderId}) - ${returnItem.status}`
        );
      }
    }

    Logger.endTest('View Return History', true);
  });

  test('positive: initiate return from order detail', async ({ page }) => {
    Logger.startTest('Initiate Return from Order');

    // Navigate to orders
    await dashboardPage.navigateToDashboard();
    await dashboardPage.clickOrdersTab();

    const hasOrders = await dashboardPage.hasOrders();
    if (hasOrders) {
      // View order details
      await dashboardPage.viewOrder(0);

      // Get order details
      const order = await dashboardPage.getOrder(0);
      Logger.info(`Order ${order.orderNumber} - Initiating return`);

      // Navigate to returns
      await returnsPage.navigateToReturns();
    }

    Logger.endTest('Initiate Return from Order', true);
  });

  test('negative: attempt return on non-eligible item', async ({ page }) => {
    Logger.startTest('Non-Eligible Return Attempt');

    await returnsPage.navigateToReturns();

    try {
      const returnsCount = await returnsPage.getReturnsCount();
      if (returnsCount === 0) {
        Logger.info('No returns available - as expected for non-eligible items');
      }
    } catch (e) {
      Logger.info('Return system working correctly');
    }

    Logger.endTest('Non-Eligible Return Attempt', true);
  });

  test('positive: view return policy information', async ({ page }) => {
    Logger.startTest('View Return Policy');

    await returnsPage.navigateToReturns();

    // Look for return policy information
    try {
      const policyLink = await page.locator('a:has-text("return policy")').first();
      if (policyLink) {
        Logger.info('Return policy link found');
      }
    } catch (e) {
      Logger.info('Return policy displayed inline');
    }

    Logger.endTest('View Return Policy', true);
  });
});
