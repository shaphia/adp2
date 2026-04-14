require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDB, pool } = require('./db');

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/orders', require('./routes/orders'));

app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

app.post('/api/admin/dedup', async (req, res) => {
  try {
    const result = await pool.query(`
      DELETE FROM menu_items
      WHERE id NOT IN (
        SELECT MIN(id) FROM menu_items GROUP BY name
      )
    `);
    res.json({ deleted: result.rowCount, message: `Removed ${result.rowCount} duplicate(s)` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

initDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
});