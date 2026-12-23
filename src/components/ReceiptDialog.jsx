import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { formatDateTime, formatRupiah } from '@/lib/format'

export function ReceiptDialog({ transaction, open, onOpenChange }) {
  if (!transaction) {
    return null
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Struk Belanja</DialogTitle>
          <DialogDescription>
            Periksa rincian transaksi sebelum mencetak struk.
          </DialogDescription>
        </DialogHeader>

        <div
          id="printable-receipt"
          className="rounded-lg border bg-card p-4 text-sm text-card-foreground"
        >
          <div className="space-y-1 text-center">
            <p className="text-base font-semibold tracking-tight">
              Kotak Merah
            </p>
            <p className="text-xs text-muted-foreground">
              Struk Pembayaran Kasir
            </p>
          </div>

          <Separator className="my-3" />

          <dl className="space-y-1 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">No. Struk</dt>
              <dd className="font-medium tabular-nums">
                {transaction.receiptNumber}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Waktu</dt>
              <dd className="tabular-nums">
                {formatDateTime(transaction.createdAt)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="shrink-0 text-muted-foreground">Pembeli</dt>
              <dd className="min-w-0 max-w-[65%] break-words text-right font-medium">
                {transaction.buyerName || 'Umum'}
              </dd>
            </div>
          </dl>

          <Separator className="my-3" />

          <ul className="space-y-2">
            {transaction.items.map((item) => (
              <li
                key={item.productId}
                className="flex items-start justify-between gap-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="break-words font-medium text-card-foreground">
                    {item.name}
                  </p>
                  <p className="text-muted-foreground tabular-nums">
                    {item.quantity} x {formatRupiah(item.price)}
                  </p>
                </div>
                <span className="shrink-0 font-medium tabular-nums">
                  {formatRupiah(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <Separator className="my-3" />

          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between gap-2 font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatRupiah(transaction.total)}</dd>
            </div>
            <div className="flex justify-between gap-2 text-xs">
              <dt className="text-muted-foreground">Tunai</dt>
              <dd className="tabular-nums">
                {formatRupiah(transaction.cashReceived)}
              </dd>
            </div>
            <div className="flex justify-between gap-2 text-xs">
              <dt className="text-muted-foreground">Kembalian</dt>
              <dd className="tabular-nums">
                {formatRupiah(transaction.change)}
              </dd>
            </div>
          </dl>

          <Separator className="my-3" />
          <p className="text-center text-xs text-muted-foreground">
            Terima kasih atas kunjungan Anda.
          </p>
        </div>

        <DialogFooter className="gap-2 bg-card sm:justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="min-h-11"
          >
            Tutup
          </Button>
          <Button
            type="button"
            onClick={handlePrint}
            className="min-h-11 gap-2"
          >
            <Printer className="size-4" aria-hidden="true" />
            <span>Cetak Struk</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
