const { getPool } = require('../db');

function dateOnly(str) {
  // basic sanity
  return /^\d{4}-\d{2}-\d{2}$/.test(str);
}

async function applyLeave(req, res) {
  const { type = 'CASUAL', start_date, end_date, reason = null } = req.body;
  if (!start_date || !end_date || !dateOnly(start_date) || !dateOnly(end_date)) {
    return res.status(400).json({ message: 'start_date and end_date (YYYY-MM-DD) required' });
  }
  const pool = getPool();
  // Prevent overlaps for same user (simple check)
  const [conflicts] = await pool.query(
    `SELECT id FROM leaves WHERE user_id = ? AND status IN ('PENDING','APPROVED')
     AND NOT (end_date < ? OR start_date > ?)`,
    [req.user.id, start_date, end_date]
  );
  if (conflicts.length) {
    return res.status(409).json({ message: 'Overlapping leave request exists' });
  }
  const [result] = await pool.query(
    'INSERT INTO leaves (user_id, type, start_date, end_date, reason) VALUES (?,?,?,?,?)',
    [req.user.id, type, start_date, end_date, reason]
  );
  return res.status(201).json({ id: result.insertId, status: 'PENDING' });
}

async function myLeaves(req, res) {
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT * FROM leaves WHERE user_id = ? ORDER BY created_at DESC',
    [req.user.id]
  );
  return res.json(rows);
}

async function listPending(req, res) {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT l.*, u.name as employee_name, u.email as employee_email
     FROM leaves l JOIN users u ON u.id = l.user_id
     WHERE l.status = 'PENDING' ORDER BY l.created_at ASC`
  );
  return res.json(rows);
}

async function decide(req, res) {
  const id = Number(req.params.id);
  const { action, manager_comment = null } = req.body;
  if (!['APPROVE','REJECT'].includes((action || '').toUpperCase())) {
    return res.status(400).json({ message: "action must be 'APPROVE' or 'REJECT'" });
  }
  const newStatus = action.toUpperCase() === 'APPROVE' ? 'APPROVED' : 'REJECTED';
  const pool = getPool();
  const [result] = await pool.query(
    'UPDATE leaves SET status = ?, manager_comment = ? WHERE id = ? AND status = "PENDING"',
    [newStatus, manager_comment, id]
  );
  if (result.affectedRows === 0) return res.status(404).json({ message: 'Leave not found or not pending' });
  return res.json({ id, status: newStatus });
}

module.exports = { applyLeave, myLeaves, listPending, decide };
