const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');
const load = async (uid) => {
  const cart = (await Cart.findOne({ user: uid }).populate('items.product')) || (await Cart.create({ user: uid }));
  const before = cart.items.length;
  cart.items = cart.items.filter((i) => i.product); // drop items whose product was deleted
  if (cart.items.length !== before) await cart.save();
  return cart;
};
exports.get = async (req, res, next) => { try { res.json(await load(req.user._id)); } catch (e) { next(e); } };
exports.add = async (req, res, next) => {
  try {
    const { productId, quantity = 1, variant } = req.body;
    const p = await Product.findById(productId);
    if (!p || p.status !== 'active') return res.status(404).json({ message: 'Product not found' });
    const cart = await load(req.user._id);
    const ex = cart.items.find((i) => i.product._id.equals(productId) && i.variant === variant);
    const newQty = (ex ? ex.quantity : 0) + +quantity;
    if (newQty > p.stock) return res.status(400).json({ message: `Only ${p.stock} in stock` });
    ex ? (ex.quantity = newQty) : cart.items.push({ product: productId, quantity, variant });
    await cart.save(); res.json(await load(req.user._id));
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const cart = await load(req.user._id);
    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Item not in cart' });
    if (req.body.quantity > item.product.stock) return res.status(400).json({ message: 'Exceeds stock' });
    item.quantity = req.body.quantity; await cart.save(); res.json(await load(req.user._id));
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { const cart = await load(req.user._id); cart.items.id(req.params.itemId)?.deleteOne(); await cart.save(); res.json(await load(req.user._id)); } catch (e) { next(e); }
};
exports.wishlist = async (req, res, next) => { try { res.json((await User.findById(req.user._id).populate('wishlist')).wishlist); } catch (e) { next(e); } };
exports.toggleWishlist = async (req, res, next) => {
  try {
    const id = req.params.productId, w = req.user.wishlist;
    const i = w.findIndex((x) => x.equals(id));
    i >= 0 ? w.splice(i, 1) : w.push(id);
    await req.user.save(); res.json({ wishlist: req.user.wishlist });
  } catch (e) { next(e); }
};
