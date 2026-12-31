require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const {
  supabase,
  isSupabaseConfigured,
  missingVars,
  getMissingConfigMessage
} = require('./lib/supabase');
const { SEED_PRODUCTS, SEED_BATCHES, SEED_KENDRAS } = require('./data/seed');

const app = express();
const PORT = process.env.PORT || 5000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'krishisetu2026';

const INQUIRY_STATUSES = ['Pending', 'Approved', 'Rejected'];
const ORDER_STATUSES = ['Pending', 'Confirmed', 'Dispatched', 'Completed'];

// Lookup maps for rich display metadata not stored in the minimal SQL schema
const productMetaById = new Map(SEED_PRODUCTS.map((p) => [p.id, p]));
const batchMetaByCode = new Map(SEED_BATCHES.map((b) => [b.batchCode.toUpperCase(), b]));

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
  methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-password'],
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '1mb' }));

function generateReference(prefix) {
  const num = crypto.randomInt(1000, 9999);
  return `${prefix}-${num}`;
}

function isValidAdminPassword(candidate) {
  if (typeof candidate !== 'string' || !candidate) return false;
  const expectedHash = crypto.createHash('sha256').update(String(ADMIN_PASSWORD)).digest();
  const actualHash = crypto.createHash('sha256').update(candidate).digest();
  return crypto.timingSafeEqual(expectedHash, actualHash);
}

function requireAdmin(req, res, next) {
  const provided = req.headers['x-admin-password'];
  if (!isValidAdminPassword(provided)) {
    return res.status(401).json({ error: 'Unauthorized: invalid admin password.' });
  }
  return next();
}

function mapProductRow(row) {
  const meta = productMetaById.get(row.id) || {};
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    unit: row.unit,
    unitSize: row.unit,
    price: row.price,
    mrp: meta.mrp || row.price,
    batchCode: row.batch_code,
    batch_code: row.batch_code,
    verified: Boolean(row.verified),
    manufacturer: meta.manufacturer || 'Verified KrishiSetu Partner',
    shortDescription:
      meta.shortDescription ||
      'Lab-tested agricultural input supplied directly through verified Village Kendras.',
    season: meta.season || 'All Seasons',
    dosageOrRate: meta.dosageOrRate || 'As per pack instructions',
    commissionPerUnit: meta.commissionPerUnit ?? 40,
    stockStatus: meta.stockStatus || 'In Stock'
  };
}

function mapBatchRow(row) {
  const meta = batchMetaByCode.get(String(row.code || '').toUpperCase()) || {};
  return {
    code: row.code,
    batchCode: row.code,
    productId: meta.productId || null,
    productName: row.product_name,
    category: meta.category || 'Verified Input',
    manufacturer: row.manufacturer,
    originFacility: meta.originFacility || row.manufacturer,
    status: row.status,
    labTestStatus: row.status,
    labName: meta.labName || 'Accredited Agro Quality Testing Lab',
    labReportId: meta.labReportId || `KS-LAB-${row.code}`,
    puritySpec: meta.puritySpec || 'Meets certified quality parameters',
    moistureContent: meta.moistureContent || 'Sealed & tamper-verified',
    testedDate: row.lab_tested_date,
    lab_tested_date: row.lab_tested_date,
    expiryDate: row.expiry_date,
    expiry_date: row.expiry_date,
    verifiedScans: meta.verifiedScans ?? 1
  };
}

function mapInquiryRow(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    villageDistrict: row.village_district,
    village_district: row.village_district,
    role: row.role,
    status: row.status || 'Pending',
    createdAt: row.created_at,
    created_at: row.created_at
  };
}

function mapOrderRow(row) {
  return {
    id: row.id,
    productId: row.product_id,
    product_id: row.product_id,
    productName: row.product_name,
    product_name: row.product_name,
    quantity: row.quantity,
    farmerName: row.customer_name,
    customer_name: row.customer_name,
    phone: row.phone,
    village: row.village_district,
    village_district: row.village_district,
    fulfillmentType: row.delivery_mode,
    delivery_mode: row.delivery_mode,
    status: row.status || 'Pending',
    createdAt: row.created_at,
    created_at: row.created_at
  };
}

