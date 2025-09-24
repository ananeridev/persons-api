const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();


const errorHandler = require('./middlewares/errorHandler');
const { PersonController } = require('./controllers');


const app = express();

app.use(helmet());
app.use(cors());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));


app.use('/person', PersonController);

app.use('*', (req, res) => {
  res.status(404).json({
    error: {
      message: 'Endpoint not found',
      type: 'NotFound'
    }
  });
});

app.use(errorHandler);

module.exports = app;
