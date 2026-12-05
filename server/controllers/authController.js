const jwt = require('jsonwebtoken');
const User = require('../models/User');
const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const out = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password }); // role always 'customer'
    res.status(201).json({ token: sign(user._id), user: out(user) });
  } catch (e) { next(e); }
};
exports.login = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email }).select('+password');
    if (!user || !(await user.matchPassword(req.body.password)))
      return res.status(401).json({ message: 'Invalid email or password' });
    res.json({ token: sign(user._id), user: out(user) });
  } catch (e) { next(e); }
};
exports.me = (req, res) => res.json({ user: out(req.user), addresses: req.user.addresses, wishlist: req.user.wishlist });
exports.addAddress = async (req, res, next) => {
  try { req.user.addresses.push(req.body); await req.user.save(); res.status(201).json(req.user.addresses); } catch (e) { next(e); }
};
exports.removeAddress = async (req, res, next) => {
  try { req.user.addresses.id(req.params.id)?.deleteOne(); await req.user.save(); res.json(req.user.addresses); } catch (e) { next(e); }
};
