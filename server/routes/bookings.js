const express = require('express');
const Reservation = require('../models/Reservation');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

function generateBookingCode() {
  return `TBL-${Math.floor(1000 + Math.random() * 9000)}`;
}

// POST /api/bookings (Customer books a table)
router.post('/', protect, async (req, res) => {
  try {
    const { date, timeSlot, guests, seatingZone, occasion, specialRequests, customerPhone } = req.body;

    if (!date || !timeSlot || !guests) {
      return res.status(400).json({ message: 'Date, time slot, and number of guests are required.' });
    }

    const phone = customerPhone || req.user.phone;
    if (!phone) {
      return res.status(400).json({ message: 'Contact phone number is required for table reservations.' });
    }

    const booking = await Reservation.create({
      bookingCode: generateBookingCode(),
      user: req.user._id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      customerPhone: String(phone).trim(),
      date,
      timeSlot,
      guests: Number(guests),
      seatingZone: seatingZone || 'Teal Mural Booth',
      occasion: occasion || 'Casual Adda',
      specialRequests: specialRequests ? String(specialRequests).trim() : '',
      status: 'Pending'
    });

    res.status(201).json({
      message: `Table request ${booking.bookingCode} submitted for ${booking.date} at ${booking.timeSlot}!`,
      booking
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: Object.values(err.errors)[0]?.message || 'Invalid booking details.' });
    }
    res.status(400).json({ message: err.message || 'Could not create table booking.' });
  }
});

// GET /api/bookings/my (Customer's bookings)
router.get('/my', protect, async (req, res) => {
  try {
    const bookings = await Reservation.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load your table bookings.' });
  }
});

// GET /api/bookings (Admin sees all bookings)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
    const bookings = await Reservation.find(filter).sort({ date: 1, createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load table bookings.' });
  }
});

// PUT /api/bookings/:id (Admin reviews/modifies/assigns table)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const booking = await Reservation.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }

    const { status, assignedTable, seatingZone, date, timeSlot, guests, adminNote } = req.body;
    if (status) booking.status = status;
    if (assignedTable !== undefined) booking.assignedTable = String(assignedTable).trim() || 'Pending Assignment';
    if (seatingZone) booking.seatingZone = seatingZone;
    if (date) booking.date = date;
    if (timeSlot) booking.timeSlot = timeSlot;
    if (guests !== undefined) booking.guests = Number(guests);
    if (adminNote !== undefined) booking.adminNote = String(adminNote).trim();

    await booking.save();
    res.json({ message: `Reservation ${booking.bookingCode} updated.`, booking });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update reservation.' });
  }
});

// PATCH /api/bookings/:id/cancel (Customer cancels own booking)
router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    const booking = await Reservation.findOne({ _id: req.params.id, user: req.user._id });
    if (!booking) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }
    if (!['Pending', 'Confirmed'].includes(booking.status)) {
      return res.status(400).json({ message: `Reservation is already ${booking.status}.` });
    }

    booking.status = 'Cancelled';
    await booking.save();
    res.json({ message: `Reservation ${booking.bookingCode} cancelled.`, booking });
  } catch (err) {
    res.status(500).json({ message: 'Failed to cancel reservation.' });
  }
});

module.exports = router;
