const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    customerName: {
      type: String,
      required: true
    },
    customerEmail: {
      type: String,
      required: true
    },
    customerPhone: {
      type: String,
      required: true
    },
    date: {
      type: String,
      required: [true, 'Reservation date is required']
    },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required']
    },
    guests: {
      type: Number,
      required: true,
      min: [1, 'At least 1 guest required'],
      max: [16, 'For parties over 16, please call the cafe directly']
    },
    seatingZone: {
      type: String,
      enum: [
        'Teal Mural Booth',
        'Marigold Gallery Upstairs',
        'Canopy Garden Hall',
        'Brass Bar Counter'
      ],
      default: 'Teal Mural Booth'
    },
    assignedTable: {
      type: String,
      trim: true,
      default: 'Pending Assignment'
    },
    occasion: {
      type: String,
      trim: true,
      default: 'Casual Adda'
    },
    specialRequests: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Seated', 'Completed', 'Cancelled'],
      default: 'Pending'
    },
    adminNote: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Reservation', reservationSchema);
