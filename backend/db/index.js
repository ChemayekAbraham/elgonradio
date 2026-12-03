const { Pool } = require('pg');
require('dotenv').config();

// TLS: verify the database server's certificate by default in production.
// Only set PGSSL_REJECT_UNAUTHORIZED=false if your provider requires it.
const sslConfig = process.env.NODE_ENV === 'production'
  ? { rejectUnauthorized: process.env.PGSSL_REJECT_UNAUTHORIZED !== 'false' }
  : false;

// Credentials come only from the environment; there is no built-in default password.
const poolConfig = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL, ssl: sslConfig }
  : {
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      host: process.env.PGHOST || 'localhost',
      port: parseInt(process.env.PGPORT, 10) || 5432,
      database: process.env.PGDATABASE || 'elgon_radio',
      ssl: sslConfig,
    };

const pool = new Pool(poolConfig);

let isConnected = false;

// Resolves once the connection attempt (and schema upgrade) has finished, either way.
const ready = (async () => {
  try {
    const client = await pool.connect();
    try {
      // Upgrade older databases: role-based access level for staff accounts.
      await client.query(
        "ALTER TABLE IF EXISTS staff_accounts ADD COLUMN IF NOT EXISTS access_level VARCHAR(20) NOT NULL DEFAULT 'staff'"
      );
    } finally {
      client.release();
    }
    isConnected = true;
    console.log('✅ Successfully connected to PostgreSQL Database!');
  } catch (err) {
    console.log('\n-----------------------------------------------------------');
    console.log('⚠️  PostgreSQL Database Connection Notice:');
    console.log(`Unable to connect to PostgreSQL (${err.message})`);
    console.log('Backend will run with in-memory fallbacks until PostgreSQL is ready.');
    console.log('-----------------------------------------------------------\n');
  }
})();

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  ready,
  isDbConnected: () => isConnected,
};
