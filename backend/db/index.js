const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL || 
  `postgresql://${process.env.PGUSER || 'postgres'}:${process.env.PGPASSWORD || 'postgres'}@${process.env.PGHOST || 'localhost'}:${process.env.PGPORT || 5432}/${process.env.PGDATABASE || 'elgon_radio'}`;

const pool = new Pool({
  connectionString: connectionString,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

let isConnected = false;

// Test connection silently
pool.connect((err, client, release) => {
  if (err) {
    console.log('\n-----------------------------------------------------------');
    console.log('⚠️  PostgreSQL Database Connection Notice:');
    console.log(`Unable to connect to PostgreSQL at ${connectionString}`);
    console.log('Backend will run with in-memory fallbacks until PostgreSQL is ready.');
    console.log('-----------------------------------------------------------\n');
  } else {
    isConnected = true;
    console.log('✅ Successfully connected to PostgreSQL Database!');
    release();
  }
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  isDbConnected: () => isConnected
};
