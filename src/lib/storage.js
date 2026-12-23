const STORAGE_KEYS = {
  products: 'kotak-merah:products:v1',
  transactions: 'kotak-merah:transactions:v1',
  theme: 'kotak-merah:theme:v1',
}

export const INPUT_LIMITS = {
  productName: 60,
  productCategory: 30,
  buyerName: 50,
  searchQuery: 80,
  maxPrice: 999_999_999,
}

// Placeholder catalog (8 items) so catalog and cart pagination can be audited right away.
export const PLACEHOLDER_PRODUCTS = [
  {
    id: 'contoh-1',
    sku: 'CTH-001',
    name: 'Barang Contoh A',
    category: 'Contoh',
    costPrice: 7000,
    price: 10000,
    isPlaceholder: true,
  },
  {
    id: 'contoh-2',
    sku: 'CTH-002',
    name: 'Barang Contoh B',
    category: 'Contoh',
    costPrice: 11000,
    price: 15000,
    isPlaceholder: true,
  },
  {
    id: 'contoh-3',
    sku: 'CTH-003',
    name: 'Barang Contoh C',
    category: 'Contoh',
    costPrice: 18000,
    price: 25000,
    isPlaceholder: true,
  },
  {
    id: 'contoh-4',
    sku: 'CTH-004',
    name: 'Barang Contoh D',
    category: 'Contoh',
    costPrice: 3500,
    price: 5000,
    isPlaceholder: true,
  },
  {
    id: 'contoh-5',
    sku: 'CTH-005',
    name: 'Barang Contoh E',
    category: 'Contoh',
    costPrice: 9000,
    price: 12000,
    isPlaceholder: true,
  },
  {
    id: 'contoh-6',
    sku: 'CTH-006',
    name: 'Barang Contoh F',
    category: 'Contoh',
    costPrice: 14000,
    price: 20000,
    isPlaceholder: true,
  },
  {
    id: 'contoh-7',
    sku: 'CTH-007',
    name: 'Barang Contoh G',
    category: 'Contoh',
    costPrice: 6000,
    price: 8500,
    isPlaceholder: true,
  },
  {
    id: 'contoh-8',
    sku: 'CTH-008',
    name: 'Barang Contoh H',
    category: 'Contoh',
    costPrice: 22000,
    price: 30000,
    isPlaceholder: true,
  },
]

export function normalizeProductName(name) {
  return String(name || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
}

function normalizeProduct(item) {
  const sellPrice = Number(item.price) || 0
  const costPrice =
    item.costPrice !== undefined && item.costPrice !== null
      ? Number(item.costPrice) || 0
      : 0

  return {
    ...item,
    name: String(item.name || '')
      .trim()
      .replace(/\s+/g, ' '),
    costPrice,
    price: sellPrice,
    priceHistory: Array.isArray(item.priceHistory) ? item.priceHistory : [],
  }
}

function deduplicateProducts(list) {
  const seen = new Set()
  const unique = []
  for (const item of list) {
    const key = normalizeProductName(item.name)
    if (!key || seen.has(key)) continue
    seen.add(key)
    unique.push(item)
  }
  return unique
}

function parseStoredArray(key, fallback) {
  const raw = window.localStorage.getItem(key)
  if (raw === null) {
    return fallback
  }
  const parsed = JSON.parse(raw)
  if (!Array.isArray(parsed)) {
    throw new Error(`Format penyimpanan lokal untuk ${key} tidak valid.`)
  }
  return parsed
}

export function loadStoreData() {
  const rawProducts = parseStoredArray(
    STORAGE_KEYS.products,
    PLACEHOLDER_PRODUCTS
  )
  const products = deduplicateProducts(rawProducts.map(normalizeProduct))
  const transactions = parseStoredArray(STORAGE_KEYS.transactions, [])
  return { products, transactions }
}

export function saveProducts(products) {
  window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products))
}

export function saveTransactions(transactions) {
  window.localStorage.setItem(
    STORAGE_KEYS.transactions,
    JSON.stringify(transactions)
  )
}

export function resetStoreData() {
  window.localStorage.removeItem(STORAGE_KEYS.products)
  window.localStorage.removeItem(STORAGE_KEYS.transactions)
  return { products: PLACEHOLDER_PRODUCTS, transactions: [] }
}

export function loadTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.theme)
    return saved === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function saveTheme(theme) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.theme, theme)
  } catch {
    // Ignore storage quota errors for theme preference.
  }
}
