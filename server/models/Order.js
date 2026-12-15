const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: true
    },
    name: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    isVeg: {
      type: Boolean,
      default: true
    }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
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
      default: ''
    },
    orderType: {
      type: String,
      enum: ['Dine-In', 'Takeaway'],
      default: 'Dine-In'
    },
    tableNumber: {
      type: String,
      trim: true,
      default: 'Unassigned'
    },
    seatingZone: {
      type: String,
      enum: [
        'Any Zone',
        'Teal Mural Booth',
        'Marigold Gallery Upstairs',
        'Canopy Garden Hall',
        'Brass Bar Counter'
      ],
      default: 'Any Zone'
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Order must contain at least one item'
      }
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    gstAmount: {
      type: Number,
      required: true,
      min: 0
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled'],
      default: 'Pending'
    },
    specialInstructions: {
      type: String,
      trim: true,
      default: ''
    },
    adminNote: {
      type: String,
      trim: true,
      default: ''
    },
    modifiedByAdmin: {
      type: Boolean,
      default: false
    },
    lastModifiedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Order', orderSchema);
