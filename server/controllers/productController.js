const Product = require('../models/Product');
const Category = require('../models/Category');
exports.list = async (req, res, next) => {
  try {
    const { q, category, minPrice, maxPrice, sort = '-createdAt', page = 1, limit = 12 } = req.query;
    const f = { status: 'active' };
    if (q) f.$text = { $search: q };
    if (category) f.category = category;
    if (minPrice || maxPrice) f.price = { ...(minPrice && { $gte: +minPrice }), ...(maxPrice && { $lte: +maxPrice }) };
    const [items, total] = await Promise.all([
      Product.find(f).populate('category', 'name slug').sort(sort).skip((page - 1) * limit).limit(+limit),
      Product.countDocuments(f)
    ]);
    res.json({ items, total, page: +page, pages: Math.ceil(total / limit) });
  } catch (e) { next(e); }
};
exports.get = async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id).populate('category', 'name slug');
    p ? res.json(p) : res.status(404).json({ message: 'Product not found' });
  } catch (e) { next(e); }
};
exports.create = async (req, res, next) => { try { res.status(201).json(await Product.create(req.body)); } catch (e) { next(e); } };
exports.update = async (req, res, next) => {
  try {
    const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    p ? res.json(p) : res.status(404).json({ message: 'Product not found' });
  } catch (e) { next(e); }
};
exports.remove = async (req, res, next) => {
  try { const p = await Product.findByIdAndDelete(req.params.id); p ? res.json({ message: 'Deleted' }) : res.status(404).json({ message: 'Product not found' }); } catch (e) { next(e); }
};
exports.categories = async (req, res, next) => { try { res.json(await Category.find().sort('name')); } catch (e) { next(e); } };
exports.createCategory = async (req, res, next) => {
  try {
    const name = req.body.name;
    res.status(201).json(await Category.create({ name, slug: name.toLowerCase().trim().replace(/\s+/g, '-') }));
  } catch (e) { next(e); }
};
exports.removeCategory = async (req, res, next) => {
  try {
    if (await Product.exists({ category: req.params.id })) return res.status(400).json({ message: 'Category has products' });
    await Category.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' });
  } catch (e) { next(e); }
};
