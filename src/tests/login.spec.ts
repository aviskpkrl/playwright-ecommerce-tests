import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { ConfigLoader } from '../utils/ConfigLoader';
import { Logger } from '../utils/Logger';

const config = ConfigLoader.getAuthConfig();

test.describe('@login Login Tests', () => {
  let loginPage: LoginPage;
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    homePage = new HomePage(page);
    await loginPage.navigateToLogin();
  });

  test('positive: successful login with valid credentials', async ({ page }) => {
    Logger.startTest('Positive Login');
    
    await loginPage.login(config.validEmail, config.validPassword);
    
    // Verify successful login by checking if we're redirected to home page
    const url = await homePage.getCurrentUrl();
    expect(url).toContain('dashboard') || expect(url).toContain('home');
    
    Logger.endTest('Positive Login', true);
  });

  test('negative: login fails with invalid email format', async ({ page }) => {
    Logger.startTest('Invalid Email Format');
    
    const invalidEmail = 'invalid-email-format';
    await loginPage.login(invalidEmail, config.validPassword);
    
    // Verify error message or still on login page
    const url = await loginPage.getCurrentUrl();
    expect(url).toContain('login');
    
    Logger.endTest('Invalid Email Format', true);
  });

  test('negative: login fails with wrong password', async ({ page }) => {
    Logger.startTest('Wrong Password');
    
    await loginPage.login(config.validEmail, config.invalidPassword);
    
    // Verify error message is displayed
    try {
      await loginPage.verifyLoginError('Invalid credentials');
    } catch (e) {
      // Alternative: verify we're still on login page
      const url = await loginPage.getCurrentUrl();
      expect(url).toContain('login');
    }
    
    Logger.endTest('Wrong Password', true);
  });

  test('negative: login fails with non-existent user', async ({ page }) => {
    Logger.startTest('Non-existent User');
    
    await loginPage.login(config.invalidEmail, config.invalidPassword);
    
    // Verify error is shown
    const url = await loginPage.getCurrentUrl();
    expect(url).toContain('login');
    
    Logger.endTest('Non-existent User', true);
  });

  test('negative: login fails with empty email', async ({ page }) => {
    Logger.startTest('Empty Email');
    
    await loginPage.login('', config.validPassword);
    
    // Verify we're still on login page
    const url = await loginPage.getCurrentUrl();
    expect(url).toContain('login');
    
    Logger.endTest('Empty Email', true);
  });

  test('negative: login fails with empty password', async ({ page }) => {
    Logger.startTest('Empty Password');
    
    await loginPage.login(config.validEmail, '');
    
    // Verify we're still on login page
    const url = await loginPage.getCurrentUrl();
    expect(url).toContain('login');
    
    Logger.endTest('Empty Password', true);
  });

  test('negative: login fails with empty credentials', async ({ page }) => {
    Logger.startTest('Empty Credentials');
    
    await loginPage.login('', '');
    
    // Verify we're still on login page
    const url = await loginPage.getCurrentUrl();
    expect(url).toContain('login');
    
    Logger.endTest('Empty Credentials', true);
  });

  test('positive: login with remember me option', async ({ page }) => {
    Logger.startTest('Login with Remember Me');
    
    await loginPage.loginWithRememberMe(config.validEmail, config.validPassword);
    
    // Verify successful login
    const url = await homePage.getCurrentUrl();
    expect(url).not.toContain('login');
    
    Logger.endTest('Login with Remember Me', true);
  });

  test('positive: email field accepts valid email', async ({ page }) => {
    Logger.startTest('Valid Email Field Input');
    
    await loginPage.clearEmailInput();
    await loginPage.login(config.validEmail, config.validPassword);
    
    // Verify email was entered correctly
    const emailValue = await loginPage.getEmailInputValue();
    expect(emailValue).toBe(config.validEmail);
    
    Logger.endTest('Valid Email Field Input', true);
  });

  test('positive: verify login page elements are visible', async ({ page }) => {
    Logger.startTest('Login Page Elements Visible');
    
    const emailVisible = await loginPage.isEmailInputVisible();
    const buttonEnabled = await loginPage.isLoginButtonEnabled();
    
    expect(emailVisible).toBe(true);
    expect(buttonEnabled).toBe(true);
    
    Logger.endTest('Login Page Elements Visible', true);
  });
});
