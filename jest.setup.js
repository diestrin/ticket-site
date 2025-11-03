// Jest setup file for database integration tests

// Load environment variables from .env.local
require('dotenv').config({ path: '.env.local' })

// Set test environment
process.env.NODE_ENV = 'test'

// Global test setup
beforeAll(() => {
  // Suppress console.log during tests unless explicitly needed
  const originalConsoleLog = console.log;
  console.log = (...args) => {
    // Only show logs that start with 'Test' or contain 'Database'
    if (args.some(arg => 
      typeof arg === 'string' && 
      (arg.startsWith('Test') || arg.includes('Database') || arg.includes('warn'))
    )) {
      originalConsoleLog(...args);
    }
  };
});

// Extend Jest matchers
expect.extend({
  toBeValidUUID(received) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const pass = typeof received === 'string' && uuidRegex.test(received);
    
    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid UUID`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid UUID`,
        pass: false,
      };
    }
  },
});