function requireSupabase(_req, res, next) {
  if (!isSupabaseConfigured || !supabase) {
    return res.status(503).json({
      error: getMissingConfigMessage(),
      code: 'SUPABASE_NOT_CONFIGURED'
    });
  }
  return next();
}

function handleSupabaseError(res, context, error) {
  console.error(`Supabase error (${context}):`, error?.message || error);
  return res.status(500).json({
    error: `Database error while ${context}. Verify that backend/supabase-schema.sql has been executed in Supabase.`,
    details: process.env.NODE_ENV === 'production' ? undefined : error?.message
  });
}

// Health check for Render & frontend indicator
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: isSupabaseConfigured ? 'supabase' : 'unconfigured',
    ...(isSupabaseConfigured ? {} : { missingEnv: missingVars })
  });
});

// Nearby village kendras list (reference directory)
app.get('/api/kendras', (_req, res) => {
  res.json({ kendras: SEED_KENDRAS });
});

// Product catalog with optional category & search query filters (Supabase)
app.get('/api/products', requireSupabase, async (req, res) => {
  try {
    const { category, q } = req.query;
    let query = supabase
      .from('products')
      .select('id, name, category, unit, price, batch_code, verified')
      .order('id', { ascending: true });

    if (category && category !== 'All') {
      query = query.eq('category', String(category).trim());
    }

    const { data, error } = await query;
    if (error) return handleSupabaseError(res, 'loading products', error);

    let results = (data || []).map(mapProductRow);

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

    return res.json({
      products: results,
      categories: ['All', 'Certified Seeds', 'Fertilizers', 'Crop Protection'],
      total: results.length
    });
  } catch (error) {
    return handleSupabaseError(res, 'loading products', error);
  }
});

// Single product lookup (Supabase)
app.get('/api/products/:id', requireSupabase, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('id, name, category, unit, price, batch_code, verified')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) return handleSupabaseError(res, 'fetching product', error);
    if (!data) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    return res.json({ product: mapProductRow(data) });
  } catch (error) {
    return handleSupabaseError(res, 'fetching product', error);
  }
});

// Live QR / Batch Authenticity Verifier (Supabase)
app.get('/api/verify/:code', requireSupabase, async (req, res) => {
  try {
    const rawCode = String(req.params.code || '').trim();
    if (!rawCode) {
      return res.status(400).json({
        verified: false,
        message: 'Please enter a batch code to verify.'
      });
    }

    const normalized = rawCode.toUpperCase();
    const { data, error } = await supabase
      .from('batches')
      .select('code, product_name, manufacturer, status, lab_tested_date, expiry_date')
      .eq('code', normalized)
      .maybeSingle();

    if (error) return handleSupabaseError(res, 'verifying batch code', error);

    if (!data) {
      return res.status(404).json({
        verified: false,
        batchCode: normalized,
        message:
          'Batch code not found in the KrishiSetu authenticity registry. Do not purchase unsealed or unlisted inputs—check the printed code or contact your local Village Kendra.'
      });
    }

    const batch = mapBatchRow(data);
    const now = new Date();
    const expiry = new Date(batch.expiryDate);
    const isExpired = !Number.isNaN(expiry.getTime()) && expiry < now;
    const isPassed = String(batch.status || '').toLowerCase().includes('passed');

    return res.json({
      verified: isPassed && !isExpired,
      expired: isExpired,
      batch
    });
  } catch (error) {
    return handleSupabaseError(res, 'verifying batch code', error);
  }
});

