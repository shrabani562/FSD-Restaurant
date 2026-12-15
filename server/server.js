const path = require('path');
const fs = require('fs');
const envPath = fs.existsSync(path.join(__dirname, '.env'))
  ? path.join(__dirname, '.env')
  : path.join(__dirname, '..', '.env');
require('dotenv').config({ path: envPath });
const express = require('express');
const cors = require('cors');

const { connectDB } = require('./config/db');
const { seedDatabase } = require('./utils/seed');

const authRoutes = require('./routes/auth');
const menuRoutes = require('./routes/menu');
const orderRoutes = require('./routes/orders');
const bookingRoutes = require('./routes/bookings');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Static AngularJS + Bootstrap Frontend
const clientDir = path.join(__dirname, '..', 'client');
app.use(express.static(clientDir));

// API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    cafe: "Shrabani's Cafe",
    location: '42B Hindustan Park, Ballygunge, Kolkata - 700029'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/bookings', bookingRoutes);

// SPA fallback for frontend routes
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ message: 'API endpoint not found.' });
  }
  res.sendFile(path.join(clientDir, 'index.html'));
});

const PORT = process.env.PORT || 5050;

async function startServer() {
  try {
    await connectDB();
    await seedDatabase();

    app.listen(PORT, () => {
      console.log(`Shrabani's Cafe server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[Startup Error]', err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
