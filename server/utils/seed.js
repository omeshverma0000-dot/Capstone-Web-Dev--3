const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Category.deleteMany(), Product.deleteMany()]);
  await User.create([
    { name: 'Admin', email: 'admin@shop.com', password: 'admin123', role: 'admin' },
    { name: 'Demo Customer', email: 'customer@shop.com', password: 'customer123' }
  ]);
  const cats = await Category.create([
    { name: 'Electronics', slug: 'electronics' }, { name: 'Fashion', slug: 'fashion' }, { name: 'Books', slug: 'books' }, { name: 'Home', slug: 'home' }
  ]);
  const mk = (n, file, p, c, s, v) => ({ name: n, description: `${n} - demo product`, price: p, category: cats[c]._id, stock: s, images: [`/images/${file}`], variants: v || [] });
  await Product.create([
    mk('Wireless Earbuds','wireless-earbuds.jpg', 1999, 0, 25), mk('Smart Watch','smart-watch.jpg', 3499, 0, 15), mk('Bluetooth Speaker','bluetooth-speaker.jpg', 1499, 0, 30),
    mk('Cotton T-Shirt', 'cotton-tshirt.jpg', 499, 1, 50, [{ label: 'Size', options: ['S', 'M', 'L', 'XL'] }]), mk('Denim Jacket', 'denim.jpg', 1999, 1, 20, [{ label: 'Size', options: ['M', 'L'] }]),
    mk('Running Shoes', 'running-shoes.jpg', 2499, 1, 18), mk('Clean Code', 'clean-code.jpg', 599, 2, 40), mk('Atomic Habits', 'atomic-habits.jpg', 449, 2, 60),
    mk('Table Lamp','table-lamp.jpg',799, 3, 22), mk('Coffee Mug Set', 'coffee-mug-set.jpg', 399, 3, 45), mk('Backpack', 'back-pack.jpg', 1199, 1, 28), mk('Desk Organizer', 'Desk-Organizer.jpg', 349, 3, 35)
  ]);
  console.log('Seeded. admin@shop.com/admin123  customer@shop.com/customer123');
  process.exit(0);
})();
