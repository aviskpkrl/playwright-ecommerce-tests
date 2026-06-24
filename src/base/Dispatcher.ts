/**
 * Dispatcher class - coordinates step-based test execution
 * Works in conjunction with BasePage execute() method
 */
export class Dispatcher {
  /**
   * Execute multiple test steps sequentially
   */
  static async executeSteps(executor: any, steps: any[]): Promise<Map<string, any>> {
    return await executor.execute(steps);
  }

  /**
   * Execute steps with error handling and logging
   */
  static async executeWithLogging(executor: any, steps: any[]): Promise<Map<string, any>> {
    console.log(`Executing ${steps.length} steps...`);
    
    try {
      const results = await executor.execute(steps);
      console.log('Steps executed successfully');
      return results;
    } catch (error) {
      console.error('Error during step execution:', error);
      throw error;
    }
  }

  /**
   * Conditionally execute steps based on a predicate
   */
  static async executeConditional(
    executor: any,
    steps: any[],
    predicate: () => Promise<boolean>
  ): Promise<Map<string, any> | null> {
    const shouldExecute = await predicate();
    if (shouldExecute) {
      return await executor.execute(steps);
    }
    return null;
  }

  /**
   * Retry step execution on failure
   */
  static async executeWithRetry(
    executor: any,
    steps: any[],
    retries: number = 3,
    delayMs: number = 1000
  ): Promise<Map<string, any>> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`Attempt ${attempt}/${retries}`);
        return await executor.execute(steps);
      } catch (error) {
        lastError = error as Error;
        console.warn(`Attempt ${attempt} failed:`, error);
        
        if (attempt < retries) {
          await new Promise(resolve => setTimeout(resolve, delayMs));
        }
      }
    }

    throw lastError || new Error('All retry attempts failed');
  }
}
