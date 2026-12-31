require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const { readStore, writeStore, ensureStoreFile } = require('./data/store');

ensureStoreFile();

const app = express();
const PORT = process.env.PORT || 5000;

const normalizeOrigin = (origin) => origin.trim().replace(/\/+$/, '');

const envAllowedOrigins = (process.env.ALLOWED_ORIGIN || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const defaultAllowedOrigins = ['https://vercel.app', 'http://localhost:5173'];
const allowedOrigins = Array.from(
  new Set([...defaultAllowedOrigins, ...envAllowedOrigins])
);

const isAllowedVercelSubdomain = (origin) => {
  try {
    const parsed = new URL(origin);
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('.vercel.app');
  } catch {
    return false;
  }
};

const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser tools (curl, health checks)
    if (!origin) return callback(null, true);
    const normalized = normalizeOrigin(origin);
    if (
      allowedOrigins.includes('*') ||
      allowedOrigins.includes(normalized) ||
      isAllowedVercelSubdomain(normalized)
    ) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} not allowed by CORS policy.`));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '1mb' }));

function generateReference(prefix) {
  const num = crypto.randomInt(1000, 9999);
  return `${prefix}-${num}`;
}

// Health check for Render & frontend indicator
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Product catalog with optional category & search query filters
app.get('/api/products', (req, res) => {
  const { category, q } = req.query;
  const store = readStore();
  let results = store.products;

  if (category && category !== 'All') {
    const normalizedCat = String(category).trim().toLowerCase();
    results = results.filter((p) => p.category.toLowerCase() === normalizedCat);
  }

  if (q && String(q).trim()) {
    const term = String(q).trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.batchCode.toLowerCase().includes(term) ||
        p.manufacturer.toLowerCase().includes(term)
    );
  }

  const categories = ['All', 'Certified Seeds', 'Fertilizers', 'Crop Protection'];

  res.json({
    products: results,
    categories,
    total: results.length
  });
});

// Single product lookup
app.get('/api/products/:id', (req, res) => {
  const store = readStore();
  const product = store.products.find((p) => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  return res.json({ product });
});

// Nearby village kendras list
app.get('/api/kendras', (_req, res) => {
  const store = readStore();
  res.json({ kendras: store.kendras });
});

// Live QR / Batch Authenticity Verifier
app.get('/api/verify/:code', (req, res) => {
  const rawCode = String(req.params.code || '').trim();
  if (!rawCode) {
    return res.status(400).json({
      verified: false,
      message: 'Please enter a batch code to verify.'
    });
  }

  const normalized = rawCode.toUpperCase();
  const store = readStore();
  const batchIndex = store.batches.findIndex(
    (b) => b.batchCode.toUpperCase() === normalized
  );

  if (batchIndex === -1) {
    return res.status(404).json({
      verified: false,
      batchCode: normalized,
      message:
        'Batch code not found in the KrishiSetu authenticity registry. Do not purchase unsealed or unlisted inputs—check the printed code or contact your local Village Kendra.'
    });
  }

  const batch = store.batches[batchIndex];
  const updatedBatch = {
    ...batch,
    verifiedScans: (batch.verifiedScans || 0) + 1
  };
  store.batches[batchIndex] = updatedBatch;
  writeStore(store);

  const now = new Date();
  const expiry = new Date(updatedBatch.expiryDate);
  const isExpired = expiry < now;

  return res.json({
    verified: !isExpired,
    expired: isExpired,
    batch: updatedBatch
  });
});

// Reserve / Order product via Village Kendra
app.post('/api/orders', (req, res) => {
  const {
    productId,
    quantity,
    farmerName,
    phone,
    village,
    kendraId,
    fulfillmentType
  } = req.body || {};

  const store = readStore();
  const product = store.products.find((p) => p.id === productId);
  if (!product) {
    return res.status(400).json({ error: 'Selected product could not be found.' });
  }

  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 1 || qty > 100) {
    return res.status(400).json({ error: 'Quantity must be between 1 and 100 units.' });
  }

  const cleanName = String(farmerName || '').trim();
  const cleanPhone = String(phone || '').trim();
  const cleanVillage = String(village || '').trim();

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Please enter a valid full name.' });
  }
  if (!/^[+\d\s-]{8,15}$/.test(cleanPhone)) {
    return res.status(400).json({ error: 'Please enter a valid phone number.' });
  }
  if (cleanVillage.length < 2) {
    return res.status(400).json({ error: 'Please enter your village or district.' });
  }

  const kendra =
    store.kendras.find((k) => k.id === kendraId) || store.kendras[0] || null;
  const deliveryMode =
    fulfillmentType === 'Doorstep Delivery' ? 'Doorstep Delivery' : 'Kendra Pickup';

  const order = {
    id: generateReference('KS-ORD'),
    productId: product.id,
    productName: product.name,
    category: product.category,
    batchCode: product.batchCode,
    unitSize: product.unitSize,
    unitPrice: product.price,
    quantity: qty,
    totalAmount: product.price * qty,
    farmerName: cleanName,
    phone: cleanPhone,
    village: cleanVillage,
    fulfillmentType: deliveryMode,
    kendraName: kendra ? kendra.name : 'Nearest KrishiSetu Kendra',
    status: 'Reserved',
    createdAt: new Date().toISOString()
  };

  store.orders.unshift(order);
  writeStore(store);

  return res.status(201).json({
    message: 'Reservation confirmed via KrishiSetu Village Kendra.',
    order
  });
});

app.get('/api/orders', (_req, res) => {
  const store = readStore();
  res.json({ total: store.orders.length, orders: store.orders.slice(0, 50) });
});

// Farmer & Village Micro-Franchise Onboarding Inquiries
app.post('/api/inquiries', (req, res) => {
  const { name, phone, villageDistrict, village, role } = req.body || {};

  const cleanName = String(name || '').trim();
  const cleanPhone = String(phone || '').trim();
  const cleanLocation = String(villageDistrict || village || '').trim();
  const allowedRoles = ['Farmer', 'Village Micro-Franchise Applicant'];
  const cleanRole = allowedRoles.includes(role) ? role : 'Farmer';

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Please provide your full name.' });
  }
  if (!/^[+\d\s-]{8,15}$/.test(cleanPhone)) {
    return res.status(400).json({ error: 'Please provide a valid phone number.' });
  }
  if (cleanLocation.length < 2) {
    return res.status(400).json({ error: 'Please enter your village and district.' });
  }

  const store = readStore();
  const inquiry = {
    id: generateReference('KS-INQ'),
    name: cleanName,
    phone: cleanPhone,
    villageDistrict: cleanLocation,
    role: cleanRole,
    createdAt: new Date().toISOString()
  };

  store.inquiries.unshift(inquiry);
  writeStore(store);

  return res.status(201).json({
    message:
      cleanRole === 'Village Micro-Franchise Applicant'
        ? 'Micro-franchise application received. Our district coordinator will call you within 24 hours.'
        : 'Registration received. Our nearest Village Kendra partner will reach out shortly.',
    inquiry
  });
});

app.get('/api/inquiries', (_req, res) => {
  const store = readStore();
  res.json({
    total: store.inquiries.length,
    inquiries: store.inquiries.slice(0, 50)
  });
});

// 404 handler for unknown API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Global error handler (including CORS rejections)
app.use((err, _req, res, _next) => {
  if (err && err.message && err.message.includes('CORS')) {
    return res.status(403).json({ error: err.message });
  }
  console.error('Server error:', err);
  return res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`KrishiSetu API running on http://localhost:${PORT}`);
  console.log(`Allowed CORS origins: ${allowedOrigins.join(', ')}`);
});
