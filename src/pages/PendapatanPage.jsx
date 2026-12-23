import { Fragment, useMemo, useState } from 'react'
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Printer,
  RotateCcw,
  Search,
  ShoppingCart,
  Wallet,
  X,
} from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PaginationControls } from '@/components/PaginationControls'
import { formatDateTime, formatRupiah } from '@/lib/format'
import { INPUT_LIMITS } from '@/lib/storage'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import {
  PERIOD_OPTIONS,
  buildRevenueReport,
  filterTransactionsByPeriod,
  formatDateKeyLabel,
  formatMonthKeyLabel,
  getAvailableMonths,
  getTransactionMetrics,
  toLocalDateKey,
  toLocalMonthKey,
} from '@/lib/revenue'

const HISTORY_PAGE_SIZE_OPTIONS = [10, 25, 50]

function RankBadge({ rank }) {
  if (rank === 1) {
    return (
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground tabular-nums">
        {rank}
      </span>
    )
  }
  if (rank === 2) {
    return (
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-foreground/30 bg-secondary text-xs font-semibold text-secondary-foreground tabular-nums">
        {rank}
      </span>
    )
  }
  if (rank === 3) {
    return (
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-card text-xs font-semibold text-card-foreground tabular-nums">
        {rank}
      </span>
    )
  }
  return (
    <span className="inline-flex size-7 shrink-0 items-center justify-center text-xs font-medium text-muted-foreground tabular-nums">
      {rank}
    </span>
  )
}

