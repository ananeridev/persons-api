const { ValidationError, NotFoundError, DatabaseError } = require('./errors');

module.exports = {
  errors: {
    ValidationError,
    NotFoundError,
    DatabaseError
  }
};
