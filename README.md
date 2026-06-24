# Playwright E-commerce Testing Framework

A comprehensive TypeScript-based end-to-end testing framework for e-commerce applications using Playwright, featuring Page Objects, BaseElement architecture, and a Dispatcher pattern for efficient test management.

## Features

- **Page Object Model**: Encapsulates selectors and actions for each page/component
- **BaseElement**: Reusable methods for interacting with elements
- **Dispatcher Pattern**: High-level test flows using step-based execution
- **Environment-based Configuration**: Credentials and URLs via .env files
- **Faker Integration**: Random data generation for test scenarios
- **Comprehensive Test Cases**: Login, Checkout, Combined flows, and API testing
- **CI/CD Integration**: GitHub Actions workflow included
- **Multi-browser Testing**: Chrome, Firefox, Safari, and mobile viewports

## Project Structure

```
src/
├── base/                 # Base classes and utilities
│   ├── BaseElement.ts    # Reusable element interaction methods
│   ├── BasePage.ts       # Base page object class
│   └── Dispatcher.ts     # Step-based action dispatcher
├── pages/                # Page Object Models
│   ├── LoginPage.ts      # Login page selectors and actions
│   ├── CheckoutPage.ts   # Checkout page selectors and actions
│   ├── HomePage.ts       # Home page selectors and actions
│   └── ProductPage.ts    # Product page selectors and actions
├── tests/                # Test cases
│   ├── login.spec.ts     # Login test cases (positive/negative)
│   ├── checkout.spec.ts  # Checkout test cases (positive/negative)
│   ├── flow.spec.ts      # Combined flow test cases
│   └── api.spec.ts       # API test cases
├── utils/                # Utility functions
│   ├── DataGenerator.ts  # Faker-based data generation
│   ├── ConfigLoader.ts   # Environment variable loader
│   ├── ApiClient.ts      # API testing utilities
│   └── Logger.ts         # Logging utilities
└── config/               # Configuration files
    └── constants.ts      # Test constants and selectors
```

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd playwright-ecommerce
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your credentials and configuration
```

## Configuration

### Environment Variables

See `.env.example` for all available configuration options:

- `BASE_URL`: Application base URL
- `VALID_EMAIL` / `VALID_PASSWORD`: Valid user credentials
- `INVALID_EMAIL` / `INVALID_PASSWORD`: Invalid credentials for negative tests
- `CUSTOMER_*`: Checkout customer information
- `API_BASE_URL`: API endpoint base URL
- `API_TIMEOUT`: API request timeout in milliseconds

### GitHub Secrets

For CI/CD, configure these secrets in your GitHub repository:

- `E2E_BASE_URL`: Application base URL
- `E2E_VALID_EMAIL`: Valid test user email
- `E2E_VALID_PASSWORD`: Valid test user password
- `E2E_API_BASE_URL`: API base URL

## Running Tests

```bash
# Run all tests
npm test

# Run specific test suites
npm run test:login           # Login tests (10 tests)
npm run test:checkout        # Checkout tests (9 tests)
npm run test:buying          # Buying scenarios (15 tests)
npm run test:flow            # Flow tests (6 tests)
npm run test:api             # API tests (12 tests)
npm run test:cart            # Cart & checkout operations (12 tests)
npm run test:dashboard       # Dashboard to checkout (9 tests)
npm run test:reviews         # Product reviews (15 tests)
npm run test:offers          # Deals & promotions (16 tests)
npm run test:returns         # Returns & cancellations (15 tests)
npm run test:homepage        # Homepage navigation (20 tests)

# Quick validation
npm run test:smoke           # Smoke tests (login, checkout, buying, cart)
npm run test:all-features    # All feature tests

# Debugging and reporting
npm run test:debug           # Debug mode
npm run test:headed          # See browser while testing
npm run test:report          # View HTML report
```

## Test Coverage

### Core Workflows
| Suite | Tests | Coverage |
|-------|-------|----------|
| Login | 10 | Email validation, password, empty fields, remember me |
| Checkout | 9 | Address validation, payment, required fields |
| Buying Scenarios | 15 | Browse, search, filter, multi-product, reviews |

### User Features
| Suite | Tests | Coverage |
|-------|-------|----------|
| Cart & Checkout | 12 | View cart, update qty, remove, apply coupons, totals |
| Dashboard → Checkout | 9 | Orders, wishlist, addresses, reorder, new checkout |
| Reviews | 15 | View, filter, sort, write, mark helpful, ratings |
| Offers & Deals | 16 | View offers, coupons, flash deals, filter, sort |
| Returns & Cancellations | 15 | Initiate, track, refunds, cancel orders, policy |

### Navigation & Discovery
| Suite | Tests | Coverage |
|-------|-------|----------|
| Homepage | 20 | Browse, search, filter, sort, categories |
| Flow (Combined) | 6 | Complete workflows: login→shop→checkout |

### API Testing
| Suite | Tests | Coverage |
|-------|-------|----------|
| API | 12 | Products, orders, auth, status codes |

**Total: 119 Comprehensive Test Cases**

See [BUYING_SCENARIOS.md](BUYING_SCENARIOS.md) for detailed buying scenario documentation.

## Architecture Details

### BaseElement
Provides common element interactions:
- `click()`: Click element
- `typeText()`: Type text in input
- `setValue()`: Set input value with clear first
- `getText()`: Get element text
- `isVisible()`: Check visibility
- `waitForElement()`: Wait for element presence
- `validateToast()`: Validate toast messages

### Dispatcher Pattern
Each page has an `execute()` method that takes step objects:

```typescript
const steps = [
  { sName: 'emailInput', configs: [{ action: 'typeText', value: email }] },
  { sName: 'passwordInput', configs: [{ action: 'typeText', value: password }] },
  { sName: 'loginButton', configs: [{ action: 'click' }] }
];

await loginPage.execute(steps);
```

### Page Objects
Encapsulate selectors and page-specific methods:

```typescript
export class LoginPage extends BasePage {
  readonly emailInput = "input[name='email']";
  readonly passwordInput = "input[name='password']";
  readonly loginButton = "button[type='submit']";
  
  async login(email: string, password: string) {
    // Implementation using dispatcher
  }
}
```

## CI/CD

GitHub Actions workflow automatically:
- Runs on push and pull requests
- Tests on multiple browsers
- Uploads test reports as artifacts
- Retries failed tests

See `.github/workflows/playwright.yml` for details.

## Contributing

1. Create a feature branch: `git checkout -b feature/new-tests`
2. Make changes and test: `npm test`
3. Commit: `git commit -am 'Add new tests'`
4. Push: `git push origin feature/new-tests`
5. Create a Pull Request

## Troubleshooting

### Tests failing locally but passing in CI
- Check `.env` file matches CI/CD secrets
- Verify base URL is accessible
- Clear browser cache: `rm -rf ~/.cache/ms-playwright`

### Selector issues
- Use browser inspector to verify selectors
- Prefer semantic selectors (data-testid, role attributes)
- Update selectors in respective page objects

### API test failures
- Verify API_BASE_URL in .env
- Check network connectivity
- Review API response format

## License

MIT

## Support

For issues or questions, please create a GitHub issue or contact the development team.
