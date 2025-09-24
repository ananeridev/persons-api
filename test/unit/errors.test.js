const { errors: { ValidationError, NotFoundError, DatabaseError } } = require('../../src/utils');

describe('Error Classes', () => {
  describe('ValidationError', () => {
    it('should create ValidationError with correct properties', () => {
      const error = new ValidationError('Invalid input');

      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('ValidationError');
      expect(error.message).toBe('Invalid input');
      expect(error.statusCode).toBe(400);
    });

    it('should create ValidationError with empty message', () => {
      const error = new ValidationError('');

      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('ValidationError');
      expect(error.message).toBe('');
      expect(error.statusCode).toBe(400);
    });

    it('should create ValidationError with null message', () => {
      const error = new ValidationError(null);

      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('ValidationError');
      expect(error.message).toBe('null');
      expect(error.statusCode).toBe(400);
    });

    it('should inherit from Error correctly', () => {
      const error = new ValidationError('Test error');

      expect(error instanceof Error).toBe(true);
      expect(error instanceof ValidationError).toBe(true);
      expect(error.constructor.name).toBe('ValidationError');
    });
  });

  describe('NotFoundError', () => {
    it('should create NotFoundError with correct properties', () => {
      const error = new NotFoundError('Resource not found');

      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('NotFoundError');
      expect(error.message).toBe('Resource not found');
      expect(error.statusCode).toBe(404);
    });

    it('should create NotFoundError with empty message', () => {
      const error = new NotFoundError('');

      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('NotFoundError');
      expect(error.message).toBe('');
      expect(error.statusCode).toBe(404);
    });

    it('should create NotFoundError with undefined message', () => {
      const error = new NotFoundError(undefined);

      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('NotFoundError');
      expect(error.message).toBe('');
      expect(error.statusCode).toBe(404);
    });

    it('should inherit from Error correctly', () => {
      const error = new NotFoundError('Test error');

      expect(error instanceof Error).toBe(true);
      expect(error instanceof NotFoundError).toBe(true);
      expect(error.constructor.name).toBe('NotFoundError');
    });
  });

  describe('DatabaseError', () => {
    it('should create DatabaseError with correct properties', () => {
      const error = new DatabaseError('Database connection failed');

      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('DatabaseError');
      expect(error.message).toBe('Database connection failed');
      expect(error.statusCode).toBe(500);
    });

    it('should create DatabaseError with empty message', () => {
      const error = new DatabaseError('');

      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('DatabaseError');
      expect(error.message).toBe('');
      expect(error.statusCode).toBe(500);
    });

    it('should create DatabaseError with number as message', () => {
      const error = new DatabaseError(500);

      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('DatabaseError');
      expect(error.message).toBe('500');
      expect(error.statusCode).toBe(500);
    });

    it('should inherit from Error correctly', () => {
      const error = new DatabaseError('Test error');

      expect(error instanceof Error).toBe(true);
      expect(error instanceof DatabaseError).toBe(true);
      expect(error.constructor.name).toBe('DatabaseError');
    });
  });

  describe('Error Stack Traces', () => {
    it('should have stack traces for ValidationError', () => {
      const error = new ValidationError('Test validation error');
      
      expect(error.stack).toBeDefined();
      expect(error.stack).toContain('ValidationError: Test validation error');
    });

    it('should have stack traces for NotFoundError', () => {
      const error = new NotFoundError('Test not found error');
      
      expect(error.stack).toBeDefined();
      expect(error.stack).toContain('NotFoundError: Test not found error');
    });

    it('should have stack traces for DatabaseError', () => {
      const error = new DatabaseError('Test database error');
      
      expect(error.stack).toBeDefined();
      expect(error.stack).toContain('DatabaseError: Test database error');
    });
  });

  describe('Error Serialization', () => {
    it('should serialize ValidationError correctly', () => {
      const error = new ValidationError('Validation failed');
      expect(error.name).toBe('ValidationError');
      expect(error.message).toBe('Validation failed');
      expect(error.statusCode).toBe(400);
    });

    it('should serialize NotFoundError correctly', () => {
      const error = new NotFoundError('Item not found');
      expect(error.name).toBe('NotFoundError');
      expect(error.message).toBe('Item not found');
      expect(error.statusCode).toBe(404);
    });

    it('should serialize DatabaseError correctly', () => {
      const error = new DatabaseError('Connection lost');
      expect(error.name).toBe('DatabaseError');
      expect(error.message).toBe('Connection lost');
      expect(error.statusCode).toBe(500);
    });
  });

  describe('Module Exports', () => {
    it('should export all error classes', () => {
      const exports = require('../../src/utils/errors');

      expect(exports.ValidationError).toBe(ValidationError);
      expect(exports.NotFoundError).toBe(NotFoundError);
      expect(exports.DatabaseError).toBe(DatabaseError);
    });

    it('should allow destructuring import', () => {
      const { ValidationError: VE, NotFoundError: NFE, DatabaseError: DBE } = require('../../src/utils/errors');

      expect(VE).toBe(ValidationError);
      expect(NFE).toBe(NotFoundError);
      expect(DBE).toBe(DatabaseError);
    });
  });
});
