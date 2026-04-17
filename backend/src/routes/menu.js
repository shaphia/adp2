const express = require('express');
const { data } = require('../db');
const { authMiddleware, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Get all menu items (with optional category filter)
router.get('/', (req, res) => {
  const { category_id } = req.query;
  let items = data.menuItems;
  if (category_id && category_id !== '1')
    items = items.filter(i => i.category_id === parseInt(category_id));
  res.json(items);
});

// Get categories
router.get('/categories', (req, res) => {
  res.json(data.categories);
});

// Add menu item (admin)
router.post('/', authMiddleware, adminOnly, (req, res) => {
  const { name, description, price, category_id, image_url, is_available, prep_time, is_veg } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Name and price are required' });
  const item = {
    id: data.nextId.menuItems++,
    name, description: description || '',
    price: parseFloat(price),
    category_id: parseInt(category_id) || 1,
    image_url: image_url || null,
    is_available: is_available !== false,
    prep_time: parseInt(prep_time) || 10,
    is_veg: is_veg !== false,
  };
  data.menuItems.push(item);
  res.status(201).json(item);
});

// Update menu item (admin)
router.put('/:id', authMiddleware, adminOnly, (req, res) => {
  const idx = data.menuItems.findIndex(i => i.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Item not found' });
  data.menuItems[idx] = { ...data.menuItems[idx], ...req.body, id: data.menuItems[idx].id };
  res.json(data.menuItems[idx]);
});

// Delete menu item (admin)
router.delete('/:id', authMiddleware, adminOnly, (req, res) => {
  const idx = data.menuItems.findIndex(i => i.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Item not found' });
  data.menuItems.splice(idx, 1);
  res.json({ message: 'Deleted' });
});

module.exports = router;