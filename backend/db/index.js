const { Pool } = require('pg');
require('dotenv').config();

const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    }
  : {
      user: process.env.PGUSER || 'postgres',
      password: process.env.PGPASSWORD || 'postgres',
      host: process.env.PGHOST || 'localhost',
      port: parseInt(process.env.PGPORT, 10) || 5432,
      database: process.env.PGDATABASE || 'elgon_radio',
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    };

const pool = new Pool(poolConfig);

let isConnected = false;

// Test connection silently
pool.connect((err, client, release) => {
  if (err) {
    console.log('\n-----------------------------------------------------------');
    console.log('⚠️  PostgreSQL Database Connection Notice:');
    console.log(`Unable to connect to PostgreSQL (${err.message})`);
    console.log('Backend will run with in-memory fallbacks until PostgreSQL is ready.');
    console.log('-----------------------------------------------------------\n');
  } else {
    isConnected = true;
    console.log('✅ Successfully connected to PostgreSQL Database (elgon_radio)!');
    release();
  }
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  isDbConnected: () => isConnected
};

