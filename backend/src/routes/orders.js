const express = require('express');
const { pool } = require('../db');
const { authMiddleware, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  const { items, payment_method, notes } = req.body;
  if (!items || !items.length) return res.status(400).json({ error: 'No items in order' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const menuIds = items.map(i => i.menu_item_id);
    const menuResult = await client.query(
      'SELECT id, price, is_available, prep_time FROM menu_items WHERE id = ANY($1)',
      [menuIds]
    );
    const menuMap = {};
    menuResult.rows.forEach(r => { menuMap[r.id] = r; });

    for (const item of items) {
      const m = menuMap[item.menu_item_id];
      if (!m) throw new Error(`Item ${item.menu_item_id} not found`);
      if (!m.is_available) throw new Error(`Item ${item.menu_item_id} is not available`);
    }

    const total = items.reduce((sum, item) => {
      return sum + (parseFloat(menuMap[item.menu_item_id].price) * item.quantity);
    }, 0);

    const maxPrepTime = Math.max(...items.map(i => menuMap[i.menu_item_id].prep_time || 10)) + 5;

    const orderRes = await client.query(
      'INSERT INTO orders (user_id, total_amount, payment_method, estimated_time, notes, status) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [req.user.id, total.toFixed(2), payment_method || 'cash', maxPrepTime, notes || null, 'confirmed']
    );
    const order = orderRes.rows[0];

    for (const item of items) {
      const unitPrice = parseFloat(menuMap[item.menu_item_id].price);
      await client.query(
        'INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, subtotal) VALUES ($1,$2,$3,$4,$5)',
        [order.id, item.menu_item_id, item.quantity, unitPrice, (unitPrice * item.quantity).toFixed(2)]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ ...order, estimated_time: maxPrepTime });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

router.get('/my', authMiddleware, async (req, res) => {
  try {
    const orders = await pool.query(
      'SELECT * FROM orders WHERE user_id=$1 ORDER BY created_at DESC LIMIT 20',
      [req.user.id]
    );
    const enriched = await Promise.all(orders.rows.map(async order => {
      const items = await pool.query(
        `SELECT oi.*, m.name, m.image_url FROM order_items oi
         JOIN menu_items m ON oi.menu_item_id = m.id WHERE oi.order_id=$1`,
        [order.id]
      );
      return { ...order, items: items.rows };
    }));
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const orderRes = await pool.query('SELECT * FROM orders WHERE id=$1', [req.params.id]);
    if (!orderRes.rows.length) return res.status(404).json({ error: 'Order not found' });
    const order = orderRes.rows[0];
    if (order.user_id !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ error: 'Forbidden' });
    const items = await pool.query(
      `SELECT oi.*, m.name, m.image_url FROM order_items oi
       JOIN menu_items m ON oi.menu_item_id = m.id WHERE oi.order_id=$1`,
      [order.id]
    );
    res.json({ ...order, items: items.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { status } = req.query;
    let query = `
      SELECT o.*, u.name as user_name, u.email as user_email
      FROM orders o JOIN users u ON o.user_id = u.id
    `;
    const params = [];
    if (status) { query += ' WHERE o.status=$1'; params.push(status); }
    query += ' ORDER BY o.created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/status', authMiddleware, adminOnly, async (req, res) => {
  const { status } = req.body;
  const valid = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];
  if (!valid.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  try {
    const result = await pool.query(
      'UPDATE orders SET status=$1, updated_at=NOW() WHERE id=$2 RETURNING *',
      [status, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Order not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/admin/stats', authMiddleware, adminOnly, async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE DATE(created_at) = CURRENT_DATE) as today_orders,
        SUM(total_amount) FILTER (WHERE DATE(created_at) = CURRENT_DATE) as today_revenue,
        COUNT(*) FILTER (WHERE status IN ('confirmed','preparing')) as active_orders,
        COUNT(*) FILTER (WHERE status = 'ready') as ready_orders
      FROM orders
    `);
    res.json(stats.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
