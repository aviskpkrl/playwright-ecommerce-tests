import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { ConfigLoader } from './ConfigLoader';

/**
 * API Client for testing REST APIs
 */
export class ApiClient {
  private client: AxiosInstance;

  constructor(baseURL?: string) {
    const apiConfig = ConfigLoader.getApiConfig();
    this.client = axios.create({
      baseURL: baseURL || apiConfig.baseUrl,
      timeout: apiConfig.timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Set authorization token
   */
  setAuthToken(token: string): void {
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  /**
   * GET request
   */
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    try {
      const response = await this.client.get<T>(url, config);
      return response;
    } catch (error) {
      console.error(`GET ${url} failed:`, error);
      throw error;
    }
  }

  /**
   * POST request
   */
  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    try {
      const response = await this.client.post<T>(url, data, config);
      return response;
    } catch (error) {
      console.error(`POST ${url} failed:`, error);
      throw error;
    }
  }

  /**
   * PUT request
   */
  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    try {
      const response = await this.client.put<T>(url, data, config);
      return response;
    } catch (error) {
      console.error(`PUT ${url} failed:`, error);
      throw error;
    }
  }

  /**
   * PATCH request
   */
  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    try {
      const response = await this.client.patch<T>(url, data, config);
      return response;
    } catch (error) {
      console.error(`PATCH ${url} failed:`, error);
      throw error;
    }
  }

  /**
   * DELETE request
   */
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    try {
      const response = await this.client.delete<T>(url, config);
      return response;
    } catch (error) {
      console.error(`DELETE ${url} failed:`, error);
      throw error;
    }
  }

  /**
   * Login and get token
   */
  async login(email: string, password: string): Promise<string> {
    try {
      const response = await this.post('/auth/login', { email, password });
      const token = response.data.token || (response.data as any).access_token;
      if (token) {
        this.setAuthToken(token);
      }
      return token;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  /**
   * Get products list
   */
  async getProducts(page: number = 1, limit: number = 10): Promise<any> {
    try {
      const response = await this.get('/products', {
        params: { page, limit },
      });
      return response.data;
    } catch (error) {
      console.error('Get products failed:', error);
      throw error;
    }
  }

  /**
   * Get product by ID
   */
  async getProduct(productId: string | number): Promise<any> {
    try {
      const response = await this.get(`/products/${productId}`);
      return response.data;
    } catch (error) {
      console.error(`Get product ${productId} failed:`, error);
      throw error;
    }
  }

  /**
   * Create order
   */
  async createOrder(orderData: any): Promise<any> {
    try {
      const response = await this.post('/orders', orderData);
      return response.data;
    } catch (error) {
      console.error('Create order failed:', error);
      throw error;
    }
  }

  /**
   * Get order by ID
   */
  async getOrder(orderId: string | number): Promise<any> {
    try {
      const response = await this.get(`/orders/${orderId}`);
      return response.data;
    } catch (error) {
      console.error(`Get order ${orderId} failed:`, error);
      throw error;
    }
  }

  /**
   * Get user orders
   */
  async getUserOrders(userId: string | number): Promise<any> {
    try {
      const response = await this.get(`/users/${userId}/orders`);
      return response.data;
    } catch (error) {
      console.error(`Get user ${userId} orders failed:`, error);
      throw error;
    }
  }

  /**
   * Update order
   */
  async updateOrder(orderId: string | number, orderData: any): Promise<any> {
    try {
      const response = await this.put(`/orders/${orderId}`, orderData);
      return response.data;
    } catch (error) {
      console.error(`Update order ${orderId} failed:`, error);
      throw error;
    }
  }

  /**
   * Cancel order
   */
  async cancelOrder(orderId: string | number): Promise<any> {
    try {
      const response = await this.delete(`/orders/${orderId}`);
      return response.data;
    } catch (error) {
      console.error(`Cancel order ${orderId} failed:`, error);
      throw error;
    }
  }

  /**
   * Get response status
   */
  getStatus(response: AxiosResponse): number {
    return response.status;
  }

  /**
   * Verify response status is success (200-299)
   */
  isSuccessStatus(status: number): boolean {
    return status >= 200 && status < 300;
  }

  /**
   * Verify response status is client error (400-499)
   */
  isClientErrorStatus(status: number): boolean {
    return status >= 400 && status < 500;
  }

  /**
   * Verify response status is server error (500-599)
   */
  isServerErrorStatus(status: number): boolean {
    return status >= 500 && status < 600;
  }
}
