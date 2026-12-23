import { useEffect, useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { ReceiptDialog } from '@/components/ReceiptDialog'
import { DashboardPage } from '@/pages/DashboardPage'
import { KasirPage } from '@/pages/KasirPage'
import { PendapatanPage } from '@/pages/PendapatanPage'
import { generateReceiptNumber } from '@/lib/format'
import {
  INPUT_LIMITS,
  loadStoreData,
  loadTheme,
  normalizeProductName,
  resetStoreData,
  saveProducts,
  saveTheme,
  saveTransactions,
} from '@/lib/storage'

export default function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [theme, setTheme] = useState(() => loadTheme())
  const [products, setProducts] = useState([])
  const [transactions, setTransactions] = useState([])
  const [cart, setCart] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [storageError, setStorageError] = useState('')
  const [activeReceipt, setActiveReceipt] = useState(null)
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  const hydrateData = () => {
    setIsLoading(true)
    setStorageError('')
    try {
      const loaded = loadStoreData()
      setProducts(loaded.products)
      setTransactions(loaded.transactions)
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat membaca data lokal.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    hydrateData()
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    saveTheme(theme)
  }, [theme])

  const announce = (message) => {
    setAnnouncement('')
    window.requestAnimationFrame(() => {
      setAnnouncement(message)
    })
  }

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  const handleResetStorage = () => {
    const fresh = resetStoreData()
    setProducts(fresh.products)
    setTransactions(fresh.transactions)
    setCart([])
    setStorageError('')
    announce('Penyimpanan lokal berhasil direset.')
  }

  const handleAddToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id)
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          costPrice: product.costPrice,
          price: product.price,
          quantity: 1,
        },
      ]
    })
    announce(`${product.name} ditambahkan ke keranjang.`)
  }

  const handleUpdateQuantity = (productId, nextQuantity) => {
    if (nextQuantity <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId))
      return
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: nextQuantity } : item
      )
    )
  }

  const handleRemoveFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId))
  }

  const handleClearCart = () => {
    setCart([])
    announce('Keranjang dikosongkan.')
  }

  const handleSaveProduct = ({ id, name, category, costPrice, price }) => {
    const cleanName = name
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, INPUT_LIMITS.productName)
    const cleanCategory =
      category.trim().replace(/\s+/g, ' ').slice(0, INPUT_LIMITS.productCategory) ||
      'Umum'
    const normalizedName = normalizeProductName(cleanName)
    const hasDuplicate = products.some(
      (item) =>
        item.id !== id && normalizeProductName(item.name) === normalizedName
    )
    if (hasDuplicate) {
      announce(`Barang ${cleanName} sudah ada di katalog.`)
      return
    }

    let nextProducts
    if (id) {
      nextProducts = products.map((item) => {
        if (item.id !== id) return item
        const priceChanged =
          item.costPrice !== costPrice || item.price !== price
        const existingHistory = Array.isArray(item.priceHistory)
          ? item.priceHistory
          : []
        const nextHistory = priceChanged
          ? [
              ...existingHistory,
              {
                changedAt: new Date().toISOString(),
                oldCostPrice: item.costPrice,
                newCostPrice: costPrice,
                oldPrice: item.price,
                newPrice: price,
              },
            ]
          : existingHistory

        return {
          ...item,
          name: cleanName,
          category: cleanCategory,
          costPrice,
          price,
          priceHistory: nextHistory,
          isPlaceholder: false,
        }
      })
      setCart((prev) =>
        prev.map((item) =>
          item.productId === id
            ? { ...item, name: cleanName, costPrice, price }
            : item
        )
      )
    } else {
      const nextNumber = products.length + 1
      const newProduct = {
        id: `item-${Date.now()}`,
        sku: `BRG-${String(nextNumber).padStart(3, '0')}`,
        name: cleanName,
        category: cleanCategory,
        costPrice,
        price,
        priceHistory: [],
        isPlaceholder: false,
      }
      nextProducts = [newProduct, ...products]
    }

    setProducts(nextProducts)
    try {
      saveProducts(nextProducts)
      announce(
        id
          ? `Data ${cleanName} berhasil diperbarui.`
          : `${cleanName} ditambahkan ke katalog.`
      )
    } catch {
      setStorageError('Gagal menyimpan data barang ke penyimpanan lokal.')
    }
  }

  const handleCheckout = ({ buyerName = '', cashReceived, change }) => {
    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    )
    const totalCost = cart.reduce(
      (sum, item) => sum + (Number(item.costPrice) || 0) * item.quantity,
      0
    )
    const newTransaction = {
      id: `tx-${Date.now()}`,
      receiptNumber: generateReceiptNumber(transactions),
      createdAt: new Date().toISOString(),
      buyerName: buyerName
        .trim()
        .replace(/\s+/g, ' ')
        .slice(0, INPUT_LIMITS.buyerName),
      items: cart.map((item) => ({ ...item })),
      total,
      totalCost,
      grossProfit: total - totalCost,
      cashReceived,
      change,
    }

    const nextTransactions = [newTransaction, ...transactions]
    setTransactions(nextTransactions)
    setCart([])
    setActiveReceipt(newTransaction)
    setReceiptOpen(true)

    try {
      saveTransactions(nextTransactions)
      announce(`Transaksi ${newTransaction.receiptNumber} berhasil disimpan.`)
    } catch {
      setStorageError('Gagal menyimpan transaksi ke penyimpanan lokal.')
    }
  }

  const handleViewReceipt = (transaction) => {
    setActiveReceipt(transaction)
    setReceiptOpen(true)
  }

  const cartUnitCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <>
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>

      <AppShell
        activePage={activePage}
        onNavigate={setActivePage}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        cartCount={cartUnitCount}
      >
        {activePage === 'dashboard' ? (
          <DashboardPage
            transactions={transactions}
            isLoading={isLoading}
            error={storageError}
            onOpenKasir={() => setActivePage('kasir')}
            onViewReceipt={handleViewReceipt}
            onRetryLoad={hydrateData}
            onResetStorage={handleResetStorage}
          />
        ) : activePage === 'kasir' ? (
          <KasirPage
            products={products}
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveFromCart={handleRemoveFromCart}
            onClearCart={handleClearCart}
            onCheckout={handleCheckout}
            onSaveProduct={handleSaveProduct}
          />
        ) : (
          <PendapatanPage
            transactions={transactions}
            isLoading={isLoading}
            error={storageError}
            onOpenKasir={() => setActivePage('kasir')}
            onViewReceipt={handleViewReceipt}
            onRetryLoad={hydrateData}
            onResetStorage={handleResetStorage}
          />
        )}
      </AppShell>

      <ReceiptDialog
        transaction={activeReceipt}
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
      />
    </>
  )
}
