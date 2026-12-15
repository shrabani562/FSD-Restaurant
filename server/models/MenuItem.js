const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true
    },
    bengaliTag: {
      type: String,
      trim: true,
      default: ''
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Cha & Filter Kaapi',
        'Kolkata Bites & Toasties',
        'Hearty Mains & Bowls',
        'Mishti & Bakery'
      ]
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true,
      min: [1, 'Price must be positive']
    },
    isVeg: {
      type: Boolean,
      default: true
    },
    isBestseller: {
      type: Boolean,
      default: false
    },
    spiceLevel: {
      type: String,
      enum: ['Mild', 'Medium', 'Kolkata Classic', 'Sweet'],
      default: 'Mild'
    },
    image: {
      type: String,
      trim: true,
      default: ''
    },
    available: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('MenuItem', menuItemSchema);
