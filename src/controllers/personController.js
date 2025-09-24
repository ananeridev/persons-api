const express = require('express');
const { PersonService } = require('../services');

const router = express.Router();
const personService = new PersonService();


router.get('/list', async (req, res, next) => {
  try {
    const { firstName, lastName } = req.query;
    const filters = {};
    if (firstName) filters.firstName = firstName;
    if (lastName) filters.lastName = lastName;

    const persons = await personService.getPersonsList(filters);
    res.json({ success: true, data: persons, count: persons.length });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const person = await personService.getPersonById(parseInt(id, 10));
    res.json({ success: true, data: person });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const personData = req.body;
    const newPerson = await personService.createPerson(personData);
    res.status(201).json({ success: true, data: newPerson });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
