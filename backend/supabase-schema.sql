-- KrishiSetu Supabase Database Schema & Seed Data
-- Run this script once in the Supabase Dashboard -> SQL Editor.
-- All statements are idempotent (safe to re-run without breaking existing tables).

-- 1. Products catalog
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  batch_code TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT TRUE
);

-- 2. Lab-certified batch authenticity registry
CREATE TABLE IF NOT EXISTS batches (
  code TEXT PRIMARY KEY,
  product_name TEXT NOT NULL,
  manufacturer TEXT NOT NULL,
  status TEXT NOT NULL,
  lab_tested_date DATE NOT NULL,
  expiry_date DATE NOT NULL
);

-- 3. Farmer & Village Micro-Franchise onboarding inquiries
CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  village_district TEXT NOT NULL,
  role TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Kendra reservations & doorstep orders
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0 AND quantity <= 100),
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  village_district TEXT NOT NULL,
  delivery_mode TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Safe migrations for existing deployments missing status columns
ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'Pending';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'Pending';
UPDATE inquiries SET status = 'Pending' WHERE status IS NULL;
UPDATE orders SET status = 'Pending' WHERE status IS NULL;

-- Helpful indexes for filtering & recent listings
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

-- Grant table/column permissions across Supabase roles
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE products, batches, inquiries, orders
  TO postgres, anon, authenticated, service_role;

-- Enable Row Level Security (the Express backend connects with SUPABASE_SERVICE_ROLE_KEY,
-- which securely bypasses RLS while keeping public anon access locked down).
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Seed 9 agri-input products
INSERT INTO products (id, name, category, unit, price, batch_code, verified) VALUES
  ('prod-seed-hd3086', 'HD-3086 Sharbati Wheat Seed', 'Certified Seeds', '40 kg bag', 1420, 'KS-SEED-2026', TRUE),
  ('prod-seed-pb1121', 'Pusa Basmati 1121 Paddy Seed', 'Certified Seeds', '10 kg bag', 890, 'KS-SEED-309', TRUE),
  ('prod-seed-rh749', 'RH-749 Hybrid Mustard Seed', 'Certified Seeds', '1 kg pouch', 640, 'KS-SEED-518', TRUE),
  ('prod-fert-nanourea', 'Nano Urea Liquid Nitrogen', 'Fertilizers', '500 ml bottle', 240, 'KS-FERT-884', TRUE),
  ('prod-fert-dap', 'Granular DAP (18-46-0)', 'Fertilizers', '50 kg bag', 1350, 'KS-FERT-612', TRUE),
  ('prod-fert-seaweed', 'Seaweed Organic Bio-Granules', 'Fertilizers', '4 kg bucket', 520, 'KS-FERT-741', TRUE),
  ('prod-crop-azoxy', 'Azoxystrobin + Difenoconazole SC', 'Crop Protection', '250 ml bottle', 780, 'KS-CROP-412', TRUE),
  ('prod-crop-neem', 'Neemazal 1500 PPM Bio-Insecticide', 'Crop Protection', '500 ml bottle', 490, 'KS-CROP-205', TRUE),
  ('prod-crop-pendi', 'Pendimethalin 30% EC Herbicide', 'Crop Protection', '1 L bottle', 610, 'KS-CROP-937', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Seed 9 verified batch codes
INSERT INTO batches (code, product_name, manufacturer, status, lab_tested_date, expiry_date) VALUES
  ('KS-SEED-2026', 'HD-3086 Sharbati Wheat Seed', 'Narmada Foundation Seeds Pvt. Ltd.', 'Passed — Certified Authentic', '2026-09-22', '2027-09-13'),
  ('KS-FERT-884', 'Nano Urea Liquid Nitrogen', 'Sahyadri Cooperative Nutrients', 'Passed — Certified Authentic', '2026-08-12', '2028-08-04'),
  ('KS-CROP-412', 'Azoxystrobin + Difenoconazole SC', 'Deccan Crop Sciences Ltd.', 'Passed — Certified Authentic', '2026-10-10', '2028-10-01'),
  ('KS-SEED-309', 'Pusa Basmati 1121 Paddy Seed', 'KisanSankalp Seed Corporation', 'Passed — Certified Authentic', '2026-05-26', '2027-05-17'),
  ('KS-SEED-518', 'RH-749 Hybrid Mustard Seed', 'Aravalli Agri Genetics Ltd.', 'Passed — Certified Authentic', '2026-08-30', '2027-08-21'),
  ('KS-FERT-612', 'Granular DAP (18-46-0)', 'Coromandel Agro Inputs Ltd.', 'Passed — Certified Authentic', '2026-07-19', '2029-07-10'),
  ('KS-FERT-741', 'Seaweed Organic Bio-Granules', 'Vriksha Bio-Nutrients Pvt. Ltd.', 'Passed — Certified Authentic', '2026-09-09', '2028-08-31'),
  ('KS-CROP-205', 'Neemazal 1500 PPM Bio-Insecticide', 'HaritKranti Botanicals', 'Passed — Certified Authentic', '2026-10-03', '2028-03-24'),
  ('KS-CROP-937', 'Pendimethalin 30% EC Herbicide', 'Vindhya Agro Chem Pvt. Ltd.', 'Passed — Certified Authentic', '2026-07-08', '2028-06-29')
ON CONFLICT (code) DO NOTHING;

-- Seed 1 sample inquiry
INSERT INTO inquiries (id, name, phone, village_district, role, status, created_at) VALUES
  ('KS-INQ-1001', 'Vikram Singh Chouhan', '9826012345', 'Ichhawar, Sehore', 'Village Micro-Franchise Applicant', 'Pending', '2026-12-20T09:15:00.000Z')
ON CONFLICT (id) DO NOTHING;
