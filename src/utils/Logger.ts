/**
 * Logger utility for consistent logging across tests
 */
export class Logger {
  private static prefix = '[E-Commerce Tests]';

  static info(message: string, data?: any): void {
    console.log(`${this.prefix} [INFO] ${message}`, data || '');
  }

  static error(message: string, error?: any): void {
    console.error(`${this.prefix} [ERROR] ${message}`, error || '');
  }

  static warn(message: string, data?: any): void {
    console.warn(`${this.prefix} [WARN] ${message}`, data || '');
  }

  static debug(message: string, data?: any): void {
    if (process.env.DEBUG) {
      console.debug(`${this.prefix} [DEBUG] ${message}`, data || '');
    }
  }

  static startTest(testName: string): void {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`${this.prefix} Starting: ${testName}`);
    console.log(`${'='.repeat(60)}`);
  }

  static endTest(testName: string, passed: boolean = true): void {
    const status = passed ? 'PASSED' : 'FAILED';
    console.log(`${this.prefix} ${testName} - ${status}`);
    console.log(`${'='.repeat(60)}\n`);
  }
}
