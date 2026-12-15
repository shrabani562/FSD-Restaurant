const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.USE_IN_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test_secret_key';

const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabase } = require('../utils/seed');
const { app } = require('../server');

let server;
let baseUrl;
let customerToken;
let adminToken;
let menuItems = [];
let createdOrderId;
let createdBookingId;

test.before(async () => {
  await connectDB();
  await seedDatabase();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
});

async function api(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const data = await res.json();
  return { status: res.status, data };
}

test('1. Customer can register a new account', async () => {
  const res = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Sohini Mukherjee',
      email: 'sohini@kolkata.in',
      phone: '+91 98301 55443',
      password: 'password123'
    })
  });
  assert.equal(res.status, 201);
  assert.ok(res.data.token);
  assert.equal(res.data.user.role, 'customer');
  customerToken = res.data.token;
});

test('2. Role-checked login blocks customer on Admin portal and allows Admin login', async () => {
  const blocked = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'sohini@kolkata.in',
      password: 'password123',
      expectedRole: 'admin'
    })
  });
  assert.equal(blocked.status, 403);

  const adminRes = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'admin@shrabaniscafe.in',
      password: 'admin123',
      expectedRole: 'admin'
    })
  });
  assert.equal(adminRes.status, 200);
  assert.equal(adminRes.data.user.role, 'admin');
  adminToken = adminRes.data.token;
});

test('3. Menu items load with Indian cafe dishes and INR pricing', async () => {
  const res = await api('/api/menu');
  assert.equal(res.status, 200);
  assert.ok(res.data.items.length >= 15);
  assert.ok(res.data.items.every((item) => item.image && item.image.startsWith('/assets/images/food/')));
  menuItems = res.data.items;
});

test('4. Customer can place an order and book a table', async () => {
  const chai = menuItems.find((i) => i.name.includes('Chai')) || menuItems[0];
  const cutlet = menuItems.find((i) => i.name.includes('Cutlet')) || menuItems[1];

  const orderRes = await api('/api/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({
      orderType: 'Dine-In',
      seatingZone: 'Teal Mural Booth',
      tableNumber: 'T-02',
      items: [
        { menuItem: chai._id, quantity: 2 },
        { menuItem: cutlet._id, quantity: 1 }
      ],
      specialInstructions: 'Less sugar in chai'
    })
  });
  assert.equal(orderRes.status, 201);
  const expectedSub = chai.price * 2 + cutlet.price;
  assert.equal(orderRes.data.order.subtotal, expectedSub);
  assert.equal(orderRes.data.order.status, 'Pending');
  createdOrderId = orderRes.data.order._id;

  const bookingRes = await api('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({
      date: '2026-12-20',
      timeSlot: '07:00 PM',
      guests: 4,
      seatingZone: 'Canopy Garden Hall',
      customerPhone: '+91 98301 55443',
      occasion: 'Birthday Celebration'
    })
  });
  assert.equal(bookingRes.status, 201);
  assert.equal(bookingRes.data.booking.status, 'Pending');
  createdBookingId = bookingRes.data.booking._id;
});

test('5. Admin can view all orders, modify order items/status, and confirm table booking', async () => {
  const listRes = await api('/api/orders', {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.equal(listRes.status, 200);
  assert.ok(listRes.data.orders.length >= 3);
  assert.ok(listRes.data.stats.totalRevenue > 0);

  const dessert = menuItems.find((i) => i.category === 'Mishti & Bakery') || menuItems[2];
  const existingOrder = listRes.data.orders.find((o) => o._id === createdOrderId);
  assert.ok(existingOrder);

  const modifiedRes = await api(`/api/orders/${createdOrderId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      status: 'Confirmed',
      tableNumber: 'T-04',
      adminNote: 'Added Nolen Gur Cheesecake as requested at counter.',
      items: [
        ...existingOrder.items.map((it) => ({ menuItem: it.menuItem, quantity: it.quantity })),
        { menuItem: dessert._id, quantity: 1 }
      ]
    })
  });
  assert.equal(modifiedRes.status, 200);
  assert.equal(modifiedRes.data.order.status, 'Confirmed');
  assert.equal(modifiedRes.data.order.modifiedByAdmin, true);
  assert.equal(modifiedRes.data.order.items.length, 3);

  const bookingUpdate = await api(`/api/bookings/${createdBookingId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      status: 'Confirmed',
      assignedTable: 'T-09 Canopy',
      adminNote: 'Reserved under pink drapes.'
    })
  });
  assert.equal(bookingUpdate.status, 200);
  assert.equal(bookingUpdate.data.booking.assignedTable, 'T-09 Canopy');
});
