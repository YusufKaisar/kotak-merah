import { useMemo, useState } from 'react'
import {
  AlertCircle,
  Minus,
  PackagePlus,
  Pencil,
  Plus,
  Printer,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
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
import { Separator } from '@/components/ui/separator'
import { PaginationControls } from '@/components/PaginationControls'
import { ProductDialog } from '@/components/ProductDialog'
import { formatRupiah } from '@/lib/format'
import { INPUT_LIMITS } from '@/lib/storage'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'

const CATALOG_PAGE_SIZE = 6
const CART_PAGE_SIZE = 4

export function KasirPage({
  products,
  cart,
  onAddToCart,
  onUpdateQuantity,
  onRemoveFromCart,
  onClearCart,
  onCheckout,
  onSaveProduct,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [catalogPage, setCatalogPage] = useState(1)
  const [cartPage, setCartPage] = useState(1)
  const [buyerName, setBuyerName] = useState('')
  const [cashInput, setCashInput] = useState('')
  const [checkoutError, setCheckoutError] = useState('')
  const [productDialogOpen, setProductDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  const debouncedSearchQuery = useDebouncedValue(searchQuery, 250)
  const isSearching = searchQuery !== debouncedSearchQuery

  const filteredProducts = useMemo(() => {
    const normalizedQuery = debouncedSearchQuery.trim().toLowerCase()
    if (!normalizedQuery) return products
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.sku.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery)
    )
  }, [products, debouncedSearchQuery])

  const totalCatalogPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / CATALOG_PAGE_SIZE)
  )
  const safeCatalogPage = Math.min(catalogPage, totalCatalogPages)
  const paginatedProducts = useMemo(
    () =>
      filteredProducts.slice(
        (safeCatalogPage - 1) * CATALOG_PAGE_SIZE,
        safeCatalogPage * CATALOG_PAGE_SIZE
      ),
    [filteredProducts, safeCatalogPage]
  )

  const totalCartPages = Math.max(1, Math.ceil(cart.length / CART_PAGE_SIZE))
  const safeCartPage = Math.min(cartPage, totalCartPages)
  const paginatedCart = useMemo(
    () =>
      cart.slice(
        (safeCartPage - 1) * CART_PAGE_SIZE,
        safeCartPage * CART_PAGE_SIZE
      ),
    [cart, safeCartPage]
  )

  const hasOnlyPlaceholderProducts =
    products.length > 0 && products.every((item) => item.isPlaceholder)

  const { totalAmount, totalUnits, cartQtyById } = useMemo(() => {
    let amount = 0
    let units = 0
    const qtyMap = new Map()
    for (const item of cart) {
      amount += item.price * item.quantity
      units += item.quantity
      qtyMap.set(item.productId, item.quantity)
    }
    return { totalAmount: amount, totalUnits: units, cartQtyById: qtyMap }
  }, [cart])

  const parsedCash = Number(cashInput)
  const hasCashInput = cashInput.trim() !== ''
  const cashShortfall =
    hasCashInput && Number.isFinite(parsedCash) ? totalAmount - parsedCash : 0
  const changeAmount =
    hasCashInput && Number.isFinite(parsedCash) && parsedCash >= totalAmount
      ? parsedCash - totalAmount
      : 0

  const handleOpenAddDialog = () => {
    setEditingProduct(null)
    setProductDialogOpen(true)
  }

  const handleOpenEditDialog = (product) => {
    setEditingProduct(product)
    setProductDialogOpen(true)
  }

  const handleSaveProduct = (productData) => {
    onSaveProduct(productData)
    if (!productData.id) {
      setCatalogPage(1)
    }
  }

  const handleCheckoutSubmit = (event) => {
    event.preventDefault()

    if (cart.length === 0) {
      setCheckoutError(
        'Pilih minimal satu barang sebelum menyelesaikan pembayaran.'
      )
      return
    }

    const cashValue = hasCashInput ? Math.round(parsedCash) : totalAmount
    if (!Number.isFinite(cashValue) || cashValue < totalAmount) {
      setCheckoutError(
        `Nominal tunai kurang ${formatRupiah(totalAmount - (Number.isFinite(cashValue) ? cashValue : 0))} dari total belanja.`
      )
      return
    }

    setCheckoutError('')
    onCheckout({
      buyerName: buyerName.trim(),
      cashReceived: cashValue,
      change: cashValue - totalAmount,
    })
    setBuyerName('')
    setCashInput('')
    setCartPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Kasir
          </h1>
          <p className="text-sm text-muted-foreground">
            Pilih barang belanjaan, hitung total pembayaran, lalu cetak struk.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleOpenAddDialog}
          className="min-h-11 w-full gap-2 sm:w-auto"
        >
          <PackagePlus className="size-4" aria-hidden="true" />
          <span>Tambah Barang</span>
        </Button>
      </div>

      {hasOnlyPlaceholderProducts && (
        <div
          role="note"
          className="rounded-lg border bg-card px-4 py-3 text-sm text-card-foreground"
        >
          Daftar di bawah adalah data contoh sementara untuk menguji alur kasir
          dan pagination. Gunakan tombol{' '}
          <span className="font-medium">Tambah Barang</span> atau{' '}
          <span className="font-medium">Ubah</span> untuk memasukkan data barang
          asli beserta harga modal dan harga jualnya.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <section aria-labelledby="catalog-heading" className="min-w-0 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="search-product" id="catalog-heading">
                Cari barang berdasarkan nama, kode, atau kategori
              </Label>
              {isSearching && (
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
                id="search-product"
                type="search"
                maxLength={INPUT_LIMITS.searchQuery}
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value)
                  setCatalogPage(1)
                }}
                placeholder="Ketik nama atau kode barang..."
                className="min-h-11 pr-11 pl-9"
              />
              {searchQuery && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setSearchQuery('')
                    setCatalogPage(1)
                  }}
                  aria-label="Hapus kata pencarian"
                  className="absolute right-0 size-11"
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed bg-card p-6">
              <p className="max-w-full break-words text-sm font-medium text-card-foreground">
                Tidak ada barang yang cocok dengan &ldquo;{debouncedSearchQuery}
                &rdquo;.
              </p>
              <p className="text-sm text-muted-foreground">
                Periksa kembali ejaan pencarian atau tambahkan barang baru ke
                katalog.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSearchQuery('')
                    setCatalogPage(1)
                  }}
                  className="min-h-11"
                >
                  Reset Pencarian
                </Button>
                <Button
                  type="button"
                  onClick={handleOpenAddDialog}
                  className="min-h-11 gap-2"
                >
                  <PackagePlus className="size-4" aria-hidden="true" />
                  <span>Tambah Barang</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {paginatedProducts.map((product) => {
                  const qtyInCart = cartQtyById.get(product.id) || 0
                  return (
                    <li
                      key={product.id}
                      className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border bg-card p-4 text-card-foreground"
                    >
                      <div className="flex min-w-0 items-start justify-between gap-2">
                        <div className="min-w-0 space-y-0.5">
                          <p
                            title={product.name}
                            className="line-clamp-2 break-words font-medium leading-snug"
                          >
                            {product.name}
                          </p>
                          <p
                            title={`${product.sku} · ${product.category}`}
                            className="truncate text-xs text-muted-foreground"
                          >
                            {product.sku} · {product.category}
                          </p>
                        </div>
                        {qtyInCart > 0 && (
                          <Badge
                            variant="default"
                            className="shrink-0 tabular-nums"
                          >
                            {qtyInCart} di keranjang
                          </Badge>
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <p className="text-base font-semibold tabular-nums">
                          {formatRupiah(product.price)}
                        </p>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          Modal: {formatRupiah(product.costPrice)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          type="button"
                          onClick={() => {
                            setCheckoutError('')
                            onAddToCart(product)
                          }}
                          className="min-h-11 flex-1 gap-1.5"
                        >
                          <Plus className="size-4" aria-hidden="true" />
                          <span>Tambah</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => handleOpenEditDialog(product)}
                          aria-label={`Ubah ${product.name}`}
                          className="min-h-11 gap-1.5 px-3"
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                          <span>Ubah</span>
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>

              <PaginationControls
                page={safeCatalogPage}
                totalPages={totalCatalogPages}
                totalItems={filteredProducts.length}
                pageSize={CATALOG_PAGE_SIZE}
                itemLabel="barang"
                navLabel="Navigasi halaman katalog barang"
                onPageChange={setCatalogPage}
              />
            </div>
          )}
        </section>

        <section
          aria-labelledby="cart-heading"
          className="lg:sticky lg:top-6"
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle
                  id="cart-heading"
                  className="flex items-center gap-2"
                >
                  <ShoppingCart className="size-4" aria-hidden="true" />
                  <span>Keranjang Belanja</span>
                </CardTitle>
                {cart.length > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setCheckoutError('')
                      setBuyerName('')
                      setCashInput('')
                      setCartPage(1)
                      onClearCart()
                    }}
                    className="min-h-11 gap-1.5 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    <span>Kosongkan</span>
                  </Button>
                )}
              </div>
              <CardDescription className="tabular-nums">
                {totalUnits > 0
                  ? `${cart.length} jenis barang (${totalUnits} unit) dipilih.`
                  : 'Belum ada barang di keranjang.'}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {cart.length === 0 ? (
                <div className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">
                  Pilih barang dari daftar untuk mulai menghitung total
                  belanjaan dan menyiapkan struk.
                </div>
              ) : (
                <>
                  <ul className="divide-y">
                    {paginatedCart.map((item) => (
                      <li
                        key={item.productId}
                        className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="flex min-w-0 items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p
                              title={item.name}
                              className="line-clamp-2 break-words text-sm font-medium leading-snug"
                            >
                              {item.name}
                            </p>
                            <p className="text-xs text-muted-foreground tabular-nums">
                              {formatRupiah(item.price)} per unit
                            </p>
                          </div>
                          <p className="shrink-0 text-sm font-semibold tabular-nums">
                            {formatRupiah(item.price * item.quantity)}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() =>
                                onUpdateQuantity(
                                  item.productId,
                                  item.quantity - 1
                                )
                              }
                              aria-label={`Kurangi jumlah ${item.name}`}
                              className="size-11"
                            >
                              <Minus className="size-4" aria-hidden="true" />
                            </Button>
                            <span
                              aria-label={`Jumlah ${item.name}`}
                              className="min-w-8 text-center text-sm font-medium tabular-nums"
                            >
                              {item.quantity}
                            </span>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() =>
                                onUpdateQuantity(
                                  item.productId,
                                  item.quantity + 1
                                )
                              }
                              aria-label={`Tambah jumlah ${item.name}`}
                              className="size-11"
                            >
                              <Plus className="size-4" aria-hidden="true" />
                            </Button>
                          </div>

                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => onRemoveFromCart(item.productId)}
                            aria-label={`Hapus ${item.name} dari keranjang`}
                            className="size-11 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <PaginationControls
                    page={safeCartPage}
                    totalPages={totalCartPages}
                    totalItems={cart.length}
                    pageSize={CART_PAGE_SIZE}
                    itemLabel="jenis barang"
                    navLabel="Navigasi halaman keranjang belanja"
                    onPageChange={setCartPage}
                    compact
                  />

                  <Separator />

                  <form
                    onSubmit={handleCheckoutSubmit}
                    noValidate
                    className="space-y-4"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium">Total Belanja</span>
                      <span className="text-xl font-semibold tabular-nums">
                        {formatRupiah(totalAmount)}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="buyer-name">
                          Nama pembeli (opsional)
                        </Label>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {buyerName.length}/{INPUT_LIMITS.buyerName}
                        </span>
                      </div>
                      <Input
                        id="buyer-name"
                        type="text"
                        maxLength={INPUT_LIMITS.buyerName}
                        value={buyerName}
                        onChange={(event) => setBuyerName(event.target.value)}
                        placeholder="Ketik nama pembeli..."
                        aria-describedby="buyer-name-help"
                        className="min-h-11"
                      />
                      <p
                        id="buyer-name-help"
                        className="text-xs text-muted-foreground"
                      >
                        Jika dikosongkan, struk tercatat sebagai Umum.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="cash-received">
                          Uang tunai diterima (Rp)
                        </Label>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setCashInput(String(totalAmount))
                            setCheckoutError('')
                          }}
                          className="min-h-11 px-3 text-xs"
                        >
                          Uang Pas
                        </Button>
                      </div>
                      <Input
                        id="cash-received"
                        type="number"
                        inputMode="numeric"
                        min="0"
                        step="500"
                        value={cashInput}
                        onChange={(event) => {
                          setCashInput(event.target.value)
                          if (checkoutError) setCheckoutError('')
                        }}
                        placeholder={String(totalAmount)}
                        aria-invalid={Boolean(checkoutError)}
                        aria-describedby={
                          checkoutError ? 'checkout-error' : 'cash-help'
                        }
                        className="min-h-11 tabular-nums"
                      />
                      <p id="cash-help" className="text-xs text-muted-foreground">
                        Kosongkan jika pembeli membayar dengan uang pas.
                      </p>
                    </div>

                    {hasCashInput && cashShortfall > 0 && (
                      <p
                        role="alert"
                        className="flex items-center gap-1.5 text-xs text-destructive"
                      >
                        <AlertCircle
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          Uang tunai masih kurang {formatRupiah(cashShortfall)}.
                        </span>
                      </p>
                    )}

                    {hasCashInput && cashShortfall <= 0 && (
                      <div className="flex items-center justify-between rounded-lg border bg-card px-3 py-2 text-sm">
                        <span className="text-muted-foreground">Kembalian</span>
                        <span className="font-semibold tabular-nums">
                          {formatRupiah(changeAmount)}
                        </span>
                      </div>
                    )}

                    {checkoutError && (
                      <p
                        id="checkout-error"
                        role="alert"
                        className="flex items-center gap-1.5 text-xs text-destructive"
                      >
                        <AlertCircle
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{checkoutError}</span>
                      </p>
                    )}

                    <Button
                      type="submit"
                      className="min-h-11 w-full gap-2"
                    >
                      <Printer className="size-4" aria-hidden="true" />
                      <span>Selesaikan &amp; Cetak Struk</span>
                    </Button>
                  </form>
                </>
              )}
            </CardContent>
          </Card>
        </section>
      </div>

      <ProductDialog
        open={productDialogOpen}
        onOpenChange={setProductDialogOpen}
        onSaveProduct={handleSaveProduct}
        initialProduct={editingProduct}
        existingProducts={products}
      />
    </div>
  )
}
