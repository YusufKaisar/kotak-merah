import { useEffect, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatRupiah } from '@/lib/format'
import { INPUT_LIMITS, normalizeProductName } from '@/lib/storage'

export function ProductDialog({
  open,
  onOpenChange,
  onSaveProduct,
  initialProduct = null,
  existingProducts = [],
}) {
  const isEditing = Boolean(initialProduct)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [costPrice, setCostPrice] = useState('')
  const [sellPrice, setSellPrice] = useState('')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!open) return
    if (initialProduct) {
      setName(initialProduct.name)
      setCategory(initialProduct.category || '')
      setCostPrice(String(initialProduct.costPrice ?? 0))
      setSellPrice(String(initialProduct.price ?? ''))
    } else {
      setName('')
      setCategory('')
      setCostPrice('')
      setSellPrice('')
    }
    setErrors({})
  }, [open, initialProduct])

  const parsedCost = Number(costPrice)
  const parsedSell = Number(sellPrice)
  const hasBothValidPrices =
    costPrice.trim() !== '' &&
    sellPrice.trim() !== '' &&
    Number.isFinite(parsedCost) &&
    Number.isFinite(parsedSell) &&
    parsedCost >= 0 &&
    parsedSell > 0
  const estimatedMargin = hasBothValidPrices
    ? Math.round(parsedSell) - Math.round(parsedCost)
    : null

  const handleSubmit = (event) => {
    event.preventDefault()

    const nextErrors = {}
    const trimmedName = name.trim().replace(/\s+/g, ' ')
    const normalizedInputName = normalizeProductName(trimmedName)
    const trimmedCategory = category.trim()

    if (!trimmedName) {
      nextErrors.name = 'Nama barang wajib diisi.'
    } else if (trimmedName.length > INPUT_LIMITS.productName) {
      nextErrors.name = `Nama barang maksimal ${INPUT_LIMITS.productName} karakter.`
    } else {
      const duplicate = existingProducts.find(
        (item) =>
          item.id !== initialProduct?.id &&
          normalizeProductName(item.name) === normalizedInputName
      )
      if (duplicate) {
        nextErrors.name = `Barang "${duplicate.name}" sudah ada di katalog.`
      }
    }
    if (trimmedCategory.length > INPUT_LIMITS.productCategory) {
      nextErrors.category = `Kategori maksimal ${INPUT_LIMITS.productCategory} karakter.`
    }
    if (
      costPrice.trim() === '' ||
      !Number.isFinite(parsedCost) ||
      parsedCost < 0 ||
      parsedCost > INPUT_LIMITS.maxPrice
    ) {
      nextErrors.costPrice = `Harga modal harus antara 0 sampai ${formatRupiah(INPUT_LIMITS.maxPrice)}.`
    }
    if (
      sellPrice.trim() === '' ||
      !Number.isFinite(parsedSell) ||
      parsedSell <= 0 ||
      parsedSell > INPUT_LIMITS.maxPrice
    ) {
      nextErrors.sellPrice = `Harga jual harus lebih dari 0 sampai ${formatRupiah(INPUT_LIMITS.maxPrice)}.`
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSaveProduct({
      id: initialProduct?.id,
      name: trimmedName,
      category: trimmedCategory || 'Umum',
      costPrice: Math.round(parsedCost),
      price: Math.round(parsedSell),
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Ubah Data Barang' : 'Tambah Barang Baru'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Perbarui nama, kategori, harga modal, dan harga jual barang.'
              : 'Barang tersimpan di penyimpanan lokal browser dan langsung bisa dipilih di Kasir.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="product-name">Nama barang</Label>
              <span className="text-xs text-muted-foreground tabular-nums">
                {name.length}/{INPUT_LIMITS.productName}
              </span>
            </div>
            <Input
              id="product-name"
              type="text"
              maxLength={INPUT_LIMITS.productName}
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }))
                }
              }}
              placeholder="Contoh: Buku Tulis 38 Lembar"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'product-name-error' : undefined}
              className="min-h-11"
            />
            {errors.name && (
              <p
                id="product-name-error"
                role="alert"
                className="flex items-center gap-1.5 text-xs text-destructive"
              >
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="break-words">{errors.name}</span>
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="product-category">Kategori (opsional)</Label>
              <span className="text-xs text-muted-foreground tabular-nums">
                {category.length}/{INPUT_LIMITS.productCategory}
              </span>
            </div>
            <Input
              id="product-category"
              type="text"
              maxLength={INPUT_LIMITS.productCategory}
              value={category}
              onChange={(event) => {
                setCategory(event.target.value)
                if (errors.category) {
                  setErrors((prev) => ({ ...prev, category: undefined }))
                }
              }}
              placeholder="Contoh: Alat Tulis"
              aria-invalid={Boolean(errors.category)}
              aria-describedby={
                errors.category ? 'product-category-error' : undefined
              }
              className="min-h-11"
            />
            {errors.category && (
              <p
                id="product-category-error"
                role="alert"
                className="flex items-center gap-1.5 text-xs text-destructive"
              >
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.category}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="product-cost-price">Harga modal (Rp)</Label>
              <Input
                id="product-cost-price"
                type="number"
                inputMode="numeric"
                min="0"
                max={INPUT_LIMITS.maxPrice}
                step="500"
                value={costPrice}
                onChange={(event) => {
                  setCostPrice(event.target.value)
                  if (errors.costPrice) {
                    setErrors((prev) => ({ ...prev, costPrice: undefined }))
                  }
                }}
                placeholder="Contoh: 8000"
                aria-invalid={Boolean(errors.costPrice)}
                aria-describedby={
                  errors.costPrice ? 'product-cost-price-error' : undefined
                }
                className="min-h-11 tabular-nums"
              />
              {errors.costPrice && (
                <p
                  id="product-cost-price-error"
                  role="alert"
                  className="flex items-center gap-1.5 text-xs text-destructive"
                >
                  <AlertCircle
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{errors.costPrice}</span>
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-sell-price">Harga jual (Rp)</Label>
              <Input
                id="product-sell-price"
                type="number"
                inputMode="numeric"
                min="1"
                max={INPUT_LIMITS.maxPrice}
                step="500"
                value={sellPrice}
                onChange={(event) => {
                  setSellPrice(event.target.value)
                  if (errors.sellPrice) {
                    setErrors((prev) => ({ ...prev, sellPrice: undefined }))
                  }
                }}
                placeholder="Contoh: 12000"
                aria-invalid={Boolean(errors.sellPrice)}
                aria-describedby={
                  errors.sellPrice ? 'product-sell-price-error' : undefined
                }
                className="min-h-11 tabular-nums"
              />
              {errors.sellPrice && (
                <p
                  id="product-sell-price-error"
                  role="alert"
                  className="flex items-center gap-1.5 text-xs text-destructive"
                >
                  <AlertCircle
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{errors.sellPrice}</span>
                </p>
              )}
            </div>
          </div>

          {estimatedMargin !== null && (
            <div className="rounded-lg border bg-card px-3 py-2 text-xs">
              {estimatedMargin < 0 ? (
                <p className="flex items-center gap-1.5 text-destructive">
                  <AlertCircle
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Harga jual lebih rendah dari harga modal (selisih{' '}
                    {formatRupiah(estimatedMargin)} per unit).
                  </span>
                </p>
              ) : (
                <p className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">
                    Selisih margin per unit
                  </span>
                  <span className="font-semibold text-card-foreground tabular-nums">
                    {formatRupiah(estimatedMargin)}
                  </span>
                </p>
              )}
            </div>
          )}

          <DialogFooter className="gap-2 bg-card">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="min-h-11"
            >
              Batal
            </Button>
            <Button type="submit" className="min-h-11">
              {isEditing ? 'Simpan Perubahan' : 'Simpan Barang'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
