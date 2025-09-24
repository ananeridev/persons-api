const { ValidationError, NotFoundError, DatabaseError } = require('../utils/errors');

const errorHandler = (err, req, res, next) => {
  console.error(`Error occurred: ${err.message}`, {
    stack: err.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  if (err instanceof ValidationError || err instanceof NotFoundError || err instanceof DatabaseError) {
    return res.status(err.statusCode).json({
      error: {
        message: err.message,
        type: err.name
      }
    });
  }

  if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
    return res.status(503).json({
      error: {
        message: 'Service temporarily unavailable. Please try again later.',
        type: 'ServiceUnavailable'
      }
    });
  }

  if (err.code && err.code.startsWith('23')) {
    return res.status(400).json({
      error: {
        message: 'Data validation error',
        type: 'DatabaseConstraintError'
      }
    });
  }

  res.status(500).json({
    error: {
      message: 'Internal server error',
      type: 'InternalServerError'
    }
  });
};

module.exports = errorHandler;
