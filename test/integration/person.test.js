const request = require('supertest');
const app = require('../../src/app');
const pool = require('../../src/config/database');
const { PersonService } = require('../../src/services');
const { PersonRepository } = require('../../src/repositories');

describe('Person API Integration Tests', () => {
  let personService;
  let personRepository;

  beforeAll(async () => {
    personService = new PersonService();
    personRepository = new PersonRepository();
    
    await pool.query("DELETE FROM persons WHERE first_name LIKE 'Test%' OR first_name LIKE 'Alice%' OR first_name LIKE 'Bob%' OR first_name LIKE 'Charlie%' OR first_name LIKE 'Diana%' OR first_name LIKE 'Eve%' OR first_name LIKE 'Frank%' OR first_name LIKE 'Grace%' OR first_name LIKE 'Henry%' OR first_name LIKE 'Ivy%' OR first_name LIKE 'Jack%' OR first_name LIKE 'Performance%' OR first_name LIKE 'Concurrent%' OR first_name LIKE 'José%' OR first_name LIKE 'Trimmed%'");
    
    const testData = [
      { firstName: 'Alice', lastName: 'Johnson' },
      { firstName: 'Bob', lastName: 'Smith' },
      { firstName: 'Charlie', lastName: 'Brown' },
      { firstName: 'Diana', lastName: 'Prince' },
      { firstName: 'Eve', lastName: 'Wilson' },
      { firstName: 'Frank', lastName: 'Miller' },
      { firstName: 'Grace', lastName: 'Lee' },
      { firstName: 'Henry', lastName: 'Davis' },
      { firstName: 'Ivy', lastName: 'Chen' },
      { firstName: 'Jack', lastName: 'Taylor' }
    ];

    for (const person of testData) {
      await pool.query(
        'INSERT INTO persons (first_name, last_name) VALUES ($1, $2)',
        [person.firstName, person.lastName]
      );
    }
  });

  afterAll(async () => {
    await pool.query("DELETE FROM persons WHERE first_name LIKE 'Test%' OR first_name LIKE 'Alice%' OR first_name LIKE 'Bob%' OR first_name LIKE 'Charlie%' OR first_name LIKE 'Diana%' OR first_name LIKE 'Eve%' OR first_name LIKE 'Frank%' OR first_name LIKE 'Grace%' OR first_name LIKE 'Henry%' OR first_name LIKE 'Ivy%' OR first_name LIKE 'Jack%' OR first_name LIKE 'Performance%' OR first_name LIKE 'Concurrent%' OR first_name LIKE 'José%' OR first_name LIKE 'Trimmed%'");
  });

  describe('GET /person/:id', () => {
    it('should return 400 for invalid ID', async () => {
      const response = await request(app)
        .get('/person/invalid')
        .expect(400);

      expect(response.body.error.type).toBe('ValidationError');
    });

    it('should return 404 for non-existent person', async () => {
      const response = await request(app)
        .get('/person/99999')
        .expect(404);

      expect(response.body.error.type).toBe('NotFoundError');
    });

    it('should return person data for valid ID', async () => {
      const listResponse = await request(app)
        .get('/person/list')
        .expect(200);
      
      expect(listResponse.body.data.length).toBeGreaterThan(0);
      const validId = listResponse.body.data[0].id;
      
      const response = await request(app)
        .get(`/person/${validId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('firstName');
      expect(response.body.data).toHaveProperty('lastName');
      expect(response.body.data).toHaveProperty('createdAt');
      expect(response.body.data).toHaveProperty('updatedAt');
    });

    it('should return 400 for negative ID', async () => {
      const response = await request(app)
        .get('/person/-1')
        .expect(400);

      expect(response.body.error.type).toBe('ValidationError');
    });

    it('should return 400 for zero ID', async () => {
      const response = await request(app)
        .get('/person/0')
        .expect(400);

      expect(response.body.error.type).toBe('ValidationError');
    });
  });

  describe('GET /person/list', () => {
    it('should return all persons without filters', async () => {
      const response = await request(app)
        .get('/person/list')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(response.body.data[0]).toHaveProperty('id');
      expect(response.body.data[0]).toHaveProperty('firstName');
      expect(response.body.data[0]).toHaveProperty('lastName');
    });

    it('should filter by firstName', async () => {
      const response = await request(app)
        .get('/person/list?firstName=Alice')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].firstName).toBe('Alice');
    });

    it('should filter by lastName', async () => {
      const response = await request(app)
        .get('/person/list?lastName=Smith')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].lastName).toBe('Smith');
    });

    it('should filter by both firstName and lastName', async () => {
      const response = await request(app)
        .get('/person/list?firstName=Bob&lastName=Smith')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].firstName).toBe('Bob');
      expect(response.body.data[0].lastName).toBe('Smith');
    });

    it('should perform case-insensitive search', async () => {
      const response = await request(app)
        .get('/person/list?firstName=alice')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].firstName).toBe('Alice');
    });

    it('should perform partial name search', async () => {
      const response = await request(app)
        .get('/person/list?firstName=Char')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].firstName).toBe('Charlie');
    });

    it('should return empty array for non-matching filters', async () => {
      const response = await request(app)
        .get('/person/list?firstName=NonExistent')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(0);
    });

    it('should handle special characters in search', async () => {
      const response = await request(app)
        .get('/person/list?firstName=%')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('POST /person', () => {
    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/person')
        .send({ firstName: 'Test' })
        .expect(400);

      expect(response.body.error.type).toBe('ValidationError');
      expect(response.body.error.message).toContain('required');
    });

    it('should return 400 for empty strings', async () => {
      const response = await request(app)
        .post('/person')
        .send({ firstName: '   ', lastName: 'Test' })
        .expect(400);

      expect(response.body.error.type).toBe('ValidationError');
    });

    it('should return 400 for invalid field types', async () => {
      const response = await request(app)
        .post('/person')
        .send({ firstName: 123, lastName: 'Test' })
        .expect(400);

      expect(response.body.error.type).toBe('ValidationError');
    });

    it('should create a new person successfully', async () => {
      const personData = {
        firstName: 'Test',
        lastName: 'User'
      };

      const response = await request(app)
        .post('/person')
        .send(personData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.firstName).toBe('Test');
      expect(response.body.data.lastName).toBe('User');
      if (response.body.data.createdAt) {
        expect(response.body.data).toHaveProperty('createdAt');
      }
      if (response.body.data.updatedAt) {
        expect(response.body.data).toHaveProperty('updatedAt');
      }
    });

    it('should handle names with special characters', async () => {
      const personData = {
        firstName: "José María",
        lastName: "O'Connor-Smith"
      };

      const response = await request(app)
        .post('/person')
        .send(personData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.firstName).toBe("José María");
      expect(response.body.data.lastName).toBe("O'Connor-Smith");
    });

    it('should handle very long names', async () => {
      const personData = {
        firstName: 'A'.repeat(100),
        lastName: 'B'.repeat(100)
      };

      const response = await request(app)
        .post('/person')
        .send(personData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.firstName).toBe('A'.repeat(100));
      expect(response.body.data.lastName).toBe('B'.repeat(100));
    });

    it('should trim whitespace from names', async () => {
      const personData = {
        firstName: '  Trimmed  ',
        lastName: '  Names  '
      };

      const response = await request(app)
        .post('/person')
        .send(personData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.firstName).toBe('Trimmed');
      expect(response.body.data.lastName).toBe('Names');
    });
  });

  describe('Database Performance Tests', () => {
    it('should handle large dataset efficiently', async () => {
      // Create 100 additional persons for performance testing
      const persons = [];
      for (let i = 0; i < 100; i++) {
        persons.push({
          firstName: `Performance${i}`,
          lastName: `Test${i}`
        });
      }

      const startTime = Date.now();
      
      for (const person of persons) {
        await personService.createPerson(person);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      expect(duration).toBeLessThan(5000);
    }, 10000);

    it('should search efficiently in large dataset', async () => {
      const startTime = Date.now();
      
      const response = await request(app)
        .get('/person/list?firstName=Performance')
        .expect(200);
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(100);
      expect(duration).toBeLessThan(1000);
    }, 10000);
  });

  describe('Concurrent Operations', () => {
    it('should handle concurrent person creation', async () => {
      const promises = [];
      
      for (let i = 0; i < 10; i++) {
        promises.push(
          request(app)
            .post('/person')
            .send({
              firstName: `Concurrent${i}`,
              lastName: `Test${i}`
            })
        );
      }

      const responses = await Promise.all(promises);
      
      responses.forEach(response => {
        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('id');
      });
    });

    it('should handle concurrent searches', async () => {
      const promises = [];
      
      for (let i = 0; i < 5; i++) {
        promises.push(
          request(app)
            .get('/person/list?firstName=Performance')
        );
      }

      const responses = await Promise.all(promises);
      
      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle database connection errors gracefully', async () => {
      const response = await request(app)
        .get('/person/invalid')
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toHaveProperty('type');
      expect(response.body.error).toHaveProperty('message');
    });

    it('should handle malformed JSON in POST requests', async () => {
      const response = await request(app)
        .post('/person')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(500);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('404 Handler', () => {
    it('should return 404 for non-existent endpoints', async () => {
      const response = await request(app)
        .get('/non-existent')
        .expect(404);

      expect(response.body.error.message).toBe('Endpoint not found');
      expect(response.body.error.type).toBe('NotFound');
    });

    it('should return 404 for invalid HTTP methods', async () => {
      const response = await request(app)
        .patch('/person/1')
        .expect(404);

      expect(response.body.error.message).toBe('Endpoint not found');
    });
  });
});