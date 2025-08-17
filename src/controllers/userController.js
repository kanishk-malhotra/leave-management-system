const { getPool } = require('../db');

async function listUsers(req, res) {
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
  return res.json(rows);
}

module.exports = { listUsers };
