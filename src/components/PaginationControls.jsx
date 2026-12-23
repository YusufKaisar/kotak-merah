import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function PaginationControls({
  page,
  totalPages,
  totalItems,
  pageSize,
  itemLabel,
  navLabel,
  onPageChange,
  compact = false,
}) {
  if (totalItems === 0 || totalPages <= 1) {
    return null
  }

  const startIndex = (page - 1) * pageSize + 1
  const endIndex = Math.min(page * pageSize, totalItems)

  return (
    <nav
      aria-label={navLabel}
      className="flex flex-wrap items-center justify-between gap-2 pt-2"
    >
      <p className="text-xs text-muted-foreground tabular-nums">
        Menampilkan {startIndex}-{endIndex} dari {totalItems} {itemLabel}
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label={`Halaman sebelumnya untuk ${itemLabel}`}
          className={compact ? 'size-11 shrink-0' : 'min-h-11 gap-1 px-3'}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          {!compact && <span>Sebelumnya</span>}
        </Button>

        <span
          aria-live="polite"
          className="min-w-18 text-center text-xs font-medium text-foreground tabular-nums"
        >
          Hal. {page} / {totalPages}
        </span>

        <Button
          type="button"
          variant="outline"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label={`Halaman berikutnya untuk ${itemLabel}`}
          className={compact ? 'size-11 shrink-0' : 'min-h-11 gap-1 px-3'}
        >
          {!compact && <span>Berikutnya</span>}
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  )
}