// Reserve / Order product via Village Kendra (Supabase)
app.post('/api/orders', requireSupabase, async (req, res) => {
  try {
    const body = req.body || {};
    const productId = String(body.productId || body.product_id || '').trim();
    const qty = Number(body.quantity);
    const cleanName = String(
      body.farmerName || body.customerName || body.customer_name || ''
    ).trim();
    const cleanPhone = String(body.phone || '').trim();
    const cleanVillage = String(
      body.village || body.villageDistrict || body.village_district || ''
    ).trim();
    const kendraId = body.kendraId || body.kendra_id;
    const rawDelivery = body.fulfillmentType || body.deliveryMode || body.delivery_mode;

    if (!productId) {
      return res.status(400).json({ error: 'Selected product could not be found.' });
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 100) {
      return res.status(400).json({ error: 'Quantity must be between 1 and 100 units.' });
    }
    if (cleanName.length < 2) {
      return res.status(400).json({ error: 'Please enter a valid full name.' });
    }
    if (!/^[+\d\s-]{8,15}$/.test(cleanPhone)) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    if (cleanVillage.length < 2) {
      return res.status(400).json({ error: 'Please enter your village or district.' });
    }

    const { data: productRow, error: productError } = await supabase
      .from('products')
      .select('id, name, category, unit, price, batch_code, verified')
      .eq('id', productId)
      .maybeSingle();

    if (productError) {
      return handleSupabaseError(res, 'looking up product for order', productError);
    }
    if (!productRow) {
      return res.status(400).json({ error: 'Selected product could not be found.' });
    }

    const product = mapProductRow(productRow);
    const kendra =
      SEED_KENDRAS.find((k) => k.id === kendraId) || SEED_KENDRAS[0] || null;
    const deliveryMode =
      rawDelivery === 'Doorstep Delivery' ? 'Doorstep Delivery' : 'Kendra Pickup';

    const orderInsert = {
      id: generateReference('KS-ORD'),
      product_id: product.id,
      product_name: product.name,
      quantity: qty,
      customer_name: cleanName,
      phone: cleanPhone,
      village_district: cleanVillage,
      delivery_mode: deliveryMode,
      status: 'Pending',
      created_at: new Date().toISOString()
    };

    const { data: inserted, error: insertError } = await supabase
      .from('orders')
      .insert(orderInsert)
      .select(
        'id, product_id, product_name, quantity, customer_name, phone, village_district, delivery_mode, status, created_at'
      )
      .single();

    if (insertError) {
      return handleSupabaseError(res, 'saving order reservation', insertError);
    }

    return res.status(201).json({
      message: 'Reservation confirmed via KrishiSetu Village Kendra.',
      order: {
        ...mapOrderRow(inserted),
        category: product.category,
        batchCode: product.batchCode,
        unitSize: product.unitSize,
        unitPrice: product.price,
        totalAmount: product.price * qty,
        kendraName: kendra ? kendra.name : 'Nearest KrishiSetu Kendra'
      }
    });
  } catch (error) {
    return handleSupabaseError(res, 'saving order reservation', error);
  }
});

app.get('/api/orders', requireSupabase, async (_req, res) => {
  try {
    const { data, count, error } = await supabase
      .from('orders')
      .select(
        'id, product_id, product_name, quantity, customer_name, phone, village_district, delivery_mode, status, created_at',
        { count: 'exact' }
      )
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) return handleSupabaseError(res, 'loading orders', error);

    return res.json({
      total: count ?? (data ? data.length : 0),
      orders: (data || []).map(mapOrderRow)
    });
  } catch (error) {
    return handleSupabaseError(res, 'loading orders', error);
  }
});

// Farmer & Village Micro-Franchise Onboarding Inquiries (Supabase)
app.post('/api/inquiries', requireSupabase, async (req, res) => {
  try {
    const { name, phone, villageDistrict, village_district, village, role } =
      req.body || {};

    const cleanName = String(name || '').trim();
    const cleanPhone = String(phone || '').trim();
    const cleanLocation = String(villageDistrict || village_district || village || '').trim();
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

    const inquiryInsert = {
      id: generateReference('KS-INQ'),
      name: cleanName,
      phone: cleanPhone,
      village_district: cleanLocation,
      role: cleanRole,
      status: 'Pending',
      created_at: new Date().toISOString()
    };

    const { data: inserted, error } = await supabase
      .from('inquiries')
      .insert(inquiryInsert)
      .select('id, name, phone, village_district, role, status, created_at')
      .single();

    if (error) return handleSupabaseError(res, 'saving inquiry', error);

    return res.status(201).json({
      message:
        cleanRole === 'Village Micro-Franchise Applicant'
          ? 'Micro-franchise application received. Our district coordinator will call you within 24 hours.'
          : 'Registration received. Our nearest Village Kendra partner will reach out shortly.',
      inquiry: mapInquiryRow(inserted)
    });
  } catch (error) {
    return handleSupabaseError(res, 'saving inquiry', error);
  }
});