export function PendapatanPage({
  transactions,
  isLoading,
  error,
  onOpenKasir,
  onViewReceipt,
  onRetryLoad,
  onResetStorage,
}) {
  const [period, setPeriod] = useState('all')
  const [selectedMonth, setSelectedMonth] = useState(() => toLocalMonthKey())
  const [selectedDate, setSelectedDate] = useState(() => toLocalDateKey())
  const [sortBy, setSortBy] = useState('gross')
  const [sortDir, setSortDir] = useState('desc')
  const [searchQuery, setSearchQuery] = useState('')
  const [historySearch, setHistorySearch] = useState('')
  const [historyPage, setHistoryPage] = useState(1)
  const [historyPageSize, setHistoryPageSize] = useState(10)
  const [selectedChartKey, setSelectedChartKey] = useState(null)
  const [expandedKeys, setExpandedKeys] = useState({})

  const debouncedPeriod = useDebouncedValue(period, 150)
  const debouncedMonth = useDebouncedValue(selectedMonth, 150)
  const debouncedDate = useDebouncedValue(selectedDate, 150)
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 250)
  const debouncedHistorySearch = useDebouncedValue(historySearch, 250)

  const isPeriodFiltering =
    period !== debouncedPeriod ||
    selectedMonth !== debouncedMonth ||
    selectedDate !== debouncedDate
  const isItemSearching = searchQuery !== debouncedSearchQuery
  const isHistorySearching = historySearch !== debouncedHistorySearch

  const availableMonths = useMemo(
    () => getAvailableMonths(transactions),
    [transactions]
  )

  const periodTransactions = useMemo(
    () =>
      filterTransactionsByPeriod(transactions, {
        period: debouncedPeriod,
        selectedMonth: debouncedMonth,
        selectedDate: debouncedDate,
      }),
    [transactions, debouncedPeriod, debouncedMonth, debouncedDate]
  )

  const report = useMemo(
    () => buildRevenueReport(periodTransactions, sortBy, sortDir),
    [periodTransactions, sortBy, sortDir]
  )

  const visibleItems = useMemo(() => {
    const normalizedQuery = debouncedSearchQuery.trim().toLowerCase()
    if (!normalizedQuery) return report.rankedItems
    return report.rankedItems.filter((item) =>
      item.name.toLowerCase().includes(normalizedQuery)
    )
  }, [report.rankedItems, debouncedSearchQuery])

  const filteredHistory = useMemo(() => {
    const normalizedHistoryQuery = debouncedHistorySearch.trim().toLowerCase()
    if (!normalizedHistoryQuery) return periodTransactions
    return periodTransactions.filter((tx) => {
      const buyer = (tx.buyerName || 'Umum').toLowerCase()
      const receipt = String(tx.receiptNumber || '').toLowerCase()
      const itemsText = (Array.isArray(tx.items) ? tx.items : [])
        .map((item) => String(item.name || '').toLowerCase())
        .join(' ')
      return (
        receipt.includes(normalizedHistoryQuery) ||
        buyer.includes(normalizedHistoryQuery) ||
        itemsText.includes(normalizedHistoryQuery)
      )
    })
  }, [periodTransactions, debouncedHistorySearch])

  const totalHistoryPages = Math.max(
    1,
    Math.ceil(filteredHistory.length / historyPageSize)
  )
  const safeHistoryPage = Math.min(historyPage, totalHistoryPages)
  const paginatedHistory = useMemo(
    () =>
      filteredHistory.slice(
        (safeHistoryPage - 1) * historyPageSize,
        safeHistoryPage * historyPageSize
      ),
    [filteredHistory, safeHistoryPage, historyPageSize]
  )

  const activePeriodLabel =
    debouncedPeriod === 'month'
      ? `bulan ${formatMonthKeyLabel(debouncedMonth)}`
      : debouncedPeriod === 'daily'
        ? `tanggal ${formatDateKeyLabel(debouncedDate)}`
        : debouncedPeriod === '7d'
          ? '7 hari terakhir'
          : 'keseluruhan'

  const chartMaxValue = Math.max(report.maxGrossRevenue, report.maxNetRevenue, 1)
  const selectedChartItem =
    report.rankedItems.find((item) => item.key === selectedChartKey) ||
    report.rankedItems[0] ||
    null

  const handleChangePeriod = (nextPeriod) => {
    setPeriod(nextPeriod)
    setHistoryPage(1)
  }

  const handleSortColumn = (column) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'))
    } else {
      setSortBy(column)
      setSortDir('desc')
    }
  }

  const toggleExpanded = (key) => {
    setExpandedKeys((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const hasAnyPriceChange = report.rankedItems.some(
    (item) => item.hasPriceChange
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Pendapatan
          </h1>
          <p className="text-sm text-muted-foreground">
            Ringkasan pendapatan kotor, modal barang, pendapatan bersih,
            peringkat per item, dan history transaksi.
          </p>
        </div>

        <Button
          type="button"
          onClick={onOpenKasir}
          className="min-h-11 w-full gap-2 sm:w-auto"
        >
          <ShoppingCart className="size-4" aria-hidden="true" />
          <span>Buka Kasir</span>
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div
          role="group"
          aria-label="Filter periode pendapatan"
          className="flex flex-wrap items-center gap-2"
        >
          {PERIOD_OPTIONS.map((opt) => (
            <Button
              key={opt.id}
              type="button"
              variant={period === opt.id ? 'default' : 'outline'}
              aria-pressed={period === opt.id}
              onClick={() => handleChangePeriod(opt.id)}
              className="min-h-11 px-3.5"
            >
              {opt.label}
            </Button>
          ))}
        </div>

        {period === 'month' && (
          <div className="flex flex-col gap-1 sm:w-52">
            <Label htmlFor="revenue-month-select" className="text-xs">
              Pilih bulan
            </Label>
            <select
              id="revenue-month-select"
              value={selectedMonth}
              onChange={(event) => {
                setSelectedMonth(event.target.value)
                setHistoryPage(1)
              }}
              className="min-h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {availableMonths.map((month) => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {period === 'daily' && (
          <div className="flex flex-col gap-1 sm:w-48">
            <Label htmlFor="revenue-date-input" className="text-xs">
              Pilih tanggal
            </Label>
            <Input
              id="revenue-date-input"
              type="date"
              value={selectedDate}
              onChange={(event) => {
                setSelectedDate(event.target.value || toLocalDateKey())
                setHistoryPage(1)
              }}
              className="min-h-11 tabular-nums"
            />
          </div>
        )}

        {isPeriodFiltering && (
          <span
            role="status"
            aria-live="polite"
            className="text-xs text-muted-foreground sm:pb-3"
          >
            Memproses filter...
          </span>
        )}
      </div>

      {error && (
        <Card role="alert" className="border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              <span>Gagal membaca data pendapatan</span>
            </CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onRetryLoad}
              className="min-h-11 gap-2"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>Coba Muat Ulang</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onResetStorage}
              className="min-h-11 text-destructive hover:text-destructive"
            >
              Reset Penyimpanan Lokal
            </Button>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div role="status" aria-live="polite" className="space-y-6">
          <p className="text-sm text-muted-foreground">
            Memuat laporan pendapatan dan history transaksi...
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-8 w-44" />
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-8 w-44" />
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-8 w-44" />
              </CardHeader>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-52" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-44 w-full" />
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          <section
            aria-label="Ringkasan pendapatan"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <Card>
              <CardHeader>
                <CardDescription>Total pendapatan (kotor)</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums sm:text-3xl">
                  {formatRupiah(report.totalGross)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {report.transactionCount} transaksi ({report.totalUnits} unit
                  terjual) pada periode {activePeriodLabel}.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardDescription>Total modal barang (HPP)</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums sm:text-3xl">
                  {formatRupiah(report.totalCost)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  Dihitung dari harga modal yang tercatat pada saat tiap
                  transaksi terjadi.
                </p>
              </CardContent>
            </Card>

            <Card className="sm:col-span-2 lg:col-span-1">
              <CardHeader>
                <CardDescription>Pendapatan bersih</CardDescription>
                <CardTitle
                  className={
                    report.totalNet < 0
                      ? 'text-2xl font-semibold text-destructive tabular-nums sm:text-3xl'
                      : 'text-2xl font-semibold tabular-nums sm:text-3xl'
                  }
                >
                  {formatRupiah(report.totalNet)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {report.marginPercent !== null
                    ? `Pendapatan kotor dikurangi modal (margin ${report.marginPercent}%).`
                    : 'Pendapatan kotor dikurangi total harga modal.'}
                </p>
              </CardContent>
            </Card>
          </section>

          {report.rankedItems.length === 0 ? (
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed p-6">
                  <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Wallet
                      className="size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span>
                      {transactions.length === 0
                        ? 'Belum ada data pendapatan tercatat'
                        : `Belum ada transaksi pada periode ${activePeriodLabel}`}
                    </span>
                  </div>
                  <p className="max-w-lg text-sm text-muted-foreground">
                    {transactions.length === 0
                      ? 'Catat penjualan pertama di halaman Kasir supaya bar chart, pendapatan kotor, modal, bersih, daftar ranking, dan history transaksi tampil di sini.'
                      : 'Pilih periode Keseluruhan untuk melihat transaksi lama, atau catat transaksi baru di halaman Kasir.'}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {transactions.length > 0 && period !== 'all' && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleChangePeriod('all')}
                        className="min-h-11"
                      >
                        Tampilkan Keseluruhan
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant={transactions.length === 0 ? 'default' : 'outline'}
                      onClick={onOpenKasir}
                      className="min-h-11 gap-2"
                    >
                      <ShoppingCart className="size-4" aria-hidden="true" />
                      <span>Catat Transaksi di Kasir</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <section aria-labelledby="revenue-chart-heading">
                <Card>
                  <CardHeader>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <CardTitle id="revenue-chart-heading">
                          Perbandingan Pendapatan Kotor dan Bersih per Barang
                        </CardTitle>
                        <CardDescription>
                          Geser kanan atau kiri bila barang banyak. Pilih batang
                          barang untuk melihat rincian nominalnya di bawah.
                        </CardDescription>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            aria-hidden="true"
                            className="inline-block size-3 rounded-xs bg-green-700 dark:bg-green-500"
                          />
                          <span>Pendapatan kotor</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            aria-hidden="true"
                            className="inline-block size-3 rounded-xs bg-chart-3 dark:bg-muted-foreground"
                          />
                          <span>Pendapatan bersih</span>
                        </span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div
                      role="region"
                      aria-label="Bar chart pendapatan per barang dapat digeser horizontal"
                      tabIndex={0}
                      className="w-full overflow-x-auto pb-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <div className="flex min-w-max items-end gap-3 border-b px-1 pb-2">
                        {report.rankedItems.map((item) => {
                          const grossHeight = Math.max(
                            6,
                            Math.round((item.grossRevenue / chartMaxValue) * 144)
                          )
                          const netPositive = Math.max(0, item.netRevenue)
                          const netHeight =
                            netPositive > 0
                              ? Math.max(
                                  6,
                                  Math.round((netPositive / chartMaxValue) * 144)
                                )
                              : 4
                          const isSelected = selectedChartItem?.key === item.key

                          return (
                            <button
                              key={item.key}
                              type="button"
                              aria-pressed={isSelected}
                              aria-label={`${item.name}: pendapatan kotor ${formatRupiah(item.grossRevenue)}, pendapatan bersih ${formatRupiah(item.netRevenue)}`}
                              onClick={() => setSelectedChartKey(item.key)}
                              className={cn(
                                'flex w-28 shrink-0 flex-col items-center gap-2 rounded-lg border p-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                                isSelected
                                  ? 'border-foreground bg-card'
                                  : 'border-transparent hover:border-border'
                              )}
                            >
                              <div className="flex h-36 w-full items-end justify-center gap-2 pt-2">
                                <div className="flex h-full w-6 items-end">
                                  <span
                                    aria-hidden="true"
                                    className="w-full rounded-t-sm bg-green-700 dark:bg-green-500"
                                    style={{ height: `${grossHeight}px` }}
                                  />
                                </div>
                                <div className="flex h-full w-6 items-end">
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      'w-full rounded-t-sm',
                                      item.netRevenue < 0
                                        ? 'bg-destructive'
                                        : 'bg-chart-3 dark:bg-muted-foreground'
                                    )}
                                    style={{ height: `${netHeight}px` }}
                                  />
                                </div>
                              </div>

                              <div className="w-full space-y-0.5">
                                <p
                                  title={item.name}
                                  className="truncate text-xs font-medium text-card-foreground"
                                >
                                  #{item.rank} {item.name}
                                </p>
                                <p className="text-[11px] text-muted-foreground tabular-nums">
                                  {item.unitsSold} unit
                                </p>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {selectedChartItem && (
                      <div
                        aria-live="polite"
                        className="flex flex-col gap-2 rounded-lg border bg-card px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            title={selectedChartItem.name}
                            className="truncate font-semibold text-card-foreground"
                          >
                            #{selectedChartItem.rank} {selectedChartItem.name}
                          </p>
                          <p className="text-muted-foreground tabular-nums">
                            {selectedChartItem.unitsSold} unit terjual ·{' '}
                            {selectedChartItem.grossSharePercent}% dari total
                            pendapatan kotor
                          </p>
                        </div>
                        <dl className="flex flex-wrap gap-x-5 gap-y-1 tabular-nums">
                          <div>
                            <dt className="text-muted-foreground">Kotor</dt>
                            <dd className="font-semibold text-card-foreground">
                              {formatRupiah(selectedChartItem.grossRevenue)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-muted-foreground">Modal</dt>
                            <dd className="font-semibold text-card-foreground">
                              {formatRupiah(selectedChartItem.totalCost)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-muted-foreground">Bersih</dt>
                            <dd
                              className={
                                selectedChartItem.netRevenue < 0
                                  ? 'font-semibold text-destructive'
                                  : 'font-semibold text-card-foreground'
                              }
                            >
                              {formatRupiah(selectedChartItem.netRevenue)}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </section>

              <section aria-labelledby="leaderboard-heading">
                <Card>
                  <CardHeader>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <div className="space-y-1">
                        <CardTitle id="leaderboard-heading">
                          Ranking Pendapatan Per Item
                        </CardTitle>
                        <CardDescription>
                          Klik judul kolom pendapatan kotor atau bersih untuk
                          mengubah urutan peringkat.
                          {hasAnyPriceChange
                            ? ' Barang yang mengalami perubahan harga bisa dibuka rincian harganya.'
                            : ''}
                        </CardDescription>
                      </div>

                      <div className="w-full space-y-1.5 sm:w-72">
                        <div className="flex items-center justify-between gap-2">
                          <Label htmlFor="revenue-item-search">
                            Cari nama barang
                          </Label>
                          {isItemSearching && (
                            <span
                              role="status"
                              aria-live="polite"
                              className="text-xs text-muted-foreground"
                            >
                              Menyaring...
                            </span>
                          )}
                        </div>
                        <div className="relative flex items-center">
                          <Search
                            className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
                            aria-hidden="true"
                          />
                          <Input
                            id="revenue-item-search"
                            type="search"
                            maxLength={INPUT_LIMITS.searchQuery}
                            value={searchQuery}
                            onChange={(event) =>
                              setSearchQuery(event.target.value)
                            }
                            placeholder="Ketik nama barang..."
                            className="min-h-11 pr-11 pl-9"
                          />
                          {searchQuery && (
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() => setSearchQuery('')}
                              aria-label="Hapus pencarian barang"
                              className="absolute right-0 size-11"
                            >
                              <X className="size-4" aria-hidden="true" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent>
                    {visibleItems.length === 0 ? (
                      <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed p-6">
                        <p className="max-w-full break-words text-sm font-medium text-card-foreground">
                          Tidak ada barang terjual yang cocok dengan &ldquo;
                          {debouncedSearchQuery}&rdquo;.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setSearchQuery('')}
                          className="min-h-11"
                        >
                          Reset Pencarian
                        </Button>
                      </div>
                    ) : (
                      <div className="w-full overflow-x-auto">
                        <table className="w-full min-w-[680px] border-collapse text-sm">
                          <thead>
                            <tr className="border-b border-border text-left">
                              <th
                                scope="col"
                                className="py-3 pr-4 text-xs font-medium text-muted-foreground"
                              >
                                Item Ranking
                              </th>
                              <th
                                scope="col"
                                aria-sort={
                                  sortBy === 'gross'
                                    ? sortDir === 'desc'
                                      ? 'descending'
                                      : 'ascending'
                                    : 'none'
                                }
                                className="px-4 py-1 text-xs font-medium text-muted-foreground"
                              >
                                <button
                                  type="button"
                                  onClick={() => handleSortColumn('gross')}
                                  className="inline-flex min-h-11 items-center gap-1.5 font-medium text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                >
                                  <span>Total Pendapatan Kotor</span>
                                  <ChevronsUpDown
                                    className="size-3.5 text-muted-foreground"
                                    aria-hidden="true"
                                  />
                                </button>
                              </th>
                              <th
                                scope="col"
                                aria-sort={
                                  sortBy === 'net'
                                    ? sortDir === 'desc'
                                      ? 'descending'
                                      : 'ascending'
                                    : 'none'
                                }
                                className="py-1 pl-4 text-xs font-medium text-muted-foreground"
                              >
                                <button
                                  type="button"
                                  onClick={() => handleSortColumn('net')}
                                  className="inline-flex min-h-11 items-center gap-1.5 font-medium text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                >
                                  <span>Total Pendapatan Bersih</span>
                                  <ChevronsUpDown
                                    className="size-3.5 text-muted-foreground"
                                    aria-hidden="true"
                                  />
                                </button>
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-border">
                            {visibleItems.map((item) => {
                              const grossWidth =
                                report.maxGrossRevenue > 0
                                  ? Math.max(
                                      4,
                                      Math.round(
                                        (item.grossRevenue /
                                          report.maxGrossRevenue) *
                                          100
                                      )
                                    )
                                  : 0
                              const netWidth =
                                report.maxNetRevenue > 0
                                  ? Math.max(
                                      4,
                                      Math.round(
                                        (Math.abs(item.netRevenue) /
                                          report.maxNetRevenue) *
                                          100
                                      )
                                    )
                                  : 0
                              const isExpanded = Boolean(expandedKeys[item.key])

                              return (
                                <Fragment key={item.key}>
                                  <tr>
                                    <td className="py-3.5 pr-4 align-middle">
                                      <div className="flex min-w-0 max-w-64 items-center gap-3 sm:max-w-xs">
                                        <RankBadge rank={item.rank} />
                                        <div className="min-w-0 flex-1">
                                          <p
                                            title={item.name}
                                            className="truncate font-medium text-card-foreground"
                                          >
                                            {item.name}
                                          </p>
                                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
                                            <span>
                                              {item.unitsSold} unit terjual
                                            </span>
                                            {item.hasPriceChange && (
                                              <button
                                                type="button"
                                                aria-expanded={isExpanded}
                                                onClick={() =>
                                                  toggleExpanded(item.key)
                                                }
                                                className="inline-flex min-h-11 items-center gap-1 font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                              >
                                                <span>
                                                  {item.priceBreakdown.length}{' '}
                                                  variasi harga
                                                </span>
                                                {isExpanded ? (
                                                  <ChevronUp
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                  />
                                                ) : (
                                                  <ChevronDown
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                  />
                                                )}
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </td>

                                    <td className="px-4 py-3.5 align-middle">
                                      <div className="flex items-center gap-3">
                                        <span className="min-w-24 font-semibold text-card-foreground tabular-nums">
                                          {formatRupiah(item.grossRevenue)}
                                        </span>
                                        <div
                                          aria-hidden="true"
                                          className="h-2.5 w-32 shrink-0 overflow-hidden rounded-sm bg-muted"
                                        >
                                          <div
                                            className="h-full rounded-sm bg-green-700 dark:bg-green-500"
                                            style={{ width: `${grossWidth}%` }}
                                          />
                                        </div>
                                      </div>
                                    </td>

                                    <td className="py-3.5 pl-4 align-middle">
                                      <div className="flex items-center gap-3">
                                        <span
                                          className={cn(
                                            'min-w-24 font-semibold tabular-nums',
                                            item.netRevenue < 0
                                              ? 'text-destructive'
                                              : 'text-card-foreground'
                                          )}
                                        >
                                          {formatRupiah(item.netRevenue)}
                                        </span>
                                        <div
                                          aria-hidden="true"
                                          className="h-2.5 w-32 shrink-0 overflow-hidden rounded-sm bg-muted"
                                        >
                                          <div
                                            className={cn(
                                              'h-full rounded-sm',
                                              item.netRevenue < 0
                                                ? 'bg-destructive'
                                                : 'bg-chart-3 dark:bg-muted-foreground'
                                            )}
                                            style={{ width: `${netWidth}%` }}
                                          />
                                        </div>
                                      </div>
                                    </td>
                                  </tr>

                                  {item.hasPriceChange && isExpanded && (
                                    <tr className="bg-card">
                                      <td
                                        colSpan={3}
                                        className="pt-0 pb-4 pl-10"
                                      >
                                        <div className="rounded-lg border p-3 text-xs">
                                          <p className="mb-2 break-words font-medium text-card-foreground">
                                            Rincian penjualan per perubahan
                                            harga ({item.name})
                                          </p>
                                          <ul className="space-y-1.5 tabular-nums">
                                            {item.priceBreakdown.map((tier) => (
                                              <li
                                                key={tier.key}
                                                className="flex flex-wrap items-center justify-between gap-2 border-t pt-1.5 first:border-t-0 first:pt-0"
                                              >
                                                <span className="text-muted-foreground">
                                                  {tier.unitsSold} unit @ jual{' '}
                                                  {formatRupiah(tier.price)} /
                                                  modal{' '}
                                                  {formatRupiah(tier.costPrice)}
                                                </span>
                                                <span className="font-medium text-card-foreground">
                                                  Kotor{' '}
                                                  {formatRupiah(
                                                    tier.grossRevenue
                                                  )}{' '}
                                                  · Bersih{' '}
                                                  {formatRupiah(tier.netRevenue)}
                                                </span>
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      </td>
                                    </tr>
                                  )}
                                </Fragment>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </section>

              <section aria-labelledby="transaction-history-heading">
                <Card>
                  <CardHeader>
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                      <div className="space-y-1">
                        <CardTitle id="transaction-history-heading">
                          History Transaksi
                        </CardTitle>
                        <CardDescription>
                          Daftar seluruh transaksi pada periode{' '}
                          {activePeriodLabel}. Pilih Lihat Struk untuk memeriksa
                          rincian atau mencetak ulang.
                        </CardDescription>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                        <div className="w-full space-y-1.5 sm:w-64">
                          <div className="flex items-center justify-between gap-2">
                            <Label htmlFor="history-search">
                              Cari no. struk, pembeli, atau barang
                            </Label>
                            {isHistorySearching && (
                              <span
                                role="status"
                                aria-live="polite"
                                className="text-xs text-muted-foreground"
                              >
                                Menyaring...
                              </span>
                            )}
                          </div>
                          <div className="relative flex items-center">
                            <Search
                              className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
                              aria-hidden="true"
                            />
                            <Input
                              id="history-search"
                              type="search"
                              maxLength={INPUT_LIMITS.searchQuery}
                              value={historySearch}
                              onChange={(event) => {
                                setHistorySearch(event.target.value)
                                setHistoryPage(1)
                              }}
                              placeholder="Cari transaksi..."
                              className="min-h-11 pr-11 pl-9"
                            />
                            {historySearch && (
                              <Button
                                type="button"
                                variant="ghost"
                                onClick={() => {
                                  setHistorySearch('')
                                  setHistoryPage(1)
                                }}
                                aria-label="Hapus pencarian history transaksi"
                                className="absolute right-0 size-11"
                              >
                                <X className="size-4" aria-hidden="true" />
                              </Button>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5 sm:w-36">
                          <Label htmlFor="history-page-size">
                            Per halaman
                          </Label>
                          <select
                            id="history-page-size"
                            value={historyPageSize}
                            onChange={(event) => {
                              setHistoryPageSize(Number(event.target.value))
                              setHistoryPage(1)
                            }}
                            className="min-h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                          >
                            {HISTORY_PAGE_SIZE_OPTIONS.map((size) => (
                              <option key={size} value={size}>
                                {size} baris
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {filteredHistory.length === 0 ? (
                      <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed p-6">
                        <p className="max-w-full break-words text-sm font-medium text-card-foreground">
                          Tidak ada transaksi yang cocok dengan &ldquo;
                          {debouncedHistorySearch}&rdquo;.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setHistorySearch('')
                            setHistoryPage(1)
                          }}
                          className="min-h-11"
                        >
                          Reset Pencarian
                        </Button>
                      </div>
                    ) : (
                      <>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>No. Struk</TableHead>
                              <TableHead>Waktu</TableHead>
                              <TableHead>Pembeli</TableHead>
                              <TableHead className="text-right">Item</TableHead>
                              <TableHead className="text-right">
                                Kotor
                              </TableHead>
                              <TableHead className="text-right">
                                Bersih
                              </TableHead>
                              <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {paginatedHistory.map((tx) => {
                              const metrics = getTransactionMetrics(tx)
                              return (
                                <TableRow key={tx.id}>
                                  <TableCell className="font-medium tabular-nums">
                                    {tx.receiptNumber}
                                  </TableCell>
                                  <TableCell className="tabular-nums">
                                    {formatDateTime(tx.createdAt)}
                                  </TableCell>
                                  <TableCell
                                    title={tx.buyerName || 'Umum'}
                                    className="max-w-44 truncate"
                                  >
                                    {tx.buyerName || 'Umum'}
                                  </TableCell>
                                  <TableCell className="text-right tabular-nums">
                                    {metrics.unitCount} unit
                                  </TableCell>
                                  <TableCell className="text-right tabular-nums">
                                    {formatRupiah(metrics.totalGross)}
                                  </TableCell>
                                  <TableCell
                                    className={cn(
                                      'text-right font-semibold tabular-nums',
                                      metrics.totalNet < 0 && 'text-destructive'
                                    )}
                                  >
                                    {formatRupiah(metrics.totalNet)}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <Button
                                      type="button"
                                      variant="outline"
                                      onClick={() => onViewReceipt(tx)}
                                      className="min-h-11 gap-2"
                                    >
                                      <Printer
                                        className="size-4"
                                        aria-hidden="true"
                                      />
                                      <span>Lihat Struk</span>
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              )
                            })}
                          </TableBody>
                        </Table>

                        <PaginationControls
                          page={safeHistoryPage}
                          totalPages={totalHistoryPages}
                          totalItems={filteredHistory.length}
                          pageSize={historyPageSize}
                          itemLabel="transaksi"
                          navLabel="Navigasi halaman history transaksi"
                          onPageChange={setHistoryPage}
                        />
                      </>
                    )}
                  </CardContent>
                </Card>
              </section>
            </>
          )}
        </>
      )}

      <footer className="border-t pt-4 text-xs text-muted-foreground">
        Setiap transaksi menyimpan snapshot harga modal dan harga jual saat
        checkout, sehingga kenaikan harga barang di kemudian hari tidak mengubah
        laporan transaksi lama.
      </footer>
    </div>
  )
}
