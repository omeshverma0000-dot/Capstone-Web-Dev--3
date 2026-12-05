const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/error');
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());
app.get('/', (req, res) => res.json({ status: 'ShopSphere API running' }));
app.use('/api', require('./routes'));
app.use(notFound);
app.use(errorHandler);
connectDB().then(() => app.listen(process.env.PORT || 5000, () => console.log('Server on', process.env.PORT || 5000)))
  .catch((e) => { console.error(e.message); process.exit(1); });
