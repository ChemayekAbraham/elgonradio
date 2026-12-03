const fs = require('fs');
const path = require('path');
const { pool } = require('./index');

async function initializeDatabase() {
  console.log('Initializing PostgreSQL database schema & seed data...');
  try {
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    await pool.query(schemaSql);
    console.log('✅ Tables created/verified in PostgreSQL.');

    const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf-8');
    await pool.query(seedSql);
    console.log('✅ Seed data populated into PostgreSQL.');

    console.log('PostgreSQL Database initialization completed successfully!');
  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  initializeDatabase();
}

module.exports = initializeDatabase;