app.get('/api/inquiries', requireSupabase, async (_req, res) => {
  try {
    const { data, count, error } = await supabase
      .from('inquiries')
      .select('id, name, phone, village_district, role, status, created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) return handleSupabaseError(res, 'loading inquiries', error);

    return res.json({
      total: count ?? (data ? data.length : 0),
      inquiries: (data || []).map(mapInquiryRow)
    });
  } catch (error) {
    return handleSupabaseError(res, 'loading inquiries', error);
  }
});

// =====================================================================
// Admin Dashboard API (Protected by x-admin-password header)
// =====================================================================

app.post('/api/admin/login', (req, res) => {
  const submittedPassword =
    (req.body && req.body.password) || req.headers['x-admin-password'] || '';
  if (!isValidAdminPassword(submittedPassword)) {
    return res.status(401).json({
      authenticated: false,
      error: 'Invalid admin password.'
    });
  }
  return res.json({ authenticated: true });
});

app.get('/api/admin/dashboard', requireAdmin, requireSupabase, async (_req, res) => {
  try {
    const [inquiriesResult, ordersResult] = await Promise.all([
      supabase
        .from('inquiries')
        .select('id, name, phone, village_district, role, status, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('orders')
        .select(
          'id, product_id, product_name, quantity, customer_name, phone, village_district, delivery_mode, status, created_at'
        )
        .order('created_at', { ascending: false })
    ]);

    if (inquiriesResult.error) {
      return handleSupabaseError(res, 'loading admin inquiries', inquiriesResult.error);
    }
    if (ordersResult.error) {
      return handleSupabaseError(res, 'loading admin orders', ordersResult.error);
    }

    const inquiries = (inquiriesResult.data || []).map(mapInquiryRow);
    const orders = (ordersResult.data || []).map(mapOrderRow);

    const pendingFranchises = inquiries.filter(
      (i) => i.role === 'Village Micro-Franchise Applicant' && i.status === 'Pending'
    ).length;
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;

    return res.json({
      summary: {
        totalInquiries: inquiries.length,
        pendingFranchises,
        totalOrders: orders.length,
        pendingOrders
      },
      inquiries,
      orders
    });
  } catch (error) {
    return handleSupabaseError(res, 'loading admin dashboard', error);
  }
});

app.patch('/api/admin/inquiries/:id', requireAdmin, requireSupabase, async (req, res) => {
  try {
    const nextStatus = String((req.body && req.body.status) || '').trim();
    if (!INQUIRY_STATUSES.includes(nextStatus)) {
      return res.status(400).json({
        error: `Invalid status. Allowed values: ${INQUIRY_STATUSES.join(', ')}.`
      });
    }

    const { data, error } = await supabase
      .from('inquiries')
      .update({ status: nextStatus })
      .eq('id', req.params.id)
      .select('id, name, phone, village_district, role, status, created_at')
      .maybeSingle();

    if (error) return handleSupabaseError(res, 'updating inquiry status', error);
    if (!data) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }

    return res.json({ inquiry: mapInquiryRow(data) });
  } catch (error) {
    return handleSupabaseError(res, 'updating inquiry status', error);
  }
});

app.patch('/api/admin/orders/:id', requireAdmin, requireSupabase, async (req, res) => {
  try {
    const nextStatus = String((req.body && req.body.status) || '').trim();
    if (!ORDER_STATUSES.includes(nextStatus)) {
      return res.status(400).json({
        error: `Invalid status. Allowed values: ${ORDER_STATUSES.join(', ')}.`
      });
    }

    const { data, error } = await supabase
      .from('orders')
      .update({ status: nextStatus })
      .eq('id', req.params.id)
      .select(
        'id, product_id, product_name, quantity, customer_name, phone, village_district, delivery_mode, status, created_at'
      )
      .maybeSingle();

    if (error) return handleSupabaseError(res, 'updating order status', error);
    if (!data) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    return res.json({ order: mapOrderRow(data) });
  } catch (error) {
    return handleSupabaseError(res, 'updating order status', error);
  }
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
  if (isSupabaseConfigured) {
    console.log('Database: Connected to Supabase client.');
  } else {
    console.warn(`WARNING: ${getMissingConfigMessage()}`);
  }
});
