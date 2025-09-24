const { PersonService } = require('../../src/services');
const { errors: { ValidationError, NotFoundError } } = require('../../src/utils');
const { Person } = require('../../src/models');
const { PersonRepository } = require('../../src/repositories');

jest.mock('../../src/repositories');

describe('PersonService', () => {
  let personService;
  let mockPersonRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    mockPersonRepository = {
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn()
    };
    PersonRepository.mockImplementation(() => mockPersonRepository);
    personService = new PersonService();
    personService.personRepository = mockPersonRepository;
  });

  describe('getPersonById', () => {
    it('should return a person when valid ID is provided', async () => {
      const mockPerson = new Person(1, 'Mickey', 'Mouse');
      mockPersonRepository.findById.mockResolvedValue(mockPerson);

      const result = await personService.getPersonById(1);

      expect(result).toEqual(mockPerson);
      expect(mockPersonRepository.findById).toHaveBeenCalledWith(1);
    });


    it('should throw ValidationError for invalid ID', async () => {
      await expect(personService.getPersonById(null)).rejects.toThrow(ValidationError);
      await expect(personService.getPersonById('invalid')).rejects.toThrow(ValidationError);
      await expect(personService.getPersonById(0)).rejects.toThrow(ValidationError);
      await expect(personService.getPersonById(-1)).rejects.toThrow(ValidationError);
    });

    it('should throw NotFoundError when person does not exist', async () => {
      mockPersonRepository.findById.mockResolvedValue(null);

      await expect(personService.getPersonById(999)).rejects.toThrow(NotFoundError);
      expect(mockPersonRepository.findById).toHaveBeenCalledWith(999);
    });
  });

  describe('getPersonsList', () => {
    it('should return all persons when no filters provided', async () => {
      const mockPersons = [
        new Person(1, 'Mickey', 'Mouse'),
        new Person(2, 'Donald', 'Duck')
      ];
      mockPersonRepository.findAll.mockResolvedValue(mockPersons);

      const result = await personService.getPersonsList();

      expect(result).toEqual(mockPersons);
      expect(mockPersonRepository.findAll).toHaveBeenCalledWith({});
    });

    it('should return filtered persons when filters provided', async () => {
      const mockPersons = [new Person(1, 'Mickey', 'Mouse')];
      mockPersonRepository.findAll.mockResolvedValue(mockPersons);

      const filters = { firstName: 'Mickey' };
      const result = await personService.getPersonsList(filters);

      expect(result).toEqual(mockPersons);
      expect(mockPersonRepository.findAll).toHaveBeenCalledWith(filters);
    });

  });

  describe('createPerson', () => {
    it('should create a person and return only id, firstName, and lastName', async () => {
      const personData = { firstName: 'New', lastName: 'Person' };
      const mockCreatedPerson = new Person(14, 'New', 'Person', '2023-01-01', '2023-01-01');
      mockPersonRepository.create.mockResolvedValue(mockCreatedPerson);

      const result = await personService.createPerson(personData);

      expect(result).toEqual({
        id: 14,
        firstName: 'New',
        lastName: 'Person'
      });
      expect(mockPersonRepository.create).toHaveBeenCalledWith(personData);
    });

    it('should throw ValidationError for missing required fields', async () => {
      await expect(personService.createPerson({})).rejects.toThrow(ValidationError);
      await expect(personService.createPerson({ firstName: 'John' })).rejects.toThrow(ValidationError);
      await expect(personService.createPerson({ lastName: 'Doe' })).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for invalid field types', async () => {
      await expect(personService.createPerson({ 
        firstName: 123, 
        lastName: 'Doe' 
      })).rejects.toThrow(ValidationError);

      await expect(personService.createPerson({ 
        firstName: 'John', 
        lastName: null 
      })).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for empty strings', async () => {
      await expect(personService.createPerson({ 
        firstName: '   ', 
        lastName: 'Doe' 
      })).rejects.toThrow(ValidationError);

      await expect(personService.createPerson({ 
        firstName: 'John', 
        lastName: '' 
      })).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError for lastName with only whitespace', async () => {
      await expect(personService.createPerson({ 
        firstName: 'John', 
        lastName: '   ' 
      })).rejects.toThrow(ValidationError);
    });


    it('should trim whitespace from input', async () => {
      const personData = { firstName: '  John  ', lastName: '  Doe  ' };
      const expectedCleanData = { firstName: 'John', lastName: 'Doe' };
      const mockCreatedPerson = new Person(14, 'John', 'Doe');
      mockPersonRepository.create.mockResolvedValue(mockCreatedPerson);

      await personService.createPerson(personData);

      expect(mockPersonRepository.create).toHaveBeenCalledWith(expectedCleanData);
    });
  });
});
