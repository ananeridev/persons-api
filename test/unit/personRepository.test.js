const { PersonRepository } = require('../../src/repositories');
const { Person } = require('../../src/models');
const pool = require('../../src/config/database');

jest.mock('../../src/config/database');

describe('PersonRepository', () => {
  let personRepository;
  let mockPool;

  beforeEach(() => {
    jest.clearAllMocks();
    personRepository = new PersonRepository();
    mockPool = pool;
  });

  describe('findById', () => {
    it('should return a person when found', async () => {
      const mockRow = {
        id: 1,
        first_name: 'Mickey',
        last_name: 'Mouse',
        created_at: new Date(),
        updated_at: new Date()
      };
      
      mockPool.query.mockResolvedValue({ rows: [mockRow] });

      const result = await personRepository.findById(1);

      expect(result).toBeInstanceOf(Person);
      expect(result.id).toBe(1);
      expect(result.firstName).toBe('Mickey');
      expect(result.lastName).toBe('Mouse');
      expect(mockPool.query).toHaveBeenCalledWith('SELECT * FROM persons WHERE id = $1', [1]);
    });

    it('should return null when person not found', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await personRepository.findById(999);

      expect(result).toBeNull();
      expect(mockPool.query).toHaveBeenCalledWith('SELECT * FROM persons WHERE id = $1', [999]);
    });
  });

  describe('findAll', () => {
    it('should return all persons when no filters provided', async () => {
      const mockRows = [
        { id: 1, first_name: 'Mickey', last_name: 'Mouse', created_at: new Date(), updated_at: new Date() },
        { id: 2, first_name: 'Donald', last_name: 'Duck', created_at: new Date(), updated_at: new Date() }
      ];
      
      mockPool.query.mockResolvedValue({ rows: mockRows });

      const result = await personRepository.findAll();

      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(Person);
      expect(result[1]).toBeInstanceOf(Person);
      expect(mockPool.query).toHaveBeenCalledWith('SELECT * FROM persons ORDER BY id');
    });

    it('should return filtered persons when firstName filter provided', async () => {
      const mockRows = [
        { id: 1, first_name: 'Mickey', last_name: 'Mouse', created_at: new Date(), updated_at: new Date() }
      ];
      
      mockPool.query.mockResolvedValue({ rows: mockRows });

      const result = await personRepository.findAll({ firstName: 'Mickey' });

      expect(result).toHaveLength(1);
      expect(result[0].firstName).toBe('Mickey');
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM persons WHERE LOWER(first_name) LIKE LOWER($1) ORDER BY id',
        ['%Mickey%']
      );
    });

    it('should return filtered persons when lastName filter provided', async () => {
      const mockRows = [
        { id: 1, first_name: 'Mickey', last_name: 'Mouse', created_at: new Date(), updated_at: new Date() }
      ];
      
      mockPool.query.mockResolvedValue({ rows: mockRows });

      const result = await personRepository.findAll({ lastName: 'Mouse' });

      expect(result).toHaveLength(1);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM persons WHERE LOWER(last_name) LIKE LOWER($1) ORDER BY id',
        ['%Mouse%']
      );
    });

    it('should return filtered persons when both filters provided', async () => {
      const mockRows = [
        { id: 1, first_name: 'Mickey', last_name: 'Mouse', created_at: new Date(), updated_at: new Date() }
      ];
      
      mockPool.query.mockResolvedValue({ rows: mockRows });

      const result = await personRepository.findAll({ firstName: 'Mickey', lastName: 'Mouse' });

      expect(result).toHaveLength(1);
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM persons WHERE LOWER(first_name) LIKE LOWER($1) AND LOWER(last_name) LIKE LOWER($2) ORDER BY id',
        ['%Mickey%', '%Mouse%']
      );
    });
  });

  describe('create', () => {
    it('should create and return a new person', async () => {
      const personData = { firstName: 'New', lastName: 'Person' };
      const mockRow = {
        id: 14,
        first_name: 'New',
        last_name: 'Person',
        created_at: new Date(),
        updated_at: new Date()
      };
      
      mockPool.query.mockResolvedValue({ rows: [mockRow] });

      const result = await personRepository.create(personData);

      expect(result).toBeInstanceOf(Person);
      expect(result.id).toBe(14);
      expect(result.firstName).toBe('New');
      expect(result.lastName).toBe('Person');
      expect(mockPool.query).toHaveBeenCalledWith(
        'INSERT INTO persons (first_name, last_name) VALUES ($1, $2) RETURNING *',
        ['New', 'Person']
      );
    });
  });
});
