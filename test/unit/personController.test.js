const request = require('supertest');
const express = require('express');

const mockPersonService = {
  getPersonsList: jest.fn(),
  getPersonById: jest.fn(),
  createPerson: jest.fn()
};

jest.mock('../../src/services', () => ({
  PersonService: jest.fn().mockImplementation(() => mockPersonService)
}));

const { errors: { ValidationError, NotFoundError } } = require('../../src/utils');
const errorHandler = require('../../src/middlewares/errorHandler');

describe('PersonController', () => {
  let app;
  let consoleErrorSpy;

  beforeEach(() => {
    jest.clearAllMocks();    
    mockPersonService.getPersonsList.mockReset();
    mockPersonService.getPersonById.mockReset();
    mockPersonService.createPerson.mockReset();

    app = express();
    app.use(express.json());

    const { PersonController: controller } = require('../../src/controllers');
    app.use('/person', controller);
    app.use(errorHandler);
  });

  afterEach(() => {
    // Restore console.error after each test
    if (consoleErrorSpy) {
      consoleErrorSpy.mockRestore();
    }
  });

  describe('GET /person/list', () => {
    it('should return persons list with filters', async () => {
      const mockPersons = [
        { id: 1, firstName: 'John', lastName: 'Doe' },
        { id: 2, firstName: 'Jane', lastName: 'Smith' }
      ];
      mockPersonService.getPersonsList.mockResolvedValue(mockPersons);

      const response = await request(app)
        .get('/person/list?firstName=John&lastName=Doe')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockPersons);
      expect(response.body.count).toBe(2);
      expect(mockPersonService.getPersonsList).toHaveBeenCalledWith({
        firstName: 'John',
        lastName: 'Doe'
      });
    });

    it('should return persons list without filters', async () => {
      const mockPersons = [
        { id: 1, firstName: 'John', lastName: 'Doe' }
      ];
      mockPersonService.getPersonsList.mockResolvedValue(mockPersons);

      const response = await request(app)
        .get('/person/list')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockPersons);
      expect(response.body.count).toBe(1);
      expect(mockPersonService.getPersonsList).toHaveBeenCalledWith({});
    });

    it('should handle service errors in list', async () => {
      mockPersonService.getPersonsList.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .get('/person/list')
        .expect(500);

      expect(response.body.error.message).toBe('Internal server error');
      expect(response.body.error.type).toBe('InternalServerError');
    });

    it('should return empty list when no persons found', async () => {
      mockPersonService.getPersonsList.mockResolvedValue([]);

      const response = await request(app)
        .get('/person/list')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual([]);
      expect(response.body.count).toBe(0);
    });
  });

  describe('GET /person/:id', () => {
    it('should return person by id', async () => {
      const mockPerson = { id: 1, firstName: 'John', lastName: 'Doe' };
      mockPersonService.getPersonById.mockResolvedValue(mockPerson);

      const response = await request(app)
        .get('/person/1')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockPerson);
      expect(mockPersonService.getPersonById).toHaveBeenCalledWith(1);
    });

    it('should handle ValidationError for invalid id', async () => {
      mockPersonService.getPersonById.mockRejectedValue(new ValidationError('Invalid ID'));

      const response = await request(app)
        .get('/person/invalid')
        .expect(400);

      expect(response.body.error.type).toBe('ValidationError');
      expect(response.body.error.message).toBe('Invalid ID');
    });

    it('should handle NotFoundError when person does not exist', async () => {
      mockPersonService.getPersonById.mockRejectedValue(new NotFoundError('Person not found'));

      const response = await request(app)
        .get('/person/999')
        .expect(404);

      expect(response.body.error.type).toBe('NotFoundError');
      expect(response.body.error.message).toBe('Person not found');
    });

    it('should handle service errors for get by id', async () => {
      mockPersonService.getPersonById.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .get('/person/1')
        .expect(500);

      expect(response.body.error.message).toBe('Internal server error');
      expect(response.body.error.type).toBe('InternalServerError');
    });
  });

  describe('POST /person', () => {
    it('should create a new person', async () => {
      const personData = { firstName: 'John', lastName: 'Doe' };
      const mockCreatedPerson = { id: 1, firstName: 'John', lastName: 'Doe' };
      mockPersonService.createPerson.mockResolvedValue(mockCreatedPerson);

      const response = await request(app)
        .post('/person')
        .send(personData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockCreatedPerson);
      expect(mockPersonService.createPerson).toHaveBeenCalledWith(personData);
    });

    it('should handle ValidationError for missing fields', async () => {
      mockPersonService.createPerson.mockRejectedValue(new ValidationError('firstName and lastName are required'));

      const response = await request(app)
        .post('/person')
        .send({})
        .expect(400);

      expect(response.body.error.type).toBe('ValidationError');
      expect(response.body.error.message).toBe('firstName and lastName are required');
    });

    it('should handle ValidationError for invalid field types', async () => {
      mockPersonService.createPerson.mockRejectedValue(new ValidationError('firstName must be a non-empty string'));

      const response = await request(app)
        .post('/person')
        .send({ firstName: 123, lastName: 'Doe' })
        .expect(400);

      expect(response.body.error.type).toBe('ValidationError');
    });

    it('should handle service errors for create', async () => {
      mockPersonService.createPerson.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .post('/person')
        .send({ firstName: 'John', lastName: 'Doe' })
        .expect(500);

      expect(response.body.error.message).toBe('Internal server error');
      expect(response.body.error.type).toBe('InternalServerError');
    });
  });
});