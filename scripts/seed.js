const pool = require('../src/config/database');

const seedData = [
  { id: 1, firstName: 'Mickey', lastName: 'Mouse' },
  { id: 2, firstName: 'Donald', lastName: 'Duck' },
  { id: 3, firstName: 'Minnie', lastName: 'Mouse' },
  { id: 4, firstName: 'Daisy', lastName: 'Duck' },
  { id: 5, firstName: 'Pluto', lastName: 'Dog' },
  { id: 6, firstName: 'Chip', lastName: 'Chipmuck' },
  { id: 7, firstName: 'Dale', lastName: 'Chipmuck' },
  { id: 8, firstName: 'Olive', lastName: 'Oil' },
  { id: 9, firstName: 'Bruce', lastName: 'Wayne' },
  { id: 10, firstName: 'Peter', lastName: 'Parker' },
  { id: 11, firstName: 'Clark', lastName: 'Kent' },
  { id: 12, firstName: 'Loise', lastName: 'Lane' },
  { id: 13, firstName: 'Luke', lastName: 'Skywalker' }
];

async function seedDatabase() {
  try {
    console.log('Init seed database...');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS persons (
        id SERIAL PRIMARY KEY,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query('DELETE FROM persons');
    console.log('Existing data removed');

    for (const person of seedData) {
      await pool.query(
        'INSERT INTO persons (id, first_name, last_name) VALUES ($1, $2, $3)',
        [person.id, person.firstName, person.lastName]
      );
    }

    await pool.query("SELECT setval('persons_id_seq', (SELECT MAX(id) FROM persons))");

    console.log(`Seed completed! ${seedData.length} persons inserted.`);
    
    const result = await pool.query('SELECT COUNT(*) FROM persons');
    console.log(`Total records in database: ${result.rows[0].count}`);

  } catch (error) {
    console.error('Error during seed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
