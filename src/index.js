
const { PersonController } = require('./controllers');
const { PersonService } = require('./services');
const { PersonRepository } = require('./repositories');
const { Person } = require('./models');
const { errors } = require('./utils');
const app = require('./app');

module.exports = {
  controllers: {
    PersonController
  },
  
  services: {
    PersonService
  },
  
  repositories: {
    PersonRepository
  },
  
  models: {
    Person
  },
  
  utils: {
    errors
  },

  app
};
