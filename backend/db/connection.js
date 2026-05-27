const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

// Test connection and initialize schema
async function initDb() {
  try {
    await pool.query('SELECT 1');
    console.log('✓ Database connected');

    const sql = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');
    await pool.query(sql);
    console.log('✓ Schema initialized');
  } catch (err) {
    console.error('✗ Database initialization failed:', err.message);
    throw err;
  }
}

module.exports = { pool, initDb };
