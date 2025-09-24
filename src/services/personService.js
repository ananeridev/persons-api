const { PersonRepository } = require('../repositories');
const { errors: { ValidationError, NotFoundError } } = require('../utils');

class PersonService {
  constructor() {
    this.personRepository = new PersonRepository();
  }

  async getPersonById(id) {
    if (!id || isNaN(id) || id <= 0) {
      throw new ValidationError('ID must be a valid number greater than zero');
    }

    const person = await this.personRepository.findById(id);
    if (!person) {
      throw new NotFoundError('Person not found');
    }
    return person;
  }

  async getPersonsList(filters = {}) {
    return await this.personRepository.findAll(filters);
  }

  async createPerson(personData) {
    if (!personData.firstName || !personData.lastName) {
      throw new ValidationError('firstName and lastName are required');
    }

    if (typeof personData.firstName !== 'string' || personData.firstName.trim().length === 0) {
      throw new ValidationError('firstName must be a non-empty string');
    }

    if (typeof personData.lastName !== 'string' || personData.lastName.trim().length === 0) {
      throw new ValidationError('lastName must be a non-empty string');
    }

    const cleanedData = {
      firstName: personData.firstName.trim(),
      lastName: personData.lastName.trim()
    };

    const newPerson = await this.personRepository.create(cleanedData);
    
    return {
      id: newPerson.id,
      firstName: newPerson.firstName,
      lastName: newPerson.lastName
    };
  }
}

module.exports = PersonService;
