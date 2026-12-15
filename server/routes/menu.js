const express = require('express');
const MenuItem = require('../models/MenuItem');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/menu (Public / Authenticated menu list)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    if (req.query.availableOnly === 'true') {
      filter.available = true;
    }
    const items = await MenuItem.find(filter).sort({ category: 1, isBestseller: -1, name: 1 });
    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load cafe menu.' });
  }
});

// POST /api/menu (Admin: add new dish/beverage)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, bengaliTag, category, description, price, isVeg, isBestseller, spiceLevel, image, available } = req.body;
    const item = await MenuItem.create({
      name,
      bengaliTag: bengaliTag || '',
      category,
      description,
      price: Number(price),
      isVeg: isVeg !== undefined ? Boolean(isVeg) : true,
      isBestseller: Boolean(isBestseller),
      spiceLevel: spiceLevel || 'Mild',
      image: image ? String(image).trim() : '',
      available: available !== undefined ? Boolean(available) : true
    });
    res.status(201).json({ message: `${item.name} added to menu.`, item });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: Object.values(err.errors)[0]?.message || 'Invalid menu item.' });
    }
    res.status(500).json({ message: 'Failed to add menu item.' });
  }
});

// PUT /api/menu/:id (Admin: update menu item or availability)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.price !== undefined) updates.price = Number(updates.price);

    const item = await MenuItem.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found.' });
    }
    res.json({ message: `${item.name} updated.`, item });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update menu item.' });
  }
});

// DELETE /api/menu/:id (Admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found.' });
    }
    res.json({ message: `${item.name} removed from menu.` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete menu item.' });
  }
});

module.exports = router;
