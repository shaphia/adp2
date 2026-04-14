const express = require('express');
const { pool } = require('../db');
const { authMiddleware, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    let query = `
      SELECT m.*, c.name as category_name, c.icon as category_icon
      FROM menu_items m
      LEFT JOIN categories c ON m.category_id = c.id
    `;
    const params = [];
    if (category && category !== 'all') {
      query += ' WHERE c.name ILIKE $1';
      params.push(category);
    }
    query += ' ORDER BY m.is_available DESC, m.name';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authMiddleware, adminOnly, async (req, res) => {
  const { name, description, price, category_id, image_url, is_available, prep_time, is_veg } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO menu_items (name, description, price, category_id, image_url, is_available, prep_time, is_veg) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',
      [name, description, price, category_id, image_url, is_available ?? true, prep_time ?? 10, is_veg ?? true]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authMiddleware, adminOnly, async (req, res) => {
  const { name, description, price, category_id, image_url, is_available, prep_time, is_veg } = req.body;
  try {
    const result = await pool.query(
      'UPDATE menu_items SET name=$1, description=$2, price=$3, category_id=$4, image_url=$5, is_available=$6, prep_time=$7, is_veg=$8 WHERE id=$9 RETURNING *',
      [name, description, price, category_id, image_url, is_available, prep_time, is_veg, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Item not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/availability', authMiddleware, adminOnly, async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE menu_items SET is_available=$1 WHERE id=$2 RETURNING *',
      [req.body.is_available, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    await pool.query('DELETE FROM menu_items WHERE id=$1', [req.params.id]);
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
