const mysql = require('mysql2/promise');

const {
  DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
} = process.env;

let pool;

async function initPool(retries = 20, delayMs = 1500) {
  for (let i = 0; i < retries; i++) {
    try {
      pool = mysql.createPool({
        host: DB_HOST || 'localhost',
        port: DB_PORT ? Number(DB_PORT) : 3306,
        user: DB_USER || 'root',
        password: DB_PASSWORD || '',
        database: DB_NAME || 'leave_ms',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
      // test connection
      const conn = await pool.getConnection();
      await conn.ping();
      conn.release();
      console.log('✅ MySQL pool initialized');
      return pool;
    } catch (err) {
      console.error(`MySQL connection failed (attempt ${i+1}). Retrying in ${delayMs}ms...`, err.message);
      await new Promise(res => setTimeout(res, delayMs));
    }
  }
  throw new Error('Unable to connect to MySQL after multiple attempts.');
}

function getPool() {
  if (!pool) {
    throw new Error('Pool not initialized. Call initPool() first.');
  }
  return pool;
}

module.exports = { initPool, getPool };
