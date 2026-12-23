import {
  AlertCircle,
  Printer,
  Receipt,
  RotateCcw,
  ShoppingCart,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatRupiah, formatTime, isSameLocalDay } from '@/lib/format'

export function DashboardPage({
  transactions,
  isLoading,
  error,
  onOpenKasir,
  onViewReceipt,
  onRetryLoad,
  onResetStorage,
}) {
  const todayTransactions = transactions.filter((tx) =>
    isSameLocalDay(tx.createdAt)
  )
  const todayRevenue = todayTransactions.reduce((sum, tx) => sum + tx.total, 0)
  const todayItemCount = todayTransactions.reduce(
    (sum, tx) => sum + tx.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  )
  const latestTransaction = todayTransactions[0] || null

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Ringkasan penjualan hari ini dihitung langsung dari transaksi yang
            dicatat di halaman Kasir.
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

      {error && (
        <Card role="alert" className="border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              <span>Gagal membaca data penyimpanan lokal</span>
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
        <div
          role="status"
          aria-live="polite"
          className="space-y-6"
        >
          <p className="text-sm text-muted-foreground">
            Memuat data transaksi hari ini...
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-8 w-48" />
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-8 w-32" />
              </CardHeader>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-48" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          <section
            aria-label="Ringkasan penjualan hari ini"
            className="grid gap-4 md:grid-cols-2"
          >
            <Card>
              <CardHeader>
                <CardDescription>Total pendapatan hari ini</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums sm:text-3xl">
                  {formatRupiah(todayRevenue)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  {latestTransaction
                    ? `Transaksi terakhir pukul ${formatTime(latestTransaction.createdAt)}.`
                    : 'Belum ada transaksi masuk hari ini.'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardDescription>Aktivitas kasir hari ini</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums sm:text-3xl">
                  {todayTransactions.length} transaksi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {todayItemCount} unit barang terjual pada sesi hari ini.
                </p>
              </CardContent>
            </Card>
          </section>

          <section aria-labelledby="today-transactions-heading">
            <Card>
              <CardHeader>
                <CardTitle id="today-transactions-heading">
                  Transaksi Hari Ini
                </CardTitle>
                <CardDescription>
                  Daftar struk yang dibuat hari ini. Pilih transaksi untuk
                  melihat rincian atau mencetak ulang struk.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {todayTransactions.length === 0 ? (
                  <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed p-6">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <Receipt
                        className="size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span>Belum ada transaksi tercatat hari ini</span>
                    </div>
                    <p className="max-w-md text-sm text-muted-foreground">
                      Catat pembelian pertama di halaman Kasir. Total pendapatan
                      dan daftar struk di sini akan terisi otomatis.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={onOpenKasir}
                      className="min-h-11 gap-2"
                    >
                      <ShoppingCart className="size-4" aria-hidden="true" />
                      <span>Catat Transaksi di Kasir</span>
                    </Button>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>No. Struk</TableHead>
                        <TableHead>Pembeli</TableHead>
                        <TableHead>Waktu</TableHead>
                        <TableHead className="text-right">Item</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="text-right">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {todayTransactions.map((tx) => {
                        const qty = tx.items.reduce(
                          (sum, item) => sum + item.quantity,
                          0
                        )
                        return (
                          <TableRow key={tx.id}>
                            <TableCell className="font-medium tabular-nums">
                              {tx.receiptNumber}
                            </TableCell>
                            <TableCell
                              title={tx.buyerName || 'Umum'}
                              className="max-w-44 truncate"
                            >
                              {tx.buyerName || 'Umum'}
                            </TableCell>
                            <TableCell className="tabular-nums">
                              {formatTime(tx.createdAt)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {qty}
                            </TableCell>
                            <TableCell className="text-right font-medium tabular-nums">
                              {formatRupiah(tx.total)}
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
                )}
              </CardContent>
            </Card>
          </section>
        </>
      )}

      <footer className="border-t pt-4 text-xs text-muted-foreground">
        Draft awal Dashboard Kotak Merah tanpa DESIGN.md. Data disimpan di
        penyimpanan lokal browser untuk keperluan audit bertahap.
      </footer>
    </div>
  )
}
