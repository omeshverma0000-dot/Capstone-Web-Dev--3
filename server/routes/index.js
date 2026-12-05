const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const auth = require('../controllers/authController');
const prod = require('../controllers/productController');
const cart = require('../controllers/cartController');
const order = require('../controllers/orderController');

// Auth
router.post('/auth/register', [body('name').notEmpty().withMessage('Name required'), body('email').isEmail().withMessage('Valid email required'), body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'), validate], auth.register);
router.post('/auth/login', [body('email').isEmail().withMessage('Valid email required'), body('password').notEmpty().withMessage('Password required'), validate], auth.login);
router.get('/auth/me', protect, auth.me);
router.post('/auth/addresses', protect, [body('fullName').notEmpty(), body('line1').notEmpty(), body('city').notEmpty(), body('pincode').isLength({ min: 5 }).withMessage('Invalid pincode'), validate], auth.addAddress);
router.delete('/auth/addresses/:id', protect, auth.removeAddress);

// Catalogue (public read, admin write)
router.get('/products', prod.list);
router.get('/products/:id', prod.get);
router.post('/products', protect, authorize('admin'), [body('name').notEmpty(), body('price').isFloat({ min: 0 }), body('category').notEmpty(), validate], prod.create);
router.put('/products/:id', protect, authorize('admin'), prod.update);
router.delete('/products/:id', protect, authorize('admin'), prod.remove);
router.get('/categories', prod.categories);
router.post('/categories', protect, authorize('admin'), [body('name').notEmpty(), validate], prod.createCategory);
router.delete('/categories/:id', protect, authorize('admin'), prod.removeCategory);

// Cart & wishlist
router.get('/cart', protect, cart.get);
router.post('/cart', protect, [body('productId').notEmpty(), body('quantity').optional().isInt({ min: 1 }), validate], cart.add);
router.put('/cart/:itemId', protect, [body('quantity').isInt({ min: 1 }), validate], cart.update);
router.delete('/cart/:itemId', protect, cart.remove);
router.get('/wishlist', protect, cart.wishlist);
router.post('/wishlist/:productId', protect, cart.toggleWishlist);

// Orders
router.post('/orders/checkout', protect, order.checkout);
router.get('/orders/mine', protect, order.mine);
router.get('/orders/admin/all', protect, authorize('admin'), order.all);
router.get('/orders/admin/stats', protect, authorize('admin'), order.stats);
router.put('/orders/:id/status', protect, authorize('admin'), order.setStatus);
router.put('/orders/:id/cancel', protect, order.cancel);
router.get('/orders/:id', protect, order.getOne);
module.exports = router;
