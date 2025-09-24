const request = require('supertest');
const express = require('express');
const errorHandler = require('../../src/middlewares/errorHandler');
const { errors: { ValidationError, NotFoundError, DatabaseError } } = require('../../src/utils');

describe('ErrorHandler Middleware', () => {
  let app;
  let consoleErrorSpy;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  describe('Custom Error Handling', () => {
    it('should handle ValidationError', async () => {
      app.get('/test-validation', (req, res, next) => {
        next(new ValidationError('Invalid input'));
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test-validation')
        .expect(400);

      expect(response.body.error.message).toBe('Invalid input');
      expect(response.body.error.type).toBe('ValidationError');
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    it('should handle NotFoundError', async () => {
      app.get('/test-not-found', (req, res, next) => {
        next(new NotFoundError('Resource not found'));
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test-not-found')
        .expect(404);

      expect(response.body.error.message).toBe('Resource not found');
      expect(response.body.error.type).toBe('NotFoundError');
    });

    it('should handle DatabaseError', async () => {
      app.get('/test-database', (req, res, next) => {
        next(new DatabaseError('Database connection failed'));
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test-database')
        .expect(500);

      expect(response.body.error.message).toBe('Database connection failed');
      expect(response.body.error.type).toBe('DatabaseError');
    });
  });

  describe('Network Error Handling', () => {
    it('should handle ECONNREFUSED error', async () => {
      app.get('/test-connection', (req, res, next) => {
        const error = new Error('Connection refused');
        error.code = 'ECONNREFUSED';
        next(error);
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test-connection')
        .expect(503);

      expect(response.body.error.message).toBe('Service temporarily unavailable. Please try again later.');
      expect(response.body.error.type).toBe('ServiceUnavailable');
    });

    it('should handle ENOTFOUND error', async () => {
      app.get('/test-not-found-network', (req, res, next) => {
        const error = new Error('Host not found');
        error.code = 'ENOTFOUND';
        next(error);
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test-not-found-network')
        .expect(503);

      expect(response.body.error.message).toBe('Service temporarily unavailable. Please try again later.');
      expect(response.body.error.type).toBe('ServiceUnavailable');
    });
  });

  describe('Database Constraint Error Handling', () => {
    it('should handle database constraint errors (23xxx codes)', async () => {
      app.get('/test-constraint', (req, res, next) => {
        const error = new Error('Constraint violation');
        error.code = '23505';
        next(error);
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test-constraint')
        .expect(400);

      expect(response.body.error.message).toBe('Data validation error');
      expect(response.body.error.type).toBe('DatabaseConstraintError');
    });

    it('should handle other 23xxx database errors', async () => {
      app.get('/test-constraint-other', (req, res, next) => {
        const error = new Error('Check constraint violation');
        error.code = '23514';
        next(error);
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test-constraint-other')
        .expect(400);

      expect(response.body.error.message).toBe('Data validation error');
      expect(response.body.error.type).toBe('DatabaseConstraintError');
    });
  });

  describe('Generic Error Handling', () => {
    it('should handle unknown errors', async () => {
      app.get('/test-unknown', (req, res, next) => {
        next(new Error('Unknown error'));
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test-unknown')
        .expect(500);

      expect(response.body.error.message).toBe('Internal server error');
      expect(response.body.error.type).toBe('InternalServerError');
    });

    it('should handle errors without code property', async () => {
      app.get('/test-no-code', (req, res, next) => {
        const error = new Error('Error without code');
        next(error);
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test-no-code')
        .expect(500);

      expect(response.body.error.message).toBe('Internal server error');
      expect(response.body.error.type).toBe('InternalServerError');
    });

    it('should handle errors with non-23xxx codes', async () => {
      app.get('/test-other-code', (req, res, next) => {
        const error = new Error('Other database error');
        error.code = '42P01';
        next(error);
      });
      app.use(errorHandler);

      const response = await request(app)
        .get('/test-other-code')
        .expect(500);

      expect(response.body.error.message).toBe('Internal server error');
      expect(response.body.error.type).toBe('InternalServerError');
    });
  });

  describe('Error Logging', () => {
    it('should log error details', async () => {
      app.get('/test-logging', (req, res, next) => {
        const error = new Error('Test error');
        error.stack = 'Error stack trace';
        next(error);
      });
      app.use(errorHandler);

      await request(app)
        .get('/test-logging')
        .expect(500);

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error occurred: Test error',
        expect.objectContaining({
          stack: 'Error stack trace',
          url: '/test-logging',
          method: 'GET',
          timestamp: expect.any(String)
        })
      );
    });
  });
});
