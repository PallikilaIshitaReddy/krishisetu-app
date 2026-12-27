const fs = require('fs');
const path = require('path');
const { SEED_PRODUCTS, SEED_BATCHES, SEED_KENDRAS } = require('./seed');

const STORE_PATH = path.join(__dirname, 'store.json');

function createInitialStore() {
  return {
    products: SEED_PRODUCTS,
    batches: SEED_BATCHES,
    kendras: SEED_KENDRAS,
    inquiries: [
      {
        id: 'KS-INQ-1001',
        name: 'Vikram Singh Chouhan',
        phone: '9826012345',
        villageDistrict: 'Ichhawar, Sehore',
        role: 'Village Micro-Franchise Applicant',
        createdAt: '2026-12-20T09:15:00.000Z'
      }
    ],
    orders: []
  };
}

function ensureStoreFile() {
  if (!fs.existsSync(STORE_PATH)) {
    fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(createInitialStore(), null, 2), 'utf8');
  }
}

function readStore() {
  ensureStoreFile();
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      products: Array.isArray(parsed.products) ? parsed.products : SEED_PRODUCTS,
      batches: Array.isArray(parsed.batches) ? parsed.batches : SEED_BATCHES,
      kendras: Array.isArray(parsed.kendras) ? parsed.kendras : SEED_KENDRAS,
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : []
    };
  } catch (error) {
    const initial = createInitialStore();
    writeStore(initial);
    return initial;
  }
}

function writeStore(data) {
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

module.exports = {
  readStore,
  writeStore,
  ensureStoreFile
};
