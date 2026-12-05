const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
// Checkout: validates stock, snapshots address/items, MOCK payment (no card data stored)
exports.checkout = async (req, res, next) => {
  try {
    const { addressId, paymentSuccess = true } = req.body;
    const addr = req.user.addresses.id(addressId);
    if (!addr) return res.status(400).json({ message: 'Select a valid delivery address' });
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || !cart.items.length) return res.status(400).json({ message: 'Cart is empty' });
    for (const i of cart.items)
      if (i.product.stock < i.quantity) return res.status(400).json({ message: `Insufficient stock for ${i.product.name}` });
    if (!paymentSuccess) return res.status(402).json({ message: 'Mock payment failed' });
    const items = cart.items.map((i) => ({ product: i.product._id, name: i.product.name, price: i.product.price, quantity: i.quantity, variant: i.variant }));
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = subtotal > 999 ? 0 : 49, tax = +(subtotal * 0.05).toFixed(2);
    const order = await Order.create({
      user: req.user._id, items, addressSnapshot: addr.toObject(),
      totals: { subtotal, shipping, tax, total: subtotal + shipping + tax }, paymentStatus: 'Paid (Mock)'
    });
    for (const i of cart.items) await Product.findByIdAndUpdate(i.product._id, { $inc: { stock: -i.quantity } });
    cart.items = []; await cart.save();
    res.status(201).json(order);
  } catch (e) { next(e); }
};
exports.mine = async (req, res, next) => { try { res.json(await Order.find({ user: req.user._id }).sort('-createdAt')); } catch (e) { next(e); } };
exports.getOne = async (req, res, next) => {
  try {
    const o = await Order.findById(req.params.id);
    if (!o) return res.status(404).json({ message: 'Order not found' });
    if (req.user.role !== 'admin' && !o.user.equals(req.user._id)) return res.status(403).json({ message: 'Not your order' });
    res.json(o);
  } catch (e) { next(e); }
};
exports.cancel = async (req, res, next) => {
  try {
    const o = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!o) return res.status(404).json({ message: 'Order not found' });
    if (!['Placed', 'Confirmed'].includes(o.orderStatus)) return res.status(400).json({ message: 'Cannot cancel at this stage' });
    for (const i of o.items) await Product.findByIdAndUpdate(i.product, { $inc: { stock: i.quantity } });
    o.orderStatus = 'Cancelled'; await o.save(); res.json(o);
  } catch (e) { next(e); }
};
exports.all = async (req, res, next) => { try { res.json(await Order.find().populate('user', 'name email').sort('-createdAt')); } catch (e) { next(e); } };
exports.setStatus = async (req, res, next) => {
  try {
    if (!STATUSES.includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });
    const o = await Order.findByIdAndUpdate(req.params.id, { orderStatus: req.body.status }, { new: true });
    o ? res.json(o) : res.status(404).json({ message: 'Order not found' });
  } catch (e) { next(e); }
};
exports.stats = async (req, res, next) => {
  try {
    const [orders, revenue, byStatus] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([{ $match: { orderStatus: { $ne: 'Cancelled' } } }, { $group: { _id: null, t: { $sum: '$totals.total' } } }]),
      Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }])
    ]);
    res.json({ orders, revenue: revenue[0]?.t || 0, byStatus, products: await Product.countDocuments() });
  } catch (e) { next(e); }
};
