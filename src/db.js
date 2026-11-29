const { Pool } = require('pg');
const { DatabaseError } = require('./errors');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function query(text, params) {
  try {
    return await pool.query(text, params);
  } catch (err) {
    throw new DatabaseError(err.message);
  }
}

module.exports = { pool, query };
