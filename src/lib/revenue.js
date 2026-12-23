export const PERIOD_OPTIONS = [
  { id: 'all', label: 'Keseluruhan' },
  { id: 'month', label: 'Bulanan' },
  { id: '7d', label: '7 Hari Terakhir' },
  { id: 'daily', label: 'Harian' },
]

const monthLabelFormatter = new Intl.DateTimeFormat('id-ID', {
  month: 'long',
  year: 'numeric',
})

const fullDateLabelFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export function toLocalDateKey(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function toLocalMonthKey(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

export function formatMonthKeyLabel(monthKey) {
  const [y, m] = String(monthKey || '').split('-').map(Number)
  if (!y || !m) return monthKey
  return monthLabelFormatter.format(new Date(y, m - 1, 1))
}

export function formatDateKeyLabel(dateKey) {
  const [y, m, d] = String(dateKey || '').split('-').map(Number)
  if (!y || !m || !d) return dateKey
  return fullDateLabelFormatter.format(new Date(y, m - 1, d))
}

export function getAvailableMonths(transactions, referenceDate = new Date()) {
  const keys = new Set([toLocalMonthKey(referenceDate)])
  for (const tx of transactions) {
    const parsed = new Date(tx.createdAt)
    if (Number.isFinite(parsed.getTime())) {
      keys.add(toLocalMonthKey(parsed))
    }
  }
  return [...keys]
    .sort((a, b) => b.localeCompare(a))
    .map((key) => ({
      value: key,
      label: formatMonthKeyLabel(key),
    }))
}

export function filterTransactionsByPeriod(
  transactions,
  { period = 'all', selectedMonth, selectedDate } = {},
  referenceDate = new Date()
) {
  if (period === 'all') {
    return transactions
  }

  if (period === 'month') {
    const targetMonth = selectedMonth || toLocalMonthKey(referenceDate)
    return transactions.filter((tx) => {
      const parsed = new Date(tx.createdAt)
      return (
        Number.isFinite(parsed.getTime()) &&
        toLocalMonthKey(parsed) === targetMonth
      )
    })
  }

  if (period === 'daily') {
    const targetDate = selectedDate || toLocalDateKey(referenceDate)
    return transactions.filter((tx) => {
      const parsed = new Date(tx.createdAt)
      return (
        Number.isFinite(parsed.getTime()) &&
        toLocalDateKey(parsed) === targetDate
      )
    })
  }

  const startOfWindow = new Date(referenceDate)
  startOfWindow.setHours(0, 0, 0, 0)
  startOfWindow.setDate(startOfWindow.getDate() - 6)

  return transactions.filter((tx) => {
    const txTime = new Date(tx.createdAt).getTime()
    return Number.isFinite(txTime) && txTime >= startOfWindow.getTime()
  })
}

export function getTransactionMetrics(tx) {
  const items = Array.isArray(tx.items) ? tx.items : []
  let unitCount = 0
  let totalGross = 0
  let totalCost = 0

  for (const item of items) {
    const qty = Number(item.quantity) || 0
    const sellPrice = Number(item.price) || 0
    const costPrice = Number(item.costPrice) || 0
    unitCount += qty
    totalGross += sellPrice * qty
    totalCost += costPrice * qty
  }

  if (items.length === 0) {
    totalGross = Number(tx.total) || 0
    totalCost = Number(tx.totalCost) || 0
  }

  return {
    unitCount,
    itemTypes: items.length,
    totalGross,
    totalCost,
    totalNet: totalGross - totalCost,
  }
}

export function buildRevenueReport(
  transactions,
  sortBy = 'gross',
  sortDir = 'desc'
) {
  let totalGross = 0
  let totalCost = 0
  let totalUnits = 0
  const itemMap = new Map()

  for (const tx of transactions) {
    const items = Array.isArray(tx.items) ? tx.items : []
    for (const item of items) {
      const qty = Number(item.quantity) || 0
      const sellPrice = Number(item.price) || 0
      const costPrice = Number(item.costPrice) || 0
      const lineGross = sellPrice * qty
      const lineCost = costPrice * qty
      const lineNet = lineGross - lineCost

      totalGross += lineGross
      totalCost += lineCost
      totalUnits += qty

      const key = item.productId || String(item.name || '').toLowerCase()
      const priceKey = `${costPrice}:${sellPrice}`
      let current = itemMap.get(key)
      if (!current) {
        current = {
          key,
          name: item.name || 'Barang Tanpa Nama',
          unitsSold: 0,
          transactionCount: 0,
          grossRevenue: 0,
          totalCost: 0,
          netRevenue: 0,
          priceMap: new Map(),
        }
        itemMap.set(key, current)
      }

      current.name = item.name || current.name
      current.unitsSold += qty
      current.transactionCount += 1
      current.grossRevenue += lineGross
      current.totalCost += lineCost
      current.netRevenue += lineNet

      const tier = current.priceMap.get(priceKey)
      if (tier) {
        tier.unitsSold += qty
        tier.grossRevenue += lineGross
        tier.totalCost += lineCost
        tier.netRevenue += lineNet
      } else {
        current.priceMap.set(priceKey, {
          key: priceKey,
          costPrice,
          price: sellPrice,
          unitsSold: qty,
          grossRevenue: lineGross,
          totalCost: lineCost,
          netRevenue: lineNet,
        })
      }
    }
  }

  const totalNet = totalGross - totalCost
  const marginPercent =
    totalGross > 0 ? Math.round((totalNet / totalGross) * 1000) / 10 : null

  const direction = sortDir === 'asc' ? 1 : -1
  const itemsArray = [...itemMap.values()].map((entry) => {
    const priceBreakdown = [...entry.priceMap.values()].sort(
      (a, b) => a.price - b.price || a.costPrice - b.costPrice
    )
    return {
      key: entry.key,
      name: entry.name,
      unitsSold: entry.unitsSold,
      transactionCount: entry.transactionCount,
      grossRevenue: entry.grossRevenue,
      totalCost: entry.totalCost,
      netRevenue: entry.netRevenue,
      priceBreakdown,
      hasPriceChange: priceBreakdown.length > 1,
    }
  })

  itemsArray.sort((a, b) => {
    const primaryA = sortBy === 'net' ? a.netRevenue : a.grossRevenue
    const primaryB = sortBy === 'net' ? b.netRevenue : b.grossRevenue
    if (primaryA !== primaryB) return (primaryA - primaryB) * direction

    const secondaryA = sortBy === 'net' ? a.grossRevenue : a.netRevenue
    const secondaryB = sortBy === 'net' ? b.grossRevenue : b.netRevenue
    if (secondaryA !== secondaryB) return (secondaryA - secondaryB) * direction

    if (b.unitsSold !== a.unitsSold) return b.unitsSold - a.unitsSold
    return a.name.localeCompare(b.name, 'id')
  })

  const rankedItems = itemsArray.map((item, index) => ({
    ...item,
    rank: index + 1,
    grossSharePercent:
      totalGross > 0
        ? Math.round((item.grossRevenue / totalGross) * 1000) / 10
        : 0,
  }))

  const maxGrossRevenue = rankedItems.reduce(
    (max, item) => (item.grossRevenue > max ? item.grossRevenue : max),
    0
  )
  const maxNetRevenue = rankedItems.reduce(
    (max, item) =>
      Math.abs(item.netRevenue) > max ? Math.abs(item.netRevenue) : max,
    0
  )

  return {
    transactionCount: transactions.length,
    totalUnits,
    totalGross,
    totalCost,
    totalNet,
    marginPercent,
    maxGrossRevenue,
    maxNetRevenue,
    rankedItems,
  }
}
