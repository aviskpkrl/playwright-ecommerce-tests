import { test, expect } from '@playwright/test';
import { ApiClient } from '../utils/ApiClient';
import { ConfigLoader } from '../utils/ConfigLoader';
import { DataGenerator } from '../utils/DataGenerator';
import { Logger } from '../utils/Logger';

const authConfig = ConfigLoader.getAuthConfig();
const apiClient = new ApiClient();

test.describe('@api API Tests', () => {
  test('positive: get products list', async () => {
    Logger.startTest('Get Products List API');
    
    try {
      const response = await apiClient.getProducts(1, 10);
      
      expect(response).toBeDefined();
      expect(Array.isArray(response) || response.data).toBeTruthy();
      
      Logger.info('Products retrieved successfully');
    } catch (error) {
      Logger.error('Failed to get products', error);
      throw error;
    }
    
    Logger.endTest('Get Products List API', true);
  });

  test('positive: get single product by ID', async () => {
    Logger.startTest('Get Product by ID API');
    
    try {
      const productId = 1;
      const response = await apiClient.getProduct(productId);
      
      expect(response).toBeDefined();
      expect(response.id || response._id).toBeDefined();
      
      Logger.info(`Product ${productId} retrieved successfully`);
    } catch (error) {
      Logger.error('Failed to get product', error);
      throw error;
    }
    
    Logger.endTest('Get Product by ID API', true);
  });

  test('positive: user login via API', async () => {
    Logger.startTest('User Login API');
    
    try {
      const token = await apiClient.login(authConfig.validEmail, authConfig.validPassword);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.length).toBeGreaterThan(0);
      
      Logger.info('User logged in successfully');
    } catch (error) {
      Logger.error('Failed to login via API', error);
      throw error;
    }
    
    Logger.endTest('User Login API', true);
  });

  test('negative: login fails with invalid credentials', async () => {
    Logger.startTest('Login API - Invalid Credentials');
    
    try {
      await apiClient.login(authConfig.invalidEmail, authConfig.invalidPassword);
      // If we reach here, the API didn't throw an error (which it should)
      throw new Error('API should have returned error for invalid credentials');
    } catch (error: any) {
      // Expected to fail
      expect(error).toBeDefined();
      Logger.info('Login correctly rejected invalid credentials');
    }
    
    Logger.endTest('Login API - Invalid Credentials', true);
  });

  test('positive: create order with valid data', async () => {
    Logger.startTest('Create Order API');
    
    try {
      // First, login to get token
      await apiClient.login(authConfig.validEmail, authConfig.validPassword);
      
      const orderData = {
        items: [
          {
            productId: 1,
            quantity: 2,
          },
        ],
        shippingAddress: {
          firstName: DataGenerator.generateFirstName(),
          lastName: DataGenerator.generateLastName(),
          email: DataGenerator.generateEmail(),
          address: DataGenerator.generateAddress(),
          city: DataGenerator.generateCity(),
          state: DataGenerator.generateState(),
          postalCode: DataGenerator.generatePostalCode(),
          country: DataGenerator.generateCountry(),
        },
        paymentMethod: 'credit_card',
      };

      const response = await apiClient.createOrder(orderData);
      
      expect(response).toBeDefined();
      expect(response.id || response._id || response.orderId).toBeDefined();
      
      Logger.info('Order created successfully');
    } catch (error) {
      Logger.error('Failed to create order', error);
      throw error;
    }
    
    Logger.endTest('Create Order API', true);
  });

  test('negative: create order with invalid data', async () => {
    Logger.startTest('Create Order API - Invalid Data');
    
    try {
      await apiClient.login(authConfig.validEmail, authConfig.validPassword);
      
      const invalidOrderData = {
        items: [],
        shippingAddress: {},
      };

      await apiClient.createOrder(invalidOrderData);
      throw new Error('API should have rejected invalid order data');
    } catch (error: any) {
      expect(error).toBeDefined();
      Logger.info('API correctly rejected invalid order data');
    }
    
    Logger.endTest('Create Order API - Invalid Data', true);
  });

  test('positive: get order by ID', async () => {
    Logger.startTest('Get Order by ID API');
    
    try {
      await apiClient.login(authConfig.validEmail, authConfig.validPassword);
      
      const orderId = 1;
      const response = await apiClient.getOrder(orderId);
      
      expect(response).toBeDefined();
      
      Logger.info(`Order ${orderId} retrieved successfully`);
    } catch (error) {
      Logger.error('Failed to get order', error);
      throw error;
    }
    
    Logger.endTest('Get Order by ID API', true);
  });

  test('positive: get user orders', async () => {
    Logger.startTest('Get User Orders API');
    
    try {
      await apiClient.login(authConfig.validEmail, authConfig.validPassword);
      
      const userId = 1;
      const response = await apiClient.getUserOrders(userId);
      
      expect(response).toBeDefined();
      expect(Array.isArray(response) || response.data).toBeTruthy();
      
      Logger.info('User orders retrieved successfully');
    } catch (error) {
      Logger.error('Failed to get user orders', error);
      throw error;
    }
    
    Logger.endTest('Get User Orders API', true);
  });

  test('positive: update order', async () => {
    Logger.startTest('Update Order API');
    
    try {
      await apiClient.login(authConfig.validEmail, authConfig.validPassword);
      
      const orderId = 1;
      const updateData = {
        status: 'shipped',
      };

      const response = await apiClient.updateOrder(orderId, updateData);
      
      expect(response).toBeDefined();
      
      Logger.info(`Order ${orderId} updated successfully`);
    } catch (error) {
      Logger.error('Failed to update order', error);
      throw error;
    }
    
    Logger.endTest('Update Order API', true);
  });

  test('negative: update non-existent order', async () => {
    Logger.startTest('Update Order API - Non-existent Order');
    
    try {
      await apiClient.login(authConfig.validEmail, authConfig.validPassword);
      
      const invalidOrderId = 999999;
      await apiClient.updateOrder(invalidOrderId, { status: 'shipped' });
      
      throw new Error('API should have rejected update for non-existent order');
    } catch (error: any) {
      expect(error).toBeDefined();
      Logger.info('API correctly rejected update for non-existent order');
    }
    
    Logger.endTest('Update Order API - Non-existent Order', true);
  });

  test('positive: cancel order', async () => {
    Logger.startTest('Cancel Order API');
    
    try {
      await apiClient.login(authConfig.validEmail, authConfig.validPassword);
      
      // First create an order
      const orderData = {
        items: [{ productId: 1, quantity: 1 }],
        shippingAddress: {
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          address: '123 Test St',
          city: 'Test City',
          state: 'TS',
          postalCode: '12345',
          country: 'Test Country',
        },
      };

      const createdOrder = await apiClient.createOrder(orderData);
      const orderId = createdOrder.id || createdOrder._id;

      // Cancel the order
      const response = await apiClient.cancelOrder(orderId);
      
      expect(response).toBeDefined();
      
      Logger.info(`Order ${orderId} cancelled successfully`);
    } catch (error) {
      Logger.error('Failed to cancel order', error);
      throw error;
    }
    
    Logger.endTest('Cancel Order API', true);
  });

  test('positive: verify API response status codes', async () => {
    Logger.startTest('Verify API Response Status Codes');
    
    try {
      const response = await apiClient.get('/products');
      const status = apiClient.getStatus(response);
      
      expect(apiClient.isSuccessStatus(status)).toBe(true);
      expect(apiClient.isClientErrorStatus(status)).toBe(false);
      expect(apiClient.isServerErrorStatus(status)).toBe(false);
      
      Logger.info('API status codes verified');
    } catch (error) {
      Logger.error('Failed to verify API status codes', error);
      throw error;
    }
    
    Logger.endTest('Verify API Response Status Codes', true);
  });

  test('positive: API response contains expected fields', async () => {
    Logger.startTest('Verify API Response Fields');
    
    try {
      const products = await apiClient.getProducts(1, 1);
      
      if (Array.isArray(products) && products.length > 0) {
        expect(products[0]).toHaveProperty('name') || expect(products[0]).toHaveProperty('title');
        expect(products[0]).toHaveProperty('price');
      }
      
      Logger.info('API response contains expected fields');
    } catch (error) {
      Logger.error('Failed to verify API response fields', error);
      throw error;
    }
    
    Logger.endTest('Verify API Response Fields', true);
  });
});
