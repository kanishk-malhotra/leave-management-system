require('dotenv').config();
const express = require('express');
const { initPool } = require('./db');
const { ensureAdmin } = require('./controllers/authController');

const app = express();
app.use(express.json());

app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/leaves', require('./routes/leaves'));
app.use('/api/users', require('./routes/users'));

const PORT = process.env.PORT || 3000;

(async () => {
  await initPool();
  await ensureAdmin();
  app.listen(PORT, () => {
    console.log(`🚀 API listening on http://0.0.0.0:${PORT}`);
  });
})().catch(err => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
