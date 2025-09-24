const { Person } = require('../../src/models');

describe('Person Model', () => {
  describe('Constructor', () => {
    it('should create a person with all properties', () => {
      const person = new Person(1, 'John', 'Doe', '2023-01-01', '2023-01-02');

      expect(person.id).toBe(1);
      expect(person.firstName).toBe('John');
      expect(person.lastName).toBe('Doe');
      expect(person.createdAt).toBe('2023-01-01');
      expect(person.updatedAt).toBe('2023-01-02');
    });

    it('should create a person with default null values for timestamps', () => {
      const person = new Person(1, 'John', 'Doe');

      expect(person.id).toBe(1);
      expect(person.firstName).toBe('John');
      expect(person.lastName).toBe('Doe');
      expect(person.createdAt).toBeNull();
      expect(person.updatedAt).toBeNull();
    });

    it('should create a person with only some properties', () => {
      const person = new Person(2, 'Jane', 'Smith', '2023-01-01');

      expect(person.id).toBe(2);
      expect(person.firstName).toBe('Jane');
      expect(person.lastName).toBe('Smith');
      expect(person.createdAt).toBe('2023-01-01');
      expect(person.updatedAt).toBeNull();
    });
  });

  describe('fromDbRow', () => {
    it('should create a person from database row', () => {
      const dbRow = {
        id: 1,
        first_name: 'John',
        last_name: 'Doe',
        created_at: '2023-01-01',
        updated_at: '2023-01-02'
      };

      const person = Person.fromDbRow(dbRow);

      expect(person).toBeInstanceOf(Person);
      expect(person.id).toBe(1);
      expect(person.firstName).toBe('John');
      expect(person.lastName).toBe('Doe');
      expect(person.createdAt).toBe('2023-01-01');
      expect(person.updatedAt).toBe('2023-01-02');
    });

    it('should create a person from database row with null timestamps', () => {
      const dbRow = {
        id: 2,
        first_name: 'Jane',
        last_name: 'Smith',
        created_at: null,
        updated_at: null
      };

      const person = Person.fromDbRow(dbRow);

      expect(person).toBeInstanceOf(Person);
      expect(person.id).toBe(2);
      expect(person.firstName).toBe('Jane');
      expect(person.lastName).toBe('Smith');
      expect(person.createdAt).toBeNull();
      expect(person.updatedAt).toBeNull();
    });

    it('should handle database row with undefined values', () => {
      const dbRow = {
        id: 3,
        first_name: 'Bob',
        last_name: 'Wilson',
        created_at: undefined,
        updated_at: undefined
      };

      const person = Person.fromDbRow(dbRow);

      expect(person).toBeInstanceOf(Person);
      expect(person.id).toBe(3);
      expect(person.firstName).toBe('Bob');
      expect(person.lastName).toBe('Wilson');
      expect(person.createdAt).toBeNull();
      expect(person.updatedAt).toBeNull();
    });
  });

  describe('toJSON', () => {
    it('should return JSON representation of person', () => {
      const person = new Person(1, 'John', 'Doe', '2023-01-01', '2023-01-02');
      const json = person.toJSON();

      expect(json).toEqual({
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        createdAt: '2023-01-01',
        updatedAt: '2023-01-02'
      });
    });

    it('should return JSON with null timestamps', () => {
      const person = new Person(1, 'John', 'Doe');
      const json = person.toJSON();

      expect(json).toEqual({
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        createdAt: null,
        updatedAt: null
      });
    });

    it('should return JSON with mixed timestamp values', () => {
      const person = new Person(2, 'Jane', 'Smith', '2023-01-01', null);
      const json = person.toJSON();

      expect(json).toEqual({
        id: 2,
        firstName: 'Jane',
        lastName: 'Smith',
        createdAt: '2023-01-01',
        updatedAt: null
      });
    });

    it('should return JSON with Date objects as timestamps', () => {
      const createdAt = new Date('2023-01-01');
      const updatedAt = new Date('2023-01-02');
      const person = new Person(3, 'Bob', 'Wilson', createdAt, updatedAt);
      const json = person.toJSON();

      expect(json).toEqual({
        id: 3,
        firstName: 'Bob',
        lastName: 'Wilson',
        createdAt: createdAt,
        updatedAt: updatedAt
      });
    });
  });

  describe('JSON.stringify compatibility', () => {
    it('should work with JSON.stringify', () => {
      const person = new Person(1, 'John', 'Doe', '2023-01-01', '2023-01-02');
      const jsonString = JSON.stringify(person);
      const parsed = JSON.parse(jsonString);

      expect(parsed).toEqual({
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        createdAt: '2023-01-01',
        updatedAt: '2023-01-02'
      });
    });
  });
});
