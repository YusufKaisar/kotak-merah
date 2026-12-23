const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const timeFormatter = new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit',
  minute: '2-digit',
})

export function formatRupiah(amount) {
  return rupiahFormatter.format(Number(amount) || 0)
}

export function formatDateTime(isoString) {
  return dateTimeFormatter.format(new Date(isoString))
}

export function formatTime(isoString) {
  return timeFormatter.format(new Date(isoString))
}

export function isSameLocalDay(isoString, referenceDate = new Date()) {
  const date = new Date(isoString)
  return (
    date.getFullYear() === referenceDate.getFullYear() &&
    date.getMonth() === referenceDate.getMonth() &&
    date.getDate() === referenceDate.getDate()
  )
}

export function generateReceiptNumber(existingTransactions) {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const prefix = `KM-${y}${m}${d}`
  const todayCount = existingTransactions.filter((tx) =>
    tx.receiptNumber.startsWith(prefix)
  ).length
  return `${prefix}-${String(todayCount + 1).padStart(3, '0')}`
}
