const pool = require('../config/database');
const { Person } = require('../models');

class PersonRepository {
  async findById(id) {
    const result = await pool.query('SELECT * FROM persons WHERE id = $1', [id]);
    return result.rows.length > 0 ? Person.fromDbRow(result.rows[0]) : null;
  }

  async findAll(filters = {}) {
    const { firstName, lastName } = filters;
    
    if (firstName && lastName) {
      const result = await pool.query(
        'SELECT * FROM persons WHERE LOWER(first_name) LIKE LOWER($1) AND LOWER(last_name) LIKE LOWER($2) ORDER BY id',
        [`%${firstName}%`, `%${lastName}%`]
      );
      return result.rows.map(row => Person.fromDbRow(row));
    }
    
    if (firstName) {
      const result = await pool.query(
        'SELECT * FROM persons WHERE LOWER(first_name) LIKE LOWER($1) ORDER BY id',
        [`%${firstName}%`]
      );
      return result.rows.map(row => Person.fromDbRow(row));
    }
    
    if (lastName) {
      const result = await pool.query(
        'SELECT * FROM persons WHERE LOWER(last_name) LIKE LOWER($1) ORDER BY id',
        [`%${lastName}%`]
      );
      return result.rows.map(row => Person.fromDbRow(row));
    }
    
    const result = await pool.query('SELECT * FROM persons ORDER BY id');
    return result.rows.map(row => Person.fromDbRow(row));
  }

  async create(personData) {
    const result = await pool.query(
      'INSERT INTO persons (first_name, last_name) VALUES ($1, $2) RETURNING *',
      [personData.firstName, personData.lastName]
    );
    return Person.fromDbRow(result.rows[0]);
  }
}

module.exports = PersonRepository;
