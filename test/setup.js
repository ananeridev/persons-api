require('dotenv').config({ path: '.env.test' });
process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'persons_db';
jest.setTimeout(30000); 

const originalConsoleError = console.error;
console.error = (...args) => {
  const message = args[0];
  if (typeof message === 'string' && 
      (message.includes('Error occurred:') || 
       message.includes('database') ||
       message.includes('ValidationError') ||
       message.includes('NotFoundError'))) {
    return;
  }
  originalConsoleError(...args);
};
