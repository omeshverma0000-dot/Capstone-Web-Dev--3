const mongoose = require('mongoose');
module.exports = mongoose.model('Order', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ product: mongoose.Schema.Types.ObjectId, name: String, price: Number, quantity: Number, variant: String }],
  addressSnapshot: { fullName: String, phone: String, line1: String, city: String, state: String, pincode: String },
  totals: { subtotal: Number, shipping: Number, tax: Number, total: Number },
  paymentStatus: { type: String, enum: ['Pending', 'Paid (Mock)', 'Failed'], default: 'Pending' },
  orderStatus: { type: String, enum: ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'], default: 'Placed' }
}, { timestamps: true }));
