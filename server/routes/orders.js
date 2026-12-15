const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

function computeOrderTotals(orderItems) {
  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gstAmount = Math.round(subtotal * 0.05);
  const totalAmount = subtotal + gstAmount;
  return { subtotal, gstAmount, totalAmount };
}

function generateOrderNumber() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const tail = String(Date.now()).slice(-3);
  return `SC-${tail}${rand}`;
}

async function resolveOrderItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('Order must contain at least one menu item.');
  }

  const normalized = [];
  for (const entry of rawItems) {
    const itemId = entry.menuItem && entry.menuItem._id ? entry.menuItem._id : entry.menuItem;
    const qty = Number(entry.quantity);

    if (!itemId || !Number.isInteger(qty) || qty < 1) {
      throw new Error('Each order item must specify a valid menu item and quantity >= 1.');
    }

    const menuDoc = await MenuItem.findById(itemId);
    if (!menuDoc) {
      throw new Error('One or more selected menu items could not be found.');
    }

    const existing = normalized.find((x) => String(x.menuItem) === String(menuDoc._id));
    if (existing) {
      existing.quantity += qty;
    } else {
      normalized.push({
        menuItem: menuDoc._id,
        name: menuDoc.name,
        price: menuDoc.price,
        quantity: qty,
        isVeg: menuDoc.isVeg
      });
    }
  }

  return normalized;
}

// POST /api/orders (Customer places an order)
router.post('/', protect, async (req, res) => {
  try {
    const { items, orderType, tableNumber, seatingZone, specialInstructions, customerPhone } = req.body;

    const resolvedItems = await resolveOrderItems(items);
    const { subtotal, gstAmount, totalAmount } = computeOrderTotals(resolvedItems);

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      customerPhone: customerPhone || req.user.phone || '',
      orderType: orderType === 'Takeaway' ? 'Takeaway' : 'Dine-In',
      tableNumber: tableNumber || (orderType === 'Takeaway' ? 'Counter Pickup' : 'Unassigned'),
      seatingZone: seatingZone || 'Any Zone',
      items: resolvedItems,
      subtotal,
      gstAmount,
      totalAmount,
      status: 'Pending',
      specialInstructions: specialInstructions ? String(specialInstructions).trim() : ''
    });

    res.status(201).json({
      message: `Order ${order.orderNumber} placed! Our Kolkata kitchen will review it shortly.`,
      order
    });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Could not place order.' });
  }
});

// GET /api/orders/my (Customer views their own orders)
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load your orders.' });
  }
});

// GET /api/orders (Admin views ALL orders + KPI summary)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
    if (req.query.q && req.query.q.trim()) {
      const regex = new RegExp(req.query.q.trim(), 'i');
      filter.$or = [
        { orderNumber: regex },
        { customerName: regex },
        { customerEmail: regex },
        { customerPhone: regex }
      ];
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    const allOrders = await Order.find();

    const stats = {
      totalOrders: allOrders.length,
      pendingCount: allOrders.filter((o) => o.status === 'Pending').length,
      activeCount: allOrders.filter((o) => ['Confirmed', 'Preparing', 'Ready'].includes(o.status)).length,
      completedCount: allOrders.filter((o) => o.status === 'Completed').length,
      totalRevenue: allOrders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + o.totalAmount, 0)
    };

    res.json({ orders, stats });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load all orders.' });
  }
});

// PUT /api/orders/:id (Admin reviews and modifies order items, status, table, notes)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const { status, orderType, tableNumber, seatingZone, specialInstructions, adminNote, items } = req.body;

    let itemsOrDetailsModified = false;

    if (Array.isArray(items)) {
      const resolvedItems = await resolveOrderItems(items);
      const totals = computeOrderTotals(resolvedItems);
      order.items = resolvedItems;
      order.subtotal = totals.subtotal;
      order.gstAmount = totals.gstAmount;
      order.totalAmount = totals.totalAmount;
      itemsOrDetailsModified = true;
    }

    if (orderType && orderType !== order.orderType) {
      order.orderType = orderType;
      itemsOrDetailsModified = true;
    }
    if (tableNumber !== undefined && tableNumber !== order.tableNumber) {
      order.tableNumber = String(tableNumber).trim() || 'Unassigned';
      itemsOrDetailsModified = true;
    }
    if (seatingZone && seatingZone !== order.seatingZone) {
      order.seatingZone = seatingZone;
      itemsOrDetailsModified = true;
    }
    if (specialInstructions !== undefined && specialInstructions !== order.specialInstructions) {
      order.specialInstructions = String(specialInstructions).trim();
      itemsOrDetailsModified = true;
    }
    if (adminNote !== undefined) {
      order.adminNote = String(adminNote).trim();
    }
    if (status) {
      order.status = status;
    }

    if (itemsOrDetailsModified) {
      order.modifiedByAdmin = true;
    }
    order.lastModifiedAt = new Date();

    await order.save();
    res.json({
      message: `Order ${order.orderNumber} updated successfully.`,
      order
    });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to modify order.' });
  }
});

// PATCH /api/orders/:id/cancel (Customer cancels own Pending order)
router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    if (order.status !== 'Pending') {
      return res.status(400).json({
        message: `Order cannot be cancelled once it is ${order.status}. Please contact the cafe desk.`
      });
    }

    order.status = 'Cancelled';
    order.lastModifiedAt = new Date();
    await order.save();
    res.json({ message: `Order ${order.orderNumber} has been cancelled.`, order });
  } catch (err) {
    res.status(500).json({ message: 'Failed to cancel order.' });
  }
});

// DELETE /api/orders/:id (Admin deletes order)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    res.json({ message: `Order ${order.orderNumber} deleted.` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete order.' });
  }
});

module.exports = router;
